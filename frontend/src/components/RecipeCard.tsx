import Image from "next/image";
import Link from "next/link";
import { MealSummary } from "@/lib/mealdb";

export function RecipeCard({ meal }: { meal: MealSummary }) {
  return (
    <Link href={`/recipe/${meal.idMeal}`} className="group block">
      <article>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-200">
          <Image
            src={meal.strMealThumb}
            alt=""
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-paprika-600 opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="w-4"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>
        <h3 className="mt-3 line-clamp-2 font-display text-lg leading-tight text-ink transition group-hover:text-paprika-700">
          {meal.strMeal}
        </h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-stone-400">View recipe</p>
      </article>
    </Link>
  );
}

export function RecipeCardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[4/3] rounded-2xl bg-stone-200" />
      <div className="mt-3 h-5 w-4/5 rounded bg-stone-200" />
      <div className="mt-2 h-3 w-1/3 rounded bg-stone-100" />
    </div>
  );
}
