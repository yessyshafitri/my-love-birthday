import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type Role = "admin" | "user";
const COOKIE = "bday_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET wajib diisi (min. 32 karakter)");
  return new TextEncoder().encode(value);
}

const sha = (value: string) => createHash("sha256").update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

export function checkCredentials(username: string, password: string): Role | null {
  const accounts = [
    { role: "admin" as const, username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD },
    { role: "user" as const, username: process.env.USER_USERNAME, password: process.env.USER_PASSWORD },
  ];
  for (const account of accounts) {
    if (!account.username || !account.password) continue;
    if (same(username, account.username.toLowerCase()) && same(password, account.password)) return account.role;
  }
  return null;
}

export async function createSession(role: Role) {
  const token = await new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getRole(): Promise<Role | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const key = secret();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.role === "admin" || payload.role === "user" ? payload.role : null;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  if ((await getRole()) !== "admin") throw new Error("Hanya admin yang boleh mengubah data");
}
