// src/lib/db/mongodb.ts — browser-safe version
// mongoose is stubbed in browser via vite alias
import mongoose from "mongoose";

const MONGODB_URI =
  (typeof process !== "undefined" && process.env?.MONGODB_URI) ||
  "mongodb://localhost:27017/lumora-saas";

let cached = (globalThis as any).__mongooseCache as {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
} | undefined;

if (!cached) {
  cached = (globalThis as any).__mongooseCache = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (typeof window !== "undefined") {
    // Running in browser — return stub
    return mongoose as any;
  }

  if (cached!.conn) return cached!.conn;

  if (!cached!.promise) {
    const opts = { bufferCommands: false, serverSelectionTimeoutMS: 5000 };
    cached!.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((m) => m)
      .catch((err) => {
        console.error("❌ DB connection error:", err.message);
        cached!.promise = null;
        throw err;
      });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }
  return cached!.conn;
}

export default connectToDatabase;
