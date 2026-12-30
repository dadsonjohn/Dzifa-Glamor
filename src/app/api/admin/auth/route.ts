import { NextResponse } from "next/server";
import { ADMIN_EMAIL, buildCookie } from "@/lib/admin-auth";
import { ADMIN_COOKIE } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { password } = ((await req.json().catch(() => ({}))) ?? {}) as {
    password?: string;
  };
  const expected = process.env.ADMIN_PASSWORD || "dzifa-glamour-2026";

  if (!password || password !== expected) {
    return NextResponse.json(
      { error: "Incorrect key. This boutique is owner-only." },
      { status: 401 },
    );
  }

  const res = NextResponse.json({ ok: true, owner: ADMIN_EMAIL });
  const cookie = buildCookie(password);
  res.cookies.set({ ...cookie, maxAge: 60 * 60 * 24 * 7 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ name: ADMIN_COOKIE, value: "", path: "/", maxAge: 0 });
  return res;
}
