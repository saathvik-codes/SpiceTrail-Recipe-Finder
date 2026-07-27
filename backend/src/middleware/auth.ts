import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { db } from "../config/db";

export interface AuthRequest extends Request {
  userId?: string;
  sessionId?: string;
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.substring(7) : undefined;
  const token = req.cookies?.spicetrail_session ?? bearer;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string, {
      issuer: "spicetrail-api",
      audience: "spicetrail-web",
    }) as { sub: string; jti: string };
    const session = await db().query(
      "SELECT 1 FROM sessions WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL AND expires_at > NOW()",
      [payload.jti, payload.sub],
    );
    if (session.rowCount !== 1) return res.status(401).json({ message: "Invalid or expired session" });
    req.userId = payload.sub;
    req.sessionId = payload.jti;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
