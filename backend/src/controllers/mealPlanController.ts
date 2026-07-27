import crypto from "crypto";
import { Response } from "express";
import { db } from "../config/db";
import { AuthRequest } from "../middleware/auth";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLOTS = new Set(["breakfast", "lunch", "dinner"]);
const columns = `id AS "_id", plan_date AS "date", slot, meal_id AS "mealId", meal_name AS "mealName", meal_thumb AS "mealThumb"`;

function normalizePlan(row: any) {
  return {
    ...row,
    date: row.date instanceof Date ? row.date.toISOString().slice(0, 10) : String(row.date).slice(0, 10),
  };
}

export async function listMealPlan(req: AuthRequest, res: Response) {
  const from = typeof req.query.from === "string" ? req.query.from : "";
  const to = typeof req.query.to === "string" ? req.query.to : "";
  if (!ISO_DATE.test(from) || !ISO_DATE.test(to) || from > to) {
    return res.status(400).json({ message: "A valid date range is required" });
  }
  const result = await db().query(
    `SELECT ${columns} FROM meal_plans
     WHERE user_id = $1 AND plan_date BETWEEN $2 AND $3 ORDER BY plan_date, slot`,
    [req.userId, from, to],
  );
  return res.json(result.rows.map(normalizePlan));
}

export async function upsertMealPlan(req: AuthRequest, res: Response) {
  const { date, slot, mealId, mealName, mealThumb } = req.body;
  const result = await db().query(
    `INSERT INTO meal_plans (id, user_id, plan_date, slot, meal_id, meal_name, meal_thumb)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (user_id, plan_date, slot) DO UPDATE SET
       meal_id = EXCLUDED.meal_id, meal_name = EXCLUDED.meal_name,
       meal_thumb = EXCLUDED.meal_thumb, updated_at = NOW()
     RETURNING ${columns}`,
    [crypto.randomUUID(), req.userId, date, slot, mealId, mealName, mealThumb],
  );
  return res.status(200).json(normalizePlan(result.rows[0]));
}

export async function removeMealPlan(req: AuthRequest, res: Response) {
  const { date, slot } = req.params;
  if (!ISO_DATE.test(date) || !SLOTS.has(slot)) return res.status(400).json({ message: "Invalid plan slot" });
  const result = await db().query(
    "DELETE FROM meal_plans WHERE user_id = $1 AND plan_date = $2 AND slot = $3",
    [req.userId, date, slot],
  );
  if (result.rowCount === 0) return res.status(404).json({ message: "Planned meal not found" });
  return res.status(204).send();
}
