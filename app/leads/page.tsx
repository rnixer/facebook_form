"use client";

import { useEffect, useState } from "react";

type Lead = {
  leadgenId: string;
  createdTime: string | null;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  updatedAt: string;
  pageId: string | null;
  formId: string | null;
};

function fmt(dt: string | null) {
  if (!dt) return "-";
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return String(dt);
  return d.toLocaleString();
}

export default function LeadsPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [clientId, setClientId] = useState("");

  const [leads, setLeads] = useState<Lead[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      const me = await fetch("/api/me", { credentials: "include" })
        .then((r) => r.json())
        .catch(() => null);

      if (cancelled) return;

      const id = me?.user?.id ? String(me.user.id) : null;
      const cid = me?.client?.id ? String(me.client.id) : "";

      if (!id) {
        window.location.href = "/login-page";
        return;
      }

      setUserId(id);
      setClientId(cid);
      setCheckingSession(false);
    }

    loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!userId || !clientId) return;

    let cancelled = false;

    async function loadLeads() {
      const r = await fetch(
        `/api/crm/leads/list?take=50&user_id=${encodeURIComponent(userId)}&client_id=${encodeURIComponent(clientId)}`,
        { cache: "no-store", credentials: "include" },
      );

      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        throw new Error(j?.message || `load leads failed (${r.status})`);
      }

      if (!cancelled) {
        setLeads(Array.isArray(j.leads) ? j.leads : []);
      }
    }

    loadLeads().catch((e) => {
      if (!cancelled) {
        setMsg(e instanceof Error ? e.message : "load error");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [userId, clientId]);

  if (checkingSession) {
    return <div style={{ padding: 24 }}>Loading...</div>;
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>{clientId} CRM – Leads</h2>

      <div style={{ marginBottom: 12, opacity: 0.85 }}>
        UserID: {userId ?? "-"} | Client: {clientId}
        {/* {token ? "OK" : "Missing"} */}
      </div>

      {msg && <p style={{ color: "crimson" }}>{msg}</p>}

      <h3 style={{ marginTop: 18 }}>Latest Leads</h3>

      {leads.length === 0 ? (
        <div>No leads yet.</div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {leads.map((l) => (
            <div
              key={l.leadgenId}
              style={{ border: "1px solid #ddd", padding: 12 }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <b style={{ flex: 1 }}>{l.fullName ?? "(no name)"}</b>
              </div>

              <div>Email: {l.email ?? "-"}</div>
              {/* <div>Phone: {l.phone ?? "-"}</div> */}

              <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
                FB Created: {fmt(l.createdTime)}
              </div>
              <div style={{ fontSize: 12, opacity: 0.75 }}>
                DB Updated: {fmt(l.updatedAt)}
              </div>

              <div style={{ marginTop: 8, fontSize: 12, opacity: 0.8 }}>
                <div>
                  <b>Page ID:</b> {l.pageId ?? "-"}
                </div>
                <div>
                  <b>Form ID:</b> {l.formId ?? "-"}
                </div>
              </div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
                {l.leadgenId}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-4 mt-3">
        <button
          className="btn"
          onClick={() => (window.location.href = "/connect-page")}
        >
          Connect-page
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
