import { supabaseServer } from "@/lib/supabase/server";
import { statusOf, type LiveStatus } from "@/lib/status";
export { statusOf } from "@/lib/status";

export type SortOption = "newest" | "closing_soon" | "oldest" | "title";

export type UpdateRow = {
  id: string; kind: string; slug: string; title: string; title_hi: string | null;
  department: string | null; department_hi?: string | null; govt_level: string;
  category_id: string | null; short_description: string | null; short_description_hi?: string | null;
  last_date: string | null; start_date: string | null;
  last_verified_at: string | null; source_url: string | null; publish_at: string | null; is_featured: boolean; origin: string;
};
export type UpdateFull = UpdateRow & {
  detailed_description: string | null; detailed_description_hi?: string | null;
  eligibility: string | null; eligibility_hi?: string | null;
  benefits: string | null; benefits_hi?: string | null;
  required_documents: string | null; required_documents_hi?: string | null;
  how_to_apply: string | null; how_to_apply_hi?: string | null;
  important_dates: { label: string; date: string }[];
  location: string | null; location_hi?: string | null;
  total_posts: string | null;
  qualification: string | null; qualification_hi?: string | null;
  age_limit: string | null; age_limit_hi?: string | null;
  application_fee: string | null; application_fee_hi?: string | null;
  selection_process: string | null; selection_process_hi?: string | null;
  salary: string | null; salary_hi?: string | null;
  application_link: string | null; official_link: string | null; image_url: string | null; pdf_url: string | null; expires_at: string | null;
};
export type Category = { id: string; slug: string; name_en: string; name_hi: string | null; kind: string };

export const configured = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const COLS = "id,kind,slug,title,title_hi,department,department_hi,govt_level,category_id,short_description,short_description_hi,last_date,start_date,last_verified_at,source_url,publish_at,is_featured,origin";

export type Filters = { q?: string; level?: string; category?: string; status?: string; sort?: string };

export function sortUpdates(rows: UpdateRow[], sort?: string): UpdateRow[] {
  const copy = [...rows];
  switch (sort) {
    case "closing_soon":
      return copy.sort((a, b) => {
        const rank = (r: UpdateRow) => {
          const st = statusOf(r.last_date, r.start_date);
          if (st === "closing") return 0;
          if (st === "open") return r.last_date ? 1 : 2;
          if (st === "upcoming") return 3;
          return 4;
        };
        const ra = rank(a);
        const rb = rank(b);
        if (ra !== rb) return ra - rb;
        if (a.last_date && b.last_date) return a.last_date.localeCompare(b.last_date);
        return (b.publish_at ?? "").localeCompare(a.publish_at ?? "");
      });
    case "oldest":
      return copy.sort((a, b) => (a.publish_at ?? "").localeCompare(b.publish_at ?? ""));
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "newest":
    default:
      return copy.sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return (b.publish_at ?? "").localeCompare(a.publish_at ?? "");
      });
  }
}

export async function listUpdates(kinds: string[], f: Filters | string = {}): Promise<UpdateRow[]> {
  if (!configured()) return [];
  const o: Filters = typeof f === "string" ? { q: f } : f;
  const db = await supabaseServer();
  let query = db.from("public_updates").select(COLS).in("kind", kinds)
    .order("is_featured", { ascending: false }).order("publish_at", { ascending: false, nullsFirst: false }).limit(200);
  if (o.q) {
    const clean = o.q.replace(/[%,()]/g, " ").trim();
    if (clean) {
      query = query.or(`title.ilike.%${clean}%,title_hi.ilike.%${clean}%,department.ilike.%${clean}%,short_description.ilike.%${clean}%`);
    }
  }
  if (o.level === "central" || o.level === "state") query = query.eq("govt_level", o.level);
  if (o.category) query = query.eq("category_id", o.category);
  const { data } = await query;
  let rows = (data as UpdateRow[]) ?? [];
  if (o.status) rows = rows.filter((r) => statusOf(r.last_date, r.start_date) === (o.status as LiveStatus));
  return sortUpdates(rows, o.sort);
}

export async function getUpdate(slug: string, kinds: string[]): Promise<UpdateFull | null> {
  if (!configured()) return null;
  const db = await supabaseServer();
  const { data } = await db.from("public_updates").select("*").eq("slug", slug).in("kind", kinds).maybeSingle();
  return (data as UpdateFull) ?? null;
}

export async function listCategories(kind?: string | string[]): Promise<Category[]> {
  if (!configured()) return [];
  const db = await supabaseServer();
  let query = db.from("content_categories").select("id,slug,name_en,name_hi,kind").order("sort_order");
  if (Array.isArray(kind)) query = query.in("kind", kind);
  else if (kind) query = query.eq("kind", kind);
  const { data } = await query;
  return (data as Category[]) ?? [];
}

export async function relatedUpdates(u: UpdateFull): Promise<UpdateRow[]> {
  const db = await supabaseServer();
  let q = db.from("public_updates").select(COLS).eq("kind", u.kind).neq("id", u.id).limit(3);
  q = u.category_id ? q.eq("category_id", u.category_id) : q;
  const { data } = await q.order("publish_at", { ascending: false });
  return (data as UpdateRow[]) ?? [];
}
