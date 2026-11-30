// Vercel serverless entry: connects to the database once per instance, then hands requests to the Express app.
import type { Request, Response } from "express";
import { createApp } from "../src/app";
import { connectDb } from "../src/config/db";

const app = createApp();
let ready: Promise<void> | null = null;

export default async function handler(req: Request, res: Response) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(500).json({ message: "Server is not configured" });
  ready ??= connectDb(process.env.DATABASE_URL).catch((err) => { ready = null; throw err; });
  try { await ready; } catch { return res.status(503).json({ message: "Database unavailable" }); }
  return (app as unknown as (req: Request, res: Response) => void)(req, res);
}
