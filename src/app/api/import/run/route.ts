import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { supabaseService } from "@/lib/supabase/admin";
import { runSource, type Source } from "@/lib/importers/rss";

// Called by a scheduler (Vercel Cron / GitHub Actions). Requires:  Authorization: Bearer <CRON_SECRET>
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!secret || got.length !== secret.length || !timingSafeEqual(Buffer.from(got), Buffer.from(secret))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = supabaseService();
  const { data } = await db.from("external_sources").select("*").eq("is_enabled", true).eq("terms_checked", true);
  const results = [];
  for (const s of (data ?? []) as Source[]) results.push({ source: s.name, ...(await runSource(db, s)) });
  return NextResponse.json({ results });
}
