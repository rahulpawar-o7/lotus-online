"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, Search } from "lucide-react";
import { LangSwitch } from "./LangSwitch";
import { T } from "@/lib/i18n";

export function Navbar({ lang, wa }: { lang: "en" | "hi"; wa: string }) {
  const [open, setOpen] = useState(false);
  const n = T[lang].nav;
  const links = [
    ["/", n.home], ["/about", n.about], ["/services", n.services],
    ["/updates", n.updates], ["/vacancies", n.vacancies], ["/schemes", n.schemes], ["/contact", n.contact],
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Lotus Online Services home" className="shrink-0">
          <Image src="/logo.svg" alt="Lotus Online Services" width={150} height={46} priority className="h-12 w-auto" />
        </Link>
        <nav className="ml-6 hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map(([h, l]) => (
            <Link key={h} href={h} className="rounded-md px-3 py-2 text-sm font-medium text-navy/80 hover:bg-paper hover:text-navy">{l}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/search" aria-label={n.search} className="grid h-10 w-10 place-items-center rounded-full text-navy hover:bg-paper"><Search className="h-5 w-5" /></Link>
          <LangSwitch lang={lang} />
          <a href={wa} target="_blank" rel="noopener" className="hidden rounded-full bg-orange px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 sm:inline-block">{n.assist}</a>
          <button className="grid h-10 w-10 place-items-center rounded-full text-navy hover:bg-paper xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-white px-4 pb-4 xl:hidden" aria-label="Mobile">
          {links.map(([h, l]) => (
            <Link key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-line/60 py-3 text-base font-medium text-navy">{l}</Link>
          ))}
          <a href={wa} className="mt-4 block rounded-full bg-orange py-3 text-center font-semibold text-white">{n.assist}</a>
        </nav>
      )}
    </header>
  );
}
