import { eq } from "drizzle-orm";
import type { Database } from "../../config/database";
import { users } from "../../db/schema/users";
import { refreshTokens } from "../../db/schema/refreshTokens";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  isVerified: boolean;
  emailVerificationToken: string | null;
  passwordResetToken: string | null;
  passwordResetExpires: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RefreshTokenRow {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

export const authRepository = {
  async findByEmail(
    db: Database,
    email: string
  ): Promise<UserRow | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result[0];
  },

  async findById(db: Database, id: string): Promise<UserRow | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return result[0];
  },

  async create(
    db: Database,
    data: {
      name: string;
      email: string;
      passwordHash: string;
      emailVerificationToken?: string;
    }
  ): Promise<UserRow> {
    const result = await db
      .insert(users)
      .values({
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        emailVerificationToken: data.emailVerificationToken ?? null,
      })
      .returning();
    return result[0]!;
  },

  async updatePassword(
    db: Database,
    userId: string,
    passwordHash: string
  ): Promise<void> {
    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));
  },

  async setEmailVerificationToken(
    db: Database,
    userId: string,
    token: string | null
  ): Promise<void> {
    await db
      .update(users)
      .set({ emailVerificationToken: token, updatedAt: new Date() })
      .where(eq(users.id, userId));
  },

  async findByEmailVerificationToken(
    db: Database,
    token: string
  ): Promise<UserRow | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.emailVerificationToken, token))
      .limit(1);
    return result[0];
  },

  async verifyEmail(db: Database, userId: string): Promise<void> {
    await db
      .update(users)
      .set({
        isVerified: true,
        emailVerificationToken: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  },

  async setPasswordResetToken(
    db: Database,
    userId: string,
    token: string | null,
    expires: Date | null
  ): Promise<void> {
    await db
      .update(users)
      .set({
        passwordResetToken: token,
        passwordResetExpires: expires,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  },

  async findUserByResetToken(
    db: Database,
    token: string
  ): Promise<UserRow | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.passwordResetToken, token))
      .limit(1);
    return result[0];
  },

  async updatePasswordAndClearResetToken(
    db: Database,
    userId: string,
    passwordHash: string
  ): Promise<void> {
    await db
      .update(users)
      .set({
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  },

  async saveRefreshToken(
    db: Database,
    data: {
      userId: string;
      token: string;
      expiresAt: Date;
    }
  ): Promise<void> {
    await db.insert(refreshTokens).values({
      userId: data.userId,
      token: data.token,
      expiresAt: data.expiresAt,
    });
  },

  async findRefreshToken(
    db: Database,
    token: string
  ): Promise<RefreshTokenRow | undefined> {
    const result = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.token, token))
      .limit(1);
    return result[0];
  },

  async deleteRefreshToken(db: Database, token: string): Promise<void> {
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.token, token));
  },

  async deleteAllUserRefreshTokens(
    db: Database,
    userId: string
  ): Promise<void> {
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.userId, userId));
  },
};
