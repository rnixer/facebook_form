import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

const AUTH_CENTER =
  process.env.AUTH_CENTER_URL ||
  process.env.NEXT_PUBLIC_AUTH_CENTER_URL ||
  "http://localhost:4000";

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("crm_user_id")?.value || "";

  if (!userId) {
    return NextResponse.json(
      { ok: false, message: "not logged in" },
      { status: 401 },
    );
  }

  const upstreamUrl = new URL("/api/facebook/pages", AUTH_CENTER);
  upstreamUrl.searchParams.set("user_id", userId);

  const r = await fetch(upstreamUrl.toString(), { cache: "no-store" });

  const text = await r.text();
  return new NextResponse(text, {
    status: r.status,
    headers: {
      "Content-Type": r.headers.get("content-type") || "application/json",
    },
  });
}
