"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, Search, UserCircle2, LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { LangSwitch } from "./LangSwitch";
import { T } from "@/lib/i18n";

export function Navbar({ lang, wa, isAdmin = false }: { lang: "en" | "hi"; wa: string; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  const n = T[lang].nav;
  const links = [
    ["/", n.home], ["/about", n.about], ["/services", n.services],
    ["/updates", n.updates], ["/vacancies", n.vacancies], ["/schemes", n.schemes], ["/contact", n.contact],
  ];
  const authHref = isAdmin ? "/admin" : "/admin/login";
  const authLabel = isAdmin ? n.dashboard : n.signIn;
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Lotus Online Services home" className="shrink-0">
          <Image src="/logo.svg" alt="Lotus Online Services" width={150} height={46} priority className="h-12 w-auto" />
        </Link>
        <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map(([h, l]) => (
            <Link key={h} href={h} className="rounded-md px-3 py-2 text-sm font-medium text-navy/80 hover:bg-paper hover:text-navy">{l}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/search" aria-label={n.search} className="grid h-10 w-10 place-items-center rounded-full text-navy hover:bg-paper"><Search className="h-5 w-5" /></Link>
          <ThemeToggle />
          <LangSwitch lang={lang} />
          <Link
            href={authHref}
            prefetch={false}
            className={`hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition sm:inline-flex ${
              isAdmin
                ? "bg-navy text-white hover:bg-navy/90"
                : "border border-line bg-white text-navy hover:border-navy hover:bg-paper"
            }`}
          >
            {isAdmin ? <LayoutDashboard className="h-4 w-4" /> : <UserCircle2 className="h-4 w-4" />}
            {authLabel}
          </Link>
          <a href={wa} target="_blank" rel="noopener" className="hidden rounded-full bg-orange px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 md:inline-block">{n.assist}</a>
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
          <Link
            href={authHref}
            prefetch={false}
            onClick={() => setOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 rounded-full border border-navy py-3 font-semibold text-navy"
          >
            {isAdmin ? <LayoutDashboard className="h-4 w-4" /> : <UserCircle2 className="h-4 w-4" />}
            {authLabel}
          </Link>
          <a href={wa} className="mt-3 block rounded-full bg-orange py-3 text-center font-semibold text-white">{n.assist}</a>
        </nav>
      )}
    </header>
  );
}
