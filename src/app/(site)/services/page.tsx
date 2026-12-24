import type { Metadata } from "next";
import { T } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getServices, getCategories } from "@/lib/content";
import { ServiceCard } from "@/components/ServiceCard";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Our Services", description: "Business registration, GST, trademark, ITR, digital signature, PAN, FSSAI, import-export and certificate services in Khandwa." };

export const dynamic = "force-dynamic";
export default async function Services() {
  const lang = await getLang();
  const t = T[lang];
  const [SERVICES, CATEGORIES] = await Promise.all([getServices(), getCategories()]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{t.nav.services}</h1>
      <p className="mt-2 max-w-2xl text-slate-soft">{t.svcSub}</p>
      {CATEGORIES.map((c) => (
        <section key={c.slug} id={c.slug} className="scroll-mt-24 pt-12">
          <h2 className="flex items-center gap-3 font-display text-2xl font-semibold">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-orange/10 text-orange"><Icon name={c.icon} className="h-5 w-5" /></span>
            {lang === "hi" ? c.hi : c.en}
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.filter((s) => s.cat === c.slug).map((s) => <ServiceCard key={s.slug} s={s} lang={lang} learn={t.learn} enquire={t.enquire} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
