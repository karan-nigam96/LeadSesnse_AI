import { createApp } from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";

async function start() {
  try {
    if (env.mongodbUri) {
      await connectDB();
    } else {
      console.warn("[server] MONGODB_URI not set - starting without a database connection.");
      console.warn("[server] Set MONGODB_URI in backend/.env to enable auth, leads, and imports.");
    }

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[server] LeadSense AI backend running on port ${env.port} (${env.nodeEnv})`);
      console.log(`[server] AI mode: ${env.aiMockMode || !env.geminiApiKey ? "MOCK" : "GEMINI"}`);
    });
  } catch (err) {
    console.error("[server] Failed to start:", err);
    process.exit(1);
  }
}

start();
