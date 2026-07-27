import { z } from "zod";

const email = z.string().trim().email().max(254);
const password = z.string()
  .min(8)
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must be 72 bytes or fewer");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
}).strict();

export const loginSchema = z.object({ email, password }).strict();

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
}).strict();

export const passwordChangeSchema = z.object({
  currentPassword: password,
  newPassword: password,
}).strict().refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different",
  path: ["newPassword"],
});

export const favoriteSchema = z.object({
  mealId: z.string().trim().min(1).max(32),
  mealName: z.string().trim().min(1).max(160),
  mealThumb: z.string().url().max(500).refine((url) => url.startsWith("https://"), "Image URL must use HTTPS"),
}).strict();

export const mealPlanSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD"),
  slot: z.enum(["breakfast", "lunch", "dinner"]),
  mealId: z.string().trim().min(1).max(32),
  mealName: z.string().trim().min(1).max(160),
  mealThumb: z.string().url().max(500).refine((url) => url.startsWith("https://"), "Image URL must use HTTPS"),
}).strict();
