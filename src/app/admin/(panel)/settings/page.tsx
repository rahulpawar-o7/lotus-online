import { requireOwner } from "@/lib/admin";
import { saveSettings } from "@/lib/admin-actions";
import { getSettings, siteLogo, siteLogoLight } from "@/lib/content";
import { F, Notice, inputCls, areaCls } from "@/components/AdminBits";

export const dynamic = "force-dynamic";
export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const sp = await searchParams;
  await requireOwner();
  const s = await getSettings();
  const lightPreview = siteLogo(s);
  const darkPreview = siteLogoLight(s);
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-semibold">Website Settings</h1>
      <p className="mt-1 mb-5 text-sm text-slate-soft">Changes here appear on the public website and dashboard straight away.</p>
      <Notice saved={sp.saved} err={sp.err} />
      <form action={saveSettings} encType="multipart/form-data" className="grid gap-5 rounded-xl border border-line bg-white p-6">
        <section className="rounded-xl border border-line bg-paper/60 p-4">
          <h2 className="font-display text-lg font-semibold">Website Logo</h2>
          <p className="mt-0.5 mb-4 text-xs text-slate-soft">Upload a PNG/WebP/JPG (max 3 MB). Transparent PNG looks sharpest. Changes update Navbar, Footer, Splash screen, Login page and Admin Sidebar instantly.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-white p-3">
              <p className="text-xs font-semibold text-navy">Main logo (Light mode)</p>
              <div className="mt-2 grid h-20 place-items-center rounded bg-slate-50 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={lightPreview} alt="Current light logo" className="max-h-16 w-auto object-contain" />
              </div>
              <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-3 w-full text-xs" />
              {s.logo_url && (
                <label className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-600">
                  <input type="checkbox" name="remove_logo" className="h-3.5 w-3.5" />Reset to default logo
                </label>
              )}
            </div>
            <div className="rounded-lg border border-line bg-white p-3">
              <p className="text-xs font-semibold text-navy">Dark mode / Footer / Sidebar logo</p>
              <div className="mt-2 grid h-20 place-items-center rounded bg-[#0B1628] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={darkPreview} alt="Current dark logo" className="max-h-16 w-auto object-contain" />
              </div>
              <input name="logo_light" type="file" accept="image/png,image/jpeg,image/webp" className="mt-3 w-full text-xs" />
              {s.logo_light_url && (
                <label className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-600">
                  <input type="checkbox" name="remove_logo_light" className="h-3.5 w-3.5" />Reset to default dark logo
                </label>
              )}
            </div>
          </div>
        </section>

        <F label="Business name"><input name="name" required defaultValue={s.name} className={inputCls} /></F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Contact 1 name"><input name="p1_name" defaultValue={s.phone_1.name} className={inputCls} /></F>
          <F label="Contact 1 mobile (also used for WhatsApp)"><input name="p1_num" inputMode="numeric" maxLength={10} required defaultValue={s.phone_1.number} className={inputCls} /></F>
          <F label="Contact 2 name"><input name="p2_name" defaultValue={s.phone_2.name} className={inputCls} /></F>
          <F label="Contact 2 mobile"><input name="p2_num" inputMode="numeric" maxLength={10} defaultValue={s.phone_2.number} className={inputCls} /></F>
        </div>
        <F label="Email"><input name="email" type="email" required defaultValue={s.email} className={inputCls} /></F>
        <F label="Address"><textarea name="address" rows={2} required defaultValue={s.address} className={areaCls} /></F>
        <F label="Business hours" hint="Example: Mon–Sat 10:00 am – 8:00 pm"><textarea name="hours" rows={2} defaultValue={s.hours} className={areaCls} /></F>
        <F label="Google Maps link" hint="Open your shop on Google Maps, tap Share, copy the link."><input name="maps_url" defaultValue={s.maps_url} className={inputCls} /></F>
        <F label="Google Maps embed URL or iframe code (optional)" hint="On Google Maps: Share → Embed a map → copy the HTML or src URL. Leave empty to auto-embed from your shop address.">
          <textarea name="maps_embed_url" rows={2} defaultValue={s.maps_embed_url ?? ""} placeholder="https://www.google.com/maps/embed?pb=..." className={areaCls} />
        </F>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Facebook link"><input name="facebook" defaultValue={s.social.facebook} className={inputCls} /></F>
          <F label="Instagram link"><input name="instagram" defaultValue={s.social.instagram} className={inputCls} /></F>
          <F label="YouTube link"><input name="youtube" defaultValue={s.social.youtube} className={inputCls} /></F>
        </div>
        <F label="Footer note (optional)"><input name="footer_note" defaultValue={s.footer_note} className={inputCls} /></F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Search engine title" hint="Up to 70 characters."><input name="seo_title" maxLength={70} defaultValue={s.seo_title} className={inputCls} /></F>
          <F label="Search engine description" hint="Up to 170 characters."><input name="seo_description" maxLength={170} defaultValue={s.seo_description} className={inputCls} /></F>
        </div>
        <button className="h-12 w-fit rounded-full bg-orange px-8 font-semibold text-white hover:bg-orange-700">Save settings</button>
      </form>
    </div>
  );
}
