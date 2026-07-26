import { z } from "zod";

const email = z.string().trim().email().max(254);
const password = z.string().min(8).max(128);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
}).strict();

export const loginSchema = z.object({ email, password }).strict();

export const favoriteSchema = z.object({
  mealId: z.string().trim().min(1).max(32),
  mealName: z.string().trim().min(1).max(160),
  mealThumb: z.string().url().max(500).refine((url) => url.startsWith("https://"), "Image URL must use HTTPS"),
}).strict();
