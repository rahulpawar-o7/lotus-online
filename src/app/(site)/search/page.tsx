import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getLang } from "@/lib/lang";
import { getServices } from "@/lib/content";
import { listUpdates } from "@/lib/updates";
import { pickLangRequired } from "@/lib/bilingual";
import { kindPath } from "@/lib/status";
import { StatusBadge, fmt } from "@/components/UpdateList";

export const metadata: Metadata = { title: "Search", robots: { index: false } };
export const dynamic = "force-dynamic";

const ALL_UPDATE_KINDS = ["scheme", "vacancy", "scholarship", "admission", "result", "exam", "admit_card", "form", "tender", "announcement", "business", "article"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; sort?: string }>;
}) {
  const { q = "", type = "all", sort = "newest" } = await searchParams;
  const lang = await getLang();
  const hi = lang === "hi";
  const needle = q.trim().toLowerCase();

  const wantServices = type === "all" || type === "services";
  const updateKinds =
    type === "schemes" ? ["scheme"] :
    type === "vacancies" ? ["vacancy"] :
    type === "updates" ? ALL_UPDATE_KINDS.filter((k) => k !== "scheme" && k !== "vacancy") :
    type === "all" ? ALL_UPDATE_KINDS : [];

  const [allServices, ups] = await Promise.all([
    needle && wantServices ? getServices() : Promise.resolve([]),
    needle && updateKinds.length > 0 ? listUpdates(updateKinds, { q: q.trim(), sort }) : Promise.resolve([]),
  ]);

  let svc = needle
    ? allServices.filter((s) => `${s.en} ${s.hi} ${s.desc} ${s.desc_hi ?? ""}`.toLowerCase().includes(needle))
    : [];

  if (sort === "title") {
    svc = [...svc].sort((a, b) => (hi ? a.hi : a.en).localeCompare(hi ? b.hi : b.en));
  }

  const sel = "h-12 rounded-full border border-line bg-white px-4 text-sm";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{hi ? "खोजें" : "Search"}</h1>
      <form className="mt-6 flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={q}
          autoFocus
          placeholder={hi ? "सेवा, योजना, भर्ती…" : "Services, schemes, vacancies…"}
          className="h-12 min-w-52 flex-1 rounded-full border border-line bg-white px-5"
        />
        <select name="type" defaultValue={type} aria-label={hi ? "प्रकार" : "Type"} className={sel}>
          <option value="all">{hi ? "सभी" : "All types"}</option>
          <option value="services">{hi ? "सेवाएं" : "Services"}</option>
          <option value="schemes">{hi ? "योजनाएं" : "Schemes"}</option>
          <option value="vacancies">{hi ? "भर्तियां" : "Vacancies"}</option>
          <option value="updates">{hi ? "अन्य अपडेट" : "Other updates"}</option>
        </select>
        <select name="sort" defaultValue={sort} aria-label={hi ? "क्रम" : "Sort"} className={sel}>
          <option value="newest">{hi ? "नवीनतम पहले" : "Newest first"}</option>
          <option value="closing_soon">{hi ? "जल्द बंद" : "Closing soon"}</option>
          <option value="oldest">{hi ? "पुराने पहले" : "Oldest first"}</option>
          <option value="title">{hi ? "नाम A–Z" : "Title A–Z"}</option>
        </select>
        <button className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy text-white" aria-label="Search">
          <Search className="h-5 w-5" />
        </button>
      </form>

      {needle && (
        <p className="mt-4 text-sm text-slate-soft">
          {hi
            ? `${svc.length + ups.length} परिणाम मिले`
            : `${svc.length + ups.length} result${svc.length + ups.length === 1 ? "" : "s"} found`}
        </p>
      )}

      {needle && svc.length + ups.length === 0 && (
        <p className="mt-10 text-center text-slate-soft">
          {hi ? "कोई परिणाम नहीं मिला। कृपया दूसरा शब्द आज़माएं या हमें व्हाट्सऐप करें।" : "No results found. Try another word or message us on WhatsApp."}
        </p>
      )}

      {svc.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold">{hi ? "सेवाएं" : "Services"} ({svc.length})</h2>
          <ul className="mt-3 grid gap-2">
            {svc.map((s) => (
              <li key={s.slug}>
                <Link className="block rounded-lg border border-line bg-white p-4 hover:border-orange" href={`/services/${s.slug}`}>
                  <p className="font-medium">{hi ? s.hi : s.en}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-slate-soft">{pickLangRequired(lang, s.desc, s.desc_hi)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ups.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold">{hi ? "अपडेट" : "Updates"} ({ups.length})</h2>
          <ul className="mt-3 grid gap-2">
            {ups.map((u) => (
              <li key={u.id}>
                <Link className="block rounded-lg border border-line bg-white p-4 hover:border-orange" href={`${kindPath(u.kind)}/${u.slug}`}>
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                    <StatusBadge last={u.last_date} start={u.start_date} lang={lang} />
                    {u.last_date && <span className="text-slate-soft">{hi ? "अंतिम तिथि" : "Last date"}: {fmt(u.last_date)}</span>}
                  </div>
                  <p className="font-medium">{pickLangRequired(lang, u.title, u.title_hi)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
