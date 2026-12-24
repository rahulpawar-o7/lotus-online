import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getLang } from "@/lib/lang";
import { waLink } from "@/lib/site";
import { getSettings, getCategories } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [lang, s, cats] = await Promise.all([getLang(), getSettings(), getCategories()]);
  return (
    <>
      <Navbar lang={lang} wa={waLink("Hello LOTUS ONLINE SERVICES, I would like some assistance.", s.whatsapp)} />
      <main>{children}</main>
      <Footer lang={lang} s={s} cats={cats} />
    </>
  );
}
