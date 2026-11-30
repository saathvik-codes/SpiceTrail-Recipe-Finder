import crypto from "crypto";
import { Response } from "express";
import { db } from "../config/db";
import { AuthRequest } from "../middleware/auth";

const favoriteColumns = `id AS "_id", meal_id AS "mealId", meal_name AS "mealName", meal_thumb AS "mealThumb"`;

export async function listFavorites(req: AuthRequest, res: Response) {
  const result = await db().query(
    `SELECT ${favoriteColumns} FROM favorites WHERE user_id = $1 ORDER BY created_at DESC`,
    [req.userId],
  );
  return res.json(result.rows);
}

export async function addFavorite(req: AuthRequest, res: Response) {
  const { mealId, mealName, mealThumb } = req.body;
  try {
    const result = await db().query(
      `INSERT INTO favorites (id, user_id, meal_id, meal_name, meal_thumb)
       VALUES ($1, $2, $3, $4, $5) RETURNING ${favoriteColumns}`,
      [crypto.randomUUID(), req.userId, mealId, mealName, mealThumb],
    );
    return res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err?.code === "23505" || err?.code === "ER_DUP_ENTRY" || /unique|duplicate/i.test(err?.message ?? "")) {
      return res.status(409).json({ message: "Recipe already in favorites" });
    }
    throw err;
  }
}

export async function removeFavorite(req: AuthRequest, res: Response) {
  const result = await db().query(
    "DELETE FROM favorites WHERE user_id = $1 AND meal_id = $2",
    [req.userId, req.params.mealId],
  );
  if (result.rowCount === 0) return res.status(404).json({ message: "Favorite not found" });
  return res.status(204).send();
}
