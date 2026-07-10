import multer from "multer";
import { env } from "../config/env";

const storage = multer.memoryStorage();

export const uploadCsv = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.mimetype === "text/csv" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.toLowerCase().endsWith(".csv");

    if (!isCsv) {
      cb(new Error("Only .csv files are allowed"));
      return;
    }
    cb(null, true);
  },
});
