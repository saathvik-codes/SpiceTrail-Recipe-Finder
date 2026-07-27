"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { extractIngredients, getInstructionSteps, getMealById, MealDetail } from "@/lib/mealdb";
import { addFavorite, listFavorites, MealSlot, removeFavorite, saveMealPlan } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function RecipeDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [meal, setMeal] = useState<MealDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [planDate, setPlanDate] = useState("");
  const [planSlot, setPlanSlot] = useState<MealSlot>("dinner");
  const [planSaved, setPlanSaved] = useState(false);

  useEffect(() => {
    setLoading(true);
    getMealById(params.id)
      .then(setMeal)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load this recipe."))
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    const now = new Date();
    setPlanDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`);
  }, []);

  useEffect(() => {
    if (!user) {
      setSaved(false);
      return;
    }
    listFavorites()
      .then((favorites) => setSaved(favorites.some((favorite) => favorite.mealId === params.id)))
      .catch(() => undefined);
  }, [user, params.id]);

  async function toggleFavorite() {
    if (!user || !meal) return;
    setBusy(true);
    setError(null);
    try {
      if (saved) {
        await removeFavorite(meal.idMeal);
        setSaved(false);
      } else {
        await addFavorite({ mealId: meal.idMeal, mealName: meal.strMeal, mealThumb: meal.strMealThumb });
        setSaved(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your saved recipes.");
    } finally {
      setBusy(false);
    }
  }

  async function addToPlan() {
    if (!meal || !user) return;
    setBusy(true);
    setError(null);
    try {
      await saveMealPlan({
        date: planDate,
        slot: planSlot,
        mealId: meal.idMeal,
        mealName: meal.strMeal,
        mealThumb: meal.strMealThumb,
      });
      setPlanSaved(true);
      window.setTimeout(() => setPlannerOpen(false), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add this recipe to your plan.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)]">
        <div className="aspect-[4/3] rounded-[2rem] bg-stone-200" />
        <div className="space-y-4 py-4"><div className="h-4 w-24 rounded bg-stone-200" /><div className="h-16 w-4/5 rounded bg-stone-200" /><div className="h-10 w-full rounded bg-stone-100" /></div>
      </div>
    );
  }

  if (error && !meal) {
    return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">{error}</div>;
  }

  if (!meal) {
    return <div className="py-20 text-center"><h1 className="font-display text-3xl">Recipe not found</h1><Link href="/" className="mt-3 inline-block font-bold text-paprika-600">Back to discovery</Link></div>;
  }

  const ingredients = extractIngredients(meal);
  const steps = getInstructionSteps(meal.strInstructions);
  const tags = meal.strTags?.split(",").map((tag) => tag.trim()).filter(Boolean) ?? [];

  return (
    <article className="pb-12">
      <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-stone-500 hover:text-paprika-700">
        <span aria-hidden="true">←</span> Back to recipes
      </Link>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,.92fr)] lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-stone-200 shadow-soft">
          <Image src={meal.strMealThumb} alt={meal.strMeal} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 58vw" />
        </div>

        <header className="flex flex-col justify-center lg:py-5">
          <p className="eyebrow text-paprika-600">{meal.strArea || "Global"} cuisine · {meal.strCategory}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] text-ink sm:text-5xl">{meal.strMeal}</h1>
          {tags.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{tags.map((tag) => <span key={tag} className="rounded-full bg-stone-200/70 px-3 py-1 text-xs font-semibold text-stone-600">{tag}</span>)}</div>}

          <div className="mt-7 flex flex-wrap gap-3">
            {user ? (
              <>
                <button onClick={() => void toggleFavorite()} disabled={busy} className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition disabled:opacity-50 ${saved ? "bg-paprika-50 text-paprika-700 ring-1 ring-paprika-300" : "bg-ink text-white hover:bg-paprika-700"}`}>
                  <span aria-hidden="true">{saved ? "♥" : "♡"}</span> {busy ? "Updating…" : saved ? "Saved" : "Save recipe"}
                </button>
                <button onClick={() => { setPlanSaved(false); setPlannerOpen((open) => !open); }} className="rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 hover:border-paprika-300">
                  + Add to planner
                </button>
              </>
            ) : (
              <Link href="/login" className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-paprika-700">Log in to save</Link>
            )}
            {meal.strYoutube && (
              <a href={meal.strYoutube} target="_blank" rel="noopener noreferrer" className="rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 hover:border-stone-500">
                Watch how-to ↗
              </a>
            )}
          </div>
          {plannerOpen && user && (
            <div className="mt-4 max-w-lg rounded-2xl border border-stone-200 bg-white p-4 shadow-lg">
              <p className="text-sm font-bold">{planSaved ? "Added to your week ✓" : "Plan this recipe"}</p>
              {!planSaved && (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <label className="sr-only" htmlFor="plan-date">Plan date</label>
                  <input id="plan-date" type="date" value={planDate} onChange={(event) => setPlanDate(event.target.value)} className="rounded-xl border border-stone-300 px-3 py-2 text-sm" />
                  <label className="sr-only" htmlFor="plan-slot">Meal slot</label>
                  <select id="plan-slot" value={planSlot} onChange={(event) => setPlanSlot(event.target.value as MealSlot)} className="rounded-xl border border-stone-300 px-3 py-2 text-sm capitalize">
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                  </select>
                  <button onClick={() => void addToPlan()} disabled={busy || !planDate} className="rounded-xl bg-paprika-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Add</button>
                </div>
              )}
            </div>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        </header>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-16">
        <aside>
          <div className="sticky top-24 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80">
            <p className="eyebrow text-paprika-600">{ingredients.length} items</p>
            <h2 className="mt-2 font-display text-2xl">Ingredients</h2>
            <ul className="mt-5 divide-y divide-stone-100">
              {ingredients.map((item) => (
                <li key={`${item.ingredient}-${item.measure}`} className="flex justify-between gap-4 py-3 text-sm">
                  <span className="font-semibold text-ink">{item.ingredient}</span>
                  <span className="text-right text-stone-500">{item.measure || "To taste"}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section>
          <p className="eyebrow text-paprika-600">{steps.length} steps</p>
          <h2 className="mt-2 font-display text-3xl">Method</h2>
          <ol className="mt-6 space-y-6">
            {steps.map((step, index) => (
              <li key={`${index}-${step.slice(0, 24)}`} className="grid grid-cols-[2.5rem_1fr] gap-4">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-paprika-600 text-sm font-bold text-white">{index + 1}</span>
                <p className="pt-1 text-[0.95rem] leading-7 text-stone-700">{step}</p>
              </li>
            ))}
          </ol>
          {meal.strSource && (
            <a href={meal.strSource} target="_blank" rel="noopener noreferrer" className="mt-9 inline-block text-sm font-bold text-paprika-700 underline decoration-paprika-300 underline-offset-4">
              View original recipe source ↗
            </a>
          )}
        </section>
      </div>
    </article>
  );
}
