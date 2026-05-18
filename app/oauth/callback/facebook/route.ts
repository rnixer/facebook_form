import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code") || "";
  const packedState = url.searchParams.get("state") || "";

  if (!code || !packedState) {
    return NextResponse.json(
      { ok: false, message: "missing code/state" },
      { status: 400 },
    );
  }

  // ถอด packedState (ที่คุณ encode ตอน authorize)
  let parsed: { state?: string; client_id?: string; redirect_uri?: string };
  try {
    parsed = JSON.parse(Buffer.from(packedState, "base64url").toString("utf8"));
  } catch {
    return NextResponse.json(
      { ok: false, message: "bad state" },
      { status: 400 },
    );
  }

  const redirect_uri = parsed.redirect_uri || "";
  const originalState = parsed.state || "";

  if (!redirect_uri) {
    return NextResponse.json(
      { ok: false, message: "missing redirect_uri in state" },
      { status: 400 },
    );
  }

  // (ขั้นต่อไปค่อยทำ) ตรงนี้คือจุดที่ “ควร” เอา code ไปแลก access_token กับ Facebook
  // แต่ถ้าตอนนี้แค่อยากพิสูจน์ flow: ส่ง code กลับไปให้ client ก่อน

  const next = new URL(redirect_uri);
  next.searchParams.set("code", code);
  if (originalState) next.searchParams.set("state", originalState);

  return NextResponse.redirect(next.toString());
}
