import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import authRoutes from "./routes/authRoutes";
import leadRoutes from "./routes/leadRoutes";
import importRoutes from "./routes/importRoutes";
import { errorHandler, notFound } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.clientUrl, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));

  app.get("/health", (_req, res) => {
    res.json({ success: true, service: "leadsense-ai-backend", mode: env.aiMockMode ? "mock" : "gemini" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/leads", leadRoutes);
  app.use("/api/imports", importRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
