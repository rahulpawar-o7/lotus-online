import { requireAdmin } from "@/lib/admin";
import { saveService, toggleService, deleteService } from "@/lib/admin-actions";
import { ICON_NAMES } from "@/data/services";
import { ConfirmButton } from "@/components/ConfirmButton";
import { F, Notice, inputCls, areaCls } from "@/components/AdminBits";

export const dynamic = "force-dynamic";
type S = {
  id: string; title_en: string; title_hi: string | null;
  summary_en: string | null; summary_hi: string | null;
  details_en: string | null; details_hi: string | null;
  price_text: string | null; icon: string | null; sort_order: number; is_active: boolean; category_id: string | null; image_url: string | null;
};

function ServiceForm({ s, cats }: { s?: S; cats: { id: string; name_en: string }[] }) {
  return (
    <form action={saveService} encType="multipart/form-data" className="grid gap-4">
      {s && <input type="hidden" name="id" value={s.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Service name (English)"><input name="title_en" required defaultValue={s?.title_en} className={inputCls} /></F>
        <F label="Service name (Hindi)"><input name="title_hi" defaultValue={s?.title_hi ?? ""} className={inputCls} /></F>
        <F label="Category"><select name="category_id" defaultValue={s?.category_id ?? ""} className={inputCls}><option value="">—</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></F>
        <F label="Icon"><select name="icon" defaultValue={s?.icon ?? "Layers"} className={inputCls}>{ICON_NAMES.map((i) => <option key={i}>{i}</option>)}</select></F>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Short description (English)"><textarea name="summary_en" rows={2} defaultValue={s?.summary_en ?? ""} className={areaCls} /></F>
        <F label="Short description (Hindi, optional)"><textarea name="summary_hi" rows={2} defaultValue={s?.summary_hi ?? ""} className={areaCls} /></F>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Detailed description (English, optional)"><textarea name="details_en" rows={4} defaultValue={s?.details_en ?? ""} className={areaCls} /></F>
        <F label="Detailed description (Hindi, optional)"><textarea name="details_hi" rows={4} defaultValue={s?.details_hi ?? ""} className={areaCls} /></F>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <F label="Price (optional)" hint="Leave empty to show no price. Example: Starting ₹500"><input name="price_text" defaultValue={s?.price_text ?? ""} className={inputCls} /></F>
        <F label="Display order" hint="Smaller number shows first."><input name="sort_order" type="number" min={0} defaultValue={s?.sort_order ?? 0} className={inputCls} /></F>
        <F label="Card image (optional)" hint="JPG/PNG/WebP, max 3 MB. Shown on service card & page.">
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" className={`${inputCls} py-2.5`} />
        </F>
      </div>
      {s?.image_url && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-paper p-3 text-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image_url} alt={s.title_en} className="h-14 w-20 rounded object-cover" />
          <a href={s.image_url} target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Open current image</a>
          <label className="inline-flex items-center gap-1.5 text-red-600"><input type="checkbox" name="remove_image" className="h-3.5 w-3.5" />Remove image</label>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={s ? s.is_active : true} className="h-4 w-4" />Show on website</label>
      <button className="h-12 w-fit rounded-full bg-orange px-8 font-semibold text-white hover:bg-orange-700">{s ? "Save changes" : "Add service"}</button>
    </form>
  );
}

export default async function Services({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const [{ data }, { data: cats }] = await Promise.all([
    db.from("services").select("*").order("sort_order").order("title_en"),
    db.from("service_categories").select("id,name_en").order("sort_order"),
  ]);
  const list = (data ?? []) as S[];
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold">Services</h1>
      <p className="mt-1 mb-5 text-sm text-slate-soft">Prices are shown on the website only if you enter one. Upload an image to show it on the service card.</p>
      <Notice saved={sp.saved} err={sp.err} />
      <details className="mb-6 rounded-xl border border-line bg-white p-5"><summary className="cursor-pointer font-semibold">+ Add a new service</summary><div className="mt-4"><ServiceForm cats={cats ?? []} /></div></details>
      {list.length === 0 && <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate-soft">No services in the database yet. Run supabase/seed.sql or add one above.</p>}
      <ul className="grid gap-3">
        {list.map((s) => (
          <li key={s.id} className="rounded-xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {s.image_url && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={s.image_url} alt="" className="h-10 w-14 rounded object-cover" />
                )}
                <div>
                  <p className="font-semibold">{s.title_en} {!s.is_active && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase">Hidden</span>}</p>
                  {s.price_text && <p className="text-sm text-orange-700">{s.price_text}</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <form action={toggleService}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="on" value={s.is_active ? "0" : "1"} /><button className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold">{s.is_active ? "Disable" : "Enable"}</button></form>
                <form action={deleteService}><input type="hidden" name="id" value={s.id} /><ConfirmButton message="Delete this service permanently?" className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600">Delete</ConfirmButton></form>
              </div>
            </div>
            <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-navy/80">Edit</summary><div className="mt-4"><ServiceForm s={s} cats={cats ?? []} /></div></details>
          </li>
        ))}
      </ul>
    </div>
  );
}
