import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { addFavorite, listFavorites, removeFavorite } from "../controllers/favoriteController";
import { validate } from "../middleware/validate";
import { favoriteSchema } from "../validation/schemas";
import { asyncHandler } from "../middleware/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(listFavorites));
router.post("/", validate(favoriteSchema), asyncHandler(addFavorite));
router.delete("/:mealId", asyncHandler(removeFavorite));

export default router;
