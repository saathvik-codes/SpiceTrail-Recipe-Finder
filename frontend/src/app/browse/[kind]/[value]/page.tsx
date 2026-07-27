import { notFound } from "next/navigation";
import { RecipeCard } from "@/components/RecipeCard";
import { ResultsHeader } from "@/components/ResultsHeader";
import { BrowseKind, filterMeals } from "@/lib/mealdb";

const KINDS = new Set<BrowseKind>(["area", "category", "ingredient"]);

export default async function BrowsePage({ params }: { params: Promise<{ kind: string; value: string }> }) {
  const { kind, value: encodedValue } = await params;
  if (!KINDS.has(kind as BrowseKind)) notFound();
  const value = decodeURIComponent(encodedValue);
  const meals = await filterMeals(kind as BrowseKind, value).catch(() => []);
  const label = kind === "area" ? "Cuisine" : kind === "ingredient" ? "Main ingredient" : "Recipe collection";

  return (
    <div className="pb-12">
      <ResultsHeader
        eyebrow={`${label} · ${meals.length} recipes`}
        title={value}
        description={kind === "area" ? `Explore the ${value} selection currently available across our connected recipe libraries.` : `Browse recipes organized around ${value.toLowerCase()}.`}
      />
      {meals.length > 0 ? (
        <div className="recipe-grid">{meals.map((meal) => <RecipeCard key={meal.idMeal} meal={meal} />)}</div>
      ) : (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-16 text-center text-stone-500">No complete recipes are available in this collection yet.</div>
      )}
    </div>
  );
}
