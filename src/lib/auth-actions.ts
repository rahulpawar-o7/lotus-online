"use server";
import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { configured } from "@/lib/updates";

const schema = z.object({ email: z.string().trim().email().max(120), password: z.string().min(1).max(200) });
const fails = new Map<string, number[]>();

export type LoginState = { error?: string; ok?: string };

async function getSiteOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function login(_: LoginState, fd: FormData): Promise<LoginState> {
  if (!configured()) return { error: "Admin is not connected to the database yet. See SETUP.md." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const now = Date.now();
  const recent = (fails.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 5) return { error: "Too many attempts. Please wait 15 minutes and try again." };

  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Enter a valid email and password." };

  const db = await supabaseServer();
  const { data, error } = await db.auth.signInWithPassword(p.data);
  const generic = "Incorrect email or password.";
  if (error || !data.user) { fails.set(ip, [...recent, now]); return { error: generic }; }

  const { data: admin } = await db.from("admin_users").select("is_active").eq("id", data.user.id).maybeSingle();
  if (!admin?.is_active) { await db.auth.signOut(); fails.set(ip, [...recent, now]); return { error: generic }; }

  await db.from("audit_logs").insert({ actor_id: data.user.id, action: "login", entity: "session", ip });
  fails.delete(ip);
  redirect("/admin");
}

// One-time email login link (magic link). Only works for existing authorised admin accounts.
export async function sendMagicLink(_: LoginState, fd: FormData): Promise<LoginState> {
  if (!configured()) return { error: "Admin is not connected to the database yet. See SETUP.md." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const now = Date.now();
  const recent = (fails.get(`otp:${ip}`) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 5) return { error: "Too many link requests. Please wait 15 minutes and try again." };

  const email = z.string().trim().email().max(120).safeParse(fd.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };

  fails.set(`otp:${ip}`, [...recent, now]);
  const origin = await getSiteOrigin();
  const db = await supabaseServer();
  await db.auth.signInWithOtp({
    email: email.data,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${origin}/auth/callback?next=/admin`,
    },
  });
  return { ok: "If this email is an authorised admin (like lotusonline11@gmail.com), a one-time sign-in link has been sent. Check your inbox (and spam folder)." };
}

export async function logout() {
  const db = await supabaseServer();
  await db.auth.signOut();
  redirect("/admin/login");
}

export async function sendReset(_: LoginState, fd: FormData): Promise<LoginState> {
  if (!configured()) return { error: "Admin is not connected to the database yet. See SETUP.md." };
  const email = z.string().trim().email().safeParse(fd.get("email"));
  if (!email.success) return { error: "Enter a valid email." };
  const origin = await getSiteOrigin();
  const db = await supabaseServer();
  await db.auth.resetPasswordForEmail(email.data, { redirectTo: `${origin}/auth/callback?next=/admin/set-password` });
  return { ok: "If this email belongs to an admin, a reset link has been sent." };
}

export async function setPassword(_: LoginState, fd: FormData): Promise<LoginState> {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return { error: "This reset link has expired. Please request a new one." };
  const pw = String(fd.get("password") ?? ""); const pw2 = String(fd.get("password2") ?? "");
  if (pw.length < 12) return { error: "Password must be at least 12 characters." };
  if (pw !== pw2) return { error: "The two passwords do not match." };
  const { error } = await db.auth.updateUser({ password: pw });
  if (error) return { error: "Could not update the password. Try a different one." };
  await db.from("audit_logs").insert({ actor_id: user.id, action: "password_change", entity: "session" });
  redirect("/admin");
}
