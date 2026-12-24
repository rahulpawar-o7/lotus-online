import opentype from "opentype.js";
import fs from "fs";

const load = (p) => opentype.parse(fs.readFileSync(p).buffer.slice(0));
const script = load("node_modules/@fontsource/kaushan-script/files/kaushan-script-latin-400-normal.woff");
const cond = load("node_modules/@fontsource/oswald/files/oswald-latin-600-normal.woff");

const NAVY = "#0F2A44";

const emblem = (id = "g") => `
<defs>
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F0437C"/><stop offset="1" stop-color="#B5174A"/>
  </linearGradient>
</defs>
<circle cx="50" cy="50" r="46" fill="#fff" stroke="${NAVY}" stroke-width="5"/>
<path d="M50 62C34 62 20 54 16 42C30 40 44 48 50 62Z" fill="url(#${id})"/>
<path d="M50 62C66 62 80 54 84 42C70 40 56 48 50 62Z" fill="url(#${id})"/>
<path d="M50 62C38 56 28 44 30 30C42 34 50 46 50 62Z" fill="url(#${id})" opacity=".92"/>
<path d="M50 62C62 56 72 44 70 30C58 34 50 46 50 62Z" fill="url(#${id})" opacity=".92"/>
<path d="M50 62C41 51 41 36 50 21C59 36 59 51 50 62Z" fill="url(#${id})"/>
<path d="M24 72Q50 84 76 72" fill="none" stroke="${NAVY}" stroke-width="3.2" stroke-linecap="round"/>
<path d="M32 80Q50 88 68 80" fill="none" stroke="${NAVY}" stroke-width="3.2" stroke-linecap="round"/>`;

function build(textColor, sub) {
  const size = 120;
  const L = script.getPath("L", 0, 0, size);
  const Ladv = script.getAdvanceWidth("L", size);
  // emblem replaces the "o"
  const eSize = 78;
  const eX = Ladv - 6;
  const baseline = 100;
  const Lp = script.getPath("L", 0, baseline, size);
  const tus = script.getPath("tus", eX + eSize - 2, baseline, size);
  const tusW = script.getAdvanceWidth("tus", size);
  const width = eX + eSize + tusW + 22;
  const subSize = 40;
  const subText = "Online Services";
  const subW = cond.getAdvanceWidth(subText, subSize);
  const subX = width - subW - 30;
  const subP = cond.getPath(subText, subX, baseline + 50, subSize);
  const h = baseline + 60;
  const emblemMarkup = `<g transform="translate(${eX},${baseline - eSize + 4}) scale(${eSize / 100})">${emblem("lg" + textColor.slice(1))}</g>`;
  return {
    w: Math.ceil(width), h,
    body: `<path d="${Lp.toPathData(2)}" fill="${textColor}"/>${emblemMarkup}<path d="${tus.toPathData(2)}" fill="${textColor}"/><path d="${subP.toPathData(2)}" fill="${sub}"/>`,
  };
}

function write(name, { w, h, body }) {
  fs.writeFileSync(`public/${name}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 ${w + 8} ${h}" role="img" aria-label="Lotus Online Services">${body}</svg>`);
}
write("logo.svg", build(NAVY, NAVY));
write("logo-light.svg", build("#FFFFFF", "#FFFFFF"));
fs.writeFileSync("public/emblem.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${emblem("e")}</svg>`);
fs.copyFileSync("public/emblem.svg", "src/app/icon.svg");
console.log("logos written");
