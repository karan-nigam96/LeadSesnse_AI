import { Response, NextFunction } from "express";
import Papa from "papaparse";
import { AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { Lead } from "../models/Lead";
import { Import } from "../models/Import";
import { extractLeadsFromRows, RawRow } from "../services/aiService";

export async function importLeads(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new ApiError(400, "No CSV file uploaded");
    }
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const csvText = req.file.buffer.toString("utf-8");
    const parsed = Papa.parse<RawRow>(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
    });

    if (parsed.errors.length) {
      throw new ApiError(400, `CSV parse error: ${parsed.errors[0].message}`);
    }

    const rows = parsed.data;

    const importRecord = await Import.create({
      userId: req.user.userId,
      fileName: req.file.originalname,
      totalRows: rows.length,
      status: "processing",
    });

    const { mapped, skipped, averageConfidence } = await extractLeadsFromRows(rows);

    const leadDocs = mapped.map((lead) => ({
      userId: req.user!.userId,
      name: lead.name,
      email: lead.email,
      phone: lead.mobile_without_country_code,
      countryCode: lead.country_code,
      company: lead.company,
      city: lead.city,
      state: lead.state,
      country: lead.country,
      leadOwner: lead.lead_owner,
      status: lead.crm_status,
      source: lead.data_source,
      notes: lead.crm_note,
      possessionTime: lead.possession_time,
      description: lead.description,
      aiConfidence: lead.aiConfidence,
      rawData: {},
      importId: importRecord._id,
    }));

    if (leadDocs.length) {
      await Lead.insertMany(leadDocs);
    }

    importRecord.successCount = mapped.length;
    importRecord.failedCount = skipped.length;
    importRecord.averageConfidence = averageConfidence;
    importRecord.skippedRows = skipped;
    importRecord.status = "completed";
    await importRecord.save();

    res.status(201).json({
      success: true,
      import: {
        id: String(importRecord._id),
        fileName: importRecord.fileName,
        totalRows: importRecord.totalRows,
        successCount: importRecord.successCount,
        failedCount: importRecord.failedCount,
        averageConfidence: importRecord.averageConfidence,
        skippedRows: importRecord.skippedRows,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listImports(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new ApiError(401, "Unauthorized");

    const imports = await Import.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .select("-skippedRows.rawData");

    res.json({ success: true, imports });
  } catch (err) {
    next(err);
  }
}
