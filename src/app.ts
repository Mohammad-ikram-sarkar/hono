import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env } from "./config/env";
import { errorHandler } from "./middleware/error.middleware";
import { requestLogger } from "./middleware/logger.middleware";
import { rateLimit } from "./middleware/rateLimit.middleware";
import { authRoutes } from "./modules/auth/auth.routes";
import { userRoutes } from "./modules/user/user.routes";
import type { UserContext } from "./middleware/auth.middleware";

type AppVariables = {
  user: UserContext;
  validatedBody: unknown;
  db: unknown;
};

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

app.use("*", cors());
app.use("*", requestLogger);
app.use("*", rateLimit);

app.onError(errorHandler);

app.route("/api/auth", authRoutes);
app.route("/api/users", userRoutes);

app.get("/api/health", (c) => {
  return c.json({
    success: true,
    message: "API is running",
    data: {
      version: "1.0.0",
      timestamp: new Date().toISOString(),
    },
  });
});

app.notFound((c) => {
  return c.json(
    {
      success: false,
      message: `Route ${c.req.method} ${c.req.path} not found`,
    },
    404
  );
});

export default app;
