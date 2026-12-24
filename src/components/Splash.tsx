// Welcome animation. CSS only; the site layout stays mounted, so it plays once per full page load.
export function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" />
      <p>Welcome · स्वागत है</p>
    </div>
  );
}
