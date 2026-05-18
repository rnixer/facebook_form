"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AuthCallbackPage() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const code = params.get("code");
    const state = params.get("state");

    if (!code || !state) {
      router.replace("/");
      return;
    }

    let clientId = "";
    let returnTo = "/";

    try {
      const parsed = JSON.parse(atob(state));
      clientId = parsed.clientId;
      returnTo = parsed.returnTo;
      localStorage.setItem("client_id", clientId);
    } catch {
      router.replace("/");
      return;
    }

    (async () => {
      const r = await fetch("/api/auth/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          client_id: clientId,
        }),
      });

      if (!r.ok) {
        router.replace("/");
        return;
      }

      const j = await r.json();

      // 🔥 เก็บ token + user ไว้ใน localStorage
      localStorage.setItem("access_token", j.access_token);
      localStorage.setItem("user", JSON.stringify(j.user));

      router.replace(returnTo);
    })();
  }, [params, router]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Signing you in...</h2>
    </div>
  );
}
