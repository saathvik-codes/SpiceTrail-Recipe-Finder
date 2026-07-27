"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { changePassword } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type Theme = "light" | "dark" | "system";

function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  localStorage.setItem("spicetrail-theme", theme);
}

export default function SettingsPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>("system");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    const storedTheme = (localStorage.getItem("spicetrail-theme") as Theme | null) ?? "system";
    const storedMotion = localStorage.getItem("spicetrail-reduce-motion") === "true";
    setTheme(storedTheme);
    setReduceMotion(storedMotion);
  }, [loading, user, router]);

  function selectTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    applyTheme(nextTheme);
  }

  function toggleMotion(enabled: boolean) {
    setReduceMotion(enabled);
    document.documentElement.dataset.reduceMotion = String(enabled);
    localStorage.setItem("spicetrail-reduce-motion", String(enabled));
  }

  async function updatePassword(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password updated securely.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update password.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return <div className="py-20 text-center text-stone-500">Loading settings…</div>;

  return (
    <div className="mx-auto max-w-3xl pb-16 pt-5">
      <p className="eyebrow text-paprika-600">Personalize & protect</p>
      <h1 className="mt-2 font-display text-5xl">Settings</h1>

      <section className="settings-card mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200 sm:p-8">
        <h2 className="font-display text-2xl">Appearance</h2>
        <p className="mt-1 text-sm text-stone-500">Choose how SpiceTrail looks on this device.</p>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {(["light", "dark", "system"] as Theme[]).map((option) => (
            <button key={option} onClick={() => selectTheme(option)} className={`rounded-2xl border px-3 py-4 text-sm font-bold capitalize ${theme === option ? "border-paprika-600 bg-paprika-50 text-paprika-700" : "border-stone-200"}`}>{option}</button>
          ))}
        </div>
        <label className="mt-6 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-stone-200 p-4">
          <span><span className="block text-sm font-bold">Reduce motion</span><span className="text-xs text-stone-500">Minimize loaders and brand animation.</span></span>
          <input type="checkbox" checked={reduceMotion} onChange={(event) => toggleMotion(event.target.checked)} className="h-5 w-5 accent-[#c84d2b]" />
        </label>
      </section>

      <section className="settings-card mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200 sm:p-8">
        <h2 className="font-display text-2xl">Password & security</h2>
        <p className="mt-1 text-sm text-stone-500">Your current password is always verified before a change.</p>
        <form onSubmit={updatePassword} className="mt-5 grid gap-3 sm:grid-cols-2">
          <input type="password" required minLength={8} autoComplete="current-password" aria-label="Current password" placeholder="Current password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="rounded-xl border border-stone-300 bg-transparent px-4 py-3" />
          <input type="password" required minLength={8} autoComplete="new-password" aria-label="New password" placeholder="New password (8+ characters)" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="rounded-xl border border-stone-300 bg-transparent px-4 py-3" />
          {message && <p role="status" className="text-sm text-paprika-700 sm:col-span-2">{message}</p>}
          <button disabled={saving} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white disabled:opacity-50 sm:w-fit">{saving ? "Updating…" : "Update password"}</button>
        </form>
      </section>

      <section className="mt-5 flex items-center justify-between rounded-3xl border border-red-200 bg-red-50 p-6">
        <div><h2 className="font-bold text-red-800">Sign out</h2><p className="text-xs text-red-600">End this session on this device.</p></div>
        <button onClick={() => void logout()} className="rounded-full border border-red-300 px-4 py-2 text-sm font-bold text-red-700">Sign out</button>
      </section>
    </div>
  );
}
