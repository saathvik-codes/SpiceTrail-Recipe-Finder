import { CookieOptions, Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { db } from "../config/db";
import { AuthRequest } from "../middleware/auth";

function signToken(userId: string, sessionId: string): string {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
    issuer: "spicetrail-api",
    audience: "spicetrail-web",
    jwtid: sessionId,
  });
}

function cookieOptions(): CookieOptions {
  const production = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
    priority: "high",
  };
}

export async function sendSession(res: Response, user: { id: string; name: string; email: string }, status = 200) {
  const sessionId = crypto.randomUUID();
  await db().query(
    "INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, NOW() + INTERVAL '7 days')",
    [sessionId, user.id],
  );
  res.cookie("spicetrail_session", signToken(user.id, sessionId), cookieOptions());
  return res.status(status).json({ user });
}

export async function register(req: Request, res: Response) {
  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const id = crypto.randomUUID();

  try {
    const result = await db().query<{ id: string; name: string; email: string }>(
      `INSERT INTO users (id, name, email, password_hash)
       VALUES ($1, $2, $3, $4) RETURNING id, name, email`,
      [id, name.trim(), normalizedEmail, passwordHash],
    );
    return sendSession(res, result.rows[0], 201);
  } catch (err: any) {
    if (err?.code === "23505" || /unique/i.test(err?.message ?? "")) {
      return res.status(409).json({ message: "Email already registered" });
    }
    throw err;
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const result = await db().query<{ id: string; name: string; email: string; password_hash: string }>(
    "SELECT id, name, email, password_hash FROM users WHERE email = $1",
    [email.trim().toLowerCase()],
  );
  const user = result.rows[0];
  const passwordHash = user?.password_hash ?? "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6Ttx0WfWBGAmIXxD7hN8V0y.YF3e.";
  const validPassword = await bcrypt.compare(password, passwordHash);
  if (!user || !validPassword) return res.status(401).json({ message: "Invalid email or password" });
  return sendSession(res, { id: user.id, name: user.name, email: user.email });
}

export async function currentUser(req: AuthRequest, res: Response) {
  const result = await db().query<{ id: string; name: string; email: string }>(
    "SELECT id, name, email FROM users WHERE id = $1",
    [req.userId],
  );
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: "Session user no longer exists" });
  return res.json({ user });
}

export async function updateProfile(req: AuthRequest, res: Response) {
  const result = await db().query<{ id: string; name: string; email: string }>(
    "UPDATE users SET name = $1 WHERE id = $2 RETURNING id, name, email",
    [req.body.name.trim(), req.userId],
  );
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: "Session user no longer exists" });
  return res.json({ user });
}

export async function changePassword(req: AuthRequest, res: Response) {
  const result = await db().query<{ password_hash: string }>(
    "SELECT password_hash FROM users WHERE id = $1",
    [req.userId],
  );
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.password_hash))) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }
  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await db().query("UPDATE users SET password_hash = $1 WHERE id = $2", [passwordHash, req.userId]);
  return res.status(204).send();
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.spicetrail_session;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET as string, {
        issuer: "spicetrail-api",
        audience: "spicetrail-web",
      }) as { jti?: string };
      if (payload.jti) await db().query("UPDATE sessions SET revoked_at = NOW() WHERE id = $1", [payload.jti]);
    } catch {
      // Invalid cookies are still cleared.
    }
  }
  res.clearCookie("spicetrail_session", cookieOptions());
  return res.status(204).send();
}
