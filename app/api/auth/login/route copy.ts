// /banner/app/api/auth/login/route.ts
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json(
    { ok: false, message: "invalid credentials" },
    { status: 401 },
  );
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const username = String(body?.username || "").trim();
  const password = String(body?.password || "");

  const users = [
    {
      id: "2",
      u: process.env.CRM_DEMO_USER || "",
      p: process.env.CRM_DEMO_PASS || "",
      clientId: "hilook",
    },
    {
      id: "3",
      u: process.env.CRM_TEST_USER || "",
      p: process.env.CRM_TEST_PASS || "",
      clientId: "test-client",
    },
    {
      id: "4",
      u: process.env.CRM_CLIENT_USER01 || "",
      p: process.env.CRM_CLIENT_SECRET01 || "",
      clientId: process.env.CRM_CLIENT_USER01 || "",
    },
    {
      id: "5",
      u: process.env.CRM_CLIENT_USER02 || "",
      p: process.env.CRM_CLIENT_SECRET02 || "",
      clientId: process.env.CRM_CLIENT_USER02 || "",
    },

    // เพิ่มคนที่ 3/4 ได้ตามนี้
    // { id: "4", u: process.env.CRM_REVIEW_USER || "", p: process.env.CRM_REVIEW_PASS || "" },
  ].filter((x) => x.u && x.p);

  const found = users.find((x) => username === x.u && password === x.p);
  if (!found) return unauthorized();

  const res = NextResponse.json({ ok: true });

  res.cookies.set("crm_user_id", found.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  res.cookies.set("crm_username", encodeURIComponent(username), {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  res.cookies.set("crm_client_id", found.clientId, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
