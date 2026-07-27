import { NextFunction, Request, Response } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function verifyRequestOrigin(req: Request, res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method) || process.env.NODE_ENV === "test") return next();

  const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const origin = req.get("origin");
  const fetchSite = req.get("sec-fetch-site");

  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Request origin is not allowed" });
  }
  if (fetchSite === "cross-site") {
    return res.status(403).json({ message: "Cross-site request rejected" });
  }
  if (process.env.NODE_ENV === "production" && !origin) {
    return res.status(403).json({ message: "Request origin is required" });
  }
  return next();
}

export function preventSensitiveCaching(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  next();
}
