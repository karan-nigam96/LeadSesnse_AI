import { Router } from "express";
import { listImports } from "../controllers/importController";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);
router.get("/", listImports);

export default router;
