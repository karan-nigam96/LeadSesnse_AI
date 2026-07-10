import { env } from "../config/env";
import {
  NormalizedLead,
  extractAllEmails,
  extractAllPhones,
  splitPhone,
  coerceCrmStatus,
  coerceDataSource,
  shouldSkip,
} from "../utils/leadNormalizer";

export interface RawRow {
  [header: string]: string;
}

export interface AiMappingResult {
  mapped: NormalizedLead[];
  skipped: { rowNumber: number; rawData: RawRow; reason: string }[];
  averageConfidence: number;
}

const HEADER_HINTS: Record<keyof Pick<
  NormalizedLead,
  "name" | "email" | "company" | "city" | "state" | "country" | "data_source" | "crm_status" | "possession_time"
>, string[]> = {
  name: ["name", "full name", "customer", "client", "contact name", "lead name"],
  email: ["email", "mail", "e-mail", "email address"],
  company: ["company", "organisation", "organization", "business"],
  city: ["city", "town"],
  state: ["state", "province", "region"],
  country: ["country"],
  data_source: ["source", "data source", "campaign", "project", "lead source"],
  crm_status: ["status", "crm status", "stage", "lead status"],
  possession_time: ["possession", "possession time", "timeline", "handover"],
};

function findColumn(headers: string[], hints: string[]): string | null {
  const lower = headers.map((h) => h.toLowerCase().trim());
  for (const hint of hints) {
    const idx = lower.findIndex((h) => h === hint);
    if (idx !== -1) return headers[idx];
  }
  for (const hint of hints) {
    const idx = lower.findIndex((h) => h.includes(hint));
    if (idx !== -1) return headers[idx];
  }
  return null;
}

function findPhoneColumn(headers: string[]): string | null {
  return findColumn(headers, ["phone", "mobile", "contact number", "contact", "whatsapp"]);
}

/**
 * Deterministic, dependency-free column mapper used when AI_MOCK_MODE=true.
 * Mirrors the same output contract the real Gemini-backed extractor produces,
 * so the rest of the pipeline (validation, skip rules, storage) never has to
 * know which engine ran.
 */
function mapRowsWithHeuristics(rows: RawRow[]): AiMappingResult {
  if (rows.length === 0) {
    return { mapped: [], skipped: [], averageConfidence: 0 };
  }

  const headers = Object.keys(rows[0]);
  const nameCol = findColumn(headers, HEADER_HINTS.name);
  const emailCol = findColumn(headers, HEADER_HINTS.email);
  const phoneCol = findPhoneColumn(headers);
  const companyCol = findColumn(headers, HEADER_HINTS.company);
  const cityCol = findColumn(headers, HEADER_HINTS.city);
  const stateCol = findColumn(headers, HEADER_HINTS.state);
  const countryCol = findColumn(headers, HEADER_HINTS.country);
  const sourceCol = findColumn(headers, HEADER_HINTS.data_source);
  const statusCol = findColumn(headers, HEADER_HINTS.crm_status);
  const possessionCol = findColumn(headers, HEADER_HINTS.possession_time);
  const matchedCols = new Set(
    [nameCol, emailCol, phoneCol, companyCol, cityCol, stateCol, countryCol, sourceCol, statusCol, possessionCol].filter(
      Boolean
    ) as string[]
  );
  const noteCols = headers.filter((h) => !matchedCols.has(h));

  const mapped: NormalizedLead[] = [];
  const skipped: AiMappingResult["skipped"] = [];
  let confidenceSum = 0;
  let matchedColCount = 0;
  const totalCols = 3; // name, email, phone are the columns confidence is judged on
  if (nameCol) matchedColCount++;
  if (emailCol) matchedColCount++;
  if (phoneCol) matchedColCount++;
  const baseConfidence = Math.round((matchedColCount / totalCols) * 100);

  rows.forEach((row, index) => {
    const rowText = Object.values(row).join(" ");
    const emailsFromColumn = emailCol ? extractAllEmails(String(row[emailCol] ?? "")) : [];
    const emailsFromRow = emailsFromColumn.length ? emailsFromColumn : extractAllEmails(rowText);

    const phonesFromColumn = phoneCol ? extractAllPhones(String(row[phoneCol] ?? "")) : [];
    const phonesFromRow = phonesFromColumn.length ? phonesFromColumn : extractAllPhones(rowText);

    const [firstEmail, ...restEmails] = emailsFromRow;
    const [firstPhone, ...restPhones] = phonesFromRow;
    const { countryCode, number } = firstPhone ? splitPhone(firstPhone) : { countryCode: "", number: "" };

    const extraNotes: string[] = [];
    if (restEmails.length) extraNotes.push(`Additional emails: ${restEmails.join(", ")}`);
    if (restPhones.length) extraNotes.push(`Additional phones: ${restPhones.join(", ")}`);
    if (noteCols.length) {
      const commentText = noteCols
        .map((c) => row[c])
        .filter(Boolean)
        .join(" | ");
      if (commentText) extraNotes.push(commentText);
    }

    const lead: NormalizedLead = {
      created_at: new Date().toISOString(),
      name: nameCol ? String(row[nameCol] ?? "").trim() : "",
      email: firstEmail ?? "",
      country_code: countryCode,
      mobile_without_country_code: number,
      company: companyCol ? String(row[companyCol] ?? "").trim() : "",
      city: cityCol ? String(row[cityCol] ?? "").trim() : "",
      state: stateCol ? String(row[stateCol] ?? "").trim() : "",
      country: countryCol ? String(row[countryCol] ?? "").trim() : "",
      lead_owner: "",
      crm_status: coerceCrmStatus(statusCol ? row[statusCol] : undefined),
      crm_note: extraNotes.join(" | "),
      data_source: coerceDataSource(sourceCol ? row[sourceCol] : undefined),
      possession_time: possessionCol ? String(row[possessionCol] ?? "").trim() : "",
      description: "",
      aiConfidence: baseConfidence,
    };

    if (shouldSkip(lead)) {
      skipped.push({
        rowNumber: index + 1,
        rawData: row,
        reason: "No email and no phone number could be identified for this row",
      });
      return;
    }

    mapped.push(lead);
    confidenceSum += lead.aiConfidence;
  });

  return {
    mapped,
    skipped,
    averageConfidence: mapped.length ? Math.round(confidenceSum / mapped.length) : 0,
  };
}

/**
 * Real Gemini-backed extraction path. Only used when AI_MOCK_MODE=false and
 * GEMINI_API_KEY is set. Sends batches of rows and asks the model to return
 * strict JSON matching NormalizedLead, following the same business rules
 * enforced in the mock engine (so switching modes is a drop-in change).
 */
async function mapRowsWithGemini(rows: RawRow[]): Promise<AiMappingResult> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;

  const prompt = buildGeminiPrompt(rows);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  const parsed: NormalizedLead[] = JSON.parse(text);

  const mapped: NormalizedLead[] = [];
  const skipped: AiMappingResult["skipped"] = [];

  parsed.forEach((lead, index) => {
    const safeLead: NormalizedLead = {
      ...lead,
      crm_status: coerceCrmStatus(lead.crm_status),
      data_source: coerceDataSource(lead.data_source),
    };
    if (shouldSkip(safeLead)) {
      skipped.push({
        rowNumber: index + 1,
        rawData: rows[index] ?? {},
        reason: "No email and no phone number could be identified for this row",
      });
      return;
    }
    mapped.push(safeLead);
  });

  const confidenceSum = mapped.reduce((sum, l) => sum + (l.aiConfidence || 0), 0);

  return {
    mapped,
    skipped,
    averageConfidence: mapped.length ? Math.round(confidenceSum / mapped.length) : 0,
  };
}

function buildGeminiPrompt(rows: RawRow[]): string {
  return `You are a CRM data extraction engine. Convert the following CSV rows (given as JSON objects with unknown/arbitrary column names) into a JSON array where each item strictly matches this schema:

{
  "created_at": string,
  "name": string,
  "email": string,
  "country_code": string,
  "mobile_without_country_code": string,
  "company": string,
  "city": string,
  "state": string,
  "country": string,
  "lead_owner": string,
  "crm_status": "GOOD_LEAD_FOLLOW_UP" | "DID_NOT_CONNECT" | "BAD_LEAD" | "SALE_DONE" | "",
  "crm_note": string,
  "data_source": "leads_on_demand" | "meridian_tower" | "eden_park" | "varah_swamy" | "sarjapur_plots" | "",
  "possession_time": string,
  "description": string,
  "aiConfidence": number
}

Rules:
- Never invent data that is not present in the row.
- If a field cannot be determined, use "".
- If a row has multiple emails, use the first as "email" and append the rest to "crm_note".
- If a row has multiple phone numbers, use the first as the phone fields and append the rest to "crm_note".
- Only use the exact enum values listed above for crm_status and data_source; otherwise use "".
- Return ONLY the JSON array, no prose, no markdown fences.

Rows:
${JSON.stringify(rows)}`;
}

export async function extractLeadsFromRows(rows: RawRow[]): Promise<AiMappingResult> {
  const useMock = env.aiMockMode || !env.geminiApiKey;

  if (useMock) {
    return mapRowsWithHeuristics(rows);
  }

  try {
    return await mapRowsWithGemini(rows);
  } catch (err) {
    console.error("[aiService] Gemini extraction failed, falling back to heuristic mapping:", err);
    return mapRowsWithHeuristics(rows);
  }
}
