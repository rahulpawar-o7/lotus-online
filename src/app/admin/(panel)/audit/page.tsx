import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";
const PER = 25;

const ENTITIES = ["updates", "services", "service_categories", "content_categories", "banners", "enquiries", "site_settings", "external_sources", "import_logs", "admin_users", "session"];

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ action?: string; entity?: string; actor?: string; page?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const page = Math.max(1, Number(sp.page) || 1);

  let q = db
    .from("audit_logs")
    .select("id,actor_id,action,entity,entity_id,details,ip,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER, page * PER - 1);

  if (sp.action) q = q.ilike("action", `%${sp.action.replace(/[%,]/g, " ")}%`);
  if (sp.entity) q = q.eq("entity", sp.entity);
  if (sp.actor && /^[0-9a-f-]{36}$/i.test(sp.actor)) q = q.eq("actor_id", sp.actor);

  const [{ data: logs, count }, { data: admins }] = await Promise.all([
    q,
    db.from("admin_users").select("id,full_name,role").order("full_name"),
  ]);

  const adminMap = new Map<string, string>();
  (admins ?? []).forEach((a) => adminMap.set(a.id, `${a.full_name} (${a.role})`));

  const pages = Math.max(1, Math.ceil((count ?? 0) / PER));
  const link = (p: number) =>
    `/admin/audit?${new URLSearchParams({
      ...(sp.action ? { action: sp.action } : {}),
      ...(sp.entity ? { entity: sp.entity } : {}),
      ...(sp.actor ? { actor: sp.actor } : {}),
      page: String(p),
    })}`;
  const sel = "h-11 rounded-lg border border-line bg-white px-3 text-sm";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Audit Log</h1>
          <p className="mt-1 text-sm text-slate-soft">Read-only history of logins and changes made in the admin dashboard.</p>
        </div>
        <span className="rounded-full bg-white px-4 py-1.5 text-sm font-medium ring-1 ring-line">{count ?? 0} events</span>
      </div>

      <form className="mt-5 flex flex-wrap gap-2">
        <input name="action" defaultValue={sp.action} placeholder="Filter action (e.g. publish, login)" className={`${sel} min-w-52 flex-1`} />
        <select name="entity" defaultValue={sp.entity ?? ""} className={sel}>
          <option value="">All areas</option>
          {ENTITIES.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
        <select name="actor" defaultValue={sp.actor ?? ""} className={sel}>
          <option value="">All admins</option>
          {(admins ?? []).map((a) => <option key={a.id} value={a.id}>{a.full_name}</option>)}
        </select>
        <button className="h-11 rounded-lg bg-navy px-5 text-sm font-semibold text-white">Filter</button>
        {(sp.action || sp.entity || sp.actor) && <Link href="/admin/audit" className="grid h-11 place-items-center px-3 text-sm text-slate-soft hover:text-orange">Clear</Link>}
      </form>

      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs uppercase tracking-wide text-slate-soft">
            <tr>
              <th className="p-3">Time</th>
              <th className="p-3">Admin</th>
              <th className="p-3">Action</th>
              <th className="p-3">Area</th>
              <th className="p-3">Details</th>
              <th className="p-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(logs ?? []).length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-soft">No matching audit log entries.</td></tr>
            )}
            {(logs ?? []).map((l) => (
              <tr key={l.id} className="align-top">
                <td className="whitespace-nowrap p-3 text-xs text-slate-soft">{new Date(l.created_at).toLocaleString("en-IN")}</td>
                <td className="p-3">{l.actor_id ? adminMap.get(l.actor_id) ?? l.actor_id.slice(0, 8) : "System"}</td>
                <td className="p-3"><span className="rounded-full bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy">{l.action}</span></td>
                <td className="p-3 text-xs">
                  <p className="font-medium">{l.entity}</p>
                  {l.entity_id && <p className="text-slate-soft">{l.entity_id.slice(0, 12)}</p>}
                </td>
                <td className="max-w-xs p-3 text-xs text-slate-soft">
                  {l.details ? <code className="break-all">{JSON.stringify(l.details)}</code> : "—"}
                </td>
                <td className="whitespace-nowrap p-3 text-xs text-slate-soft">{l.ip ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span>Page {page} of {pages} · {count} events</span>
          <span className="flex gap-2">
            {page > 1 && <Link href={link(page - 1)} className="rounded-full border border-line bg-white px-4 py-2">Previous</Link>}
            {page < pages && <Link href={link(page + 1)} className="rounded-full border border-line bg-white px-4 py-2">Next</Link>}
          </span>
        </div>
      )}
    </div>
  );
}
