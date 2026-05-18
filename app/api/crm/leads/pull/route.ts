import { NextResponse } from "next/server";

export const runtime = "nodejs";

const AUTH_CENTER =
  process.env.AUTH_CENTER_URL ||
  process.env.NEXT_PUBLIC_AUTH_CENTER_URL ||
  "http://localhost:4000";

export async function GET(req: Request) {
  const url = new URL(req.url);

  const user_id = url.searchParams.get("user_id") || "";
  const client_id = url.searchParams.get("client_id") || "";
  const limit = url.searchParams.get("limit") || "25";

  const auth =
    req.headers.get("authorization") || req.headers.get("Authorization") || "";

  const target =
    `${AUTH_CENTER}/api/crm/leads/pull` +
    `?user_id=${encodeURIComponent(user_id)}` +
    `&client_id=${encodeURIComponent(client_id)}` +
    `&limit=${encodeURIComponent(limit)}`;

  const r = await fetch(target, {
    method: "GET",
    headers: {
      authorization: auth,
      accept: "application/json",
    },
    cache: "no-store",
  });

  const text = await r.text();
  return new NextResponse(text, {
    status: r.status,
    headers: {
      "Content-Type": r.headers.get("content-type") || "application/json",
    },
  });
}
