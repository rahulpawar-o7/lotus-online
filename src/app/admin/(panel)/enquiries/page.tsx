import { requireAdmin } from "@/lib/admin";
import { setEnquiryStatus } from "@/lib/update-actions";
import { MessageCircle, Phone } from "lucide-react";

export const dynamic = "force-dynamic";
const STATUSES = ["new", "contacted", "in_progress", "completed", "cancelled"];

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const { db } = await requireAdmin();
  let q = db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(100);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold">Customer Enquiries</h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <a href="/admin/enquiries" className={`rounded-full border px-4 py-1.5 ${!status ? "bg-navy text-white" : "border-line bg-white"}`}>All</a>
        {STATUSES.map((s) => <a key={s} href={`?status=${s}`} className={`rounded-full border px-4 py-1.5 ${status === s ? "bg-navy text-white" : "border-line bg-white"}`}>{s.replace("_", " ")}</a>)}
      </div>
      <ul className="mt-5 grid gap-3">
        {(data ?? []).length === 0 && <li className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate-soft">No enquiries yet.</li>}
        {(data ?? []).map((e) => (
          <li key={e.id} className="rounded-xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="font-semibold">{e.name} <span className="font-normal text-slate-soft">· {e.mobile}</span></p>
                {e.service_label && <p className="text-sm text-orange-700">{e.service_label}</p>}
                {e.message && <p className="mt-1 text-sm text-slate-soft">{e.message}</p>}
                <p className="mt-1 text-xs text-slate-soft">{new Date(e.created_at).toLocaleString("en-IN")}</p></div>
              <div className="flex items-center gap-2">
                <a href={`tel:+91${e.mobile}`} aria-label="Call" className="grid h-10 w-10 place-items-center rounded-full bg-navy text-white"><Phone className="h-4 w-4" /></a>
                <a href={`https://wa.me/91${e.mobile}?text=${encodeURIComponent(`Hello ${e.name}, this is LOTUS ONLINE SERVICES regarding your enquiry${e.service_label ? " for " + e.service_label : ""}.`)}`} target="_blank" rel="noopener" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full bg-orange text-white"><MessageCircle className="h-4 w-4" /></a>
                <form action={setEnquiryStatus} className="flex gap-1.5"><input type="hidden" name="id" value={e.id} />
                  <select name="status" defaultValue={e.status} className="h-10 rounded-lg border border-line px-2 text-sm">{STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
                  <button className="h-10 rounded-lg bg-navy px-3 text-sm font-semibold text-white">Save</button></form>
              </div>
            </div>
          </li>))}
      </ul>
    </div>
  );
}
