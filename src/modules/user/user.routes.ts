import { Hono } from "hono";
import type { Env } from "../../config/env";
import { authenticate, requireRole } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validation.middleware";
import { userController } from "./user.controller";
import { updateUserSchema } from "./user.schema";
import type { UserContext } from "../../middleware/auth.middleware";

type UserBindings = {
  Bindings: Env;
  Variables: {
    user: UserContext;
    validatedBody: unknown;
  };
};

const userRoutes = new Hono<UserBindings>();

userRoutes.use("*", authenticate);

userRoutes.get("/me", (c) => userController.getProfile(c));

userRoutes.put("/me", validate(updateUserSchema), (c) =>
  userController.updateProfile(c)
);

userRoutes.get("/", requireRole("admin"), (c) =>
  userController.getAllUsers(c)
);

userRoutes.get("/:id", requireRole("admin"), (c) =>
  userController.getUserById(c)
);

userRoutes.delete("/:id", requireRole("admin"), (c) =>
  userController.deleteUser(c)
);

export { userRoutes };
