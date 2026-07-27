import crypto from "crypto";
import { Request, Response } from "express";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { db } from "../config/db";
import { AuthRequest } from "../middleware/auth";
import { sendSession } from "./authController";

const rpID = process.env.WEBAUTHN_RP_ID ?? "localhost";
const expectedOrigin = process.env.WEBAUTHN_ORIGIN ?? "http://localhost:3000";

export async function registrationOptions(req: AuthRequest, res: Response) {
  const userResult = await db().query<{ id: string; name: string; email: string }>(
    "SELECT id, name, email FROM users WHERE id = $1",
    [req.userId],
  );
  const user = userResult.rows[0];
  if (!user) return res.status(401).json({ message: "User not found" });
  const credentials = await db().query<{ id: string; transports: string[] }>(
    "SELECT id, transports FROM webauthn_credentials WHERE user_id = $1",
    [user.id],
  );
  const options = await generateRegistrationOptions({
    rpName: "SpiceTrail",
    rpID,
    userID: new TextEncoder().encode(user.id),
    userName: user.email,
    userDisplayName: user.name,
    attestationType: "none",
    excludeCredentials: credentials.rows.map((credential) => ({
      id: credential.id,
      transports: credential.transports as any,
    })),
    authenticatorSelection: {
      residentKey: "required",
      userVerification: "required",
    },
    preferredAuthenticatorType: "localDevice",
  });
  const challengeId = crypto.randomUUID();
  await db().query(
    "INSERT INTO auth_challenges (id, user_id, challenge, kind, expires_at) VALUES ($1, $2, $3, 'passkey-register', NOW() + INTERVAL '5 minutes')",
    [challengeId, user.id, options.challenge],
  );
  return res.json({ challengeId, options });
}

export async function verifyRegistration(req: AuthRequest, res: Response) {
  const { challengeId, response } = req.body as { challengeId?: string; response?: RegistrationResponseJSON };
  if (!challengeId || !response) return res.status(400).json({ message: "Invalid passkey response" });
  const challenge = await db().query<{ challenge: string }>(
    "DELETE FROM auth_challenges WHERE id = $1 AND user_id = $2 AND kind = 'passkey-register' AND expires_at > NOW() RETURNING challenge",
    [challengeId, req.userId],
  );
  if (!challenge.rows[0]) return res.status(400).json({ message: "Passkey challenge expired" });
  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: challenge.rows[0].challenge,
    expectedOrigin,
    expectedRPID: rpID,
    requireUserVerification: true,
  });
  if (!verification.verified) return res.status(400).json({ message: "Passkey verification failed" });
  const info = verification.registrationInfo;
  await db().query(
    `INSERT INTO webauthn_credentials
      (id, user_id, public_key, counter, transports, device_type, backed_up)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      info.credential.id,
      req.userId,
      Buffer.from(info.credential.publicKey),
      info.credential.counter,
      JSON.stringify(response.response.transports ?? []),
      info.credentialDeviceType,
      info.credentialBackedUp,
    ],
  );
  return res.status(201).json({ verified: true });
}

export async function authenticationOptions(_req: Request, res: Response) {
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "required",
  });
  const challengeId = crypto.randomUUID();
  await db().query(
    "INSERT INTO auth_challenges (id, challenge, kind, expires_at) VALUES ($1, $2, 'passkey-login', NOW() + INTERVAL '5 minutes')",
    [challengeId, options.challenge],
  );
  return res.json({ challengeId, options });
}

export async function verifyAuthentication(req: Request, res: Response) {
  const { challengeId, response } = req.body as { challengeId?: string; response?: AuthenticationResponseJSON };
  if (!challengeId || !response) return res.status(400).json({ message: "Invalid passkey response" });
  const challenge = await db().query<{ challenge: string }>(
    "DELETE FROM auth_challenges WHERE id = $1 AND kind = 'passkey-login' AND expires_at > NOW() RETURNING challenge",
    [challengeId],
  );
  if (!challenge.rows[0]) return res.status(400).json({ message: "Passkey challenge expired" });
  const credentialResult = await db().query<{
    id: string; user_id: string; public_key: Buffer; counter: string; transports: string[];
    name: string; email: string;
  }>(
    `SELECT c.id, c.user_id, c.public_key, c.counter, c.transports, u.name, u.email
     FROM webauthn_credentials c JOIN users u ON u.id = c.user_id WHERE c.id = $1`,
    [response.id],
  );
  const stored = credentialResult.rows[0];
  if (!stored) return res.status(401).json({ message: "Passkey not recognized" });
  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challenge.rows[0].challenge,
    expectedOrigin,
    expectedRPID: rpID,
    credential: {
      id: stored.id,
      publicKey: new Uint8Array(stored.public_key),
      counter: Number(stored.counter),
      transports: stored.transports as any,
    },
    requireUserVerification: true,
  });
  if (!verification.verified) return res.status(401).json({ message: "Passkey verification failed" });
  await db().query("UPDATE webauthn_credentials SET counter = $1 WHERE id = $2", [
    verification.authenticationInfo.newCounter,
    stored.id,
  ]);
  return sendSession(res, { id: stored.user_id, name: stored.name, email: stored.email });
}
