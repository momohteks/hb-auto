import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "hbauto_admin_session";

function getSecret() {
  return process.env.SESSION_SECRET || "dev-hbauto-secret-change-in-production";
}

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "changeme-hbauto",
  };
}

export function signToken(username: string) {
  const payload = `${username}.${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [username, ts, sig] = parts;
  const payload = `${username}.${ts}`;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function isAdminAuthenticated(): boolean {
  const token = cookies().get(COOKIE_NAME)?.value;
  return verifyToken(token);
}

export function setAdminSessionCookie(username: string) {
  const token = signToken(username);
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminSessionCookie() {
  cookies().delete(COOKIE_NAME);
}
