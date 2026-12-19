"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Idea, Page } from "@/lib/types";

function snippet(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text.slice(0, 80);
  const start = Math.max(0, i - 30);
  return (start > 0 ? "…" : "") + text.slice(start, i + q.length + 50) + "…";
}

export default function SearchBox() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState<{ ideas: Idea[]; pages: Page[] } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!q.trim()) { setRes(null); return; }
    const t = setTimeout(async () => {
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (r.ok) setRes(await r.json());
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const empty = res && res.ideas.length === 0 && res.pages.length === 0;

  return (
    <div ref={box} className="relative w-full max-w-xs">
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="🔍 Search everything…"
        className="w-full rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-stone-700 dark:bg-stone-800 dark:focus:ring-amber-900"
      />
      {open && res && (
        <div className="absolute right-0 mt-2 max-h-[70vh] w-[min(24rem,90vw)] overflow-auto rounded-xl border border-stone-200 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-800">
          {empty && <p className="p-3 text-sm text-stone-500">Nothing found for “{q}”.</p>}
          {res.ideas.length > 0 && <p className="px-2 pt-1 text-xs font-semibold uppercase tracking-wide text-stone-400">Ideas</p>}
          {res.ideas.map((i) => (
            <Link key={`i${i.id}`} href={`/ideas#idea-${i.id}`} onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-2 text-sm hover:bg-amber-50 dark:hover:bg-stone-700">
              💡 <span className={i.done ? "line-through opacity-60" : ""}>{i.text}</span>
            </Link>
          ))}
          {res.pages.length > 0 && <p className="px-2 pt-2 text-xs font-semibold uppercase tracking-wide text-stone-400">Notebook</p>}
          {res.pages.map((p) => (
            <Link key={`p${p.id}`} href={`/notebook?page=${p.page_number}`} onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-2 text-sm hover:bg-amber-50 dark:hover:bg-stone-700">
              📓 <b>p.{p.page_number} {p.title || "Untitled"}</b>
              <span className="block text-xs text-stone-500 dark:text-stone-400">{snippet(p.content, q)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
