"use client";

import { useEffect, useState } from "react";

export function AppLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem("spicetrail-loaded");
    if (seen) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      sessionStorage.setItem("spicetrail-loaded", "true");
      setVisible(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="app-loader" role="status" aria-label="Preparing SpiceTrail">
      <div className="loader-mark" aria-hidden="true">
        <span className="loader-orbit" />
        <svg viewBox="0 0 48 48">
          <path d="M14 35c11 0 20-9 20-20-11 0-20 9-20 20Zm0 0c0-8-3-12-8-16m8 16c6 0 10 2 13 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="mt-5 text-center">
        <p className="font-display text-3xl">SpiceTrail</p>
        <p className="mt-2 text-[0.65rem] font-bold uppercase tracking-[0.24em] text-stone-400">Gathering good things</p>
      </div>
    </div>
  );
}
