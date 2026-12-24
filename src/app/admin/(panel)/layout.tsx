import Link from "next/link";
import Image from "next/image";
import { LayoutDashboard, FilePlus2, Newspaper, Inbox, LogOut, ExternalLink, Briefcase, Image as Img, Settings, DownloadCloud, Tags, History, Users } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { logout } from "@/lib/auth-actions";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/updates", label: "Updates & Schemes", icon: Newspaper },
  { href: "/admin/enquiries", label: "Customer Enquiries", icon: Inbox },
  { href: "/admin/services", label: "Services", icon: Briefcase },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/banners", label: "Homepage Banners", icon: Img },
  { href: "/admin/imports", label: "Import Review", icon: DownloadCloud },
  { href: "/admin/audit", label: "Audit Log", icon: History },
  { href: "/admin/users", label: "Admin Users", icon: Users, ownerOnly: true },
  { href: "/admin/settings", label: "Website Settings", icon: Settings, ownerOnly: true },
];

export default async function Panel({ children }: { children: React.ReactNode }) {
  const { admin } = await requireAdmin();
  const isOwner = admin.role === "owner";
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-navy text-white lg:min-h-screen">
        <div className="flex items-center justify-between gap-3 p-4 lg:block lg:p-6">
          <Image src="/logo-light.svg" alt="Lotus" width={130} height={42} className="h-10 w-auto" />
          <p className="hidden text-xs text-white/60 lg:mt-3 lg:block">Signed in as {admin.full_name} ({admin.role})</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:px-4" aria-label="Admin">
          <Link href="/admin/updates/new" className="mr-2 inline-flex shrink-0 items-center gap-2 rounded-full bg-orange px-4 py-2.5 text-sm font-semibold lg:mb-4 lg:flex lg:justify-center"><FilePlus2 className="h-4 w-4" />Add New Update</Link>
          {NAV.filter((n) => !n.ownerOnly || isOwner).map(({ href, label, icon: I }) => (
            <Link key={href} href={href} className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10 lg:flex"><I className="h-4 w-4" />{label}</Link>
          ))}
          <Link href="/" target="_blank" className="inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 lg:flex"><ExternalLink className="h-4 w-4" />View website</Link>
          <form action={logout} className="shrink-0 lg:mt-6"><button className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10"><LogOut className="h-4 w-4" />Log out</button></form>
        </nav>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
