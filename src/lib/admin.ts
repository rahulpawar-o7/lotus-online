import { cache } from "react";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";
import { configured } from "@/lib/updates";

export type AdminProfile = { id: string; full_name: string; role: "owner" | "editor"; is_active: boolean };

// Instant local check: avoids any network call to Supabase Auth when no session cookie exists.
async function hasAuthCookie(): Promise<boolean> {
  const store = await cookies();
  return store.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
}

// Per-request memoized non-redirecting check for public header/footer/login page.
export const getCurrentAdmin = cache(async (): Promise<{ id: string; full_name: string; role: "owner" | "editor"; email?: string } | null> => {
  if (!configured()) return null;
  if (!(await hasAuthCookie())) return null;
  try {
    const db = await supabaseServer();
    const { data: { user } } = await db.auth.getUser();
    if (!user) return null;
    const { data: admin } = await db.from("admin_users").select("id,full_name,role,is_active").eq("id", user.id).maybeSingle();
    if (!admin || !admin.is_active) return null;
    return { id: admin.id, full_name: admin.full_name, role: admin.role as "owner" | "editor", email: user.email };
  } catch {
    return null;
  }
});

// Per-request memoized auth check so layout.tsx + page.tsx share ONE Supabase Auth + admin_users round-trip.
export const requireAdmin = cache(async () => {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: admin } = await db.from("admin_users").select("id,full_name,role,is_active").eq("id", user.id).maybeSingle();
  if (!admin || !admin.is_active) { await db.auth.signOut(); redirect("/admin/login?e=denied"); }
  return { db, user, admin };
});

export async function audit(db: Awaited<ReturnType<typeof supabaseServer>>, actor: string, action: string, entity: string, entityId?: string, details?: object) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? null;
  await db.from("audit_logs").insert({ actor_id: actor, action, entity, entity_id: entityId ?? null, details: details ?? null, ip });
}

export async function requireOwner() {
  const ctx = await requireAdmin();
  if (ctx.admin.role !== "owner") redirect("/admin?e=owner-only");
  return ctx;
}
