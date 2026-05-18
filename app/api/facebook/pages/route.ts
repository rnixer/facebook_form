import { NextResponse } from "next/server";

export const runtime = "nodejs";

const AUTH_CENTER =
  process.env.AUTH_CENTER_URL ||
  process.env.NEXT_PUBLIC_AUTH_CENTER_URL ||
  "http://localhost:4000";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = url.searchParams.get("user_id") || "";

  const r = await fetch(
    `${AUTH_CENTER}/api/facebook/pages?user_id=${encodeURIComponent(userId)}`,
    {
      cache: "no-store",
    },
  );

  const text = await r.text();
  return new NextResponse(text, {
    status: r.status,
    headers: {
      "Content-Type": r.headers.get("content-type") || "application/json",
    },
  });
}
