import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { getServices, getCategories, getSettings } from "@/lib/content";
import { getLang } from "@/lib/lang";
import { pickLang, pickLangRequired } from "@/lib/bilingual";
import { Icon } from "@/components/Icon";
import { DOCUMENTS } from "@/data/documents";
import { serviceImage } from "@/data/services";
import { ServiceCard } from "@/components/ServiceCard";
import { waLink } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = (await getServices()).find((x) => x.slug === slug);
  if (!s) return {};
  return {
    title: `${s.en} in Khandwa`,
    description: `${s.desc} LOTUS ONLINE SERVICES, Padawa, Khandwa.`,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: s.image ? { images: [s.image] } : undefined,
  };
}

export default async function Service({ params }: P) {
  const { slug } = await params;
  const [SERVICES, CATEGORIES, st, lang] = await Promise.all([getServices(), getCategories(), getSettings(), getLang()]);
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) notFound();
  const title = lang === "hi" ? s.hi : s.en;
  const desc = pickLangRequired(lang, s.desc, s.desc_hi);
  const details = pickLang(lang, s.details, s.details_hi);
  const img = serviceImage(s);
  const cat = CATEGORIES.find((c) => c.slug === s.cat) ?? { slug: s.cat, en: "Services", hi: "सेवाएं", icon: "Layers" };
  const PHONES = [st.phone_1, st.phone_2].filter((p) => p?.number);
  const related = SERVICES.filter((x) => x.cat === s.cat && x.slug !== s.slug).slice(0, 3);
  const ld = {
    "@context": "https://schema.org", "@type": "Service", name: s.en, description: s.desc, areaServed: "Khandwa, Madhya Pradesh",
    provider: { "@type": "LocalBusiness", name: "LOTUS ONLINE SERVICES", telephone: `+91${PHONES[0].number}`, address: { "@type": "PostalAddress", streetAddress: "In front of GDC College, Dadaji Mandir Marg, Padawa", addressLocality: "Khandwa", addressRegion: "Madhya Pradesh", postalCode: "450001", addressCountry: "IN" } },
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="text-sm text-slate-soft"><Link href="/services" className="hover:text-orange">{lang === "hi" ? "सेवाएं" : "Services"}</Link> / {lang === "hi" ? cat.hi : cat.en}</nav>
      <div className="mt-6 flex items-start gap-5">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-navy text-white"><Icon name={s.icon} className="h-7 w-7" /></div>
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-soft">{desc}</p>
          {s.price && <p className="mt-3 inline-block rounded-full bg-orange/10 px-4 py-1.5 font-semibold text-orange-700">{s.price}</p>}
        </div>
      </div>
      {img && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={title} className={`max-h-96 w-full ${s.image ? "object-cover" : "object-contain p-4"}`} />
        </div>
      )}
      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-line bg-white p-6">
          {details && <p className="mb-6 whitespace-pre-line leading-relaxed">{details}</p>}
          {DOCUMENTS[s.slug] && (
            <section className="mb-6">
              <h2 className="font-display text-xl font-semibold">{lang === "hi" ? "ज़रूरी दस्तावेज़" : "Documents usually needed"}</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-soft">{DOCUMENTS[s.slug].map((d) => <li key={d}>{d}</li>)}</ul>
              <p className="mt-2 text-xs text-slate-soft">{lang === "hi" ? "सूची बदल सकती है, आने से पहले व्हाट्सऐप पर पुष्टि करें।" : "This list can change. Please confirm on WhatsApp before visiting."}</p>
            </section>
          )}
          <h2 className="font-display text-xl font-semibold">{lang === "hi" ? "शुरू करने के लिए" : "How to get started"}</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-soft">
            <li>{lang === "hi" ? "हमें व्हाट्सऐप पर संदेश करें या कॉल करें।" : "Message or call us on WhatsApp."}</li>
            <li>{lang === "hi" ? "हम आवश्यक दस्तावेज़ों की सूची और लागत बताएंगे।" : "We tell you the documents needed and the cost up front."}</li>
            <li>{lang === "hi" ? "दस्तावेज़ जमा करें, हम आवेदन की प्रक्रिया में मदद करेंगे।" : "Share your documents and we help with the application process."}</li>
          </ol>
          <p className="mt-5 text-xs text-slate-soft">{lang === "hi" ? "स्वीकृति और शुल्क संबंधित सरकारी विभाग के नियमों के अधीन हैं।" : "Approval and government fees remain subject to the respective department's rules."}</p>
        </div>
        <aside className="h-fit rounded-xl bg-navy p-6 text-white">
          <h2 className="font-display text-lg font-semibold">{lang === "hi" ? "हमसे पूछें" : "Ask us about this"}</h2>
          <a href={waLink(`Hello, I would like to enquire about: ${s.en}`, st.whatsapp)} target="_blank" rel="noopener" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-orange py-3 font-semibold hover:bg-orange-700"><MessageCircle className="h-4 w-4" />WhatsApp</a>
          {PHONES.map((p) => (<a key={p.number} href={`tel:+91${p.number}`} className="mt-3 flex items-center justify-center gap-2 rounded-full border border-white/30 py-2.5 text-sm hover:bg-white hover:text-navy"><Phone className="h-4 w-4" />{p.name}</a>))}
        </aside>
      </div>
      {related.length > 0 && (<section className="mt-14"><h2 className="font-display text-2xl font-semibold">{lang === "hi" ? "संबंधित सेवाएं" : "Related services"}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ServiceCard key={r.slug} s={r} lang={lang} learn={lang === "hi" ? "और जानें" : "Learn more"} enquire={lang === "hi" ? "व्हाट्सऐप पर पूछें" : "Enquire on WhatsApp"} />)}</div></section>)}
    </div>
  );
}
