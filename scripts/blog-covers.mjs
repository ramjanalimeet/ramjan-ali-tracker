// Generates cover images for the dashboard blog queue (content/blog-queue/launch.json)
// in the same style as the built-in article covers: 1600×900 and 640×360 WebP files in
// public/assets/blog/queue/, plus lib/blog-covers.json, which the blog pages read.
//
//   node scripts/blog-covers.mjs            # only posts without a cover
//   node scripts/blog-covers.mjs --force    # redraw every cover
//
// Needs Playwright (Chromium) and sharp, which ships with Next.js.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
const sharp = require("sharp");
const { chromium } = require("playwright");

const force = process.argv.includes("--force");
/** Flat artwork compresses well as lossy WebP at this setting; same as scripts/optimize-blog-images.mjs. */
const WEBP = { quality: 78, effort: 6, smartSubsample: true };
const queue = JSON.parse(readFileSync(join(root, "content/blog-queue/launch.json"), "utf8"));
const outDir = join(root, "public/assets/blog/queue");
const manifestPath = join(root, "lib/blog-covers.json");
mkdirSync(outDir, { recursive: true });

/** Topic → label shown above the headline, icon drawn on the card, and words for the alt text. */
const TOPICS = [
  { id: "location", label: "Location guide", icon: "pin", alt: "a map pin over a city grid", test: (t) => /^local seo in /i.test(t) },
  { id: "ai", label: "AI search", icon: "ai", alt: "an AI answer bubble with a spark", test: (t) => /\b(ai|chatgpt|llms\.txt|perplexity|gemini|geo)\b/i.test(t) },
  { id: "reviews", label: "Reviews", icon: "star", alt: "a review card with a star rating", test: (t) => /\breview/i.test(t) },
  { id: "links", label: "Link building", icon: "link", alt: "two linked chain rings", test: (t) => /\b(link|citation|backlink|guest post|sponsorship|directory|directories)/i.test(t) },
  { id: "gbp", label: "Google Business Profile", icon: "listing", alt: "a business listing card with a map pin", test: (t) => /(business profile|google maps|map pack|\bgbp\b|near me)/i.test(t) },
  { id: "measure", label: "Tracking & reporting", icon: "chart", alt: "a rising bar chart", test: (t) => /\b(track|measure|roi|ga4|analytics|report|search console|kpi)/i.test(t) },
  { id: "technical", label: "Technical SEO", icon: "code", alt: "a browser window with code brackets", test: (t) => /\b(schema|structured data|technical|speed|core web|crawl|index|redirect|site migration|https)/i.test(t) },
  { id: "multi", label: "Google Business Profile", icon: "listing", alt: "a business listing card with a map pin", test: (t) => /multi-location|service area/i.test(t) },
  {
    id: "business",
    label: "Industry guide",
    icon: "store",
    alt: "a local shopfront with an open sign",
    test: (t) =>
      /\b(dent|orthodont|oral surgeon|chiropract|physical therap|urgent care|optometr|clinic|medical|med spa|lawyer|law firm|attorney|accountant|insurance|real estate|auto|tire|towing|mechanic|windshield|transmission|car\b|restaurant|caf[eé]|coffee|cater|bakery|wedding|hotel|event|florist|salon|barber|massage|fitness|gym|yoga|dog|pet|vet\b)/i.test(
        t.split(":")[0],
      ),
  },
  { id: "industry", label: "Industry guide", icon: "house", alt: "a house with a service wrench", test: (t) => /^(local seo for |seo for )|\bseo$/i.test(t.split(":")[0].trim()) && !/\band seo$/i.test(t.split(":")[0].trim()) },
  { id: "guide", label: "Local SEO guide", icon: "check", alt: "a checklist with a lime tick", test: () => true },
];

const topicOf = (title) => TOPICS.find((t) => t.test(title));

const ICONS = {
  pin: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M60 230h300M60 300h300M130 160v210M290 160v210" stroke="#c9cfbf" stroke-width="5"/>
      <path d="M210 330s-90-86-90-150a90 90 0 0 1 180 0c0 64-90 150-90 150z" fill="#fbfcf8"/>
      <circle cx="210" cy="180" r="34" fill="#c8f135"/></g>`,
  ai: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M70 110h250a30 30 0 0 1 30 30v120a30 30 0 0 1-30 30H170l-60 50v-50H70a30 30 0 0 1-30-30V140a30 30 0 0 1 30-30z" fill="#fbfcf8"/>
      <path d="M100 170h170M100 220h120"/>
      <path d="M320 40l14 34 34 14-34 14-14 34-14-34-34-14 34-14z" fill="#c8f135"/></g>`,
  star: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <rect x="50" y="90" width="310" height="200" rx="26" fill="#fbfcf8"/>
      <path d="M90 150h120M90 200h200M90 240h160"/>
      <path d="M330 230l22 45 50 7-36 35 9 50-45-24-45 24 9-50-36-35 50-7z" fill="#c8f135"/></g>`,
  link: `<g fill="none" stroke="#111210" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
      <rect x="40" y="150" width="200" height="110" rx="55" transform="rotate(-30 140 205)" fill="#fbfcf8"/>
      <rect x="180" y="150" width="200" height="110" rx="55" transform="rotate(-30 280 205)" fill="#c8f135" fill-opacity=".85"/>
      <path d="M170 235l80-46"/></g>`,
  listing: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <rect x="40" y="80" width="300" height="230" rx="26" fill="#fbfcf8"/>
      <path d="M80 140h150M80 190h210M80 240h120"/>
      <path d="M340 330s-60-58-60-100a60 60 0 0 1 120 0c0 42-60 100-60 100z" fill="#c8f135"/>
      <circle cx="340" cy="230" r="20" fill="#fbfcf8"/></g>`,
  chart: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M50 340h320M50 60v280"/>
      <rect x="90" y="250" width="50" height="90" rx="8" fill="#fbfcf8"/>
      <rect x="170" y="200" width="50" height="140" rx="8" fill="#fbfcf8"/>
      <rect x="250" y="130" width="50" height="210" rx="8" fill="#c8f135"/>
      <path d="M95 200l80-50 70 20 90-90M300 80h35v35"/></g>`,
  code: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <rect x="40" y="70" width="340" height="250" rx="24" fill="#fbfcf8"/>
      <path d="M40 120h340"/><circle cx="75" cy="95" r="6" fill="#111210"/><circle cx="100" cy="95" r="6" fill="#111210"/>
      <path d="M150 180l-45 40 45 40M270 180l45 40-45 40"/>
      <path d="M235 165l-50 110" stroke="#9bc21a" stroke-width="9"/></g>`,
  house: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M60 200L200 80l140 120v140H60z" fill="#fbfcf8"/>
      <path d="M160 340v-80h80v80"/>
      <circle cx="320" cy="300" r="62" fill="#c8f135"/>
      <path d="M292 328l46-46m-8-20a22 22 0 0 0 28 28l-12-12" stroke-width="8"/></g>`,
  store: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M60 170v170h300V170" fill="#fbfcf8"/>
      <path d="M45 170l30-80h270l30 80zM45 170c0 22 18 38 40 38s40-16 40-38c0 22 18 38 40 38s40-16 40-38c0 22 18 38 40 38s40-16 40-38c0 22 18 38 40 38s40-16 40-38" fill="#fbfcf8"/>
      <path d="M100 340v-90h70v90"/>
      <rect x="215" y="245" width="115" height="55" rx="10" fill="#c8f135"/>
      <path d="M240 272h65"/></g>`,
  check: `<g fill="none" stroke="#111210" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <rect x="50" y="70" width="290" height="240" rx="18" fill="#fbfcf8"/>
      <path d="M90 130l16 16 28-30M90 190l16 16 28-30M90 250l16 16 28-30M160 135h130M160 195h110M160 255h90"/>
      <circle cx="330" cy="300" r="62" fill="#c8f135"/><path d="M302 300l20 20 36-40" stroke-width="10"/></g>`,
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Main headline and supporting line, split at the title's colon. */
function headline(title) {
  const i = title.indexOf(":");
  if (i === -1) return { main: title, sub: "" };
  return { main: title.slice(0, i).trim(), sub: title.slice(i + 1).trim() };
}

function html({ title }) {
  const topic = topicOf(title);
  const { main, sub } = headline(title);
  const size = main.length <= 18 ? 104 : main.length <= 30 ? 92 : main.length <= 44 ? 78 : 66;
  return `<!doctype html><html><head><style>
  *{margin:0;box-sizing:border-box}
  body{width:1600px;height:900px;background:#f4f6ef;font-family:"DejaVu Sans",sans-serif;color:#111210;position:relative;overflow:hidden}
  .kick{position:absolute;left:86px;top:88px;display:flex;align-items:center;gap:18px;font-weight:700;font-size:30px;letter-spacing:.2px}
  .badge{width:54px;height:54px;border-radius:12px;background:#c8f135;display:grid;place-items:center}
  .bar{position:absolute;left:88px;top:216px;width:104px;height:10px;border-radius:5px;background:#9bc21a}
  .text{position:absolute;left:84px;top:262px;width:720px}
  h1{font-weight:700;font-size:${size}px;line-height:1.12;letter-spacing:-1px}
  p{margin-top:34px;font-size:34px;line-height:1.3;color:#3c3e39;font-weight:700;max-width:690px}
  .card{position:absolute;left:854px;top:188px;width:652px;height:600px;border-radius:64px;background:#fbfcf8;
    border:3px solid #e3e8d6;box-shadow:16px 18px 0 #e6ebd9;
    background-image:radial-gradient(#d4d9c9 2.4px,transparent 2.6px);background-size:40px 40px;background-position:34px 34px}
  .glow{position:absolute;left:124px;top:96px;width:424px;height:424px;border-radius:50%;background:#edf2df}
  svg.icon{position:absolute;left:116px;top:100px}
  .brand{position:absolute;left:86px;bottom:70px;font-size:24px;font-weight:700;color:#6b6f63}
  </style></head><body>
  <div class="kick"><span class="badge"><svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="#111210" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 25l9-9 6 6 13-13M23 9h8v8"/></svg></span>${esc(topic.label)}</div>
  <div class="bar"></div>
  <div class="text"><h1>${esc(main)}</h1>${sub ? `<p>${esc(sub)}</p>` : ""}</div>
  <div class="card"><div class="glow"></div><svg class="icon" width="420" height="420" viewBox="0 0 420 420">${ICONS[topic.icon]}</svg></div>
  <div class="brand">ramjanaliakash.com</div>
  </body></html>`;
}

const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
let drawn = 0;
for (const post of queue) {
  const url = `/assets/blog/queue/${post.slug}.webp`;
  const thumbnail = `/assets/blog/queue/${post.slug}-640.webp`;
  const file = join(root, "public", url);
  if (!force && existsSync(file) && manifest[post.slug]) continue;
  await page.setContent(html(post), { waitUntil: "load" });
  // Shrink the headline if it would run into the bottom of the cover.
  await page.evaluate(() => {
    const h = document.querySelector("h1");
    let size = parseFloat(getComputedStyle(h).fontSize);
    while (document.querySelector(".text").getBoundingClientRect().bottom > 800 && size > 40) {
      size -= 4;
      h.style.fontSize = `${size}px`;
    }
  });
  const png = await page.screenshot({ type: "png" });
  await sharp(png).webp(WEBP).toFile(file);
  await sharp(png).resize(640, 360).webp(WEBP).toFile(join(root, "public", thumbnail));
  await sharp(png).resize(384, 216).webp(WEBP).toFile(join(root, "public", thumbnail.replace("-640.webp", "-384.webp")));
  const topic = topicOf(post.title);
  manifest[post.slug] = { url, thumbnail, alt: `Cover for “${post.title}”: ${topic.alt}.` };
  drawn++;
}
await browser.close();
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(manifestPath, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Drew ${drawn} cover(s); ${Object.keys(sorted).length} in lib/blog-covers.json`);
