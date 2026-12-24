"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireOwner, audit } from "@/lib/admin";
import { slugify, KINDS } from "@/lib/cms";
import { runSource, type Source } from "@/lib/importers/rss";

const go = (k: "saved" | "err", m: string): never => redirect(`/admin/imports?${k}=${encodeURIComponent(m)}`);
const KV = KINDS.map((k) => k.value) as [string, ...string[]];

const src = z.object({
  name: z.string().trim().min(2).max(100), base_url: z.string().trim().url().refine((u) => u.startsWith("https://"), "Use an https:// website address"),
  source_type: z.enum(["rss", "api", "manual_link"]), endpoint: z.string().trim().optional().transform((v) => v || null), default_kind: z.enum(KV),
});
export async function addSource(fd: FormData) {
  const { db, user } = await requireOwner();
  const p = src.safeParse(Object.fromEntries(fd));
  if (!p.success) return go("err", p.error.issues[0].message);
  if (fd.get("terms_checked") !== "on") return go("err", "Tick the box to confirm you have read the site's terms and that automated access is allowed.");
  if (p.data.endpoint && !p.data.endpoint.startsWith("https://")) return go("err", "Feed address must start with https://");
  const { error } = await db.from("external_sources").insert({ ...p.data, terms_checked: true, is_enabled: false });
  if (error) return go("err", error.message);
  await audit(db, user.id, "create", "external_sources", undefined, { name: p.data.name });
  return go("saved", "Source added (disabled). Turn it on when ready.");
}
export async function toggleSource(fd: FormData) {
  const { db, user } = await requireOwner();
  const id = String(fd.get("id")); const on = fd.get("on") === "1";
  await db.from("external_sources").update({ is_enabled: on }).eq("id", id);
  await audit(db, user.id, on ? "enable" : "disable", "external_sources", id);
  revalidatePath("/admin/imports");
}
export async function deleteSource(fd: FormData) {
  const { db, user } = await requireOwner();
  const id = String(fd.get("id")); await db.from("external_sources").delete().eq("id", id);
  await audit(db, user.id, "delete", "external_sources", id); return go("saved", "Source removed.");
}
export async function runNow(fd: FormData) {
  const { db, user } = await requireAdmin();
  const { data } = await db.from("external_sources").select("*").eq("id", String(fd.get("id"))).single();
  if (!data) return go("err", "Source not found.");
  const r = await runSource(db, data as Source);
  await audit(db, user.id, "import_run", "external_sources", data.id, r);
  return r.error ? go("err", r.error) : go("saved", `Fetched: ${r.added} new, ${r.skipped} already seen.`);
}

// Approving only creates a DRAFT. The owner must still add verification details and publish.
export async function approveImport(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id"));
  const { data: log } = await db.from("import_logs").select("*, external_sources(default_kind)").eq("id", id).single();
  if (!log || log.review_status !== "pending") return go("err", "Item already handled.");
  const kind = (log.external_sources as { default_kind: string | null } | null)?.default_kind ?? "announcement";
  const payload = log.raw_payload as { summary?: string };
  const { data: up, error } = await db.from("updates").insert({
    kind, title: log.raw_title ?? "Untitled", slug: `${slugify(log.raw_title ?? "update")}-${Math.random().toString(36).slice(2, 6)}`,
    short_description: payload?.summary?.slice(0, 400) ?? null, source_url: log.source_url, origin: "imported", status: "draft", import_log_id: log.id, created_by: user.id,
  }).select("id").single();
  if (error) return go("err", error.message);
  await db.from("import_logs").update({ review_status: "approved", update_id: up.id }).eq("id", id);
  await audit(db, user.id, "import_approve", "import_logs", id);
  redirect(`/admin/updates/${up.id}?need=verify`);
}
export async function rejectImport(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id"));
  await db.from("import_logs").update({ review_status: "rejected" }).eq("id", id);
  await audit(db, user.id, "import_reject", "import_logs", id);
  revalidatePath("/admin/imports");
}
