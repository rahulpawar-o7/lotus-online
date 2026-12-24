import { requireAdmin } from "@/lib/admin";
import { saveBanner, toggleBanner, deleteBanner } from "@/lib/admin-actions";
import { ConfirmButton } from "@/components/ConfirmButton";
import { F, Notice, inputCls } from "@/components/AdminBits";

export const dynamic = "force-dynamic";
type B = { id: string; title: string; subtitle: string | null; cta_label: string | null; cta_url: string | null; starts_on: string | null; ends_on: string | null; is_active: boolean; sort_order: number; image_url: string | null };

function BannerForm({ b }: { b?: B }) {
  return (
    <form action={saveBanner} encType="multipart/form-data" className="grid gap-4">
      {b && <input type="hidden" name="id" value={b.id} />}
      <F label="Banner headline"><input name="title" required defaultValue={b?.title} className={inputCls} /></F>
      <F label="Small text (optional)"><input name="subtitle" defaultValue={b?.subtitle ?? ""} className={inputCls} /></F>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Button text"><input name="cta_label" defaultValue={b?.cta_label ?? ""} className={inputCls} /></F>
        <F label="Button link" hint="https://… or /services"><input name="cta_url" defaultValue={b?.cta_url ?? ""} className={inputCls} /></F>
        <F label="Show from"><input name="starts_on" type="date" defaultValue={b?.starts_on ?? ""} className={inputCls} /></F>
        <F label="Show until"><input name="ends_on" type="date" defaultValue={b?.ends_on ?? ""} className={inputCls} /></F>
        <F label="Order" hint="Smaller number shows first."><input name="sort_order" type="number" min={0} defaultValue={b?.sort_order ?? 0} className={inputCls} /></F>
        <F label="Image (optional)"><input name="image" type="file" accept="image/jpeg,image/png,image/webp" className={`${inputCls} py-2.5`} /></F>
      </div>
      {b?.image_url && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-paper p-3 text-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.image_url} alt={b.title} className="h-12 w-16 rounded object-cover" />
          <a href={b.image_url} target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Open current image</a>
          <label className="inline-flex items-center gap-1.5 text-red-600"><input type="checkbox" name="remove_image" className="h-3.5 w-3.5" />Remove image</label>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={b ? b.is_active : true} className="h-4 w-4" />Active</label>
      <button className="h-12 w-fit rounded-full bg-orange px-8 font-semibold text-white hover:bg-orange-700">{b ? "Save changes" : "Add banner"}</button>
    </form>
  );
}

export default async function Banners({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const { data } = await db.from("banners").select("*").order("sort_order");
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-semibold">Homepage Banners</h1>
      <p className="mt-1 mb-5 text-sm text-slate-soft">Announcements shown on the homepage. Use dates to schedule them.</p>
      <Notice saved={sp.saved} err={sp.err} />
      <details className="mb-6 rounded-xl border border-line bg-white p-5"><summary className="cursor-pointer font-semibold">+ Add a banner</summary><div className="mt-4"><BannerForm /></div></details>
      {(data ?? []).length === 0 && <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate-soft">No banners yet.</p>}
      <ul className="grid gap-3">{((data ?? []) as B[]).map((b) => (
        <li key={b.id} className="rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold">{b.title} {!b.is_active && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase">Off</span>}</p>
            <div className="flex gap-2">
              <form action={toggleBanner}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="on" value={b.is_active ? "0" : "1"} /><button className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold">{b.is_active ? "Turn off" : "Turn on"}</button></form>
              <form action={deleteBanner}><input type="hidden" name="id" value={b.id} /><ConfirmButton message="Delete this banner?" className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600">Delete</ConfirmButton></form>
            </div>
          </div>
          <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-navy/80">Edit</summary><div className="mt-4"><BannerForm b={b} /></div></details>
        </li>))}</ul>
    </div>
  );
}
