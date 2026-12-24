"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Search, UserCircle2, LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { LangSwitch } from "./LangSwitch";
import { T } from "@/lib/i18n";

export function Navbar({
  lang,
  wa,
  isAdmin = false,
  logoUrl = "/logo.png",
  logoLightUrl = "/logo-light.png",
}: {
  lang: "en" | "hi";
  wa: string;
  isAdmin?: boolean;
  logoUrl?: string;
  logoLightUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const n = T[lang].nav;
  const links =
    lang === "hi"
      ? [
          ["/", "होम"],
          ["/about", "परिचय"],
          ["/services", "सेवाएं"],
          ["/updates", "अपडेट"],
          ["/vacancies", "भर्तियां"],
          ["/schemes", "योजनाएं"],
          ["/contact", "संपर्क"],
        ]
      : [
          ["/", "Home"],
          ["/about", "About"],
          ["/services", "Services"],
          ["/updates", "Updates"],
          ["/vacancies", "Vacancies"],
          ["/schemes", "Schemes"],
          ["/contact", "Contact"],
        ];
  const isActive = (h: string) => (h === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`));
  const authHref = isAdmin ? "/admin" : "/admin/login";
  const authLabel = isAdmin ? n.dashboard : n.signIn;
  const ctaLabel = lang === "hi" ? "सहायता" : "Get Help";

  return (
    <header className="site-header sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Lotus Online Services home" className="shrink-0">
          <Image src={logoUrl} alt="Lotus Online Services" width={367} height={240} priority unoptimized className="h-12 w-auto dark:hidden" />
          <Image src={logoLightUrl} alt="Lotus Online Services" width={367} height={240} priority unoptimized className="hidden h-12 w-auto dark:block" />
        </Link>

        <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {links.map(([h, l]) => {
            const active = isActive(h);
            return (
              <Link
                key={h}
                href={h}
                className={`nav-link whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "nav-link-active" : "text-navy/80 hover:bg-paper hover:text-navy"
                }`}
              >
                {l}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/search"
            aria-label={n.search}
            className="nav-icon-btn grid h-9 w-9 shrink-0 place-items-center rounded-full text-navy transition-colors hover:bg-paper"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <ThemeToggle />
          <LangSwitch lang={lang} />
          <Link
            href={authHref}
            prefetch={false}
            className={`hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition sm:inline-flex ${
              isAdmin
                ? "nav-admin-btn bg-navy text-white hover:bg-navy/90"
                : "nav-ghost-btn border border-line bg-white text-navy hover:border-navy hover:bg-paper"
            }`}
          >
            {isAdmin ? <LayoutDashboard className="h-4 w-4" /> : <UserCircle2 className="h-4 w-4" />}
            {authLabel}
          </Link>
          <a
            href={wa}
            target="_blank"
            rel="noopener"
            className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-orange px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 md:inline-flex"
          >
            {ctaLabel}
          </a>
          <button
            className="nav-icon-btn grid h-9 w-9 shrink-0 place-items-center rounded-full text-navy transition-colors hover:bg-paper lg:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-white px-4 pb-4 lg:hidden" aria-label="Mobile">
          {links.map(([h, l]) => (
            <Link
              key={h}
              href={h}
              onClick={() => setOpen(false)}
              className={`block border-b border-line/60 py-3 text-base font-medium ${isActive(h) ? "text-orange" : "text-navy"}`}
            >
              {l}
            </Link>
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
          <a href={wa} className="mt-3 block rounded-full bg-orange py-3 text-center font-semibold text-white">
            {n.assist}
          </a>
        </nav>
      )}
    </header>
  );
}
