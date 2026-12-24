import Link from "next/link";
import { CalendarClock, ShieldCheck, Inbox, AlertTriangle, Flame } from "lucide-react";
import { statusOf, kindPath } from "@/lib/status";
import type { UpdateRow, Category } from "@/lib/updates";
import type { Lang } from "@/lib/i18n";
import { kindLabel } from "@/lib/cms";
import { pickLang, pickLangRequired } from "@/lib/bilingual";

const LABEL = {
  en: {
    open: "Applications open", closing: "Closing soon", closed: "Closed", upcoming: "Upcoming",
    last: "Last date", verified: "Verified",
    empty: "Nothing published here yet",
    emptySub: "New updates will appear here as soon as they are verified and published. You can also ask us on WhatsApp.",
    noMatch: "No results match your filters",
    noMatchSub: "Try removing a filter or searching a different word.",
    ask: "Ask on WhatsApp", search: "Search by title or department", go: "Apply",
    all: "All", central: "Central Govt", state: "Madhya Pradesh",
    level: "Government", status: "Status", cat: "Category",
    sort: "Sort", sortNewest: "Newest first", sortClosing: "Closing soon", sortOldest: "Oldest first", sortTitle: "Title A–Z",
    closingHead: "Closing soon", stale: "Re-verify before applying", imported: "Compiled from official source", reset: "Clear",
  },
  hi: {
    open: "आवेदन खुले", closing: "जल्द बंद", closed: "बंद", upcoming: "आगामी",
    last: "अंतिम तिथि", verified: "सत्यापित",
    empty: "अभी यहाँ कुछ प्रकाशित नहीं है",
    emptySub: "सत्यापित होते ही नई जानकारी यहाँ दिखेगी। आप हमसे व्हाट्सऐप पर भी पूछ सकते हैं।",
    noMatch: "आपके फ़िल्टर से कोई परिणाम नहीं मिला",
    noMatchSub: "कोई फ़िल्टर हटाएं या दूसरा शब्द खोजें।",
    ask: "व्हाट्सऐप पर पूछें", search: "शीर्षक या विभाग से खोजें", go: "लगाएं",
    all: "सभी", central: "केंद्र सरकार", state: "मध्यप्रदेश",
    level: "सरकार", status: "स्थिति", cat: "श्रेणी",
    sort: "क्रम", sortNewest: "नवीनतम पहले", sortClosing: "जल्द बंद होने वाले", sortOldest: "पुराने पहले", sortTitle: "नाम A–Z",
    closingHead: "जल्द बंद होने वाले", stale: "आवेदन से पहले दोबारा जाँचें", imported: "आधिकारिक स्रोत से संकलित", reset: "हटाएं",
  },
};
const TONE: Record<string, string> = { open: "bg-emerald-50 text-emerald-700", closing: "bg-orange/15 text-orange-700", closed: "bg-slate-100 text-slate-500", upcoming: "bg-sky-50 text-sky-700" };
export const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "");

export function StatusBadge({ last, start, lang }: { last: string | null; start: string | null; lang: Lang }) {
  const st = statusOf(last, start);
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[st]}`}>{LABEL[lang][st]}</span>;
}

function Card({ r, lang, hot }: { r: UpdateRow; lang: Lang; hot?: boolean }) {
  const L = LABEL[lang];
  const title = pickLangRequired(lang, r.title, r.title_hi);
  const dept = pickLang(lang, r.department, r.department_hi);
  const shortDesc = pickLang(lang, r.short_description, r.short_description_hi);
  const st = statusOf(r.last_date, r.start_date);
  return (
    <li className={`rounded-xl border bg-white p-5 ${hot ? "border-orange/60" : "border-line"} ${st === "closed" ? "opacity-75" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <StatusBadge last={r.last_date} start={r.start_date} lang={lang} />
        <span className="rounded-full bg-paper px-2.5 py-1 text-slate-soft">{r.govt_level === "central" ? L.central : r.govt_level === "state" ? L.state : kindLabel(r.kind)}</span>
        {dept && <span className="text-slate-soft">{dept}</span>}
      </div>
      <h2 className="mt-2 font-display text-xl font-semibold"><Link href={`${kindPath(r.kind)}/${r.slug}`} className="hover:text-orange">{title}</Link></h2>
      {shortDesc && <p className="mt-1 line-clamp-2 text-sm text-slate-soft">{shortDesc}</p>}
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-soft">
        {r.last_date && <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{L.last}: {fmt(r.last_date)}</span>}
        {r.last_verified_at && <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" />{L.verified}: {fmt(r.last_verified_at)}</span>}
        {r.origin === "imported" && <span>{L.imported}</span>}
      </div>
    </li>
  );
}

export function UpdateList({ rows, base, lang, f, cats, wa, showLevel = true, showStatus = true }: {
  rows: UpdateRow[]; base: string; lang: Lang; f: { q?: string; level?: string; category?: string; status?: string; sort?: string };
  cats: Category[]; wa: string; showLevel?: boolean; showStatus?: boolean;
}) {
  const L = LABEL[lang];
  const filtered = !!(f.q || f.level || f.category || f.status || (f.sort && f.sort !== "newest"));
  const closing = rows.filter((r) => statusOf(r.last_date, r.start_date) === "closing");
  const sel = "h-11 rounded-lg border border-line bg-white px-3 text-sm";
  return (
    <div>
      <form className="flex flex-wrap gap-2" action={base}>
        <input name="q" defaultValue={f.q} placeholder={L.search} className="h-11 min-w-48 flex-1 rounded-lg border border-line bg-white px-4 text-sm" />
        {showLevel && <select name="level" defaultValue={f.level ?? ""} aria-label={L.level} className={sel}><option value="">{L.level}: {L.all}</option><option value="central">{L.central}</option><option value="state">{L.state}</option></select>}
        {cats.length > 0 && <select name="category" defaultValue={f.category ?? ""} aria-label={L.cat} className={sel}><option value="">{L.cat}: {L.all}</option>{cats.map((c) => <option key={c.id} value={c.id}>{lang === "hi" && c.name_hi ? c.name_hi : c.name_en}</option>)}</select>}
        {showStatus && <select name="status" defaultValue={f.status ?? ""} aria-label={L.status} className={sel}><option value="">{L.status}: {L.all}</option>{(["open", "closing", "upcoming", "closed"] as const).map((s) => <option key={s} value={s}>{L[s]}</option>)}</select>}
        <select name="sort" defaultValue={f.sort ?? "newest"} aria-label={L.sort} className={sel}>
          <option value="newest">{L.sortNewest}</option>
          <option value="closing_soon">{L.sortClosing}</option>
          <option value="oldest">{L.sortOldest}</option>
          <option value="title">{L.sortTitle}</option>
        </select>
        <button className="h-11 rounded-lg bg-navy px-5 text-sm font-semibold text-white">{L.go}</button>
        {filtered && <Link href={base} className="grid h-11 place-items-center px-3 text-sm text-slate-soft hover:text-orange">{L.reset}</Link>}
      </form>

      {!filtered && closing.length > 0 && (
        <section className="mt-8 rounded-2xl bg-orange/5 p-5 ring-1 ring-orange/30" aria-labelledby="closing-h">
          <h2 id="closing-h" className="flex items-center gap-2 font-display text-lg font-semibold text-orange-700"><Flame className="h-5 w-5" />{L.closingHead}</h2>
          <ul className="mt-3 grid gap-3">{closing.map((r) => <Card key={r.id} r={r} lang={lang} hot />)}</ul>
        </section>
      )}

      {rows.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-white p-10 text-center">
          <Inbox className="mx-auto h-8 w-8 text-slate-soft" />
          <h2 className="mt-3 font-display text-xl font-semibold">{filtered ? L.noMatch : L.empty}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-soft">{filtered ? L.noMatchSub : L.emptySub}</p>
          <a href={wa} target="_blank" rel="noopener" className="mt-5 inline-block rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white">{L.ask}</a>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4">{rows.map((r) => <Card key={r.id} r={r} lang={lang} />)}</ul>
      )}
    </div>
  );
}

export { AlertTriangle };
