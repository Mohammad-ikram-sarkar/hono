import { Context } from "hono";
import { getDb } from "../../config/database";
import type { Env } from "../../config/env";
import { authService } from "./auth.service";
import { sendSuccess } from "../../utils/response";
import type {
  RegisterInput,
  LoginInput,
  RefreshInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "./auth.types";

type AuthBindings = {
  Bindings: Env;
  Variables: {
    validatedBody: unknown;
  };
};

type AppContext = Context<AuthBindings, any, any>;

export const authController = {
  async register(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as RegisterInput;

    const result = await authService.register(
      db,
      body,
      c.env.JWT_SECRET,
      c.env.JWT_REFRESH_SECRET
    );

    return sendSuccess(c, result, "Registration successful", 201);
  },

  async login(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as LoginInput;

    const result = await authService.login(
      db,
      body,
      c.env.JWT_SECRET,
      c.env.JWT_REFRESH_SECRET
    );

    return sendSuccess(c, result, "Login successful");
  },

  async refresh(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as RefreshInput;

    const result = await authService.refresh(
      db,
      body,
      c.env.JWT_SECRET,
      c.env.JWT_REFRESH_SECRET
    );

    return sendSuccess(c, result, "Token refreshed successfully");
  },

  async logout(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as RefreshInput;

    await authService.logout(db, body.refreshToken);

    return sendSuccess(c, null, "Logout successful");
  },

  async forgotPassword(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as ForgotPasswordInput;

    await authService.forgotPassword(db, body);

    return sendSuccess(
      c,
      null,
      "If an account with that email exists, a password reset link has been sent"
    );
  },

  async resetPassword(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as ResetPasswordInput;

    await authService.resetPassword(db, body);

    return sendSuccess(c, null, "Password reset successful");
  },

  async verifyEmail(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const body = c.get("validatedBody") as VerifyEmailInput;

    await authService.verifyEmail(db, body.token);

    return sendSuccess(c, null, "Email verified successfully");
  },
};
