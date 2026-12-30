import { createHash } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "dg_admin_session";
export const ADMIN_EMAIL = "Prettycardi92@gmail.com";

const SALT = "dzifas-glamour-admin-v1";

/** Production must never fall back to the public demo password. */
export function getAdminPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (configured) return configured;
  return process.env.NODE_ENV === "production" ? null : "dzifa-glamour-2026";
}

function expectedToken(): string | null {
  const password = getAdminPassword();
  if (!password) return null;
  return createHash("sha256").update(`${password}::${SALT}`).digest("hex");
}

export function tokenFor(password: string) {
  return createHash("sha256").update(`${password}::${SALT}`).digest("hex");
}

export async function isAuthorized(): Promise<boolean> {
  const expected = expectedToken();
  if (!expected) return false;

  try {
    const store = await cookies();
    const value = store.get(ADMIN_COOKIE)?.value;
    return !!value && value === expected;
  } catch {
    return false;
  }
}

export function buildCookie(password: string) {
  return {
    name: ADMIN_COOKIE,
    value: tokenFor(password),
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
