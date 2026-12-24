import Link from "next/link";
import { ShieldCheck, AlertTriangle, ExternalLink, FileDown, MessageCircle, CalendarDays, Info } from "lucide-react";
import type { UpdateFull, UpdateRow } from "@/lib/updates";
import { isStale, kindPath, statusOf } from "@/lib/status";
import { StatusBadge, fmt } from "@/components/UpdateList";
import { kindLabel } from "@/lib/cms";
import { waLink } from "@/lib/site";
import { pickLang, pickLangRequired } from "@/lib/bilingual";
import type { Lang } from "@/lib/i18n";

const H = {
  en: { overview: "Overview", about: "About", elig: "Eligibility criteria", ben: "Benefits", docs: "Required documents", how: "How to apply", dates: "Important dates", links: "Official links", related: "Related", help: "Need help applying?", helpBtn: "Get assistance on WhatsApp", verified: "Last verified", source: "Source", stale: "This information was last verified more than 30 days ago. Please confirm on the official website before applying.", unverified: "Not yet verified. Please confirm on the official website.", apply: "Apply online", site: "Official website", pdf: "Official notification (PDF)", start: "Application starts", last: "Last date", expired: "The application period for this item has ended.", disc: "LOTUS ONLINE SERVICES is an independent service provider, not a government body. Details are compiled for convenience; always confirm on the official source.", dept: "Department", level: "Government", central: "Central", state: "Madhya Pradesh", posts: "Total posts", loc: "Location", qual: "Qualification", age: "Age limit", fee: "Application fee", sel: "Selection process", sal: "Salary", imported: "Compiled from an official source and reviewed by LOTUS before publishing." },
  hi: { overview: "सारांश", about: "विवरण", elig: "पात्रता", ben: "लाभ", docs: "आवश्यक दस्तावेज़", how: "आवेदन कैसे करें", dates: "महत्वपूर्ण तिथियाँ", links: "आधिकारिक लिंक", related: "संबंधित", help: "आवेदन में मदद चाहिए?", helpBtn: "व्हाट्सऐप पर सहायता लें", verified: "अंतिम सत्यापन", source: "स्रोत", stale: "यह जानकारी 30 दिनों से अधिक पहले सत्यापित हुई थी। आवेदन से पहले आधिकारिक वेबसाइट पर जाँच लें।", unverified: "अभी सत्यापित नहीं। कृपया आधिकारिक वेबसाइट पर जाँच लें।", apply: "ऑनलाइन आवेदन", site: "आधिकारिक वेबसाइट", pdf: "आधिकारिक अधिसूचना (PDF)", start: "आवेदन शुरू", last: "अंतिम तिथि", expired: "इसकी आवेदन अवधि समाप्त हो चुकी है।", disc: "लोटस ऑनलाइन सर्विसेज़ एक स्वतंत्र सेवा प्रदाता है, सरकारी संस्था नहीं। जानकारी सुविधा हेतु संकलित है; कृपया आधिकारिक स्रोत पर पुष्टि करें।", dept: "विभाग", level: "सरकार", central: "केंद्र", state: "मध्यप्रदेश", posts: "कुल पद", loc: "स्थान", qual: "शैक्षणिक योग्यता", age: "आयु सीमा", fee: "आवेदन शुल्क", sel: "चयन प्रक्रिया", sal: "वेतन", imported: "आधिकारिक स्रोत से संकलित और प्रकाशन से पहले लोटस द्वारा समीक्षित।" },
};

const Block = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-line bg-white p-6"><h2 className="font-display text-xl font-semibold">{t}</h2><div className="mt-3 leading-relaxed text-navy/85">{children}</div></section>
);
const Text = ({ v }: { v: string }) => <p className="whitespace-pre-line">{v}</p>;
const Lines = ({ v }: { v: string }) => <ul className="list-disc space-y-1 pl-5">{v.split("\n").filter(Boolean).map((l, i) => <li key={i}>{l.replace(/^[-•*]\s*/, "")}</li>)}</ul>;
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export function UpdateDetail({ u, related, lang }: { u: UpdateFull; related: UpdateRow[]; lang: Lang }) {
  const L = H[lang];
  const title = pickLangRequired(lang, u.title, u.title_hi);
  const department = pickLang(lang, u.department, u.department_hi);
  const shortDesc = pickLang(lang, u.short_description, u.short_description_hi);
  const detailedDesc = pickLang(lang, u.detailed_description, u.detailed_description_hi);
  const eligibility = pickLang(lang, u.eligibility, u.eligibility_hi);
  const benefits = pickLang(lang, u.benefits, u.benefits_hi);
  const requiredDocs = pickLang(lang, u.required_documents, u.required_documents_hi);
  const howToApply = pickLang(lang, u.how_to_apply, u.how_to_apply_hi);
  const location = pickLang(lang, u.location, u.location_hi);
  const qualification = pickLang(lang, u.qualification, u.qualification_hi);
  const ageLimit = pickLang(lang, u.age_limit, u.age_limit_hi);
  const applicationFee = pickLang(lang, u.application_fee, u.application_fee_hi);
  const salary = pickLang(lang, u.salary, u.salary_hi);
  const selectionProcess = pickLang(lang, u.selection_process, u.selection_process_hi);

  const stale = isStale(u.last_verified_at);
  const isVac = u.kind === "vacancy";
  const facts: [string, string | null][] = [
    [L.dept, department],
    [L.level, u.govt_level === "central" ? L.central : u.govt_level === "state" ? L.state : null],
    ...(isVac
      ? ([[L.posts, u.total_posts], [L.loc, location], [L.qual, qualification], [L.age, ageLimit], [L.fee, applicationFee], [L.sal, salary], [L.sel, selectionProcess]] as [string, string | null][])
      : []),
  ];
  const dates = [...(u.start_date ? [{ label: L.start, date: u.start_date }] : []), ...(u.last_date ? [{ label: L.last, date: u.last_date }] : []), ...(u.important_dates ?? [])];
  const wa = waLink(`Hello LOTUS ONLINE SERVICES, I need help with: ${u.title}`);
  const closed = statusOf(u.last_date, u.start_date) === "closed";
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <nav className="text-sm text-slate-soft"><Link href={kindPath(u.kind)} className="hover:text-orange">{kindLabel(u.kind)}</Link></nav>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <StatusBadge last={u.last_date} start={u.start_date} lang={lang} />
        {department && <span className="text-slate-soft">{department}</span>}
      </div>
      <h1 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
      {shortDesc && <p className="mt-3 text-lg text-slate-soft">{shortDesc}</p>}

      {u.image_url && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u.image_url} alt={title} className="max-h-96 w-full object-cover" loading="lazy" />
        </div>
      )}

      <div className={`mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg px-4 py-3 text-sm ${stale ? "bg-orange/10 text-orange-700" : "bg-emerald-50 text-emerald-800"}`}>
        {stale ? <AlertTriangle className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
        <span>{u.last_verified_at ? `${L.verified}: ${fmt(u.last_verified_at)}` : L.unverified}</span>
        {u.source_url && <a href={u.source_url} target="_blank" rel="noopener noreferrer nofollow" className="underline">{L.source}: {host(u.source_url)}</a>}
      </div>
      {stale && u.last_verified_at && <p className="mt-2 text-sm text-orange-700">{L.stale}</p>}
      {closed && <p className="mt-2 flex items-center gap-2 text-sm text-slate-soft"><Info className="h-4 w-4" />{L.expired}</p>}
      {u.origin === "imported" && <p className="mt-2 text-xs text-slate-soft">{L.imported}</p>}

      <div className="mt-8 grid gap-5">
        {facts.some(([, v]) => v) && (
          <Block t={L.overview}><dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wide text-slate-soft">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl></Block>
        )}
        {detailedDesc && <Block t={L.about}><Text v={detailedDesc} /></Block>}
        {eligibility && <Block t={L.elig}><Text v={eligibility} /></Block>}
        {benefits && <Block t={L.ben}><Text v={benefits} /></Block>}
        {requiredDocs && <Block t={L.docs}><Lines v={requiredDocs} /></Block>}
        {howToApply && <Block t={L.how}><Text v={howToApply} /></Block>}
        {dates.length > 0 && <Block t={L.dates}><ul className="divide-y divide-line">{dates.map((d, i) => <li key={i} className="flex justify-between gap-4 py-2"><span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-orange" />{d.label}</span><span className="font-medium">{/^\d{4}-\d{2}-\d{2}$/.test(d.date) ? fmt(d.date) : d.date}</span></li>)}</ul></Block>}
        {(u.application_link || u.official_link || u.pdf_url) && (
          <Block t={L.links}><div className="flex flex-wrap gap-3">
            {u.application_link && <a href={u.application_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-orange px-5 py-2.5 font-semibold text-white hover:bg-orange-700"><ExternalLink className="h-4 w-4" />{L.apply}</a>}
            {u.official_link && <a href={u.official_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-navy px-5 py-2.5 font-semibold hover:bg-navy hover:text-white"><ExternalLink className="h-4 w-4" />{L.site}</a>}
            {u.pdf_url && <a href={u.pdf_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-navy px-5 py-2.5 font-semibold hover:bg-navy hover:text-white"><FileDown className="h-4 w-4" />{L.pdf}</a>}
          </div></Block>
        )}
        <section className="rounded-xl bg-navy p-6 text-white">
          <h2 className="font-display text-xl font-semibold">{L.help}</h2>
          <a href={wa} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3 font-semibold hover:bg-orange-700"><MessageCircle className="h-4 w-4" />{L.helpBtn}</a>
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-xl font-semibold">{L.related}</h2>
          <ul className="mt-3 grid gap-3">{related.map((r) => <li key={r.id}><Link href={`${kindPath(r.kind)}/${r.slug}`} className="block rounded-lg border border-line bg-white p-4 font-medium hover:border-orange">{pickLangRequired(lang, r.title, r.title_hi)}</Link></li>)}</ul></section>
      )}
      <p className="mt-10 text-xs text-slate-soft">{L.disc}</p>
    </article>
  );
}
