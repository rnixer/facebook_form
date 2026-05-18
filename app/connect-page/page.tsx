"use client";

import { useEffect, useState } from "react";

type PageItem = { id: string; name: string };

export default function ConnectPage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [clientId, setClientId] = useState<string>("");

  useEffect(() => {
    (async () => {
      const me = await fetch("/api/me", { credentials: "include" })
        .then((r) => r.json())
        .catch(() => null);

      const id = me?.user?.id ? String(me.user.id) : null;
      const cid = me?.client?.id ? String(me.client.id) : "";

      if (!id) {
        window.location.href = "/login-page";
        return;
      }

      setUserId(id);
      setClientId(cid);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (!userId) return;

      setLoading(true);
      setMsg("");
      try {
        const r = await fetch(
          `/api/facebook/pages?user_id=${encodeURIComponent(userId)}`,
          {
            cache: "no-store",
            credentials: "include",
          },
        );

        const j = await r.json().catch(() => null);
        if (!r.ok || !j?.ok) {
          setMsg(j?.message || `load pages failed (${r.status})`);
          return;
        }
        setPages(j.pages || []);
      } catch (e: any) {
        setMsg(e?.message || "Failed to fetch");
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  async function connect() {
    if (!selected || !userId || !clientId) return;

    setLoading(true);
    setMsg("");
    try {
      const r = await fetch(`/api/facebook/connect-page`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          user_id: userId,
          page_id: selected,
          client_id: clientId,
        }),
      });

      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setMsg(j?.message || `connect failed (${r.status})`);
        return;
      }

      window.location.href = "/leads";
    } catch (e: any) {
      setMsg(e?.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Connect Facebook Page</h2>

      {msg && <p style={{ color: "crimson" }}>{msg}</p>}

      <div style={{ marginTop: 12, opacity: 0.85 }}>
        UserID: {userId ?? "-"} | Client: {clientId || "-"}
      </div>

      <div style={{ marginTop: 12 }}>
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="">-- Select Page --</option>
          {pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.id})
            </option>
          ))}
        </select>

        <button
          disabled={!selected || !userId || !clientId || loading}
          onClick={connect}
          style={{ marginLeft: 12 }}
        >
          {loading ? "Working..." : "Connect"}
        </button>
      </div>

      <div className="mt-4 flex gap-4">
        <button
          className="btn"
          onClick={() => (window.location.href = "/leads")}
        >
          Go to Leads
        </button>
        <button
          className="btn"
          onClick={() => (window.location.href = "/landing")}
        >
          Landing-page
        </button>
      </div>
    </div>
  );
}
