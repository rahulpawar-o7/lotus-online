import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "@fontsource/noto-sans-devanagari/400.css";
import "@fontsource/noto-sans-devanagari/600.css";
import "@fontsource/noto-serif-devanagari/600.css";
import "./globals.css";
import { getLang } from "@/lib/lang";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "LOTUS ONLINE SERVICES, Khandwa | Digital Services & Government Updates", template: "%s | LOTUS ONLINE SERVICES" },
  description: "Government services, business registrations and digital solutions in Khandwa, Madhya Pradesh. Plus verified government schemes, vacancies and scholarship updates.",
  openGraph: { siteName: "LOTUS ONLINE SERVICES", type: "website", locale: "en_IN" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang === "hi" ? "hi" : "en"} suppressHydrationWarning>
      <head>
        {/* apply the saved theme before first paint */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}` }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
