"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AuthShell } from "@/components/AuthShell";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const strength = Math.min(4, [password.length >= 8, /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user } = await register(name, email, password);
      setSession(user);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell mode="register">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-stone-500 lg:hidden">← SpiceTrail</Link>
      <p className="eyebrow text-paprika-600">Begin your collection</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">A home for good recipes.</h1>
      <p className="mt-3 text-sm leading-6 text-stone-500">Save favourites and build a thoughtful weekly plan.</p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <div><label htmlFor="name" className="mb-2 block text-xs font-semibold text-stone-700">Your name</label><input id="name" required autoComplete="name" placeholder="How should we greet you?" value={name} onChange={(event) => setName(event.target.value)} className="auth-input" /></div>
        <div><label htmlFor="email" className="mb-2 block text-xs font-semibold text-stone-700">Email address</label><input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input" /></div>
        <div>
          <label htmlFor="password" className="mb-2 block text-xs font-semibold text-stone-700">Create password</label>
          <div className="relative"><input id="password" type={showPassword ? "text" : "password"} required minLength={8} maxLength={72} autoComplete="new-password" placeholder="8–72 characters" value={password} onChange={(event) => setPassword(event.target.value)} className="auth-input pr-16" /><button type="button" onClick={() => setShowPassword((show) => !show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-500">{showPassword ? "Hide" : "Show"}</button></div>
          <div className="mt-2 grid grid-cols-4 gap-1" aria-label={`Password strength ${strength} of 4`}>{[1, 2, 3, 4].map((level) => <span key={level} className={`h-1 rounded-full ${strength >= level ? "bg-paprika-600" : "bg-stone-200"}`} />)}</div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-ink px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-paprika-700 disabled:opacity-50">{loading ? "Creating your shelf…" : "Create account securely"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-stone-500">Already have an account? <Link href="/login" className="font-semibold text-paprika-700">Sign in</Link></p>
    </AuthShell>
  );
}
