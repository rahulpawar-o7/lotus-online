import { requireAdmin } from "@/lib/admin";
import { saveContentCategory, deleteContentCategory, saveServiceCategory, deleteServiceCategory } from "@/lib/admin-actions";
import { KINDS, kindLabel } from "@/lib/cms";
import { ICON_NAMES } from "@/data/services";
import { ConfirmButton } from "@/components/ConfirmButton";
import { F, Notice, inputCls } from "@/components/AdminBits";

export const dynamic = "force-dynamic";

type ContentCat = { id: string; slug: string; name_en: string; name_hi: string | null; kind: string; sort_order: number };
type ServiceCat = { id: string; slug: string; name_en: string; name_hi: string | null; icon: string | null; sort_order: number };

function ContentCatForm({ c }: { c?: ContentCat }) {
  return (
    <form action={saveContentCategory} className="grid gap-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Name (English)"><input name="name_en" required defaultValue={c?.name_en} className={inputCls} /></F>
        <F label="Name (Hindi, optional)"><input name="name_hi" defaultValue={c?.name_hi ?? ""} className={inputCls} /></F>
        <F label="Used for">
          <select name="kind" defaultValue={c?.kind ?? "scheme"} className={inputCls}>
            {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
          </select>
        </F>
        <F label="Sort order" hint="Smaller number shows first."><input name="sort_order" type="number" min={0} defaultValue={c?.sort_order ?? 0} className={inputCls} /></F>
      </div>
      <F label="Slug (optional)" hint="Leave empty to auto-generate from English name."><input name="slug" defaultValue={c?.slug ?? ""} className={inputCls} /></F>
      <button className="h-11 w-fit rounded-full bg-orange px-7 font-semibold text-white hover:bg-orange-700">{c ? "Save changes" : "Add category"}</button>
    </form>
  );
}

function ServiceCatForm({ c }: { c?: ServiceCat }) {
  return (
    <form action={saveServiceCategory} className="grid gap-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Name (English)"><input name="name_en" required defaultValue={c?.name_en} className={inputCls} /></F>
        <F label="Name (Hindi, optional)"><input name="name_hi" defaultValue={c?.name_hi ?? ""} className={inputCls} /></F>
        <F label="Icon">
          <select name="icon" defaultValue={c?.icon ?? "Layers"} className={inputCls}>
            {ICON_NAMES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </F>
        <F label="Sort order" hint="Smaller number shows first."><input name="sort_order" type="number" min={0} defaultValue={c?.sort_order ?? 0} className={inputCls} /></F>
      </div>
      <F label="Slug (optional)" hint="Leave empty to auto-generate from English name."><input name="slug" defaultValue={c?.slug ?? ""} className={inputCls} /></F>
      <button className="h-11 w-fit rounded-full bg-orange px-7 font-semibold text-white hover:bg-orange-700">{c ? "Save changes" : "Add service category"}</button>
    </form>
  );
}

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string; tab?: string }> }) {
  const sp = await searchParams;
  const tab = sp.tab === "services" ? "services" : "content";
  const { db } = await requireAdmin();
  const [{ data: contentCats }, { data: serviceCats }] = await Promise.all([
    db.from("content_categories").select("*").order("kind").order("sort_order").order("name_en"),
    db.from("service_categories").select("*").order("sort_order").order("name_en"),
  ]);
  const cList = (contentCats ?? []) as ContentCat[];
  const sList = (serviceCats ?? []) as ServiceCat[];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold">Categories</h1>
      <p className="mt-1 mb-5 text-sm text-slate-soft">Manage categories for schemes/vacancies/updates and for services without running SQL.</p>
      <Notice saved={sp.saved} err={sp.err} />

      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        <a href="/admin/categories?tab=content" className={`rounded-full border px-4 py-2 font-medium ${tab === "content" ? "border-navy bg-navy text-white" : "border-line bg-white"}`}>Content Categories ({cList.length})</a>
        <a href="/admin/categories?tab=services" className={`rounded-full border px-4 py-2 font-medium ${tab === "services" ? "border-navy bg-navy text-white" : "border-line bg-white"}`}>Service Categories ({sList.length})</a>
      </div>

      {tab === "content" ? (
        <section>
          <details className="mb-5 rounded-xl border border-line bg-white p-5">
            <summary className="cursor-pointer font-semibold">+ Add a content category</summary>
            <div className="mt-4"><ContentCatForm /></div>
          </details>
          {cList.length === 0 && <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate-soft">No content categories yet. Run supabase/seed.sql or add one above.</p>}
          <ul className="grid gap-3">
            {cList.map((c) => (
              <li key={c.id} className="rounded-xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{c.name_en} {c.name_hi && <span className="font-normal text-slate-soft">· {c.name_hi}</span>}</p>
                    <p className="text-xs text-slate-soft">{kindLabel(c.kind)} · slug: <code>{c.slug}</code> · order: {c.sort_order}</p>
                  </div>
                  <form action={deleteContentCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message="Delete this category? Linked updates will keep working with no category." className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</ConfirmButton>
                  </form>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-navy/80">Edit</summary>
                  <div className="mt-4"><ContentCatForm c={c} /></div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section>
          <details className="mb-5 rounded-xl border border-line bg-white p-5">
            <summary className="cursor-pointer font-semibold">+ Add a service category</summary>
            <div className="mt-4"><ServiceCatForm /></div>
          </details>
          {sList.length === 0 && <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate-soft">No service categories yet. Run supabase/seed.sql or add one above.</p>}
          <ul className="grid gap-3">
            {sList.map((c) => (
              <li key={c.id} className="rounded-xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{c.name_en} {c.name_hi && <span className="font-normal text-slate-soft">· {c.name_hi}</span>}</p>
                    <p className="text-xs text-slate-soft">icon: {c.icon ?? "Layers"} · slug: <code>{c.slug}</code> · order: {c.sort_order}</p>
                  </div>
                  <form action={deleteServiceCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message="Delete this service category? Services in it will remain active without a category." className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</ConfirmButton>
                  </form>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-navy/80">Edit</summary>
                  <div className="mt-4"><ServiceCatForm c={c} /></div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
