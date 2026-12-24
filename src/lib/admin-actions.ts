"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireOwner, audit } from "@/lib/admin";
import { slugify, KINDS } from "@/lib/cms";
import { uploadFile } from "@/lib/upload";
import { extractMapsEmbedUrl, isValidMapsEmbedInput } from "@/lib/maps";
import { supabaseService } from "@/lib/supabase/admin";

const nz = (n: number) => z.string().trim().max(n).optional().transform((v) => v || null);
const urlOpt = z.string().trim().max(500).optional().transform((v) => v || null).refine((v) => !v || /^(https?:\/\/|\/|tel:|mailto:)/i.test(v), "Link must start with https://");
const back = (path: string, key: "saved" | "err", msg = "1"): never => redirect(`${path}?${key}=${encodeURIComponent(msg)}`);
const publicRefresh = () => revalidatePath("/", "layout");
const KIND_VALUES = KINDS.map((k) => k.value) as [string, ...string[]];

/* ---------- services ---------- */
const svc = z.object({
  title_en: z.string().trim().min(2, "Service name is required").max(120),
  title_hi: nz(120),
  category_id: z.string().uuid().optional().or(z.literal("")),
  summary_en: nz(400),
  summary_hi: nz(400),
  details_en: nz(5000),
  details_hi: nz(5000),
  price_text: nz(120),
  icon: nz(40),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});
export async function saveService(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id") || "");
  const p = svc.safeParse(Object.fromEntries(fd));
  if (!p.success) return back("/admin/services", "err", p.error.issues[0].message);
  const img = await uploadFile(db, user.id, fd.get("image") as File | null, "image");
  if (img.error) return back("/admin/services", "err", img.error);
  const row: Record<string, unknown> = { ...p.data, category_id: p.data.category_id || null, is_active: fd.get("is_active") === "on" };
  if (img.url) row.image_url = img.url;
  else if (fd.get("remove_image") === "on") row.image_url = null;
  if (id) {
    const { error } = await db.from("services").update(row).eq("id", id);
    if (error) return back("/admin/services", "err", error.message);
  } else {
    row.slug = `${slugify(p.data.title_en)}-${Math.random().toString(36).slice(2, 5)}`;
    const { error } = await db.from("services").insert(row);
    if (error) return back("/admin/services", "err", error.message);
  }
  await audit(db, user.id, id ? "update" : "create", "services", id || undefined, { title: p.data.title_en });
  publicRefresh();
  return back("/admin/services", "saved");
}
export async function toggleService(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id")); const on = fd.get("on") === "1";
  await db.from("services").update({ is_active: on }).eq("id", id);
  await audit(db, user.id, on ? "enable" : "disable", "services", id);
  publicRefresh(); revalidatePath("/admin/services");
}
export async function deleteService(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id"));
  await db.from("services").delete().eq("id", id);
  await audit(db, user.id, "delete", "services", id);
  publicRefresh(); return back("/admin/services", "saved", "Deleted");
}

/* ---------- service categories ---------- */
const svcCat = z.object({
  name_en: z.string().trim().min(2, "Category name is required").max(100),
  name_hi: nz(100),
  slug: z.string().trim().max(80).optional().transform((v) => v || null),
  icon: nz(40),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});
export async function saveServiceCategory(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id") || "");
  const p = svcCat.safeParse(Object.fromEntries(fd));
  if (!p.success) return back("/admin/categories", "err", p.error.issues[0].message);
  const row: Record<string, unknown> = {
    name_en: p.data.name_en,
    name_hi: p.data.name_hi,
    icon: p.data.icon ?? "Layers",
    sort_order: p.data.sort_order,
  };
  if (id) {
    if (p.data.slug) row.slug = slugify(p.data.slug);
    const { error } = await db.from("service_categories").update(row).eq("id", id);
    if (error) return back("/admin/categories", "err", error.message);
  } else {
    row.slug = slugify(p.data.slug ?? p.data.name_en);
    const { error } = await db.from("service_categories").insert(row);
    if (error) return back("/admin/categories", "err", error.message);
  }
  await audit(db, user.id, id ? "update" : "create", "service_categories", id || undefined, { name: p.data.name_en });
  publicRefresh();
  return back("/admin/categories", "saved", "Service category saved.");
}
export async function deleteServiceCategory(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id"));
  const { error } = await db.from("service_categories").delete().eq("id", id);
  if (error) return back("/admin/categories", "err", error.message);
  await audit(db, user.id, "delete", "service_categories", id);
  publicRefresh();
  return back("/admin/categories", "saved", "Service category deleted.");
}

/* ---------- content categories ---------- */
const contentCat = z.object({
  name_en: z.string().trim().min(2, "Category name is required").max(100),
  name_hi: nz(100),
  slug: z.string().trim().max(80).optional().transform((v) => v || null),
  kind: z.enum(KIND_VALUES),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});
export async function saveContentCategory(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id") || "");
  const p = contentCat.safeParse(Object.fromEntries(fd));
  if (!p.success) return back("/admin/categories", "err", p.error.issues[0].message);
  const row: Record<string, unknown> = {
    name_en: p.data.name_en,
    name_hi: p.data.name_hi,
    kind: p.data.kind,
    sort_order: p.data.sort_order,
  };
  if (id) {
    if (p.data.slug) row.slug = slugify(p.data.slug);
    const { error } = await db.from("content_categories").update(row).eq("id", id);
    if (error) return back("/admin/categories", "err", error.message);
  } else {
    row.slug = slugify(p.data.slug ?? p.data.name_en);
    const { error } = await db.from("content_categories").insert(row);
    if (error) return back("/admin/categories", "err", error.message);
  }
  await audit(db, user.id, id ? "update" : "create", "content_categories", id || undefined, { name: p.data.name_en, kind: p.data.kind });
  publicRefresh();
  return back("/admin/categories", "saved", "Content category saved.");
}
export async function deleteContentCategory(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id"));
  const { error } = await db.from("content_categories").delete().eq("id", id);
  if (error) return back("/admin/categories", "err", error.message);
  await audit(db, user.id, "delete", "content_categories", id);
  publicRefresh();
  return back("/admin/categories", "saved", "Content category deleted.");
}

/* ---------- banners ---------- */
const ban = z.object({
  title: z.string().trim().min(2, "Banner title is required").max(120), subtitle: nz(250), cta_label: nz(40), cta_url: urlOpt,
  starts_on: z.string().optional().transform((v) => v || null), ends_on: z.string().optional().transform((v) => v || null),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});
export async function saveBanner(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id") || "");
  const p = ban.safeParse(Object.fromEntries(fd));
  if (!p.success) return back("/admin/banners", "err", p.error.issues[0].message);
  const img = await uploadFile(db, user.id, fd.get("image") as File | null, "image");
  if (img.error) return back("/admin/banners", "err", img.error);
  const row: Record<string, unknown> = { ...p.data, is_active: fd.get("is_active") === "on" };
  if (img.url) row.image_url = img.url;
  else if (fd.get("remove_image") === "on") row.image_url = null;
  const { error } = id ? await db.from("banners").update(row).eq("id", id) : await db.from("banners").insert(row);
  if (error) return back("/admin/banners", "err", error.message);
  await audit(db, user.id, id ? "update" : "create", "banners", id || undefined, { title: p.data.title });
  publicRefresh(); return back("/admin/banners", "saved");
}
export async function toggleBanner(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id")); await db.from("banners").update({ is_active: fd.get("on") === "1" }).eq("id", id);
  await audit(db, user.id, "toggle", "banners", id); publicRefresh(); revalidatePath("/admin/banners");
}
export async function deleteBanner(fd: FormData) {
  const { db, user } = await requireAdmin();
  const id = String(fd.get("id")); await db.from("banners").delete().eq("id", id);
  await audit(db, user.id, "delete", "banners", id); publicRefresh(); return back("/admin/banners", "saved", "Deleted");
}

/* ---------- website settings (owner only) ---------- */
const mobile = z.string().trim().regex(/^[6-9]\d{9}$/, "Mobile numbers must be 10 digits");
const settings = z.object({
  name: z.string().trim().min(2).max(100), p1_name: z.string().trim().max(60), p1_num: mobile, p2_name: z.string().trim().max(60).optional(), p2_num: mobile.optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email").max(120), address: z.string().trim().min(5).max(300), hours: nz(300), maps_url: urlOpt,
  maps_embed_url: z.string().trim().max(1500).optional().refine((v) => isValidMapsEmbedInput(v), "Paste a valid Google Maps embed URL or <iframe> code"),
  facebook: urlOpt, instagram: urlOpt, youtube: urlOpt, footer_note: nz(300), seo_title: nz(70), seo_description: nz(170),
});
export async function saveSettings(fd: FormData) {
  const { db, user } = await requireOwner();
  const p = settings.safeParse(Object.fromEntries(fd));
  if (!p.success) return back("/admin/settings", "err", p.error.issues[0].message);

  // Preserve existing custom logos unless replaced or reset
  const { data: existingRow } = await db.from("site_settings").select("value").eq("key", "business").maybeSingle();
  const prev = (existingRow?.value ?? {}) as { logo_url?: string; logo_light_url?: string };

  const logoFile = fd.get("logo") as File | null;
  const logoLightFile = fd.get("logo_light") as File | null;
  const logoUp = await uploadFile(db, user.id, logoFile, "image");
  if (logoUp.error) return back("/admin/settings", "err", logoUp.error);
  const logoLightUp = await uploadFile(db, user.id, logoLightFile, "image");
  if (logoLightUp.error) return back("/admin/settings", "err", logoLightUp.error);

  const logo_url = logoUp.url ? logoUp.url : (fd.get("remove_logo") === "on" ? "" : (prev.logo_url ?? ""));
  const logo_light_url = logoLightUp.url ? logoLightUp.url : (fd.get("remove_logo_light") === "on" ? "" : (prev.logo_light_url ?? ""));

  const d = p.data;
  const value = {
    name: d.name, phone_1: { name: d.p1_name, number: d.p1_num }, phone_2: { name: d.p2_name ?? "", number: d.p2_num ?? "" },
    whatsapp: `91${d.p1_num}`, email: d.email, address: d.address, hours: d.hours ?? "", maps_url: d.maps_url ?? "",
    maps_embed_url: extractMapsEmbedUrl(d.maps_embed_url) ?? "",
    logo_url,
    logo_light_url,
    social: { facebook: d.facebook ?? "", instagram: d.instagram ?? "", youtube: d.youtube ?? "" },
    footer_note: d.footer_note ?? "", seo_title: d.seo_title ?? "", seo_description: d.seo_description ?? "",
  };
  const { error } = await db.from("site_settings").upsert({ key: "business", value, updated_at: new Date().toISOString() });
  if (error) return back("/admin/settings", "err", error.message);
  await audit(db, user.id, "update", "site_settings", "business", { logo_changed: !!(logoUp.url || logoLightUp.url || fd.get("remove_logo") === "on" || fd.get("remove_logo_light") === "on") });
  publicRefresh(); return back("/admin/settings", "saved");
}

/* ---------- admin users (owner only) ---------- */
const newAdmin = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(120),
  password: z.string().min(12, "Password must be at least 12 characters").max(200),
  role: z.enum(["owner", "editor"]),
});
export async function createAdminUser(fd: FormData) {
  const { db, user } = await requireOwner();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return back("/admin/users", "err", "SUPABASE_SERVICE_ROLE_KEY is not configured in the server environment.");
  }
  const p = newAdmin.safeParse(Object.fromEntries(fd));
  if (!p.success) return back("/admin/users", "err", p.error.issues[0].message);
  const svc = supabaseService();
  const { data: created, error: authErr } = await svc.auth.admin.createUser({
    email: p.data.email,
    password: p.data.password,
    email_confirm: true,
  });
  if (authErr || !created.user) return back("/admin/users", "err", authErr?.message ?? "Could not create user.");
  const { error: rowErr } = await svc.from("admin_users").insert({
    id: created.user.id,
    full_name: p.data.full_name,
    role: p.data.role,
    is_active: true,
  });
  if (rowErr) {
    await svc.auth.admin.deleteUser(created.user.id);
    return back("/admin/users", "err", rowErr.message);
  }
  await audit(db, user.id, "create", "admin_users", created.user.id, { full_name: p.data.full_name, email: p.data.email, role: p.data.role });
  revalidatePath("/admin/users");
  return back("/admin/users", "saved", `Admin account created for ${p.data.full_name}.`);
}
export async function toggleAdminUser(fd: FormData) {
  const { db, user } = await requireOwner();
  const id = String(fd.get("id"));
  const on = fd.get("on") === "1";
  if (id === user.id && !on) return back("/admin/users", "err", "You cannot disable your own account.");
  if (!on) {
    const { data: target } = await db.from("admin_users").select("role,is_active").eq("id", id).maybeSingle();
    if (target?.role === "owner" && target.is_active) {
      const { count } = await db.from("admin_users").select("id", { count: "exact", head: true }).eq("role", "owner").eq("is_active", true);
      if ((count ?? 0) <= 1) return back("/admin/users", "err", "Cannot disable the last active owner.");
    }
  }
  const { error } = await db.from("admin_users").update({ is_active: on }).eq("id", id);
  if (error) return back("/admin/users", "err", error.message);
  await audit(db, user.id, on ? "enable" : "disable", "admin_users", id);
  revalidatePath("/admin/users");
  return back("/admin/users", "saved", on ? "Account enabled." : "Account disabled.");
}
export async function updateAdminRole(fd: FormData) {
  const { db, user } = await requireOwner();
  const id = String(fd.get("id"));
  const role = String(fd.get("role"));
  if (role !== "owner" && role !== "editor") return back("/admin/users", "err", "Invalid role.");
  if (id === user.id && role !== "owner") return back("/admin/users", "err", "You cannot remove your own owner role.");
  if (role === "editor") {
    const { data: target } = await db.from("admin_users").select("role,is_active").eq("id", id).maybeSingle();
    if (target?.role === "owner" && target.is_active) {
      const { count } = await db.from("admin_users").select("id", { count: "exact", head: true }).eq("role", "owner").eq("is_active", true);
      if ((count ?? 0) <= 1) return back("/admin/users", "err", "Cannot demote the last active owner.");
    }
  }
  const { error } = await db.from("admin_users").update({ role }).eq("id", id);
  if (error) return back("/admin/users", "err", error.message);
  await audit(db, user.id, "role_change", "admin_users", id, { role });
  revalidatePath("/admin/users");
  return back("/admin/users", "saved", "Role updated.");
}
