import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";
import { T, type Lang } from "@/lib/i18n";
import type { Cat } from "@/data/services";
import { siteLogoLight, type Settings } from "@/lib/content";

export function Footer({ lang, s, cats, isAdmin = false }: { lang: Lang; s: Settings; cats: Cat[]; isAdmin?: boolean }) {
  const PHONES = [s.phone_1, s.phone_2].filter((p) => p?.number);
  const EMAIL = s.email;
  const t = T[lang];
  return (
    <footer className="mt-24 bg-navy text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <Image src={siteLogoLight(s)} alt="Lotus Online Services" width={367} height={240} unoptimized className="h-16 w-auto" />
          <p className="mt-4 text-sm leading-relaxed">{t.footBlurb}</p>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">{t.quick}</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {[["/services", t.nav.services], ["/updates", t.nav.updates], ["/vacancies", t.nav.vacancies], ["/schemes", t.nav.schemes], ["/about", t.nav.about], ["/contact", t.nav.contact]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-orange">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">{t.cats}</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {cats.map((c) => (
              <li key={c.slug}><Link href={`/services#${c.slug}`} className="hover:text-orange">{lang === "hi" ? c.hi : c.en}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">{t.contactUs}</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {PHONES.map((p) => (
              <li key={p.number} className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                <a href={`tel:+91${p.number}`} className="hover:text-orange">{p.name}: {p.number}</a></li>
            ))}
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange" /><a href={`mailto:${EMAIL}`} className="break-all hover:text-orange">{EMAIL}</a></li>
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
              <span>{s.address}</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs leading-relaxed text-white/60 sm:px-6">
          <p>{t.disclaimer}</p>
          {s.footer_note && <p className="mt-2">{s.footer_note}</p>}
          {(s.social?.facebook || s.social?.instagram || s.social?.youtube) && <p className="mt-3 flex gap-4">{(["facebook", "instagram", "youtube"] as const).map((k) => s.social[k] ? <a key={k} href={s.social[k]} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-white">{k}</a> : null)}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© {new Date().getFullYear()} {s.name}. {t.rights}</span>
            <Link href="/privacy" className="hover:text-white">{t.privacy}</Link>
            <Link href="/terms" className="hover:text-white">{t.terms}</Link>
            <Link href="/disclaimer" className="hover:text-white">{t.disc}</Link>
            <Link href={isAdmin ? "/admin" : "/admin/login"} prefetch={false} className="font-semibold text-white/80 hover:text-orange">
              {isAdmin ? t.nav.dashboard : (lang === "hi" ? "मालिक लॉगिन (Sign In)" : "Owner Sign In")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
