import { Router } from "express";
import { getLeads, deleteLead, getDashboardStats } from "../controllers/leadController";
import { importLeads } from "../controllers/importController";
import { requireAuth } from "../middleware/auth";
import { uploadCsv } from "../middleware/upload";

const router = Router();

router.use(requireAuth);
router.get("/", getLeads);
router.get("/stats/dashboard", getDashboardStats);
router.post("/import", uploadCsv.single("file"), importLeads);
router.delete("/:id", deleteLead);

export default router;
