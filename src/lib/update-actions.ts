"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, audit } from "@/lib/admin";
import { slugify, parseDates, KINDS } from "@/lib/cms";
import { uploadFile } from "@/lib/upload";

export type FormState = { error?: string; fields?: Record<string, string> };

const KIND_VALUES = KINDS.map((k) => k.value) as [string, ...string[]];
const opt = (n: number) => z.string().trim().max(n).optional().transform((v) => (v ? v : null));
const url = z.string().trim().max(500).optional().transform((v) => (v ? v : null)).refine((v) => !v || /^https?:\/\//i.test(v), "Must start with http:// or https://");
const date = z.string().optional().transform((v) => (v ? v : null)).refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid date");
const dateTime = z.string().optional().transform((v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "INVALID" : d.toISOString();
}).refine((v) => v !== "INVALID", "Invalid date/time");

const schema = z.object({
  kind: z.enum(KIND_VALUES),
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(200),
  category_id: z.string().optional().transform((v) => (v ? v : null)).refine((v) => !v || /^[0-9a-f-]{36}$/i.test(v), "Invalid category"),
  title_hi: opt(200),
  department: opt(160), department_hi: opt(160),
  govt_level: z.enum(["central", "state", "other"]),
  short_description: opt(400), short_description_hi: opt(400),
  detailed_description: opt(20000), detailed_description_hi: opt(20000),
  eligibility: opt(5000), eligibility_hi: opt(5000),
  benefits: opt(5000), benefits_hi: opt(5000),
  required_documents: opt(5000), required_documents_hi: opt(5000),
  how_to_apply: opt(5000), how_to_apply_hi: opt(5000),
  total_posts: opt(100),
  qualification: opt(500), qualification_hi: opt(500),
  age_limit: opt(200), age_limit_hi: opt(200),
  application_fee: opt(300), application_fee_hi: opt(300),
  selection_process: opt(1000), selection_process_hi: opt(1000),
  salary: opt(300), salary_hi: opt(300),
  location: opt(200), location_hi: opt(200),
  application_link: url, official_link: url, source_url: url,
  start_date: date, last_date: date, last_verified_at: date,
  publish_at: dateTime,
  expires_at: dateTime,
});

export async function saveUpdate(_: FormState, fd: FormData): Promise<FormState> {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id") || "");
  const intent = String(fd.get("intent") || "draft");
  const raw = Object.fromEntries(fd) as Record<string, string>;
  const p = schema.safeParse(raw);
  if (!p.success) {
    const fields: Record<string, string> = {};
    p.error.issues.forEach((i) => (fields[String(i.path[0])] = i.message));
    return { error: "Please fix the highlighted fields.", fields };
  }
  const d = p.data;

  if (intent === "publish") {
    if (!d.last_verified_at) return { error: "To publish, enter the 'Last verified date'.", fields: { last_verified_at: "Required to publish" } };
    if (!d.source_url && !d.official_link) return { error: "To publish, add the Source URL or Official link so visitors can verify it.", fields: { source_url: "Required to publish" } };
  }

  const img = await uploadFile(db, user.id, fd.get("image") as File | null, "image");
  if (img.error) return { error: img.error };
  const pdf = await uploadFile(db, user.id, fd.get("pdf") as File | null, "pdf");
  if (pdf.error) return { error: pdf.error };

  let status: "draft" | "published" | "scheduled" = "draft";
  let publish_at = d.publish_at;
  if (intent === "publish") {
    if (publish_at && new Date(publish_at) > new Date()) status = "scheduled";
    else { status = "published"; publish_at = publish_at ?? new Date().toISOString(); }
  }

  const row: Record<string, unknown> = {
    ...d, important_dates: parseDates(raw.important_dates ?? ""), publish_at, status,
    is_featured: fd.get("is_featured") === "on",
  };
  if (img.url) row.image_url = img.url;
  else if (fd.get("remove_image") === "on") row.image_url = null;
  if (pdf.url) row.pdf_url = pdf.url;
  else if (fd.get("remove_pdf") === "on") row.pdf_url = null;

  if (id) {
    const { error } = await db.from("updates").update(row).eq("id", id);
    if (error) return { error: "Could not save: " + error.message };
    await audit(db, user.id, intent === "publish" ? "publish" : "update", "updates", id, { title: d.title });
  } else {
    row.slug = `${slugify(d.title)}-${Math.random().toString(36).slice(2, 6)}`;
    row.created_by = user.id;
    const { data, error } = await db.from("updates").insert(row).select("id").single();
    if (error) return { error: "Could not save: " + error.message };
    await audit(db, user.id, intent === "publish" ? "publish" : "create", "updates", data.id, { title: d.title });
  }
  revalidatePath("/", "layout");
  redirect("/admin/updates?saved=1");
}

export async function setStatus(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id")); const to = String(fd.get("to"));
  if (!["published", "unpublished", "draft"].includes(to)) return;
  if (to === "published") {
    const { data } = await db.from("updates").select("last_verified_at,source_url,official_link").eq("id", id).single();
    if (!data?.last_verified_at || !(data.source_url || data.official_link)) redirect(`/admin/updates/${id}?need=verify`);
  }
  await db.from("updates").update({ status: to, ...(to === "published" ? { publish_at: new Date().toISOString() } : {}) }).eq("id", id);
  await audit(db, user.id, to, "updates", id);
  revalidatePath("/", "layout");
  revalidatePath("/admin/updates");
}

export async function deleteUpdate(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id"));
  await db.from("updates").delete().eq("id", id);
  await audit(db, user.id, "delete", "updates", id);
  revalidatePath("/", "layout");
  redirect("/admin/updates?deleted=1");
}

export async function setEnquiryStatus(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id")); const status = String(fd.get("status"));
  if (!["new", "contacted", "in_progress", "completed", "cancelled"].includes(status)) return;
  await db.from("enquiries").update({ status }).eq("id", id);
  await audit(db, user.id, "enquiry_status", "enquiries", id, { status });
  revalidatePath("/admin/enquiries");
}
