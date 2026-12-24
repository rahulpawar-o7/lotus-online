"use server";
import { z } from "zod";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";
import { configured } from "@/lib/updates";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  service: z.string().trim().max(120).optional(),
  message: z.string().trim().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot
});

// Simple in-memory limiter (per server instance). Use Upstash/Redis for multi-instance deployments.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(); const arr = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  arr.push(now); hits.set(ip, arr); return arr.length > 5;
}

export type EnquiryState = { ok?: boolean; error?: string; fields?: Record<string, string> };

export async function submitEnquiry(_: EnquiryState, fd: FormData): Promise<EnquiryState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (limited(ip)) return { error: "Too many requests. Please try again later or message us on WhatsApp." };
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((i) => (fields[String(i.path[0])] = i.message));
    return { fields };
  }
  const d = parsed.data;
  if (d.website) return { ok: true }; // bot: pretend success
  if (!configured()) return { error: "Online form is not connected yet. Please use WhatsApp or call us." };
  const db = await supabaseServer();
  const { error } = await db.from("enquiries").insert({ name: d.name, mobile: d.mobile, email: d.email || null, service_label: d.service || null, message: d.message || null });
  if (error) return { error: "Could not save your enquiry. Please use WhatsApp or call us." };
  return { ok: true };
}
