"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { getPasskeyLoginOptions, verifyPasskeyLogin } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AuthShell } from "@/components/AuthShell";
import { startAuthentication } from "@simplewebauthn/browser";

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user } = await login(email, password);
      setSession(user);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function onPasskeyLogin() {
    setError(null);
    setLoading(true);
    try {
      const { challengeId, options } = await getPasskeyLoginOptions();
      const response = await startAuthentication({ optionsJSON: options });
      const { user } = await verifyPasskeyLogin(challengeId, response);
      setSession(user);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error && err.name !== "NotAllowedError" ? err.message : "Passkey sign-in was cancelled.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell mode="login">
      <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-stone-500 lg:hidden">← SpiceTrail</Link>
      <p className="eyebrow text-paprika-600">Welcome back</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">Your kitchen is waiting.</h1>
      <p className="mt-3 text-sm leading-6 text-stone-500">Sign in to reach your saved recipes and weekly plan.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-xs font-semibold text-stone-700">Email address</label>
          <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input" />
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="text-xs font-semibold text-stone-700">Password</label><span className="text-[0.68rem] font-medium text-stone-400">8+ characters</span></div>
          <div className="relative">
            <input id="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} className="auth-input pr-16" />
            <button type="button" onClick={() => setShowPassword((show) => !show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-500">{showPassword ? "Hide" : "Show"}</button>
          </div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-ink px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-paprika-700 disabled:opacity-50">{loading ? "Signing in…" : "Sign in securely"}</button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-wider text-stone-400"><span className="h-px flex-1 bg-stone-200" />New here?<span className="h-px flex-1 bg-stone-200" /></div>
      <Link href="/register" className="block w-full rounded-xl border border-stone-300 bg-white px-4 py-3.5 text-center text-sm font-semibold text-ink hover:border-paprika-300">Create your recipe shelf</Link>
      <button type="button" onClick={() => void onPasskeyLogin()} disabled={loading} className="mt-3 flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 py-3.5 text-sm font-semibold text-ink hover:border-paprika-300 disabled:opacity-50">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-paprika-50 text-paprika-700" aria-hidden="true">⌁</span>
        Use a passkey or another device
      </button>
      <p className="mt-6 text-center text-[0.68rem] leading-5 text-stone-400">Protected with rate limiting, secure cookies, and encrypted password storage.</p>
    </AuthShell>
  );
}
