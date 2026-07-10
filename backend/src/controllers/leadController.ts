import { Response, NextFunction } from "express";
import { AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";
import { Lead } from "../models/Lead";

export async function getLeads(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new ApiError(401, "Unauthorized");

    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 25)));
    const search = String(req.query.search ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const source = String(req.query.source ?? "").trim();
    const sortBy = String(req.query.sortBy ?? "createdAt");
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    const filter: Record<string, unknown> = { userId: req.user.userId };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }
    if (status) filter.status = status;
    if (source) filter.source = source;

    const [leads, total, totalCount, successCount] = await Promise.all([
      Lead.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      Lead.countDocuments(filter),
      Lead.countDocuments({ userId: req.user.userId }),
      Lead.countDocuments({ userId: req.user.userId, status: { $ne: "" } }),
    ]);

    res.json({
      success: true,
      leads,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      stats: { totalLeads: totalCount, qualifiedLeads: successCount },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteLead(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new ApiError(401, "Unauthorized");

    const lead = await Lead.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!lead) throw new ApiError(404, "Lead not found");

    res.json({ success: true, message: "Lead deleted" });
  } catch (err) {
    next(err);
  }
}

export async function getDashboardStats(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new ApiError(401, "Unauthorized");
    const userId = req.user.userId;

    const [totalLeads, goodLeads, badLeads, saleDone, avgConfidenceAgg] = await Promise.all([
      Lead.countDocuments({ userId }),
      Lead.countDocuments({ userId, status: "GOOD_LEAD_FOLLOW_UP" }),
      Lead.countDocuments({ userId, status: "BAD_LEAD" }),
      Lead.countDocuments({ userId, status: "SALE_DONE" }),
      Lead.aggregate([
        { $match: { userId } },
        { $group: { _id: null, avg: { $avg: "$aiConfidence" } } },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        totalLeads,
        goodLeads,
        badLeads,
        saleDone,
        aiAccuracy: Math.round(avgConfidenceAgg[0]?.avg ?? 0),
      },
    });
  } catch (err) {
    next(err);
  }
}
