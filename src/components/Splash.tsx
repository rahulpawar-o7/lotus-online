// Welcome animation. CSS only; the site layout stays mounted, so it plays once per full page load.
export function Splash({ logoUrl = "/logo.png", logoLightUrl = "/logo-light.png" }: { logoUrl?: string; logoLightUrl?: string }) {
  return (
    <div className="splash" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoUrl} alt="" className="dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoLightUrl} alt="" className="hidden dark:block" />
      <p>Welcome · स्वागत है</p>
    </div>
  );
}
