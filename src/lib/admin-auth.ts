import { createHash } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "dg_admin_session";
export const ADMIN_EMAIL = "Prettycardi92@gmail.com";

const SALT = "dzifas-glamour-admin-v1";

function expectedToken() {
  const password = process.env.ADMIN_PASSWORD || "dzifa-glamour-2026";
  return createHash("sha256").update(`${password}::${SALT}`).digest("hex");
}

export function tokenFor(password: string) {
  return createHash("sha256").update(`${password}::${SALT}`).digest("hex");
}

export async function isAuthorized(): Promise<boolean> {
  try {
    const store = await cookies();
    const value = store.get(ADMIN_COOKIE)?.value;
    return !!value && value === expectedToken();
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
