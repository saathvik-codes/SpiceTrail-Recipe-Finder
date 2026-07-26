import { CookieOptions, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { AuthRequest } from "../middleware/auth";

function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
    issuer: "spicetrail-api",
    audience: "spicetrail-web",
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
  };
}

function sendSession(res: Response, user: { id: string; name: string; email: string }, status = 200) {
  const token = signToken(user.id);
  res.cookie("spicetrail_session", token, cookieOptions());
  return res.status(status).json({ user });
}

export async function register(req: Request, res: Response) {
  const { name, email, password } = req.body;

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
  return sendSession(res, { id: user.id, name: user.name, email: user.email }, 201);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  return sendSession(res, { id: user.id, name: user.name, email: user.email });
}

export async function currentUser(req: AuthRequest, res: Response) {
  const user = await User.findById(req.userId).select("name email");
  if (!user) return res.status(401).json({ message: "Session user no longer exists" });
  return res.json({ user: { id: user.id, name: user.name, email: user.email } });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie("spicetrail_session", cookieOptions());
  return res.status(204).send();
}
