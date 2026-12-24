import { cache } from "react";
import { supabaseServer } from "@/lib/supabase/server";
import { configured } from "@/lib/updates";
import { SERVICES, CATEGORIES, type Svc, type Cat } from "@/data/services";
import { PHONES, EMAIL, WHATSAPP } from "@/lib/site";

export type Settings = {
  name: string; phone_1: { name: string; number: string }; phone_2: { name: string; number: string };
  whatsapp: string; email: string; address: string; hours: string; maps_url: string; maps_embed_url?: string;
  logo_url?: string; logo_light_url?: string;
  social: { facebook?: string; instagram?: string; youtube?: string }; footer_note?: string; seo_title?: string; seo_description?: string;
};
export const DEFAULT_SETTINGS: Settings = {
  name: "LOTUS ONLINE SERVICES", phone_1: PHONES[0], phone_2: PHONES[1], whatsapp: WHATSAPP, email: EMAIL,
  address: "In front of GDC College, Dadaji Mandir Marg, Padawa, Khandwa, Madhya Pradesh 450001", hours: "", maps_url: "", maps_embed_url: "",
  logo_url: "", logo_light_url: "", social: {},
};

export const siteLogo = (s: Pick<Settings, "logo_url">) => s.logo_url || "/logo.png";
export const siteLogoLight = (s: Pick<Settings, "logo_url" | "logo_light_url">) => s.logo_light_url || s.logo_url || "/logo-light.png";

export const getSettings = cache(async (): Promise<Settings> => {
  if (!configured()) return DEFAULT_SETTINGS;
  try {
    const db = await supabaseServer();
    const { data } = await db.from("site_settings").select("value").eq("key", "business").maybeSingle();
    return data?.value ? { ...DEFAULT_SETTINGS, ...(data.value as Partial<Settings>) } : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
});

export const getCategories = cache(async (): Promise<Cat[]> => {
  if (!configured()) return CATEGORIES;
  try {
    const db = await supabaseServer();
    const { data } = await db.from("service_categories").select("slug,name_en,name_hi,icon").order("sort_order");
    if (data?.length) return data.map((c) => ({ slug: c.slug, en: c.name_en, hi: c.name_hi ?? c.name_en, icon: c.icon ?? "Layers" }));
  } catch {}
  return CATEGORIES;
});

// Live services come from the database; the static list is only a fallback before Supabase is connected.
export const getServices = cache(async (): Promise<Svc[]> => {
  if (!configured()) return SERVICES;
  try {
    const db = await supabaseServer();
    const { data, error } = await db.from("services").select("slug,title_en,title_hi,summary_en,summary_hi,details_en,details_hi,icon,image_url,price_text,sort_order,service_categories(slug)").eq("is_active", true).order("sort_order");
    if (!error && data && data.length) {
      return data.map((s) => {
        const c = s.service_categories as unknown as { slug: string } | { slug: string }[] | null;
        return {
          slug: s.slug,
          cat: (Array.isArray(c) ? c[0]?.slug : c?.slug) ?? "other",
          en: s.title_en,
          hi: s.title_hi ?? s.title_en,
          desc: s.summary_en ?? "",
          desc_hi: s.summary_hi,
          icon: s.icon ?? "Layers",
          price: s.price_text,
          image: s.image_url,
          details: s.details_en,
          details_hi: s.details_hi,
        };
      });
    }
  } catch {}
  return SERVICES;
});

export type Banner = { id: string; title: string; subtitle: string | null; image_url: string | null; cta_label: string | null; cta_url: string | null };
export const getBanners = cache(async (): Promise<Banner[]> => {
  if (!configured()) return [];
  try {
    const db = await supabaseServer();
    const { data } = await db.from("banners").select("id,title,subtitle,image_url,cta_label,cta_url").eq("is_active", true).order("sort_order").limit(4);
    return (data as Banner[]) ?? [];
  } catch { return []; }
});
