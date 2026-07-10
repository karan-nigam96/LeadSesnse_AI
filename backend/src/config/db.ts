import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to your .env file.");
  }

  mongoose.set("strictQuery", true);

  if (process.env.NODE_ENV === "development") {
    mongoose.set("debug", true);
  }

  try {
    await mongoose.connect(uri, {
      // Fail fast if the server is unreachable so we get a clear error.
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 10000,
    } as mongoose.ConnectOptions);

    console.log(`[db] connected -> ${mongoose.connection.name}`);
  } catch (err) {
    console.error("[db] connection error:", err);
    throw err;
  }

  mongoose.connection.on("error", (err) => {
    console.error("[db] connection error:", err);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[db] disconnected");
  });
}
