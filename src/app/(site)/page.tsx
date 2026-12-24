import Link from "next/link";
import { Check, ArrowRight, MessageCircle, FileText, Briefcase, GraduationCap, Landmark } from "lucide-react";
import { T } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getServices, getCategories, getBanners } from "@/lib/content";
import { serviceImage } from "@/data/services";
import { Icon } from "@/components/Icon";
import { waLink } from "@/lib/site";
import { listUpdates } from "@/lib/updates";
import { kindPath, statusOf } from "@/lib/status";
import { StatusBadge, fmt } from "@/components/UpdateList";
import { pickLangRequired } from "@/lib/bilingual";

const POPULAR = ["pan-card", "gst-registration", "income-certificate", "domicile-certificate", "itr-filing", "mp-online", "gumasta", "digital-signature"];
const STEPS = {
  en: ["WhatsApp or call us", "Bring your documents to our office", "We help you complete the application"],
  hi: ["व्हाट्सऐप या कॉल करें", "दस्तावेज़ लेकर ऑफिस आएं", "आवेदन पूरा करने में हम मदद करेंगे"],
};
const BOARD = ["startup-registration", "gst-registration", "trademark-registration", "iso-certificate", "digital-signature", "pan-card", "itr-filing", "fssai", "e-tender", "iec"];

export const dynamic = "force-dynamic";
export default async function Home() {
  const lang = await getLang();
  const t = T[lang];
  const [SERVICES, CATEGORIES, banners, allLatest] = await Promise.all([
    getServices(),
    getCategories(),
    getBanners(),
    listUpdates(["scheme", "vacancy", "scholarship", "admission", "result", "exam", "admit_card", "announcement"]),
  ]);
  const latest = allLatest.slice(0, 6);
  const board = BOARD.map((b) => SERVICES.find((s) => s.slug === b)!).filter(Boolean);
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-orange/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-orange" />{t.heroEyebrow}
            </p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">{t.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-lg font-medium text-white/90">{t.heroSub}</p>
            <p className="mt-3 max-w-xl leading-relaxed text-white/70">{t.heroDesc}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/services" className="inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3.5 font-semibold text-white shadow-lg shadow-orange/20 transition hover:bg-orange-700">{t.explore}<ArrowRight className="h-4 w-4" /></Link>
              <a href={waLink("Hello LOTUS ONLINE SERVICES, I have an enquiry.")} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-semibold text-white transition hover:bg-white hover:text-navy"><MessageCircle className="h-4 w-4" />{t.wa}</a>
            </div>
            <p className="mt-6 max-w-xl border-l-2 border-orange pl-4 text-sm text-white/80">{t.price}</p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero.webp" alt="" width={1000} height={760} fetchPriority="high" className="mb-6 h-auto w-full" />
            <div className="rounded-2xl bg-white p-1 shadow-2xl shadow-black/30">
              <div className="rounded-xl bg-navy-900 p-6 ring-1 ring-white/10">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-display text-lg font-semibold">{lang === "hi" ? "हमारी प्रमुख सेवाएं" : "What we handle"}</span>
                  <span className="rounded-full bg-orange px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">Khandwa</span>
                </div>
                <ul className="mt-4 grid gap-2.5">
                  {board.map((s) => (
                    <li key={s.slug} className="flex items-center gap-3 text-[15px]">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange/90"><Check className="h-3 w-3" strokeWidth={3} /></span>
                      {lang === "hi" ? s.hi : s.en}
                    </li>
                  ))}
                </ul>
                <Link href="/services" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-orange hover:underline">{t.viewAll}<ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {banners.length > 0 && (
        <section className="relative z-10 mx-auto -mt-8 grid max-w-7xl gap-3 px-4 sm:px-6 md:grid-cols-2" aria-label="Announcements">
          {banners.map((b) => (
            <div key={b.id} className="flex items-center gap-4 rounded-xl border border-orange/40 bg-white p-4 shadow-sm">
              {b.image_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={b.image_url} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" loading="lazy" />
              )}
              <div className="min-w-0 flex-1"><p className="font-display font-semibold">{b.title}</p>{b.subtitle && <p className="text-sm text-slate-soft">{b.subtitle}</p>}</div>
              {b.cta_url && b.cta_label && <a href={b.cta_url} className="shrink-0 rounded-full bg-orange px-4 py-2 text-sm font-semibold text-white">{b.cta_label}</a>}
            </div>
          ))}
        </section>
      )}

      {/* TRUST */}
      <section className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 ${banners.length ? "mt-4" : "-mt-8"}`}>
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          {t.trust.map(([h, d], i) => {
            const ic = [FileText, Briefcase, Landmark, MessageCircle][i];
            const I = ic;
            return (
              <div key={h} className="hl bg-white p-6">
                <I className="h-6 w-6 text-orange" />
                <h3 className="mt-3 font-display text-base font-semibold">{h}</h3>
                <p className="mt-1 text-sm text-slate-soft">{d}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* POPULAR */}
      <section className="mx-auto max-w-7xl px-4 pt-20 text-center sm:px-6">
        <h2 className="font-display text-3xl font-semibold">{lang === "hi" ? "लोकप्रिय सेवाएं" : "Popular services"}</h2>
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {POPULAR.map((slug) => SERVICES.find((s) => s.slug === slug)).map((s) => s && (
            <Link key={s.slug} href={`/services/${s.slug}`} className="hl p-2 text-sm font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={serviceImage(s) ?? "/emblem.png"} alt="" loading="lazy" className="mx-auto h-28 w-28 rounded-full bg-white object-cover shadow" />
              <span className="mt-3 block">{lang === "hi" ? s.hi : s.en}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-semibold">{t.svcTitle}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/services#${c.slug}`} className="hl flex items-center gap-4 rounded-xl bg-navy p-5 text-white hover:bg-navy-700">
              <Icon name={c.icon} className="h-7 w-7 shrink-0 text-orange" />
              <span className="flex-1 font-semibold">{lang === "hi" ? c.hi : c.en}</span><ArrowRight className="h-4 w-4" />
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-semibold">{lang === "hi" ? "काम कैसे होता है" : "How it works"}</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {STEPS[lang].map((x, i) => (
            <li key={x} className="hl border-t-4 border-orange p-4"><span className="font-display text-4xl font-semibold text-orange">{i + 1}</span><p className="mt-2 font-medium">{x}</p></li>
          ))}
        </ol>
      </section>

      {/* LATEST */}
      {latest.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-semibold">{lang === "hi" ? "ताज़ा अपडेट" : "Latest updates"}</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((r) => (
              <li key={r.id} className="hl rounded-xl border border-line bg-white p-5">
                <StatusBadge last={r.last_date} start={r.start_date} lang={lang} />
                <h3 className="mt-3 font-display text-lg font-semibold leading-snug"><Link href={`${kindPath(r.kind)}/${r.slug}`} className="hover:text-orange">{pickLangRequired(lang, r.title, r.title_hi)}</Link></h3>
                {r.department && <p className="mt-1 text-sm text-slate-soft">{pickLangRequired(lang, r.department, r.department_hi)}</p>}
                {r.last_date && statusOf(r.last_date, r.start_date) !== "closed" && <p className="mt-2 text-xs text-slate-soft">{lang === "hi" ? "अंतिम तिथि" : "Last date"}: {fmt(r.last_date)}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* INFO PORTAL TEASER */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 rounded-2xl bg-white p-8 ring-1 ring-line lg:grid-cols-[1fr_auto] lg:p-12">
          <div>
            <GraduationCap className="h-7 w-7 text-orange" />
            <h2 className="mt-3 font-display text-3xl font-semibold">{t.infoTitle}</h2>
            <p className="mt-3 max-w-2xl text-slate-soft">{t.infoSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/schemes" className="rounded-full bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-700">{t.nav.schemes}</Link>
            <Link href="/vacancies" className="rounded-full border border-navy px-5 py-3 font-semibold hover:bg-navy hover:text-white">{t.nav.vacancies}</Link>
            <Link href="/updates" className="rounded-full border border-navy px-5 py-3 font-semibold hover:bg-navy hover:text-white">{t.nav.updates}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
