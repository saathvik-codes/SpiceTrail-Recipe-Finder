"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const BRAND_WORDS = ["discover.", "season.", "share.", "remember."];

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const navLink = (href: string) =>
    `rounded-full px-3 py-2 text-sm font-semibold transition ${
      pathname === href ? "bg-stone-100 text-ink" : "text-stone-600 hover:text-ink"
    }`;

  return (
    <header className="site-header sticky top-0 z-50 border-b border-stone-200/80 bg-[#f7f4ee]/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link href="/" className="group flex items-center gap-2.5 text-ink" aria-label="SpiceTrail home">
          <span className="brand-mark grid h-9 w-9 place-items-center rounded-full bg-paprika-600 text-cream" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="w-4"><path d="M7 17c5.5 0 10-4.5 10-10C11.5 7 7 11.5 7 17Zm0 0c0-4-1.5-6-4-8m4 8c3 0 5 1.1 6.5 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <span>
            <span className="block font-display text-xl font-semibold leading-5">SpiceTrail</span>
            <span className="hidden h-3 overflow-hidden sm:block"><span className="brand-words block">
              {BRAND_WORDS.map((word) => <span key={word} className="block h-3 text-[0.55rem] font-bold uppercase leading-3 tracking-[0.18em] text-paprika-600">{word}</span>)}
              <span className="block h-3 text-[0.55rem] font-bold uppercase leading-3 tracking-[0.18em] text-paprika-600">{BRAND_WORDS[0]}</span>
            </span></span>
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/" className={`${navLink("/")} hidden sm:block`}>Discover</Link>
          <Link href="/community" className={navLink("/community")}>Community</Link>
          {user && <Link href="/planner" className={navLink("/planner")}>Planner</Link>}
          {user && <Link href="/favorites" className={`${navLink("/favorites")} hidden sm:block`}>Saved</Link>}
          {!loading && (user ? (
            <div ref={accountRef} className="relative ml-1">
              <button
                onClick={() => setAccountOpen((open) => !open)}
                className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-bold text-white"
                aria-label="Open account menu"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                {user.name.charAt(0).toUpperCase()}
              </button>
              {accountOpen && (
                <div role="menu" className="account-menu absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-stone-100 px-3 py-3">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>
                  <Link role="menuitem" href="/profile" onClick={() => setAccountOpen(false)} className="mt-1 block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-stone-100">Profile</Link>
                  <Link role="menuitem" href="/settings" onClick={() => setAccountOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-stone-100">Settings & security</Link>
                  <button role="menuitem" onClick={() => { setAccountOpen(false); void logout(); }} className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="ml-1 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-paprika-300 hover:text-paprika-700">Log in <span aria-hidden="true">→</span></Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
