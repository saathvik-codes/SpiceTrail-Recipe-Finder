"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BrowseKind,
  Category,
  getCatalog,
  getCategories,
  getRandomMeals,
  MealSummary,
} from "@/lib/mealdb";
import { RecipeCard, RecipeCardSkeleton } from "@/components/RecipeCard";

type ViewState = {
  title: string;
  eyebrow: string;
  meals: MealSummary[];
};

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [view, setView] = useState<ViewState>({ title: "Fresh inspiration", eyebrow: "Discover", meals: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDiscovery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [categoryData, areaData, ingredientData, randomMeals] = await Promise.all([
        getCategories(),
        getCatalog("area"),
        getCatalog("ingredient"),
        getRandomMeals(),
      ]);
      setCategories(categoryData);
      setAreas(areaData);
      setIngredients(ingredientData);
      setView({ title: "Fresh inspiration", eyebrow: "Discover", meals: randomMeals });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load recipes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDiscovery();
  }, [loadDiscovery]);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }

  function browse(kind: BrowseKind, value: string) {
    router.push(`/browse/${kind}/${encodeURIComponent(value)}`);
  }

  return (
    <>
      <section className="hero-grid overflow-hidden rounded-[2rem] bg-ink px-5 py-8 text-cream shadow-soft sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div className="relative z-10 max-w-2xl">
          <p className="eyebrow text-saffron-300">Cook beyond borders</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.02] sm:text-5xl lg:text-6xl">
            Find a recipe for the way you want to eat.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-stone-300 sm:text-base">
            Explore a living library of dishes, cuisines, and ingredients from around the world.
          </p>
          <form onSubmit={onSearch} className="mt-7 flex max-w-xl rounded-2xl bg-white p-1.5 shadow-xl">
            <label htmlFor="recipe-search" className="sr-only">Search recipes</label>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-3 w-5 shrink-0 text-stone-400">
              <path d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              id="recipe-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a dish — biryani, ramen, pie…"
              className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-stone-400"
            />
            <button type="submit" disabled={loading} className="rounded-xl bg-paprika-600 px-5 text-sm font-bold text-white transition hover:bg-paprika-700 disabled:opacity-60">
              Search
            </button>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="text-stone-400">Search across multiple recipe libraries.</span>
            <Link href="/browse/area/Indian" className="font-bold text-saffron-300 hover:text-white">Explore Indian recipes →</Link>
          </div>
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-[2rem] border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(320px,0.65fr)] lg:items-center">
          <div>
            <p className="eyebrow text-paprika-600">New community</p>
            <h2 className="mt-2 font-display text-3xl leading-tight text-ink">Food blogs, facts, and cook-along rooms.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600">
              Explore stories behind famous dishes, read quick food facts, and join themed recipe jams with other cooks.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <Link href="/community" className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-paprika-700">
              Open community
            </Link>
            <Link href="/community#facts" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-bold text-stone-700 transition hover:border-paprika-300 hover:text-paprika-700">
              Food facts
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="eyebrow text-paprika-600">Pick a mood</p>
              <h2 className="mt-1 font-display text-2xl text-ink sm:text-3xl">Browse by category</h2>
            </div>
            <span className="hidden text-xs text-stone-500 sm:block">Live recipe collections</span>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.idCategory}
                onClick={() => void browse("category", category.strCategory)}
                className="shrink-0 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-paprika-300 hover:bg-paprika-50 hover:text-paprika-700"
              >
                {category.strCategory}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-2 sm:max-w-xl sm:grid-cols-2">
            <label className="sr-only" htmlFor="cuisine-filter">Browse by cuisine</label>
            <select
              id="cuisine-filter"
              defaultValue=""
              onChange={(event) => event.target.value && void browse("area", event.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700 outline-none focus:border-paprika-600"
            >
              <option value="" disabled>Browse by cuisine</option>
              {areas.map((area) => <option key={area} value={area}>{area}</option>)}
            </select>
            <label className="sr-only" htmlFor="ingredient-filter">Browse by main ingredient</label>
            <select
              id="ingredient-filter"
              defaultValue=""
              onChange={(event) => event.target.value && void browse("ingredient", event.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700 outline-none focus:border-paprika-600"
            >
              <option value="" disabled>Browse by main ingredient</option>
              {ingredients.map((ingredient) => <option key={ingredient} value={ingredient}>{ingredient}</option>)}
            </select>
          </div>
        </section>
      )}

      <section id="recipes" className="scroll-mt-24 py-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-paprika-600">{view.eyebrow}</p>
            <h2 className="mt-1 font-display text-2xl text-ink sm:text-3xl">{view.title}</h2>
          </div>
          {!loading && view.meals.length > 0 && (
            <button onClick={() => void loadDiscovery()} className="text-sm font-bold text-paprika-600 hover:text-paprika-800">
              Surprise me
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error} <button onClick={() => void loadDiscovery()} className="ml-1 font-bold underline">Try again</button>
          </div>
        )}

        {loading ? (
          <div className="recipe-grid">{Array.from({ length: 8 }, (_, index) => <RecipeCardSkeleton key={index} />)}</div>
        ) : view.meals.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-16 text-center">
            <p className="font-display text-2xl text-ink">No matching dishes yet</p>
            <p className="mt-2 text-sm text-stone-500">Try a broader dish name or browse a category.</p>
          </div>
        ) : (
          <div className="recipe-grid">
            {view.meals.map((meal) => <RecipeCard key={meal.idMeal} meal={meal} />)}
          </div>
        )}
      </section>
    </>
  );
}
