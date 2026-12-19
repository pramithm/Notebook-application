import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await db().from("pages").select("*").order("page_number", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// Turn to a new page: adds one after the last page.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const style = body.style === "plain" ? "plain" : "ruled";
  const { data: last } = await db()
    .from("pages")
    .select("page_number")
    .order("page_number", { ascending: false })
    .limit(1)
    .maybeSingle();
  const page_number = (last?.page_number ?? 0) + 1;
  const { data, error } = await db().from("pages").insert({ page_number, style }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
