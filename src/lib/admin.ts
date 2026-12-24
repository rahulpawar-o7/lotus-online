import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

export async function requireAdmin() {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: admin } = await db.from("admin_users").select("id,full_name,role,is_active").eq("id", user.id).maybeSingle();
  if (!admin || !admin.is_active) { await db.auth.signOut(); redirect("/admin/login?e=denied"); }
  return { db, user, admin };
}

export async function audit(db: Awaited<ReturnType<typeof supabaseServer>>, actor: string, action: string, entity: string, entityId?: string, details?: object) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? null;
  await db.from("audit_logs").insert({ actor_id: actor, action, entity, entity_id: entityId ?? null, details: details ?? null, ip });
}

export async function requireOwner() {
  const ctx = await requireAdmin();
  if (ctx.admin.role !== "owner") redirect("/admin?e=owner-only");
  return ctx;
}
