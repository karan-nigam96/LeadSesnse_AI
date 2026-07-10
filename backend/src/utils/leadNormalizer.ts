import { CRM_STATUS, CrmStatus, DATA_SOURCES, DataSource } from "./constants";

export interface NormalizedLead {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: CrmStatus | "";
  crm_note: string;
  data_source: DataSource | "";
  possession_time: string;
  description: string;
  aiConfidence: number;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
// Matches sequences of 7+ digits, optionally with a leading + and separators.
const PHONE_REGEX = /(\+?\d[\d\s().-]{6,}\d)/g;

export function extractAllEmails(text: string): string[] {
  if (!text) return [];
  return Array.from(new Set(text.match(EMAIL_REGEX) ?? []));
}

export function extractAllPhones(text: string): string[] {
  if (!text) return [];
  const matches = text.match(PHONE_REGEX) ?? [];
  return Array.from(new Set(matches.map((m) => m.replace(/[\s().-]/g, ""))));
}

/**
 * Splits a raw phone string into { countryCode, number } best-effort.
 * Without a definitive country-code table, we prefer whichever split leaves
 * a 10-digit local number (the most common mobile length), trying 1-3 digit
 * country codes in turn before falling back to a looser match.
 */
export function splitPhone(raw: string): { countryCode: string; number: string } {
  const cleaned = raw.replace(/[\s().-]/g, "");

  if (cleaned.startsWith("+")) {
    const digits = cleaned.slice(1);
    for (const codeLen of [2, 1, 3]) {
      const code = digits.slice(0, codeLen);
      const rest = digits.slice(codeLen);
      if (rest.length === 10) {
        return { countryCode: `+${code}`, number: rest };
      }
    }
    if (digits.length > 10) {
      return { countryCode: `+${digits.slice(0, digits.length - 10)}`, number: digits.slice(-10) };
    }
    return { countryCode: "", number: digits };
  }

  if (cleaned.length === 10) {
    return { countryCode: "+91", number: cleaned };
  }
  return { countryCode: "", number: cleaned };
}

export function coerceCrmStatus(value: string | undefined): CrmStatus | "" {
  if (!value) return "";
  const normalized = value.trim().toUpperCase().replace(/[\s-]+/g, "_");
  return (CRM_STATUS as readonly string[]).includes(normalized) ? (normalized as CrmStatus) : "";
}

export function coerceDataSource(value: string | undefined): DataSource | "" {
  if (!value) return "";
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return (DATA_SOURCES as readonly string[]).includes(normalized) ? (normalized as DataSource) : "";
}

/** Returns true when a normalized lead has neither an email nor a phone number -> must be skipped. */
export function shouldSkip(lead: Pick<NormalizedLead, "email" | "mobile_without_country_code">): boolean {
  return !lead.email && !lead.mobile_without_country_code;
}
