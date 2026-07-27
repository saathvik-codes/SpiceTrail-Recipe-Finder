import { RecipeCard } from "@/components/RecipeCard";
import { ResultsHeader } from "@/components/ResultsHeader";
import { searchMeals } from "@/lib/mealdb";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = (await searchParams).q?.trim() ?? "";
  const meals = query ? await searchMeals(query).catch(() => []) : [];

  return (
    <div className="pb-12">
      <ResultsHeader
        eyebrow={`${meals.length} matches from multiple sources`}
        title={query ? `Recipes for “${query}”` : "Search recipes"}
        description="Results are merged from our available recipe libraries and deduplicated by dish name."
      />
      {meals.length > 0 ? (
        <div className="recipe-grid">{meals.map((meal) => <RecipeCard key={meal.idMeal} meal={meal} />)}</div>
      ) : (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-5 py-16 text-center">
          <h2 className="font-display text-3xl">No complete recipe found</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-stone-500">Try a shorter dish name, a regional spelling, or browse a cuisine collection. We do not show incomplete or invented recipes.</p>
        </div>
      )}
    </div>
  );
}
