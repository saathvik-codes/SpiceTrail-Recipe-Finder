"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { listMealPlan, MealPlanRecord, MealSlot, removeMealPlan } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner"];
const DAY_MS = 86_400_000;

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function startOfWeek(date: Date) {
  const copy = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = copy.getUTCDay();
  copy.setUTCDate(copy.getUTCDate() - (day === 0 ? 6 : day - 1));
  return copy;
}

export default function PlannerPage() {
  const { user, loading: sessionLoading } = useAuth();
  const router = useRouter();
  const [weekStart, setWeekStart] = useState(() => new Date(Date.UTC(2026, 0, 5)));
  const [plans, setPlans] = useState<MealPlanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => new Date(weekStart.getTime() + index * DAY_MS)),
    [weekStart],
  );
  const from = toDateKey(days[0]);
  const to = toDateKey(days[6]);

  const loadPlan = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      setPlans(await listMealPlan(from, to));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your plan.");
    } finally {
      setLoading(false);
    }
  }, [user, from, to]);

  useEffect(() => {
    setWeekStart(startOfWeek(new Date()));
  }, []);

  useEffect(() => {
    if (sessionLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    void loadPlan();
  }, [sessionLoading, user, router, loadPlan]);

  async function remove(date: string, slot: MealSlot) {
    setError(null);
    try {
      await removeMealPlan(date, slot);
      setPlans((current) => current.filter((plan) => !(plan.date === date && plan.slot === slot)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this meal.");
    }
  }

  return (
    <div className="pb-12">
      <header className="flex flex-col gap-5 py-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-paprika-600">Your week at a glance</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">Meal planner</h1>
          <p className="mt-2 max-w-lg text-sm leading-6 text-stone-500">Build a calm week one recipe at a time. Add meals directly from any recipe page.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setWeekStart(new Date(weekStart.getTime() - 7 * DAY_MS))} className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 bg-white" aria-label="Previous week">←</button>
          <button onClick={() => setWeekStart(startOfWeek(new Date()))} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold">This week</button>
          <button onClick={() => setWeekStart(new Date(weekStart.getTime() + 7 * DAY_MS))} className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 bg-white" aria-label="Next week">→</button>
        </div>
      </header>

      <div className="mb-5 flex items-center justify-between border-y border-stone-200 py-3">
        <p className="font-display text-xl">{days[0].toLocaleDateString("en", { month: "long", day: "numeric" })} — {days[6].toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}</p>
        <span className="text-xs font-bold text-stone-400">{plans.length} of 21 slots planned</span>
      </div>

      {error && <div role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="grid animate-pulse gap-3 md:grid-cols-7">{days.map((day) => <div key={day.toISOString()} className="h-96 rounded-2xl bg-stone-200" />)}</div>
      ) : (
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-7 md:overflow-visible md:px-0">
          {days.map((day) => {
            const dateKey = toDateKey(day);
            const today = dateKey === toDateKey(new Date());
            return (
              <section key={dateKey} className={`w-[78vw] max-w-[290px] shrink-0 snap-start rounded-2xl border p-3 md:w-auto ${today ? "border-paprika-300 bg-paprika-50/50" : "border-stone-200 bg-white"}`}>
                <div className="mb-3 flex items-center justify-between">
                  <div><p className="text-[0.65rem] font-bold uppercase tracking-wider text-stone-400">{day.toLocaleDateString("en", { weekday: "short" })}</p><p className="font-display text-2xl">{day.getUTCDate()}</p></div>
                  {today && <span className="rounded-full bg-paprika-600 px-2 py-1 text-[0.6rem] font-bold uppercase text-white">Today</span>}
                </div>
                <div className="space-y-3">
                  {SLOTS.map((slot) => {
                    const plan = plans.find((item) => item.date === dateKey && item.slot === slot);
                    return (
                      <div key={slot}>
                        <p className="mb-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-stone-400">{slot}</p>
                        {plan ? (
                          <div className="group relative overflow-hidden rounded-xl bg-stone-100">
                            <Link href={`/recipe/${plan.mealId}`} className="block">
                              <div className="relative aspect-[4/3]"><Image src={plan.mealThumb} alt="" fill className="object-cover" sizes="180px" /></div>
                              <p className="line-clamp-2 p-2 text-xs font-bold leading-4">{plan.mealName}</p>
                            </Link>
                            <button onClick={() => void remove(dateKey, slot)} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-xs text-red-600 shadow" aria-label={`Remove ${plan.mealName}`}>×</button>
                          </div>
                        ) : (
                          <Link href="/" className="grid h-20 place-items-center rounded-xl border border-dashed border-stone-300 text-center text-xs font-semibold text-stone-400 hover:border-paprika-300 hover:text-paprika-700">+ Find a recipe</Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
