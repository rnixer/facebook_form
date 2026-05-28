"use client";
import "../custom.css";

import { useState } from "react";

export default function LoginPage() {
  // const AUTH_CENTER =
  //   process.env.NEXT_PUBLIC_AUTH_CENTER_URL ?? "http://localhost:4000";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      // const r = await fetch(`${AUTH_CENTER}/api/auth/login`, {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setMsg(j?.message || "login failed");
        return;
      }

      window.location.href = "/landing";
    } catch (e: any) {
      setMsg(e?.message || "login error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className=" bg-white min-h-screen text-gray-900 flex items-center justify-center">
      <section className=" border border-[var(--blue)] px-7 bg-white py-6  min-w-[400px]">
        <h1 className="pt-3 text-[var(--blue)] text-center font-semibold">
          Login
        </h1>

        <form onSubmit={onLogin} className="flex flex-col gap-4 py-4">
          <div className="relative">
            <input
              id="name"
              className={`form-input w-full border px-3 py-[clamp(3px,0.3vw,6px)] outline-none
     `}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ชื่อ-นามสกุล"
            />
          </div>
          <div className="relative">
            <input
              id="password"
              className={`form-input w-full border px-3 py-[clamp(3px,0.3vw,6px)] outline-none
     `}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="รหัสผ่าน"
            />

            {msg && <p className="text-red-500 text-sm mt-2">{msg}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full inline-flex items-center justify-center bg-[var(--blue)] px-4 xl:py-1 py-0 text-[clamp(20px,2vw,40px)]
                font-medium text-white hover:bg-[var(--blue-Hv)]  cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {loading ? "กำลังส่ง…" : "ลงทะเบียน"}
          </button>
        </form>
      </section>
    </div>
  );
}
