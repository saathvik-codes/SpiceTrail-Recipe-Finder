"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { startRegistration } from "@simplewebauthn/browser";
import { getPasskeyRegistrationOptions, verifyPasskeyRegistration } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  async function createPasskey() {
    setBusy(true);
    setMessage(null);
    try {
      const { challengeId, options } = await getPasskeyRegistrationOptions();
      const response = await startRegistration({ optionsJSON: options });
      await verifyPasskeyRegistration(challengeId, response);
      setMessage("Passkey created. You can now sign in with this device or use a supported cross-device flow.");
    } catch (err) {
      setMessage(err instanceof Error && err.name !== "NotAllowedError" ? err.message : "Passkey setup was cancelled.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="py-20 text-center text-stone-500">Loading account…</div>;
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl py-10">
      <p className="eyebrow text-paprika-600">Security & identity</p>
      <h1 className="mt-3 font-display text-5xl">Your account</h1>
      <div className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-stone-200">
        <div className="flex items-center gap-4 border-b border-stone-100 pb-6">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-ink font-display text-2xl text-white">{user.name.charAt(0).toUpperCase()}</span>
          <div><p className="font-bold">{user.name}</p><p className="text-sm text-stone-500">{user.email}</p></div>
        </div>
        <div className="py-6">
          <p className="font-display text-2xl">Passwordless sign-in</p>
          <p className="mt-2 text-sm leading-6 text-stone-500">Create an origin-bound passkey using Windows Hello, your phone, password manager, or security key. Your browser may offer a QR code for another device.</p>
          <button onClick={() => void createPasskey()} disabled={busy} className="mt-5 rounded-full bg-paprika-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Waiting for your device…" : "Create a passkey"}</button>
          {message && <p role="status" className="mt-4 rounded-xl bg-stone-50 p-3 text-sm text-stone-600">{message}</p>}
        </div>
        <div className="border-t border-stone-100 pt-6">
          <button onClick={() => void logout().then(() => router.replace("/"))} className="text-sm font-bold text-red-600">Sign out of this device</button>
        </div>
      </div>
    </div>
  );
}
