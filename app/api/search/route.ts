import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (!q) return NextResponse.json({ ideas: [], pages: [] });
  // Escape LIKE wildcards so searches are literal.
  const pattern = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
  const [ideas, byTitle, byContent] = await Promise.all([
    db().from("ideas").select("*").ilike("text", pattern).order("created_at", { ascending: false }).limit(30),
    db().from("pages").select("*").ilike("title", pattern).limit(30),
    db().from("pages").select("*").ilike("content", pattern).limit(30),
  ]);
  const err = ideas.error || byTitle.error || byContent.error;
  if (err) return NextResponse.json({ error: err.message }, { status: 500 });
  const pages = new Map<number, unknown>();
  for (const p of [...(byTitle.data ?? []), ...(byContent.data ?? [])]) pages.set(p.id, p);
  const sorted = [...pages.values()].sort(
    (a, b) => (a as { page_number: number }).page_number - (b as { page_number: number }).page_number
  );
  return NextResponse.json({ ideas: ideas.data, pages: sorted });
}
