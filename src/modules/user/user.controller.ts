import { Context } from "hono";
import { getDb } from "../../config/database";
import type { Env } from "../../config/env";
import { userService } from "./user.service";
import { sendSuccess } from "../../utils/response";
import type { UserContext } from "../../middleware/auth.middleware";
import { NotFoundError } from "../../utils/errors";

type UserBindings = {
  Bindings: Env;
  Variables: {
    user: UserContext;
    validatedBody: unknown;
  };
};

type AppContext = Context<UserBindings, any, any>;

export const userController = {
  async getProfile(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const user = c.get("user");

    const profile = await userService.getProfile(db, user.userId);
    return sendSuccess(c, profile, "Profile retrieved successfully");
  },

  async updateProfile(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const user = c.get("user");
    const body = c.get("validatedBody") as { name?: string };

    const profile = await userService.updateProfile(db, user.userId, body);
    return sendSuccess(c, profile, "Profile updated successfully");
  },

  async getAllUsers(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);

    const users = await userService.getAllUsers(db);
    return sendSuccess(c, users, "Users retrieved successfully");
  },

  async getUserById(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const id = c.req.param("id");
    if (!id) {
      throw new NotFoundError("User ID is required");
    }

    const user = await userService.getUserById(db, id);
    return sendSuccess(c, user, "User retrieved successfully");
  },

  async deleteUser(c: AppContext): Promise<Response> {
    const db = getDb(c.env.DATABASE_URL);
    const id = c.req.param("id");
    if (!id) {
      throw new NotFoundError("User ID is required");
    }

    await userService.deleteUser(db, id);
    return sendSuccess(c, null, "User deleted successfully");
  },
};
