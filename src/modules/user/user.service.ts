import type { Database } from "../../config/database";
import { userRepository } from "./user.repository";
import { NotFoundError } from "../../utils/errors";

export interface UserPublicProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function toPublicProfile(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}): UserPublicProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export const userService = {
  async getProfile(
    db: Database,
    userId: string
  ): Promise<UserPublicProfile> {
    const user = await userRepository.findById(db, userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return toPublicProfile(user);
  },

  async updateProfile(
    db: Database,
    userId: string,
    data: { name?: string }
  ): Promise<UserPublicProfile> {
    const user = await userRepository.findById(db, userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    const updated = await userRepository.update(db, userId, data);
    if (!updated) {
      throw new NotFoundError("User not found");
    }

    return toPublicProfile(updated);
  },

  async getAllUsers(
    db: Database
  ): Promise<UserPublicProfile[]> {
    const users = await userRepository.findAll(db);
    return users.map(toPublicProfile);
  },

  async getUserById(
    db: Database,
    id: string
  ): Promise<UserPublicProfile> {
    const user = await userRepository.findById(db, id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return toPublicProfile(user);
  },

  async deleteUser(
    db: Database,
    id: string
  ): Promise<void> {
    const user = await userRepository.findById(db, id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    await userRepository.delete(db, id);
  },
};
