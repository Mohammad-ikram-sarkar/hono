import { Hono } from "hono";
import type { Env } from "../../config/env";
import { validate } from "../../middleware/validation.middleware";
import { rateLimit } from "../../middleware/rateLimit.middleware";
import { authController } from "./auth.controller";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.schema";

const authRoutes = new Hono<{ Bindings: Env; Variables: { validatedBody: unknown } }>();

authRoutes.use("*", rateLimit);

authRoutes.post("/register", validate(registerSchema), (c) =>
  authController.register(c)
);

authRoutes.post("/login", validate(loginSchema), (c) =>
  authController.login(c)
);

authRoutes.post("/refresh", validate(refreshSchema), (c) =>
  authController.refresh(c)
);

authRoutes.post("/logout", validate(refreshSchema), (c) =>
  authController.logout(c)
);

authRoutes.post("/forgot-password", validate(forgotPasswordSchema), (c) =>
  authController.forgotPassword(c)
);

authRoutes.post("/reset-password", validate(resetPasswordSchema), (c) =>
  authController.resetPassword(c)
);

authRoutes.post("/verify-email", validate(verifyEmailSchema), (c) =>
  authController.verifyEmail(c)
);

export { authRoutes };
