"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Page, PageStyle } from "@/lib/types";

type Patch = Partial<Pick<Page, "title" | "content" | "style">>;
type SaveState = "saved" | "saving" | "error";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function Notebook() {
  const [pages, setPages] = useState<Page[] | null>(null);
  const [current, setCurrent] = useState(0); // 0 = Index, otherwise page_number
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [error, setError] = useState("");
  const pending = useRef(new Map<number, Patch>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    const want = Number(new URLSearchParams(location.search).get("page"));
    fetch("/api/pages").then(async (r) => {
      if (!r.ok) return setError("Couldn't open the notebook. Check the Supabase settings.");
      const list: Page[] = await r.json();
      setPages(list);
      if (want && list.some((p) => p.page_number === want)) setCurrent(want);
      loaded.current = true;
    });
  }, []);

  // Keep the URL in step so refresh / back stays on the same page.
  useEffect(() => {
    if (!loaded.current) return;
    const url = current ? `/notebook?page=${current}` : "/notebook";
    history.replaceState(null, "", url);
  }, [current]);

  // ---- Autosave: batch keystrokes, save ~0.7s after you stop typing ----
  const flush = useCallback(async (keepalive = false) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const jobs = [...pending.current.entries()];
    pending.current.clear();
    if (!jobs.length) return;
    setSaveState("saving");
    try {
      const results = await Promise.all(
        jobs.map(([id, patch]) =>
          fetch(`/api/pages/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch),
            keepalive,
          })
        )
      );
      if (results.some((r) => !r.ok)) throw new Error();
      setSaveState(pending.current.size ? "saving" : "saved");
    } catch {
      // Put the changes back so the next save retries them.
      for (const [id, patch] of jobs) pending.current.set(id, { ...patch, ...pending.current.get(id) });
      setSaveState("error");
      timer.current = setTimeout(() => flush(), 3000);
    }
  }, []);

  const edit = useCallback(
    (id: number, patch: Patch) => {
      setPages((list) => list!.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      pending.current.set(id, { ...pending.current.get(id), ...patch });
      setSaveState("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => flush(), 700);
    },
    [flush]
  );

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") flush(true); };
    const onUnload = (e: BeforeUnloadEvent) => {
      if (pending.current.size) { flush(true); e.preventDefault(); }
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [flush]);

  async function newPage() {
    await flush();
    const last = pages?.[pages.length - 1];
    const r = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ style: last?.style ?? "ruled" }),
    });
    if (!r.ok) return setError("Couldn't add a page, try again.");
    const page: Page = await r.json();
    setPages((l) => [...(l ?? []), page]);
    setCurrent(page.page_number);
  }

  const total = pages?.length ?? 0;
  const go = (n: number) => setCurrent(Math.max(0, Math.min(total, n)));

  // Arrow keys turn pages when you're not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") setCurrent((c) => Math.min(total, c + 1));
      if (e.key === "ArrowLeft") setCurrent((c) => Math.max(0, c - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  if (error && !pages) return <p className="mt-10 text-center text-red-500">{error}</p>;
  if (!pages) return <p className="mt-10 text-center text-stone-400">Opening your notebook…</p>;

  const byNum = (n: number) => pages.find((p) => p.page_number === n);
  const index = <IndexPage pages={pages} onOpen={go} onNew={newPage} />;
  const cover = <InsideCover total={total} onNew={newPage} />;
  const pageView = (n: number) => {
    const p = byNum(n);
    return p ? <PageSheet page={p} onEdit={edit} /> : null;
  };

  // Spread: Index sits on the left of page 1; before that, the inside cover.
  const left = current === 0 ? cover : current === 1 ? index : pageView(current - 1);
  const right = current === 0 ? index : pageView(current);

  return (
    <div>
      <div key={current} className="animate-[pageIn_.35s_ease-out] mx-auto flex max-w-5xl rounded-2xl shadow-2xl shadow-stone-400/40 dark:shadow-black/60">
        <div className="relative hidden flex-1 overflow-hidden rounded-l-2xl md:block">
          {left}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/15 to-transparent" />
        </div>
        <div className="hidden w-1 bg-stone-400/60 md:block dark:bg-black/60" />
        <div className="relative flex-1 overflow-hidden rounded-2xl md:rounded-l-none md:rounded-r-2xl">
          {right}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-8 bg-gradient-to-r from-black/10 to-transparent md:block" />
        </div>
      </div>

      {/* Controls */}
      <div className="mx-auto mt-5 flex max-w-5xl flex-wrap items-center justify-center gap-2 text-sm">
        <button onClick={() => go(current - 1)} disabled={current === 0}
          className="rounded-full bg-white px-4 py-2 shadow-sm hover:bg-stone-50 disabled:opacity-40 dark:bg-stone-800 dark:hover:bg-stone-700">
          ◀ Back
        </button>
        <button onClick={() => go(0)} disabled={current === 0}
          className="rounded-full bg-white px-4 py-2 shadow-sm hover:bg-stone-50 disabled:opacity-40 dark:bg-stone-800 dark:hover:bg-stone-700">
          📑 Index
        </button>
        <span className="px-3 text-stone-500">{current === 0 ? "Index" : `Page ${current} of ${total}`}</span>
        <button onClick={() => go(current + 1)} disabled={current >= total}
          className="rounded-full bg-white px-4 py-2 shadow-sm hover:bg-stone-50 disabled:opacity-40 dark:bg-stone-800 dark:hover:bg-stone-700">
          Next ▶
        </button>
        <button onClick={newPage}
          className="rounded-full bg-sky-400 px-4 py-2 font-semibold text-stone-900 shadow-sm hover:bg-sky-500">
          ＋ New page
        </button>
        <span className={`ml-2 text-xs ${saveState === "error" ? "text-red-500" : "text-stone-400"}`}>
          {saveState === "saving" ? "Saving…" : saveState === "error" ? "Offline, will retry" : "✓ Saved"}
        </span>
      </div>
      {error && <p className="mt-2 text-center text-sm text-red-500">{error}</p>}
    </div>
  );
}

function Sheet({ children, style = "plain", footer }: { children: React.ReactNode; style?: PageStyle; footer?: string }) {
  return (
    <div className={`paper ${style === "plain" ? "paper-plain" : ""} flex h-[72vh] min-h-[480px] flex-col`}>
      {children}
      {footer && <div className="py-2 text-center font-hand text-lg opacity-50">{footer}</div>}
    </div>
  );
}

function InsideCover({ total, onNew }: { total: number; onNew: () => void }) {
  return (
    <Sheet>
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="font-hand text-5xl font-bold">Pramith&apos;s Notebook</div>
        <div className="mt-3 font-hand text-2xl opacity-60">
          {total === 0 ? "Fresh and empty." : `${total} page${total === 1 ? "" : "s"} so far`}
        </div>
        {total === 0 && (
          <button onClick={onNew} className="mt-8 rounded-full bg-sky-400 px-5 py-2 font-semibold text-stone-900 hover:bg-sky-500">
            Start the first page
          </button>
        )}
      </div>
    </Sheet>
  );
}

function IndexPage({ pages, onOpen, onNew }: { pages: Page[]; onOpen: (n: number) => void; onNew: () => void }) {
  return (
    <Sheet style="ruled" footer="Index">
      <div className="paper-ruled paper-text flex-1 overflow-auto pt-[32px] pr-6">
        <div className="font-hand text-3xl font-bold">Index</div>
        {pages.length === 0 && (
          <button onClick={onNew} className="font-hand text-2xl text-sky-600 hover:underline dark:text-sky-400">
            Nothing here yet, turn to a new page →
          </button>
        )}
        {pages.map((p) => (
          <button key={p.id} onClick={() => onOpen(p.page_number)}
            className="group flex w-full items-baseline gap-2 text-left font-hand text-2xl hover:text-sky-600 dark:hover:text-sky-400">
            <span className="truncate">{p.title.trim() || <i className="opacity-50">Untitled</i>}</span>
            <span className="flex-1 translate-y-[-6px] border-b-2 border-dotted border-current opacity-30" />
            <span className="shrink-0 text-lg opacity-60">{fmt(p.created_at)}</span>
            <span className="w-8 shrink-0 text-right">{p.page_number}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function PageSheet({ page, onEdit }: { page: Page; onEdit: (id: number, patch: Patch) => void }) {
  const ruled = page.style === "ruled";
  return (
    <Sheet style={page.style} footer={String(page.page_number)}>
      <div className={`flex items-center gap-2 pt-4 pr-4 ${ruled ? "pl-[60px]" : "pl-6"}`}>
        <input
          value={page.title}
          onChange={(e) => onEdit(page.id, { title: e.target.value })}
          placeholder="Topic…"
          className="min-w-0 flex-1 bg-transparent font-hand text-3xl font-bold outline-none placeholder:opacity-40"
        />
        <div className="flex shrink-0 overflow-hidden rounded-full border border-current/20 text-xs opacity-70 hover:opacity-100">
          {(["ruled", "plain"] as const).map((s) => (
            <button key={s} onClick={() => onEdit(page.id, { style: s })}
              className={`px-2 py-1 ${page.style === s ? "bg-black/10 font-semibold dark:bg-white/15" : ""}`}>
              {s === "ruled" ? "Lined" : "Plain"}
            </button>
          ))}
        </div>
        <span className="hidden shrink-0 text-xs opacity-40 sm:inline">{fmt(page.created_at)}</span>
      </div>
      <textarea
        value={page.content}
        onChange={(e) => onEdit(page.id, { content: e.target.value })}
        placeholder="Start writing…"
        spellCheck
        className={`${ruled ? "paper-ruled" : "px-6"} paper-text w-full flex-1 resize-none bg-transparent pt-[32px] pr-6 font-hand outline-none placeholder:opacity-30`}
      />
    </Sheet>
  );
}
