import { Router } from "express";
import { currentUser, login, logout, register } from "../controllers/authController";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validation/schemas";
import { asyncHandler } from "../middleware/asyncHandler";

const router = Router();

router.post("/register", validate(registerSchema), asyncHandler(register));
router.post("/login", validate(loginSchema), asyncHandler(login));
router.get("/me", requireAuth, asyncHandler(currentUser));
router.post("/logout", logout);

export default router;
