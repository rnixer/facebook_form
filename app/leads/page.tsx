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
  const [mounted, setMounted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [clientId, setClientId] = useState("");

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [syncResult, setSyncResult] = useState<any>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncCutoffMs, setSyncCutoffMs] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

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
  }, [mounted]);

  async function loadLeads() {
    if (!userId || !clientId) return;

    const r = await fetch(
      `/api/crm/leads/list?take=50&user_id=${encodeURIComponent(userId)}&client_id=${encodeURIComponent(clientId)}`,
      { cache: "no-store", credentials: "include" },
    );

    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.ok) {
      throw new Error(j?.message || `load leads failed (${r.status})`);
    }

    setLeads(j.leads || []);
  }

  useEffect(() => {
    if (!mounted || !userId || !clientId) return;
    loadLeads().catch((e) => setMsg(e?.message || "load error"));
  }, [mounted, userId, clientId]);

  if (!mounted) {
    return <div style={{ padding: 24 }}>Loading...</div>;
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>{clientId} CRM – Leads</h2>

      <div style={{ marginBottom: 12, opacity: 0.85 }}>
        UserID: {userId ?? "-"} | Client: {clientId}
        {/* {token ? "OK" : "Missing"} */}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        {/* <button onClick={syncLeads} disabled={loading || !token}>
          {loading ? "Syncing..." : "Sync Leads"}
        </button> */}

        {lastSyncedAt && (
          <div style={{ opacity: 0.85 }}>Last synced at: {lastSyncedAt}</div>
        )}
      </div>

      {syncResult && (
        <div style={{ marginTop: 12, padding: 12, border: "1px solid #ddd" }}>
          <div>
            <b>Connected Page (latest):</b> {syncResult?.primaryPage?.name} (
            {syncResult?.primaryPage?.id})
          </div>
          <div>
            <b>Forms:</b> {syncResult.forms} | <b>Upserted:</b>{" "}
            {syncResult.inserted}
          </div>
          <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
            Tip: If Upserted &gt; 0, new/updated leads were saved to DB on this
            sync.
          </div>
        </div>
      )}

      {msg && <p style={{ color: "crimson" }}>{msg}</p>}

      <h3 style={{ marginTop: 18 }}>Latest Leads</h3>

      {leads.length === 0 ? (
        <div>No leads yet.</div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {leads.map((l) => {
            const updatedMs = new Date(l.updatedAt).getTime();
            const isNewThisSync =
              syncCutoffMs != null &&
              !Number.isNaN(updatedMs) &&
              updatedMs >= syncCutoffMs;

            return (
              <div
                key={l.leadgenId}
                style={{ border: "1px solid #ddd", padding: 12 }}
              >
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <b style={{ flex: 1 }}>{l.fullName ?? "(no name)"}</b>
                  {isNewThisSync && (
                    <span style={{ color: "green", fontWeight: 700 }}>
                      NEW (synced now)
                    </span>
                  )}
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
            );
          })}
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
