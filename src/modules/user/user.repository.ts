import { eq } from "drizzle-orm";
import type { Database } from "../../config/database";
import { users } from "../../db/schema/users";
import type { UserRow } from "../auth/auth.repository";

function toUserRow(data: typeof users.$inferSelect): UserRow {
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    role: data.role,
    isVerified: data.isVerified,
    emailVerificationToken: data.emailVerificationToken,
    passwordResetToken: data.passwordResetToken,
    passwordResetExpires: data.passwordResetExpires,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export const userRepository = {
  async findById(db: Database, id: string): Promise<UserRow | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    const row = result[0];
    return row ? toUserRow(row) : undefined;
  },

  async findAll(db: Database): Promise<UserRow[]> {
    const result = await db
      .select()
      .from(users)
      .orderBy(users.createdAt);
    return result.map(toUserRow);
  },

  async update(
    db: Database,
    id: string,
    data: Partial<{ name: string; role: string }>
  ): Promise<UserRow | undefined> {
    const result = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    const row = result[0];
    return row ? toUserRow(row) : undefined;
  },

  async delete(db: Database, id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  },
};
