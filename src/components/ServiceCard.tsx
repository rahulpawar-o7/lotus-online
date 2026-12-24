import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { Icon } from "./Icon";
import { waLink } from "@/lib/site";
import { pickLangRequired } from "@/lib/bilingual";
import type { Svc } from "@/data/services";
import type { Lang } from "@/lib/i18n";

export function ServiceCard({ s, lang, learn, enquire }: { s: Svc; lang: Lang; learn: string; enquire: string }) {
  const title = lang === "hi" ? s.hi : s.en;
  const desc = pickLangRequired(lang, s.desc, s.desc_hi);
  return (
    <article className="group flex flex-col overflow-hidden rounded-[10px] border border-line bg-white shadow-[0_1px_2px_rgba(15,42,68,.04)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,42,68,.08)]">
      {s.image ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image} alt={title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" loading="lazy" />
          <div className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-lg bg-navy/90 text-white shadow-sm backdrop-blur-sm">
            <Icon name={s.icon} className="h-5 w-5" />
          </div>
        </div>
      ) : (
        <div className="px-5 pt-5">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-navy text-white"><Icon name={s.icon} className="h-5 w-5" /></div>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 pt-4">
        <h3 className="font-display text-lg font-semibold leading-snug">{title}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-soft">{desc}</p>
        {s.price && <p className="mt-3 text-sm font-semibold text-orange-700">{s.price}</p>}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4 text-sm font-semibold">
          <Link href={`/services/${s.slug}`} className="inline-flex items-center gap-1 text-navy hover:text-orange">{learn}<ArrowUpRight className="h-4 w-4" /></Link>
          <a href={waLink(`Hello, I would like to enquire about: ${s.en}`)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-full bg-orange/10 px-3 py-1.5 text-orange-700 hover:bg-orange hover:text-white">
            <MessageCircle className="h-4 w-4" />{enquire}
          </a>
        </div>
      </div>
    </article>
  );
}
