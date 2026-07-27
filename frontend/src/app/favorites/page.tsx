"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FavoriteRecord, listFavorites, removeFavorite } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function FavoritesPage() {
  const { user, loading: sessionLoading } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    listFavorites()
      .then(setFavorites)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load saved recipes."))
      .finally(() => setLoading(false));
  }, [user, sessionLoading, router]);

  async function onRemove(mealId: string) {
    setError(null);
    try {
      await removeFavorite(mealId);
      setFavorites((current) => current.filter((favorite) => favorite.mealId !== mealId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this recipe.");
    }
  }

  if (loading) return <div className="py-16 text-center text-stone-500">Loading saved recipes…</div>;
  if (error && favorites.length === 0) return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>;

  if (favorites.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="eyebrow text-paprika-600">Your collection</p>
        <h1 className="mt-2 font-display text-4xl">Nothing saved yet</h1>
        <p className="mt-3 text-sm text-stone-500">Recipes you save will live here.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">Explore recipes</Link>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <p className="eyebrow mt-4 text-paprika-600">Your collection</p>
      <h1 className="mb-7 mt-2 font-display text-4xl">Saved recipes</h1>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      <div className="recipe-grid">
        {favorites.map((favorite) => (
          <article key={favorite._id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
            <Link href={`/recipe/${favorite.mealId}`} className="block">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image src={favorite.mealThumb} alt="" fill className="object-cover transition hover:scale-[1.03]" />
              </div>
            </Link>
            <div className="flex items-center justify-between gap-2 p-4">
              <h2 className="line-clamp-1 font-display text-lg">{favorite.mealName}</h2>
              <button onClick={() => void onRemove(favorite.mealId)} className="shrink-0 text-xs font-bold text-red-600 hover:underline">Remove</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
