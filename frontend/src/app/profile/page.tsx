"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user, loading, setSession } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user) setName(user.name);
  }, [loading, user, router]);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const response = await updateProfile(name);
      setSession(response.user);
      setMessage("Profile updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return <div className="py-20 text-center text-stone-500">Loading profile…</div>;

  return (
    <div className="mx-auto max-w-2xl pb-16 pt-5">
      <p className="eyebrow text-paprika-600">Your account</p>
      <h1 className="mt-2 font-display text-5xl">Profile</h1>
      <div className="mt-8 grid gap-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200 sm:grid-cols-[120px_1fr] sm:p-8">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-paprika-600 font-display text-4xl text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <form onSubmit={save} className="space-y-5">
          <div>
            <label htmlFor="profile-name" className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone-500">Display name</label>
            <input id="profile-name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 outline-none focus:border-paprika-600" />
          </div>
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone-500">Email</label>
            <div className="rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-600">{user.email}</div>
            <p className="mt-2 text-xs text-stone-400">Your email is used to secure and restore your account.</p>
          </div>
          {message && <p role="status" className="text-sm text-paprika-700">{message}</p>}
          <button disabled={saving || name.trim() === user.name} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{saving ? "Saving…" : "Save changes"}</button>
        </form>
      </div>
    </div>
  );
}
