import Link from "next/link";
import { Briefcase, FilePlus2, Landmark, Inbox, MessageCircle, Phone, ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { kindLabel } from "@/lib/cms";
import { deleteUpdate } from "@/lib/update-actions";
import { ConfirmButton } from "@/components/ConfirmButton";

export const dynamic = "force-dynamic";
const iso = (d: Date) => d.toISOString().slice(0, 10);
const TONE: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-700",
  draft: "bg-slate-100 text-slate-600",
  scheduled: "bg-sky-50 text-sky-700",
  unpublished: "bg-orange/15 text-orange-700",
};

export default async function Dashboard() {
  const { db, admin } = await requireAdmin();
  const today = iso(new Date());
  const head = { count: "exact" as const, head: true };

  // Lightweight parallel queries only — no 2000-row table scans on dashboard load.
  const [
    vacs,
    schemes,
    servicesCount,
    newEnq,
    drafts,
    enqTotal,
    recentUpdates,
    recentEnq,
    auditRecent,
  ] = await Promise.all([
    db.from("updates").select("id", head).eq("status", "published").eq("kind", "vacancy").or(`last_date.is.null,last_date.gte.${today}`),
    db.from("updates").select("id", head).eq("status", "published").eq("kind", "scheme"),
    db.from("services").select("id", head).eq("is_active", true),
    db.from("enquiries").select("id", head).eq("status", "new"),
    db.from("updates").select("id", head).eq("status", "draft"),
    db.from("enquiries").select("id", head),
    db.from("updates").select("id,title,kind,status,last_date").order("updated_at", { ascending: false }).limit(6),
    db.from("enquiries").select("id,name,mobile,service_label,status,created_at").order("created_at", { ascending: false }).limit(5),
    db.from("audit_logs").select("action,entity,created_at").order("created_at", { ascending: false }).limit(6),
  ]);

  const actions = [
    { href: "/admin/updates/new?kind=vacancy", title: "+ Add New Vacancy", sub: "Nayi sarkari bharti jodein", icon: FilePlus2, primary: true },
    { href: "/admin/updates/new?kind=scheme", title: "+ Add New Scheme", sub: "Nayi yojana ya scholarship", icon: Landmark, primary: false },
    { href: "/admin/services", title: "Manage Services", sub: "Services add, edit, delete karein", icon: Briefcase, primary: false },
    { href: "/admin/enquiries", title: "Customer Enquiries", sub: `${newEnq.count ?? 0} naye messages`, icon: Inbox, primary: false },
  ];

  const stats = [
    { label: "Open Vacancies", value: vacs.count ?? 0, href: "/admin/updates?kind=vacancy" },
    { label: "Live Schemes", value: schemes.count ?? 0, href: "/admin/updates?kind=scheme" },
    { label: "Active Services", value: servicesCount.count ?? 0, href: "/admin/services" },
    { label: "New Enquiries", value: newEnq.count ?? 0, href: "/admin/enquiries?status=new" },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-semibold">Namaste, {admin.full_name}</h1>
        <p className="mt-1 text-sm text-slate-soft">
          Yahan se services, vacancies, schemes aur updates aasani se Add, Edit ya Delete karein.
        </p>
      </div>

      {/* Big simple quick actions */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map(({ href, title, sub, icon: I, primary }) => (
          <Link
            key={href}
            href={href}
            prefetch={false}
            className={`group flex flex-col rounded-xl border p-5 transition hover:-translate-y-0.5 hover:shadow-md ${
              primary
                ? "border-orange bg-orange text-white"
                : "border-line bg-white text-navy hover:border-orange"
            }`}
          >
            <I className={`h-6 w-6 ${primary ? "text-white" : "text-orange"}`} />
            <span className="mt-3 font-display text-lg font-semibold leading-tight">{title}</span>
            <span className={`mt-1 text-xs ${primary ? "text-white/90" : "text-slate-soft"}`}>{sub}</span>
          </Link>
        ))}
      </div>

      {/* Simple clickable stats */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            prefetch={false}
            className="rounded-xl border border-line bg-white p-4 transition hover:border-navy"
          >
            <p className="text-xs text-slate-soft">{s.label}</p>
            <div className="mt-1 flex items-end justify-between">
              <p className="font-display text-3xl font-semibold">{s.value}</p>
              <ChevronRight className="h-4 w-4 text-slate-soft" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Vacancies & Updates */}
      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold">Recent Vacancies & Updates</h2>
            <p className="text-xs text-slate-soft">{drafts.count ?? 0} draft(s) saved</p>
          </div>
          <Link href="/admin/updates" prefetch={false} className="text-sm font-semibold text-orange hover:underline">
            View all →
          </Link>
        </div>

        {(recentUpdates.data ?? []).length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-line p-6 text-center text-sm text-slate-soft">
            Abhi koi vacancy ya scheme nahi dali hai. Upar &ldquo;+ Add New Vacancy&rdquo; dabakar shuru karein.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {recentUpdates.data!.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{u.title}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-soft">
                    <span>{kindLabel(u.kind)}</span>
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${TONE[u.status] ?? "bg-slate-100 text-slate-600"}`}>
                      {u.status}
                    </span>
                    {u.last_date && <span>Last date: {u.last_date}</span>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/updates/${u.id}/preview`} prefetch={false} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-navy">
                    Preview
                  </Link>
                  <Link href={`/admin/updates/${u.id}`} prefetch={false} className="rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white">
                    Edit
                  </Link>
                  <form action={deleteUpdate}>
                    <input type="hidden" name="id" value={u.id} />
                    <ConfirmButton
                      message="Delete this item permanently?"
                      className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent Enquiries */}
      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">Recent Enquiries</h2>
          <Link href="/admin/enquiries" prefetch={false} className="text-sm font-semibold text-orange hover:underline">
            View all ({enqTotal.count ?? 0}) →
          </Link>
        </div>

        {(recentEnq.data ?? []).length === 0 ? (
          <p className="mt-4 text-sm text-slate-soft">Abhi koi customer enquiry nahi aayi hai.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {recentEnq.data!.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">
                    {e.name} <span className="font-normal text-slate-soft">· {e.mobile}</span>
                  </p>
                  <p className="text-xs text-slate-soft">
                    {e.service_label ? `${e.service_label} · ` : ""}
                    {new Date(e.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a href={`tel:+91${e.mobile}`} aria-label={`Call ${e.name}`} className="grid h-9 w-9 place-items-center rounded-full bg-navy text-white">
                    <Phone className="h-4 w-4" />
                  </a>
                  <a
                    href={`https://wa.me/91${e.mobile}?text=${encodeURIComponent(`Hello ${e.name}, this is LOTUS ONLINE SERVICES.`)}`}
                    target="_blank"
                    rel="noopener"
                    aria-label={`WhatsApp ${e.name}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-orange text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent activity */}
      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent activity</h2>
          <Link href="/admin/audit" prefetch={false} className="text-xs font-semibold text-orange hover:underline">Full Audit Log →</Link>
        </div>
        {(auditRecent.data ?? []).length === 0 ? (
          <p className="text-sm text-slate-soft">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {auditRecent.data!.map((a, i) => (
              <li key={i} className="flex justify-between py-2">
                <span>{a.action} · {a.entity}</span>
                <span className="text-slate-soft">{new Date(a.created_at).toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
