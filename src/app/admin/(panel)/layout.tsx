import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  FilePlus2,
  Newspaper,
  Inbox,
  LogOut,
  ExternalLink,
  Briefcase,
  Image as Img,
  Settings,
  DownloadCloud,
  Tags,
  History,
  Users,
  ChevronDown,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { logout } from "@/lib/auth-actions";
import { getSettings, siteLogoLight } from "@/lib/content";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata = { title: "Owner Dashboard", robots: { index: false, follow: false } };

const PRIMARY_NAV = [
  { href: "/admin", label: "Dashboard Home", icon: LayoutDashboard, ownerOnly: false },
  { href: "/admin/updates", label: "Vacancies & Updates", icon: Newspaper, ownerOnly: false },
  { href: "/admin/services", label: "Services", icon: Briefcase, ownerOnly: false },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, ownerOnly: false },
  { href: "/admin/banners", label: "Banners", icon: Img, ownerOnly: false },
  { href: "/admin/settings", label: "Settings", icon: Settings, ownerOnly: true },
];

const MORE_NAV = [
  { href: "/admin/categories", label: "Categories", icon: Tags, ownerOnly: false },
  { href: "/admin/imports", label: "Import Review", icon: DownloadCloud, ownerOnly: false },
  { href: "/admin/audit", label: "Audit Logs", icon: History, ownerOnly: false },
  { href: "/admin/users", label: "Admin Users", icon: Users, ownerOnly: true },
];

export default async function Panel({ children }: { children: React.ReactNode }) {
  const [{ admin }, s] = await Promise.all([requireAdmin(), getSettings()]);
  const isOwner = admin.role === "owner";
  const logoLightUrl = siteLogoLight(s);
  const primary = PRIMARY_NAV.filter((item) => !item.ownerOnly || isOwner);
  const more = MORE_NAV.filter((item) => !item.ownerOnly || isOwner);
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="bg-navy text-white lg:min-h-screen">
        <div className="flex items-center justify-between gap-3 p-4 lg:block lg:p-6">
          <div className="flex items-center justify-between gap-2">
            <Image src={logoLightUrl} alt="Lotus Online Services" width={367} height={240} unoptimized className="h-12 w-auto" />
            <div className="rounded-full bg-white/10 text-white [&_button]:text-white [&_button:hover]:bg-white/20">
              <ThemeToggle />
            </div>
          </div>
          <p className="hidden text-xs text-white/60 lg:mt-3 lg:block">{admin.full_name} · {admin.role}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:px-4" aria-label="Admin">
          <Link href="/admin/updates/new?kind=vacancy" prefetch={false} className="mr-2 inline-flex shrink-0 items-center gap-2 rounded-full bg-orange px-4 py-2.5 text-sm font-semibold hover:bg-orange-700 lg:mb-4 lg:flex lg:justify-center">
            <FilePlus2 className="h-4 w-4" />Add Vacancy / Update
          </Link>
          {primary.map(({ href, label, icon: I }) => (
            <Link key={href} href={href} prefetch={false} className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10 lg:flex">
              <I className="h-4 w-4" />{label}
            </Link>
          ))}

          <details className="hidden pt-3 lg:block">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white/60 hover:bg-white/10 hover:text-white">
              <span>More tools</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </summary>
            <div className="mt-1 space-y-1">
              {more.map(({ href, label, icon: I }) => (
                <Link key={href} href={href} prefetch={false} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
                  <I className="h-4 w-4" />{label}
                </Link>
              ))}
            </div>
          </details>

          {more.map(({ href, label, icon: I }) => (
            <Link key={`m-${href}`} href={href} prefetch={false} className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-white/75 hover:bg-white/10 lg:hidden">
              <I className="h-4 w-4" />{label}
            </Link>
          ))}

          <Link href="/" target="_blank" prefetch={false} className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 lg:mt-4 lg:flex">
            <ExternalLink className="h-4 w-4" />View website
          </Link>
          <form action={logout} className="shrink-0 lg:mt-2">
            <button className="inline-flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10">
              <LogOut className="h-4 w-4" />Log out
            </button>
          </form>
        </nav>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
