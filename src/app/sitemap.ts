import type { MetadataRoute } from "next";
import { SERVICES } from "@/data/services";
import { configured } from "@/lib/updates";
import { supabaseServer } from "@/lib/supabase/server";
import { kindPath } from "@/lib/status";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const fixed = ["", "/about", "/services", "/updates", "/vacancies", "/schemes", "/contact"].map((p) => ({ url: base + p }));
  const svc = SERVICES.map((s) => ({ url: `${base}/services/${s.slug}` }));
  let dyn: MetadataRoute.Sitemap = [];
  if (configured()) {
    const db = await supabaseServer();
    const { data } = await db.from("public_updates").select("kind,slug,last_verified_at,publish_at").limit(5000);
    dyn = (data ?? []).map((r) => ({ url: `${base}${kindPath(r.kind)}/${r.slug}`, lastModified: r.last_verified_at ?? r.publish_at ?? undefined }));
  }
  return [...fixed, ...svc, ...dyn];
}
