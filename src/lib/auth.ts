import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single-password admin auth with an HMAC-signed, httpOnly session cookie.
 * Adequate for a small staff team; replace with your identity provider
 * (SSO, Auth.js, etc.) if you need per-user accounts or audit trails.
 */

const COOKIE = "admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 8;
const isProd = process.env.NODE_ENV === "production";
export const DEV_PASSWORD = "admin";

export function authConfig() {
  const password = process.env.ADMIN_PASSWORD || (isProd ? "" : DEV_PASSWORD);
  const secret = process.env.SESSION_SECRET || (isProd ? "" : "dev-only-session-secret");
  return {
    password,
    secret,
    configured: Boolean(password && secret),
    usingDevDefaults: !isProd && !process.env.ADMIN_PASSWORD,
  };
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(candidate: string): boolean {
  const { password, configured } = authConfig();
  return configured && safeEqual(candidate, password);
}

export async function createSession(): Promise<void> {
  const { secret } = authConfig();
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
  const jar = await cookies();
  jar.set(COOKIE, `${expires}.${sign(expires, secret)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const { secret, configured } = authConfig();
  if (!configured) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires, secret));
}

/** Call at the top of every admin page, server action and admin API route. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAuthenticated())) redirect("/admin/login");
}
