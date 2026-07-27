import { Router } from "express";
import { listMealPlan, removeMealPlan, upsertMealPlan } from "../controllers/mealPlanController";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { mealPlanSchema } from "../validation/schemas";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(listMealPlan));
router.put("/", validate(mealPlanSchema), asyncHandler(upsertMealPlan));
router.delete("/:date/:slot", asyncHandler(removeMealPlan));

export default router;
