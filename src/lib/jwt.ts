import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { createError } from "../utils/errors";

export interface JwtPayload extends JWTPayload {
  userId: string;
  email: string;
  role: string;
}

function getSecret(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export async function signAccessToken(
  payload: Omit<JwtPayload, "iat" | "exp">,
  secret: string
): Promise<string> {
  return new SignJWT({ ...payload } as unknown as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getSecret(secret));
}

export async function signRefreshToken(
  payload: Omit<JwtPayload, "iat" | "exp">,
  secret: string
): Promise<string> {
  return new SignJWT({ ...payload } as unknown as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret(secret));
}

export async function verifyAccessToken(
  token: string,
  secret: string
): Promise<JwtPayload> {
  try {
    const { payload } = await jwtVerify(token, getSecret(secret));
    return payload as unknown as JwtPayload;
  } catch {
    throw createError("Unauthorized", "Invalid or expired access token", 401);
  }
}

export async function verifyRefreshToken(
  token: string,
  secret: string
): Promise<JwtPayload> {
  try {
    const { payload } = await jwtVerify(token, getSecret(secret));
    return payload as unknown as JwtPayload;
  } catch {
    throw createError("Unauthorized", "Invalid or expired refresh token", 401);
  }
}
