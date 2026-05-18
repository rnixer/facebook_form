import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  const cookieStore = await cookies();

  const userId = cookieStore.get("crm_user_id")?.value || "";
  const username = cookieStore.get("crm_username")?.value || "";
  const clientId = cookieStore.get("crm_client_id")?.value || "";

  if (!userId) {
    return NextResponse.json(
      { ok: false, message: "not logged in" },
      { status: 401 },
    );
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: userId,
      username: decodeURIComponent(username || ""),
    },
    client: {
      id: clientId,
    },
  });
}
