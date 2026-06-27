import { Context, Next } from "hono";
import { verifyAccessToken, type JwtPayload } from "../lib/jwt";
import { ForbiddenError, UnauthorizedError } from "../utils/errors";
import type { Env } from "../config/env";

export interface UserContext {
  userId: string;
  email: string;
  role: string;
}

type AuthVariables = {
  user: UserContext;
};

export async function authenticate(c: Context<{ Bindings: Env; Variables: AuthVariables }>, next: Next) {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing or invalid authorization header");
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    throw new UnauthorizedError("Missing access token");
  }

  const payload: JwtPayload = await verifyAccessToken(
    token,
    c.env.JWT_SECRET
  );

  c.set("user", {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  });

  await next();
}

export function requireRole(...roles: string[]) {
  return async (c: Context<{ Variables: AuthVariables }>, next: Next) => {
    const user: UserContext | undefined = c.get("user");
    if (!user) {
      throw new UnauthorizedError("Authentication required");
    }

    if (!roles.includes(user.role)) {
      throw new ForbiddenError(
        "You do not have permission to access this resource"
      );
    }

    await next();
  };
}
