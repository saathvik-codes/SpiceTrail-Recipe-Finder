export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  provider?: "mealdb" | "dummyjson";
}

export interface MealDetail extends MealSummary {
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
  [key: `strIngredient${number}`]: string | undefined;
  [key: `strMeasure${number}`]: string | undefined;
}

export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface CatalogValue {
  strArea?: string;
  strCategory?: string;
  strIngredient?: string;
}

export type BrowseKind = "category" | "area" | "ingredient";

const MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";
const DUMMYJSON_BASE = "https://dummyjson.com";
const REQUEST_TIMEOUT = 10_000;

async function mealDbRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${MEALDB_BASE}/${path}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  });

  if (!response.ok) {
    throw new Error("The recipe library is taking a little longer than usual. Please try again.");
  }

  return response.json() as Promise<T>;
}

interface DummyRecipe {
  id: number;
  name: string;
  ingredients: string[];
  instructions: string[];
  cuisine: string;
  mealType: string[];
  image: string;
  tags: string[];
}

let dummyCatalogCache: DummyRecipe[] | null = null;
let categoryCatalogPromise: Promise<{
  categories: Category[];
  meals: Map<string, MealSummary[]>;
}> | null = null;

async function dummyJsonRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${DUMMYJSON_BASE}/${path}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  });
  if (!response.ok) throw new Error("The extended recipe library is temporarily unavailable.");
  return response.json() as Promise<T>;
}

async function getDummyCatalog(): Promise<DummyRecipe[]> {
  if (dummyCatalogCache) return dummyCatalogCache;
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await dummyJsonRequest<{ recipes: DummyRecipe[] }>("recipes?limit=0");
      dummyCatalogCache = data.recipes;
      return data.recipes;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

function normalizeDummySummary(recipe: DummyRecipe): MealSummary {
  return {
    idMeal: `dj-${recipe.id}`,
    strMeal: recipe.name,
    strMealThumb: recipe.image,
    provider: "dummyjson",
  };
}

function normalizeDummyDetail(recipe: DummyRecipe): MealDetail {
  const detail: MealDetail = {
    ...normalizeDummySummary(recipe),
    strCategory: recipe.mealType?.[0] ?? "Recipe",
    strArea: recipe.cuisine ?? "Global",
    strInstructions: recipe.instructions.join("\n"),
    strTags: recipe.tags?.join(",") ?? null,
    strSource: `https://dummyjson.com/recipes/${recipe.id}`,
  };
  recipe.ingredients.slice(0, 20).forEach((ingredient, index) => {
    detail[`strIngredient${index + 1}`] = ingredient;
    detail[`strMeasure${index + 1}`] = "";
  });
  return detail;
}

function mergeMeals(...groups: MealSummary[][]): MealSummary[] {
  const unique = new Map<string, MealSummary>();
  for (const meal of groups.flat()) {
    const key = meal.strMeal.trim().toLocaleLowerCase();
    if (!unique.has(key)) unique.set(key, meal);
  }
  return [...unique.values()];
}

function getCategoryCatalog() {
  if (categoryCatalogPromise) return categoryCatalogPromise;
  categoryCatalogPromise = (async () => {
    const data = await mealDbRequest<{ categories: Category[] }>("categories.php");
    const results = await Promise.allSettled(
      (data.categories ?? []).map(async (category) => ({
        category,
        meals: (await mealDbRequest<{ meals: MealSummary[] | null }>(
          `filter.php?c=${encodeURIComponent(category.strCategory)}`,
        )).meals ?? [],
      })),
    );
    const categories: Category[] = [];
    const meals = new Map<string, MealSummary[]>();
    for (const result of results) {
      if (result.status !== "fulfilled" || result.value.meals.length < 20) continue;
      categories.push(result.value.category);
      meals.set(result.value.category.strCategory, result.value.meals.slice(0, 50));
    }
    return { categories, meals };
  })();
  return categoryCatalogPromise;
}

export async function searchMeals(query: string): Promise<MealSummary[]> {
  const term = query.trim();
  const [mealDbResult, dummyResult] = await Promise.allSettled([
    mealDbRequest<{ meals: MealSummary[] | null }>(`search.php?s=${encodeURIComponent(term)}`),
    getDummyCatalog(),
  ]);
  const mealDbMeals = mealDbResult.status === "fulfilled" ? mealDbResult.value.meals ?? [] : [];
  const normalizedTerm = term.toLocaleLowerCase();
  const dummyMeals = dummyResult.status === "fulfilled"
    ? dummyResult.value
      .filter((recipe) =>
        recipe.name.toLocaleLowerCase().includes(normalizedTerm)
        || recipe.ingredients.some((ingredient) => ingredient.toLocaleLowerCase().includes(normalizedTerm))
        || recipe.tags.some((tag) => tag.toLocaleLowerCase().includes(normalizedTerm)),
      )
      .map(normalizeDummySummary)
    : [];
  if (mealDbResult.status === "rejected" && dummyResult.status === "rejected") {
    throw new Error("Recipe search is temporarily unavailable. Please try again.");
  }
  return mergeMeals(dummyMeals, mealDbMeals);
}

export async function filterMeals(kind: BrowseKind, value: string): Promise<MealSummary[]> {
  if (kind === "category") {
    return (await getCategoryCatalog()).meals.get(value) ?? [];
  }

  const recipes = await getDummyCatalog();
  const normalizedValue = value.toLocaleLowerCase();
  return recipes
    .filter((recipe) => kind === "area"
      ? recipe.cuisine.toLocaleLowerCase() === normalizedValue
      : recipe.ingredients.some((ingredient) => ingredient.toLocaleLowerCase() === normalizedValue))
    .map(normalizeDummySummary);
}

export async function getMealById(id: string): Promise<MealDetail | null> {
  if (id.startsWith("dj-")) {
    const recipeId = id.slice(3);
    if (!/^\d+$/.test(recipeId)) return null;
    const recipe = (await getDummyCatalog()).find((item) => item.id === Number(recipeId));
    if (!recipe) return null;
    return normalizeDummyDetail(recipe);
  }
  const data = await mealDbRequest<{ meals: MealDetail[] | null }>(
    `lookup.php?i=${encodeURIComponent(id)}`,
  );
  return data.meals?.[0] ?? null;
}

export async function getCategories(): Promise<Category[]> {
  return (await getCategoryCatalog()).categories;
}

export async function getCatalog(kind: BrowseKind): Promise<string[]> {
  const key = kind === "category" ? "c" : kind === "area" ? "a" : "i";
  if (kind === "area" || kind === "ingredient") {
    const recipes = await getDummyCatalog();
    const values = kind === "area"
      ? recipes.map((recipe) => recipe.cuisine)
      : recipes.flatMap((recipe) => recipe.ingredients);
    return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort();
  }
  if (kind === "category") {
    return (await getCategoryCatalog()).categories.map((category) => category.strCategory);
  }
  const data = await mealDbRequest<{ meals: CatalogValue[] | null }>(`list.php?${key}=list`);
  return [...new Set((data.meals ?? [])
    .map((item) => item.strCategory ?? item.strIngredient ?? "")
    .filter(Boolean))].sort();
}

export async function getRandomMeals(count = 8): Promise<MealSummary[]> {
  const [mealDbResults, dummyResult] = await Promise.all([
    Promise.allSettled(Array.from({ length: Math.max(4, count - 2) }, () =>
      mealDbRequest<{ meals: MealDetail[] | null }>("random.php"),
    )),
    Promise.allSettled([getDummyCatalog()]),
  ]);

  const unique = new Map<string, MealSummary>();
  for (const result of mealDbResults) {
    if (result.status === "fulfilled" && result.value.meals?.[0]) {
      const meal = result.value.meals[0];
      unique.set(meal.idMeal, meal);
    }
  }
  if (dummyResult[0]?.status === "fulfilled") {
    const recipes = dummyResult[0].value;
    const start = Math.floor(Math.random() * Math.max(1, recipes.length - 2));
    for (const recipe of recipes.slice(start, start + 2)) {
      const meal = normalizeDummySummary(recipe);
      unique.set(meal.idMeal, meal);
    }
  }
  return [...unique.values()].slice(0, count);
}

export function extractIngredients(meal: MealDetail): { ingredient: string; measure: string }[] {
  const items: { ingredient: string; measure: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient?.trim()) {
      items.push({ ingredient: ingredient.trim(), measure: (measure ?? "").trim() });
    }
  }
  return items;
}

export function getInstructionSteps(instructions: string): string[] {
  return instructions
    .split(/\r?\n|(?<=\.)\s+(?=[A-Z])/)
    .map((step) => step.replace(/^\s*(?:step\s*)?\d+[.):\-]?\s*/i, "").trim())
    .filter((step) => step.length > 2);
}
