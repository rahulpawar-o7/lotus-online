import type { Metadata } from "next";
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react";
import { T } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { waLink } from "@/lib/site";
import { getSettings, getServices } from "@/lib/content";
import { extractMapsEmbedUrl, buildFallbackMapsEmbedUrl } from "@/lib/maps";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = { title: "Contact Us", description: "Visit LOTUS ONLINE SERVICES in front of GDC College, Padawa, Khandwa or call and WhatsApp us." };

export default async function Contact() {
  const lang = await getLang(); const t = T[lang]; const hi = lang === "hi";
  const s = await getSettings();
  const PHONES = [s.phone_1, s.phone_2].filter((p) => p?.number); const EMAIL = s.email;
  const MAP = s.maps_url || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.name + " " + s.address);
  const EMBED = extractMapsEmbedUrl(s.maps_embed_url) ?? buildFallbackMapsEmbedUrl(`${s.name}, ${s.address}`);
  const card = "hl rounded-xl border border-line bg-white p-5";
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{t.nav.contact}</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="grid content-start gap-4">
          {PHONES.map((p) => (
            <div key={p.number} className={`${card} flex items-center justify-between gap-3`}>
              <div><p className="text-sm text-slate-soft">{p.name}</p><p className="font-display text-xl font-semibold">{p.number}</p></div>
              <div className="flex gap-2">
                <a href={`tel:+91${p.number}`} aria-label={`${t.call} ${p.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-navy text-white"><Phone className="h-5 w-5" /></a>
                <a href={waLink("Hello LOTUS ONLINE SERVICES, I have an enquiry.", `91${p.number}`)} target="_blank" rel="noopener" aria-label={`WhatsApp ${p.name}`} className="grid h-11 w-11 place-items-center rounded-full bg-orange text-white"><MessageCircle className="h-5 w-5" /></a>
              </div>
            </div>
          ))}
          <a href={`mailto:${EMAIL}`} className={`${card} flex items-center gap-3 hover:border-orange`}><Mail className="h-5 w-5 text-orange" /><span className="break-all">{EMAIL}</span></a>
          <div className={`${card} flex gap-3`}><MapPin className="mt-1 h-5 w-5 shrink-0 text-orange" /><div><p>{s.address}</p>
            <a href={MAP} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold text-orange hover:underline">{hi ? "Google Maps पर खोलें" : "Open in Google Maps"}</a></div></div>
          <div className={`${card} flex gap-3`}><Clock className="mt-1 h-5 w-5 shrink-0 text-orange" /><p className="whitespace-pre-line text-sm text-slate-soft">{s.hours || t.hours}</p></div>
        </div>
        <EnquiryForm hi={hi} services={await getServices()} />
      </div>

      <section className="mt-10 overflow-hidden rounded-2xl border border-line bg-white shadow-sm" aria-labelledby="map-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h2 id="map-heading" className="font-display text-lg font-semibold">{hi ? "हमारा स्थान" : "Find us on the map"}</h2>
          <a href={MAP} target="_blank" rel="noopener" className="text-sm font-semibold text-orange hover:underline">{hi ? "दिशा-निर्देश देखें" : "Get directions"}</a>
        </div>
        <iframe
          src={EMBED}
          title={hi ? "लोटस ऑनलाइन सर्विसेज़ का नक्शा" : "Map showing LOTUS ONLINE SERVICES location"}
          className="h-80 w-full border-0 sm:h-96"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>
    </div>
  );
}
