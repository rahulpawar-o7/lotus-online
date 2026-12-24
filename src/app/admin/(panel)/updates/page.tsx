import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { KINDS, kindLabel } from "@/lib/cms";
import { setStatus, deleteUpdate } from "@/lib/update-actions";
import { ConfirmButton } from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";
const PER = 15;
const TONE: Record<string, string> = { published: "bg-emerald-50 text-emerald-700", draft: "bg-slate-100 text-slate-600", scheduled: "bg-sky-50 text-sky-700", unpublished: "bg-orange/15 text-orange-700" };

export default async function UpdatesAdmin({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string; status?: string; page?: string; saved?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const page = Math.max(1, Number(sp.page) || 1);
  let q = db.from("updates").select("id,title,kind,status,last_date,publish_at,origin,last_verified_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PER, page * PER - 1);
  if (sp.kind) q = q.eq("kind", sp.kind);
  if (sp.status) q = q.eq("status", sp.status);
  if (sp.q) q = q.ilike("title", `%${sp.q.replace(/[%,]/g, " ")}%`);
  const { data, count } = await q;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER));
  const link = (p: number) => `/admin/updates?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.kind ? { kind: sp.kind } : {}), ...(sp.status ? { status: sp.status } : {}), page: String(p) })}`;
  const sel = "h-11 rounded-lg border border-line bg-white px-3 text-sm";
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Updates & Schemes</h1>
        <Link href="/admin/updates/new" className="rounded-full bg-orange px-5 py-2.5 font-semibold text-white hover:bg-orange-700">+ Add New Update</Link>
      </div>
      {sp.saved && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">Saved successfully.</p>}
      {sp.deleted && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">Deleted.</p>}
      <form className="mt-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search title" className={`${sel} min-w-52 flex-1`} />
        <select name="kind" defaultValue={sp.kind ?? ""} className={sel}><option value="">All types</option>{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ""} className={sel}><option value="">All status</option>{["draft", "published", "scheduled", "unpublished"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="h-11 rounded-lg bg-navy px-5 text-sm font-semibold text-white">Filter</button>
      </form>
      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs uppercase tracking-wide text-slate-soft"><tr><th className="p-3">Title</th><th className="p-3">Type</th><th className="p-3">Status</th><th className="p-3">Last date</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-line">
            {(data ?? []).length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-soft">Nothing here yet. Click “+ Add New Update” to publish your first one.</td></tr>}
            {(data ?? []).map((r) => (
              <tr key={r.id}>
                <td className="max-w-sm p-3 font-medium">{r.title}{r.origin === "imported" && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase">Imported</span>}</td>
                <td className="p-3">{kindLabel(r.kind)}</td>
                <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[r.status]}`}>{r.status}</span></td>
                <td className="p-3">{r.last_date ?? "—"}</td>
                <td className="p-3"><div className="flex flex-wrap justify-end gap-2">
                  <Link href={`/admin/updates/${r.id}/preview`} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-navy">Preview</Link>
                  <Link href={`/admin/updates/${r.id}`} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-navy">Edit</Link>
                  {r.status === "published"
                    ? <form action={setStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value="unpublished" /><button className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-navy">Unpublish</button></form>
                    : <form action={setStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="to" value="published" /><button className="rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white">Publish</button></form>}
                  <form action={deleteUpdate}><input type="hidden" name="id" value={r.id} /><ConfirmButton message="Delete this permanently? This cannot be undone." className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</ConfirmButton></form>
                </div></td>
              </tr>))}
          </tbody>
        </table>
      </div>
      {pages > 1 && <div className="mt-4 flex items-center justify-between text-sm"><span>Page {page} of {pages} · {count} items</span><span className="flex gap-2">
        {page > 1 && <Link href={link(page - 1)} className="rounded-full border border-line px-4 py-2">Previous</Link>}
        {page < pages && <Link href={link(page + 1)} className="rounded-full border border-line px-4 py-2">Next</Link>}</span></div>}
    </div>
  );
}
