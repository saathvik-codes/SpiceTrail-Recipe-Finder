"use client";

import Image from "next/image";
import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import { getRandomMeals, MealSummary } from "@/lib/mealdb";

export function AuthShell({ mode, children }: { mode: "login" | "register"; children: ReactNode }) {
  const [meals, setMeals] = useState<MealSummary[]>([]);

  useEffect(() => {
    getRandomMeals(6).then(setMeals).catch(() => setMeals([]));
  }, []);

  return (
    <div className="auth-shell min-h-screen">
      <section className="auth-gallery relative hidden overflow-hidden bg-ink text-cream lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10 flex items-center justify-between p-10">
          <Link href="/" className="font-display text-2xl">SpiceTrail</Link>
          <span className="rounded-full border border-white/20 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-stone-300">A world of flavour</span>
        </div>

        <div className="auth-marquee" aria-hidden="true">
          <div className="auth-track">
            {[...meals, ...meals].map((meal, index) => (
              <div key={`${meal.idMeal}-${index}`} className="relative h-56 w-44 shrink-0 overflow-hidden rounded-[1.4rem] bg-stone-800">
                <Image src={meal.strMealThumb} alt="" fill className="object-cover" sizes="176px" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
                  <p className="line-clamp-2 font-display text-base leading-tight">{meal.strMeal}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 max-w-xl p-10">
          <p className="eyebrow text-saffron-300">{mode === "login" ? "Your table remembers" : "Make it yours"}</p>
          <h2 className="mt-3 font-display text-5xl leading-[1.05]">
            {mode === "login" ? "Come back to the recipes worth repeating." : "Collect ideas. Plan calmly. Cook beautifully."}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-stone-300">Live recipes move through this gallery—no stock-photo filler, just dishes from the same library you can explore and save.</p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-cream px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </div>
  );
}
