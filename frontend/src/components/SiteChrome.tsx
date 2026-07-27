"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const authRoute = pathname === "/login" || pathname === "/register";

  if (authRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[calc(100vh-64px)] max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">{children}</main>
      <footer className="border-t border-stone-200 px-4 py-7 text-center text-xs text-stone-500">
        Recipe data is aggregated from connected providers. Always check ingredients for dietary needs.
      </footer>
    </>
  );
}
