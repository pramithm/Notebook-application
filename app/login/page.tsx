"use client";
import { useState } from "react";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (r.ok) location.href = "/";
    else { setErr((await r.json().catch(() => ({}))).error ?? "Couldn't sign in"); setBusy(false); }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-lg dark:bg-stone-800">
        <div className="text-center text-5xl">📓</div>
        <h1 className="mt-3 text-center font-hand text-4xl font-bold">Welcome back</h1>
        <input
          type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)}
          placeholder="Password"
          className="mt-6 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-stone-600 dark:bg-stone-900 dark:focus:ring-amber-900"
        />
        {err && <p className="mt-2 text-sm text-red-500">{err}</p>}
        <button disabled={busy || !pw}
          className="mt-4 w-full rounded-xl bg-amber-400 py-3 font-semibold text-stone-900 transition hover:bg-amber-500 disabled:opacity-50">
          {busy ? "Opening…" : "Let me in"}
        </button>
      </form>
    </main>
  );
}
