// import { NextResponse } from "next/server";

// export const runtime = "nodejs";

// const AUTH_CENTER =
//   process.env.AUTH_CENTER_URL ||
//   process.env.NEXT_PUBLIC_AUTH_CENTER_URL ||
//   "http://localhost:4000";

// // (optional) ถ้าต้องการให้ route นี้รองรับ preflight ด้วย
// export async function OPTIONS() {
//   return new NextResponse(null, {
//     status: 204,
//     headers: {
//       "Access-Control-Allow-Origin": "http://localhost:3000",
//       "Access-Control-Allow-Methods": "POST,OPTIONS",
//       "Access-Control-Allow-Headers": "Authorization, Content-Type",
//     },
//   });
// }

// export async function POST(req: Request) {
//   const auth =
//     req.headers.get("authorization") || req.headers.get("Authorization") || "";

//   // ส่งต่อ body แบบ raw ไปเลย
//   const body = await req.text();

//   const r = await fetch(`${AUTH_CENTER}/api/facebook/connect-page`, {
//     method: "POST",
//     headers: {
//       "content-type": "application/json",
//       authorization: auth,
//       accept: "application/json",
//     },
//     body,
//     cache: "no-store",
//   });

//   const text = await r.text();

//   return new NextResponse(text, {
//     status: r.status,
//     headers: {
//       "Content-Type": r.headers.get("content-type") || "application/json",
//     },
//   });
// }

// /banner/app/api/facebook/connect-page/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

const AUTH_CENTER =
  process.env.AUTH_CENTER_URL ||
  process.env.NEXT_PUBLIC_AUTH_CENTER_URL ||
  "http://localhost:4000";

// (optional) preflight ถ้าคุณเรียกข้าม origin (ส่วนมากไม่ต้อง ถ้าเรียกในโดเมนเดียวกัน)
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function POST(req: Request) {
  // รับ body แบบ raw (json string)
  const cookieStore = await cookies();
  const userId = cookieStore.get("crm_user_id")?.value || "";
  const clientIdFromCookie = cookieStore.get("crm_client_id")?.value || "";
  const body = await req.json().catch(() => ({}));
  const clientId = String(body.client_id || body.clientId || clientIdFromCookie);

  if (!userId) {
    return NextResponse.json(
      { ok: false, message: "not logged in" },
      { status: 401 },
    );
  }

  const r = await fetch(`${AUTH_CENTER}/api/facebook/connect-page`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      ...body,
      user_id: userId,
      client_id: clientId,
    }),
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
