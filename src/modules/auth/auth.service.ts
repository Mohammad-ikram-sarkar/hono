import type { Database } from "../../config/database";
import { authRepository } from "./auth.repository";
import { hashPassword, verifyPassword } from "../../lib/password";
import { generateSecureToken } from "../../lib/crypto";
import { signAccessToken, signRefreshToken } from "../../lib/jwt";
import { AppError, UnauthorizedError } from "../../utils/errors";
import { TOKEN_EXPIRY } from "../../utils/constants";
import type {
  RegisterInput,
  LoginInput,
  RefreshInput,
  ResetPasswordInput,
  ForgotPasswordInput,
  AuthResponse,
} from "./auth.types";

function toAuthResponse(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
}): AuthResponse["user"] {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
  };
}

export const authService = {
  async register(
    db: Database,
    input: RegisterInput,
    jwtSecret: string,
    jwtRefreshSecret: string
  ): Promise<AuthResponse> {
    const existingUser = await authRepository.findByEmail(db, input.email);
    if (existingUser) {
      throw new AppError("A user with this email already exists", 409);
    }

    const passwordHash = await hashPassword(input.password);
    const emailVerificationToken = generateSecureToken(32);

    const user = await authRepository.create(db, {
      name: input.name,
      email: input.email,
      passwordHash,
      emailVerificationToken,
    });

    const accessToken = await signAccessToken(
      { userId: user.id, email: user.email, role: user.role },
      jwtSecret
    );
    const refreshToken = await signRefreshToken(
      { userId: user.id, email: user.email, role: user.role },
      jwtRefreshSecret
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await authRepository.saveRefreshToken(db, {
      userId: user.id,
      token: refreshToken,
      expiresAt,
    });

    return {
      user: toAuthResponse(user),
      accessToken,
      refreshToken,
    };
  },

  async login(
    db: Database,
    input: LoginInput,
    jwtSecret: string,
    jwtRefreshSecret: string
  ): Promise<AuthResponse> {
    const user = await authRepository.findByEmail(db, input.email);
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isValidPassword = await verifyPassword(
      input.password,
      user.passwordHash
    );
    if (!isValidPassword) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const accessToken = await signAccessToken(
      { userId: user.id, email: user.email, role: user.role },
      jwtSecret
    );
    const refreshToken = await signRefreshToken(
      { userId: user.id, email: user.email, role: user.role },
      jwtRefreshSecret
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await authRepository.saveRefreshToken(db, {
      userId: user.id,
      token: refreshToken,
      expiresAt,
    });

    return {
      user: toAuthResponse(user),
      accessToken,
      refreshToken,
    };
  },

  async refresh(
    db: Database,
    input: RefreshInput,
    jwtSecret: string,
    jwtRefreshSecret: string
  ): Promise<AuthResponse> {
    const storedToken = await authRepository.findRefreshToken(
      db,
      input.refreshToken
    );
    if (!storedToken) {
      throw new UnauthorizedError("Invalid refresh token");
    }

    if (new Date() > storedToken.expiresAt) {
      await authRepository.deleteRefreshToken(db, input.refreshToken);
      throw new UnauthorizedError("Refresh token has expired");
    }

    const user = await authRepository.findById(db, storedToken.userId);
    if (!user) {
      await authRepository.deleteRefreshToken(db, input.refreshToken);
      throw new UnauthorizedError("User not found");
    }

    await authRepository.deleteRefreshToken(db, input.refreshToken);

    const accessToken = await signAccessToken(
      { userId: user.id, email: user.email, role: user.role },
      jwtSecret
    );
    const newRefreshToken = await signRefreshToken(
      { userId: user.id, email: user.email, role: user.role },
      jwtRefreshSecret
    );

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await authRepository.saveRefreshToken(db, {
      userId: user.id,
      token: newRefreshToken,
      expiresAt,
    });

    return {
      user: toAuthResponse(user),
      accessToken,
      refreshToken: newRefreshToken,
    };
  },

  async logout(db: Database, refreshToken: string): Promise<void> {
    await authRepository.deleteRefreshToken(db, refreshToken);
  },

  async forgotPassword(
    db: Database,
    input: ForgotPasswordInput
  ): Promise<void> {
    const user = await authRepository.findByEmail(db, input.email);
    if (!user) {
      return;
    }

    const resetToken = generateSecureToken(32);
    const resetExpires = new Date(
      Date.now() + TOKEN_EXPIRY.PASSWORD_RESET
    );

    await authRepository.setPasswordResetToken(
      db,
      user.id,
      resetToken,
      resetExpires
    );
  },

  async resetPassword(
    db: Database,
    input: ResetPasswordInput
  ): Promise<void> {
    const user = await authRepository.findUserByResetToken(
      db,
      input.token
    );
    if (!user) {
      throw new AppError("Invalid or expired reset token", 400);
    }

    if (
      !user.passwordResetExpires ||
      new Date() > user.passwordResetExpires
    ) {
      throw new AppError("Reset token has expired", 400);
    }

    const passwordHash = await hashPassword(input.newPassword);
    await authRepository.updatePasswordAndClearResetToken(
      db,
      user.id,
      passwordHash
    );

    await authRepository.deleteAllUserRefreshTokens(db, user.id);
  },

  async verifyEmail(db: Database, token: string): Promise<void> {
    const user = await authRepository.findByEmailVerificationToken(db, token);
    if (!user) {
      throw new AppError("Invalid verification token", 400);
    }

    await authRepository.verifyEmail(db, user.id);
  },
};
