"use client";

import { useEffect, useState } from "react";

type User = {
  id: string;
  username: string | null;
};

export default function LandingPage() {
  const [user, setUser] = useState<User | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);

  // function getUserIdFromJwt(token: string): string | null {
  //   try {
  //     const payload = token.split(".")[1];
  //     const json = JSON.parse(
  //       atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
  //     );
  //     return json?.sub ? String(json.sub) : null;
  //   } catch {
  //     return null;
  //   }
  // }

  useEffect(() => {
    async function loadUser() {
      try {
        const r = await fetch("/api/me", {
          cache: "no-store",
          credentials: "include",
        });
        const j = await r.json();
        if (r.ok && j?.ok) {
          setUser(j.user);
          setClientId(j.client?.id ?? null);
        } else {
          window.location.href = "/login-page";
        }
      } catch {
        window.location.href = "/login-page";
      }
    }
    loadUser();
  }, []);

  async function connectFacebookPage() {
    const me = await fetch("/api/me", {
      cache: "no-store",
      credentials: "include",
    })
      .then((r) => r.json())
      .catch(() => null);

    const userId = me?.user?.id;
    const resolvedClientId = me?.client?.id ?? clientId;

    console.log("me =", me);
    console.log("userId =", userId);
    console.log("resolvedClientId =", resolvedClientId);

    if (!userId || !resolvedClientId) {
      window.location.href = "/login-page";
      return;
    }

    const authCenter =
      process.env.NEXT_PUBLIC_AUTH_CENTER_URL ?? "http://localhost:4000";

    const returnTo = "/connect-page";
    const url =
      `${authCenter}/oauth/crm/authorize/facebook` +
      `?client_id=${encodeURIComponent(resolvedClientId)}` +
      `&user_id=${encodeURIComponent(userId)}` +
      `&return_to=${encodeURIComponent(returnTo)}`;

    console.log("connect url =", url);

    window.location.href = url;
  }
  if (!user) {
    return <div style={{ padding: 40 }}>Loading user...</div>;
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Welcome 🎉</h1>
      <p>
        <b>Username:</b> {user.username}
      </p>
      {/* <p>
        <b>Email:</b> {user.email}
      </p>
      <p>
        <b>Facebook ID:</b> {user.facebookId}
      </p> */}

      <div className="mt-4 flex gap-4">
        <button className="btn" onClick={connectFacebookPage}>
          Connect Facebook Page (CRM_form)
        </button>
        <button
          className="btn"
          onClick={() => (window.location.href = "/leads")}
        >
          Go to Leads
        </button>

        <button
          className="btn"
          onClick={() => {
            localStorage.removeItem("access_token");
            localStorage.removeItem("user");
            window.location.href = "/";
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
