import type { supabaseServer } from "@/lib/supabase/server";
export async function listCategories(db: Awaited<ReturnType<typeof supabaseServer>>) {
  const { data } = await db.from("content_categories").select("id,name_en,kind").order("kind").order("sort_order");
  return (data ?? []) as { id: string; name_en: string; kind: string }[];
}
