import { NextResponse } from "next/server";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json(
    { ok: false, message: "invalid credentials" },
    { status: 401 },
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || "").trim();
    const password = String(body?.password || "").trim();

    if (!username || !password) {
      return unauthorized();
    }

    const authCenter = process.env.AUTH_CENTER_URL || "http://localhost:4000";

    const r = await fetch(`${authCenter}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });

    const j = await r.json().catch(() => null);

    if (!r.ok || !j?.ok) {
      return NextResponse.json(
        { ok: false, message: j?.message || "login failed" },
        { status: r.status || 401 },
      );
    }

    const userId = String(j?.user?.id || "");
    const resolvedUsername = String(j?.user?.username || "");
    const clientId = String(j?.client?.id || "");

    if (!userId || !resolvedUsername || !clientId) {
      return NextResponse.json(
        { ok: false, message: "invalid auth-center response" },
        { status: 500 },
      );
    }

    const res = NextResponse.json({ ok: true });

    res.cookies.set("crm_user_id", userId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    res.cookies.set("crm_username", encodeURIComponent(resolvedUsername), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    res.cookies.set("crm_client_id", clientId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, message: e?.message || "server error" },
      { status: 500 },
    );
  }
}
