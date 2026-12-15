import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE_NAME = "admin_token";
export const JWT_ISSUER = "deflores-atelier";
export const JWT_AUDIENCE = "deflores-admin-panel";

export interface AdminSessionPayload {
  email: string;
  role: "super_admin" | "admin";
  tokenVersion: number;
}

const globalForJwt = globalThis as unknown as {
  devJwtSecret?: Uint8Array;
};

export function getJwtSecret(): Uint8Array {
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return new TextEncoder().encode(envSecret.trim());
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is required in production.");
  }
  if (!globalForJwt.devJwtSecret) {
    const random = new Uint8Array(32);
    crypto.getRandomValues(random);
    globalForJwt.devJwtSecret = random;
  }
  return globalForJwt.devJwtSecret;
}

export async function signSessionToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    tokenVersion: payload.tokenVersion,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime("24h")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<AdminSessionPayload> {
  const { payload } = await jwtVerify(token, getJwtSecret(), {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (
    typeof payload.email !== "string" ||
    (payload.role !== "super_admin" && payload.role !== "admin") ||
    typeof payload.tokenVersion !== "number"
  ) {
    throw new Error("Invalid session payload");
  }

  return {
    email: payload.email,
    role: payload.role,
    tokenVersion: payload.tokenVersion,
  };
}
