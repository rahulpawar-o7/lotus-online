import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { kindLabel } from "@/lib/cms";

export const dynamic = "force-dynamic";
const iso = (d: Date) => d.toISOString().slice(0, 10);
const maxVal = (o: Record<string, number>) => Math.max(1, ...Object.values(o));

function dateRange() {
  const now = new Date();
  const in7 = new Date(now);
  in7.setUTCDate(in7.getUTCDate() + 7);
  return { today: iso(now), in7: iso(in7) };
}

function Bars({ data, label }: { data: Record<string, number>; label: (k: string) => string }) {
  if (Object.keys(data).length === 0) return <p className="text-sm text-slate-soft">No data yet.</p>;
  const m = maxVal(data);
  return (
    <ul className="space-y-2.5">
      {Object.entries(data).map(([k, v]) => (
        <li key={k} className="text-sm">
          <div className="flex justify-between"><span>{label(k)}</span><span className="font-semibold">{v}</span></div>
          <div className="mt-1 h-2 rounded-full bg-paper"><div className="h-2 rounded-full bg-orange" style={{ width: `${(v / m) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export default async function Dashboard() {
  const { db } = await requireAdmin();
  const { today, in7 } = dateRange();
  const head = { count: "exact" as const, head: true };
  const [pub, schemes, vacs, expiring, drafts, newEnq, enqAll, kinds, enqRecent, recent] = await Promise.all([
    db.from("updates").select("id", head).eq("status", "published"),
    db.from("updates").select("id", head).eq("status", "published").eq("kind", "scheme"),
    db.from("updates").select("id", head).eq("status", "published").eq("kind", "vacancy").or(`last_date.is.null,last_date.gte.${today}`),
    db.from("updates").select("id", head).eq("status", "published").gte("last_date", today).lte("last_date", in7),
    db.from("updates").select("id", head).eq("status", "draft"),
    db.from("enquiries").select("id", head).eq("status", "new"),
    db.from("enquiries").select("id", head),
    db.from("updates").select("kind").eq("status", "published").limit(2000),
    db.from("enquiries").select("status").limit(2000),
    db.from("audit_logs").select("action,entity,created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  const cards = [
    ["Published updates", pub.count], ["Active schemes", schemes.count], ["Open vacancies", vacs.count],
    ["Expiring in 7 days", expiring.count], ["Draft items", drafts.count], ["New enquiries", newEnq.count],
  ];
  const byKind: Record<string, number> = {};
  (kinds.data ?? []).forEach((r) => (byKind[r.kind] = (byKind[r.kind] ?? 0) + 1));
  const byStatus: Record<string, number> = {};
  (enqRecent.data ?? []).forEach((r) => (byStatus[r.status] = (byStatus[r.status] ?? 0) + 1));

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <Link href="/admin/updates/new" className="rounded-full bg-orange px-5 py-2.5 font-semibold text-white hover:bg-orange-700">+ Add New Update</Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map(([l, v]) => (<div key={l as string} className="rounded-xl border border-line bg-white p-4"><p className="text-xs text-slate-soft">{l}</p><p className="mt-1 font-display text-3xl font-semibold">{v ?? 0}</p></div>))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5"><h2 className="mb-4 font-display text-lg font-semibold">Published by category</h2><Bars data={byKind} label={kindLabel} /></section>
        <section className="rounded-xl border border-line bg-white p-5"><h2 className="mb-1 font-display text-lg font-semibold">Enquiries by status</h2><p className="mb-4 text-xs text-slate-soft">Total: {enqAll.count ?? 0}</p><Bars data={byStatus} label={(k) => k.replace("_", " ")} /></section>
      </div>
      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Recent activity</h2>
          <Link href="/admin/audit" className="text-sm font-semibold text-orange hover:underline">View full audit log</Link>
        </div>
        {(recent.data ?? []).length === 0 ? <p className="text-sm text-slate-soft">No activity yet.</p> :
          <ul className="divide-y divide-line text-sm">{recent.data!.map((a, i) => (<li key={i} className="flex justify-between py-2"><span>{a.action} · {a.entity}</span><span className="text-slate-soft">{new Date(a.created_at).toLocaleString("en-IN")}</span></li>))}</ul>}
      </section>
    </div>
  );
}
