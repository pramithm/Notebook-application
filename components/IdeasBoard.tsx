"use client";
import { useEffect, useMemo, useState } from "react";
import type { Idea } from "@/lib/types";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const TAG_COLORS = [
  "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
  "bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200",
];
const tagColor = (t: string) => TAG_COLORS[[...t].reduce((a, c) => a + c.charCodeAt(0), 0) % TAG_COLORS.length];

export default function IdeasBoard() {
  const [ideas, setIdeas] = useState<Idea[] | null>(null);
  const [text, setText] = useState("");
  const [tag, setTag] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/ideas").then(async (r) => {
      if (r.ok) setIdeas(await r.json());
      else setError("Couldn't load ideas. Check the Supabase settings.");
    });
  }, []);

  // Scroll to an idea picked from search.
  useEffect(() => {
    if (!ideas || !location.hash) return;
    const el = document.querySelector(location.hash);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.classList.add("ring-2", "ring-amber-400");
  }, [ideas]);

  const tags = useMemo(
    () => [...new Set((ideas ?? []).map((i) => i.tag).filter(Boolean) as string[])].sort(),
    [ideas]
  );
  const shown = (ideas ?? []).filter((i) => !filter || i.tag === filter);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const r = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, tag }),
    });
    if (!r.ok) return setError("Couldn't save that one, try again.");
    const idea: Idea = await r.json();
    setIdeas((list) => [idea, ...(list ?? [])]);
    setText("");
    setTag("");
    setError("");
  }

  async function toggle(i: Idea) {
    setIdeas((l) => l!.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)));
    await fetch(`/api/ideas/${i.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !i.done }),
    });
  }

  async function remove(i: Idea) {
    if (!confirm(`Delete “${i.text}”?`)) return;
    setIdeas((l) => l!.filter((x) => x.id !== i.id));
    await fetch(`/api/ideas/${i.id}`, { method: "DELETE" });
  }

  return (
    <div className="mt-6">
      <form onSubmit={add} className="rounded-2xl bg-white p-3 shadow-sm dark:bg-stone-800">
        <input
          value={text} onChange={(e) => setText(e.target.value)} autoFocus
          placeholder="Got an idea? Type it and hit Enter…"
          className="w-full bg-transparent px-2 py-2 text-lg outline-none"
        />
        <div className="mt-2 flex items-center gap-2 border-t border-stone-100 pt-2 dark:border-stone-700">
          <input
            value={tag} onChange={(e) => setTag(e.target.value)} list="tag-list"
            placeholder="# tag (optional)"
            className="w-40 rounded-lg bg-stone-100 px-3 py-1.5 text-sm outline-none dark:bg-stone-700"
          />
          <datalist id="tag-list">{tags.map((t) => <option key={t} value={t} />)}</datalist>
          <div className="flex-1" />
          <button className="rounded-lg bg-amber-400 px-4 py-1.5 font-semibold text-stone-900 hover:bg-amber-500 disabled:opacity-40" disabled={!text.trim()}>
            Add
          </button>
        </div>
      </form>

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

      {tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={() => setFilter(null)}
            className={`rounded-full px-3 py-1 text-sm ${!filter ? "bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-900" : "bg-stone-200 dark:bg-stone-800"}`}>
            All
          </button>
          {tags.map((t) => (
            <button key={t} onClick={() => setFilter(filter === t ? null : t)}
              className={`rounded-full px-3 py-1 text-sm ${filter === t ? "ring-2 ring-stone-800 dark:ring-stone-100" : ""} ${tagColor(t)}`}>
              #{t}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-5 space-y-2">
        {ideas === null && !error && <li className="text-stone-400">Loading…</li>}
        {ideas && shown.length === 0 && (
          <li className="rounded-2xl border-2 border-dashed border-stone-300 p-8 text-center text-stone-400 dark:border-stone-700">
            {filter ? `No ideas tagged #${filter} yet.` : "No ideas yet. The first one's always the hardest 😄"}
          </li>
        )}
        {shown.map((i) => (
          <li key={i.id} id={`idea-${i.id}`}
            className="group flex items-start gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm transition dark:bg-stone-800">
            <input type="checkbox" checked={i.done} onChange={() => toggle(i)}
              className="mt-1.5 h-5 w-5 shrink-0 cursor-pointer accent-amber-500" aria-label="Mark done" />
            <div className="min-w-0 flex-1">
              <p className={`break-words ${i.done ? "text-stone-400 line-through" : ""}`}>{i.text}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-stone-400">
                <span>{fmt(i.created_at)}</span>
                {i.tag && <span className={`rounded-full px-2 py-0.5 ${tagColor(i.tag)}`}>#{i.tag}</span>}
              </div>
            </div>
            <button onClick={() => remove(i)} aria-label="Delete"
              className="rounded-lg px-2 py-1 text-stone-300 opacity-60 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950">
              🗑️
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
