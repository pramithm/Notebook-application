import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await db().from("ideas").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const text = String(body.text ?? "").trim();
  const tag = String(body.tag ?? "").trim().toLowerCase() || null;
  if (!text) return NextResponse.json({ error: "Idea is empty" }, { status: 400 });
  const { data, error } = await db().from("ideas").insert({ text, tag }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
