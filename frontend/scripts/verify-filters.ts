import { type BrowseKind, filterMeals, getCatalog } from "../src/lib/mealdb.ts";

async function verifyKind(kind: BrowseKind) {
  const values = await getCatalog(kind);
  const failures: string[] = [];

  for (const value of values) {
    try {
      const meals = await filterMeals(kind, value);
      if (meals.length === 0) failures.push(`${value}: zero results`);
      if (kind === "category" && (meals.length < 20 || meals.length > 50)) {
        failures.push(`${value}: expected 20–50 results, received ${meals.length}`);
      }
    } catch (error) {
      failures.push(`${value}: ${error instanceof Error ? error.message : "request failed"}`);
    }
  }

  return { kind, checked: values.length, failures };
}

async function main() {
  const results = [];
  for (const kind of ["category", "area", "ingredient"] as BrowseKind[]) {
    results.push(await verifyKind(kind));
  }

  for (const result of results) {
    console.log(`${result.kind}: ${result.checked} checked, ${result.failures.length} failed`);
    for (const failure of result.failures) console.log(`  - ${failure}`);
  }

  if (results.some((result) => result.failures.length > 0)) {
    process.exitCode = 1;
    return;
  }

  const baseUrl = process.env.FILTER_APP_URL ?? "http://localhost:3000";
  const routeTasks = (
    await Promise.all(
      (["category", "area", "ingredient"] as BrowseKind[]).map(async (kind) =>
        (await getCatalog(kind)).map((value) => ({
          value,
          url: `${baseUrl}/browse/${kind}/${encodeURIComponent(value)}`,
        })),
      ),
    )
  ).flat();
  const routeFailures: string[] = [];

  for (let index = 0; index < routeTasks.length; index += 8) {
    const batch = routeTasks.slice(index, index + 8);
    await Promise.all(batch.map(async ({ value, url }) => {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        const html = await response.text();
        if (!response.ok || html.includes(">0 recipes<") || html.includes('"children":"0 recipes"')) {
          routeFailures.push(`${value}: HTTP ${response.status}`);
        }
      } catch (error) {
        routeFailures.push(`${value}: ${error instanceof Error ? error.message : "route failed"}`);
      }
    }));
  }

  console.log(`routes: ${routeTasks.length} checked, ${routeFailures.length} failed`);
  for (const failure of routeFailures) console.log(`  - ${failure}`);
  if (routeFailures.length > 0) process.exitCode = 1;
}

void main();
