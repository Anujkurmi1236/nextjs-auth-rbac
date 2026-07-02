import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import { HttpError } from "./apiResponse";
import type { JwtPayload, Role } from "@/types";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
export const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "auth_token";

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined. Add it to your .env file.");
}

// --- Password hashing -------------------------------------------------

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

// --- JWT ----------------------------------------------------------------

export function signToken(payload: JwtPayload): string {
  const options: jwt.SignOptions = { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] };
  return jwt.sign(payload, JWT_SECRET as string, options);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET as string) as JwtPayload;
}

// --- Cookie options -------------------------------------------------------

/**
 * httpOnly means client-side JS can never read the token (mitigates XSS
 * token theft). sameSite=lax stops it being sent on cross-site requests
 * (mitigates CSRF for state-changing requests). secure is only enabled in
 * production because it requires HTTPS - localhost over http would silently
 * drop the cookie otherwise.
 */
export function authCookieOptions() {
  const maxAgeSeconds = parseDurationToSeconds(JWT_EXPIRES_IN);
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

function parseDurationToSeconds(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration.trim());
  if (!match) return 60 * 60 * 24 * 7; // default 7 days
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24,
  };
  return value * multipliers[unit];
}

// --- Route guards ---------------------------------------------------------

/**
 * Extracts and verifies the JWT from the request's cookies, throwing a
 * 401 HttpError if it's missing or invalid. Use at the top of any
 * protected route handler.
 */
export function requireAuth(req: NextRequest): JwtPayload {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    throw new HttpError("Authentication required", 401);
  }

  try {
    return verifyToken(token);
  } catch {
    throw new HttpError("Invalid or expired session, please log in again", 401);
  }
}

/**
 * Same as requireAuth, but also asserts the user's role is one of the
 * allowed roles. Throws 403 if authenticated but not authorized.
 */
export function requireRole(req: NextRequest, allowed: Role[]): JwtPayload {
  const user = requireAuth(req);
  if (!allowed.includes(user.role)) {
    throw new HttpError(
      "You do not have permission to perform this action",
      403
    );
  }
  return user;
}
