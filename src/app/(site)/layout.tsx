import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingContact } from "@/components/FloatingContact";
import { Splash } from "@/components/Splash";
import { getLang } from "@/lib/lang";
import { waLink } from "@/lib/site";
import { getSettings, getCategories, siteLogo, siteLogoLight } from "@/lib/content";
import { getCurrentAdmin } from "@/lib/admin";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [lang, s, cats, admin] = await Promise.all([
    getLang(),
    getSettings(),
    getCategories(),
    getCurrentAdmin(),
  ]);
  const isAdmin = !!admin;
  const logoUrl = siteLogo(s);
  const logoLightUrl = siteLogoLight(s);
  return (
    <>
      <Splash logoUrl={logoUrl} logoLightUrl={logoLightUrl} />
      <Navbar lang={lang} wa={waLink("Hello LOTUS ONLINE SERVICES, I would like some assistance.", s.whatsapp)} isAdmin={isAdmin} logoUrl={logoUrl} logoLightUrl={logoLightUrl} />
      <main>{children}</main>
      <FloatingContact wa={waLink("Hello LOTUS ONLINE SERVICES, I have an enquiry.", s.whatsapp)} phone={s.phone_1?.number} />
      <Footer lang={lang} s={s} cats={cats} isAdmin={isAdmin} />
    </>
  );
}
