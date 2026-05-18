import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

const AUTH_CENTER =
  process.env.AUTH_CENTER_URL ||
  process.env.NEXT_PUBLIC_AUTH_CENTER_URL ||
  "http://localhost:4000";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const take = url.searchParams.get("take") || "50";
  const clientId = url.searchParams.get("client_id");

  // ✅ Next.js ใหม่ cookies() เป็น Promise
  const cookieStore = await cookies();
  const userId = cookieStore.get("crm_user_id")?.value || "";

  if (!userId) {
    return NextResponse.json(
      { ok: false, message: "not logged in" },
      { status: 401 },
    );
  }

  const target =
    `${AUTH_CENTER}/api/crm/leads/list` +
    `?take=${encodeURIComponent(take)}` +
    `&user_id=${encodeURIComponent(userId)}` +
    `&client_id=${encodeURIComponent(clientId)}`;

  const r = await fetch(target, { cache: "no-store" });
  const text = await r.text();

  return new NextResponse(text, {
    status: r.status,
    headers: {
      "Content-Type": r.headers.get("content-type") || "application/json",
    },
  });
}
