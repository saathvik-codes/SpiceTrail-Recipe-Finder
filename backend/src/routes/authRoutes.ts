import { Router } from "express";
import { changePassword, currentUser, login, logout, register, updateProfile } from "../controllers/authController";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { loginSchema, passwordChangeSchema, profileSchema, registerSchema } from "../validation/schemas";
import { asyncHandler } from "../middleware/asyncHandler";
import {
  authenticationOptions,
  registrationOptions,
  verifyAuthentication,
  verifyRegistration,
} from "../controllers/passkeyController";

const router = Router();

router.post("/register", validate(registerSchema), asyncHandler(register));
router.post("/login", validate(loginSchema), asyncHandler(login));
router.get("/me", requireAuth, asyncHandler(currentUser));
router.patch("/profile", requireAuth, validate(profileSchema), asyncHandler(updateProfile));
router.put("/password", requireAuth, validate(passwordChangeSchema), asyncHandler(changePassword));
router.post("/logout", logout);
router.post("/passkeys/register/options", requireAuth, asyncHandler(registrationOptions));
router.post("/passkeys/register/verify", requireAuth, asyncHandler(verifyRegistration));
router.post("/passkeys/login/options", asyncHandler(authenticationOptions));
router.post("/passkeys/login/verify", asyncHandler(verifyAuthentication));

export default router;
