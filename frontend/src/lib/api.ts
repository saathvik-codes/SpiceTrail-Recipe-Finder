const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface FavoriteRecord {
  _id: string;
  mealId: string;
  mealName: string;
  mealThumb: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(10_000),
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message ?? "Request failed");
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export function register(name: string, email: string, password: string) {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email: string, password: string) {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getCurrentUser() {
  return request<AuthResponse>("/auth/me");
}

export function getPasskeyLoginOptions() {
  return request<{ challengeId: string; options: any }>("/auth/passkeys/login/options", { method: "POST" });
}

export function verifyPasskeyLogin(challengeId: string, response: any) {
  return request<AuthResponse>("/auth/passkeys/login/verify", {
    method: "POST",
    body: JSON.stringify({ challengeId, response }),
  });
}

export function getPasskeyRegistrationOptions() {
  return request<{ challengeId: string; options: any }>("/auth/passkeys/register/options", { method: "POST" });
}

export function verifyPasskeyRegistration(challengeId: string, response: any) {
  return request<{ verified: true }>("/auth/passkeys/register/verify", {
    method: "POST",
    body: JSON.stringify({ challengeId, response }),
  });
}

export type MealSlot = "breakfast" | "lunch" | "dinner";

export interface MealPlanRecord {
  _id: string;
  date: string;
  slot: MealSlot;
  mealId: string;
  mealName: string;
  mealThumb: string;
}

export function logout() {
  return request<void>("/auth/logout", { method: "POST" });
}

export function updateProfile(name: string) {
  return request<AuthResponse>("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return request<void>("/auth/password", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function listFavorites() {
  return request<FavoriteRecord[]>("/favorites");
}

export function addFavorite(meal: { mealId: string; mealName: string; mealThumb: string }) {
  return request<FavoriteRecord>("/favorites", {
    method: "POST",
    body: JSON.stringify(meal),
  });
}

export function removeFavorite(mealId: string) {
  return request<void>(`/favorites/${mealId}`, {
    method: "DELETE",
  });
}

export function listMealPlan(from: string, to: string) {
  return request<MealPlanRecord[]>(`/meal-plan?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
}

export function saveMealPlan(plan: Omit<MealPlanRecord, "_id">) {
  return request<MealPlanRecord>("/meal-plan", {
    method: "PUT",
    body: JSON.stringify(plan),
  });
}

export function removeMealPlan(date: string, slot: MealSlot) {
  return request<void>(`/meal-plan/${encodeURIComponent(date)}/${slot}`, { method: "DELETE" });
}
