// Page templates for the ELLMARRT static site.
const { CAT } = require("./copy");
const { measures } = require("./measures");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fa = (n) => Number(n).toLocaleString("fa-IR");
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

const STORE = {
  name: "المارت",
  latin: "ELLMARRT",
  full: "تولیدی و پخش پوشاک مردانه المارت",
  city: "تبریز",
  region: "آذربایجان شرقی",
  bazaar: "بازار بزرگ (سرپوشیده) تبریز",
  basalam: "https://basalam.com/piraysh",
  rubika: "https://rubika.ir/ellmarrt",
  rubikaOrder: "https://rubika.ir/aliegbal",
  telegram: "https://t.me/ellmarrt",
  bale: "https://ble.ir/ellmarrt",
  phones: ["09228167268", "09935291942"],
  landline: "04135252864",
  postalCode: "5134853789",
  email: "aliegbal324@gmail.com",
  hours: "شنبه تا پنج‌شنبه در ساعات کاری بازار سرپوشیده تبریز (ثبت سفارش آنلاین شبانه‌روزی)",
  address: "تبریز، بازار سرپوشیده، بازار پنبه‌فروشان، کوچه راسته بازار جدید، پلاک ۲۲۷، طبقه همکف (روبروی بانک سپه)",
  years: 23,
};

// ---- editable site settings (admin panel -> data/overrides.json) ----
const { overrides: OVR } = require("./overrides");
const SITE = OVR.site || {};
{
  const C0 = SITE.contact || {};
  if (Array.isArray(C0.phones) && C0.phones.filter(Boolean).length) STORE.phones = C0.phones.filter(Boolean).map((x) => String(x).replace(/\D/g, ""));
  if (C0.landline) STORE.landline = String(C0.landline).trim();
  if (C0.postalCode) STORE.postalCode = String(C0.postalCode).replace(/\D/g, "");
  if (C0.email) STORE.email = String(C0.email).trim();
  if (C0.hours) STORE.hours = String(C0.hours).trim();
  if (C0.address) STORE.address = C0.address;
  if (C0.rubika) STORE.rubika = C0.rubika;
  if (C0.rubikaOrder) STORE.rubikaOrder = C0.rubikaOrder;
  if (SITE.years) STORE.years = +SITE.years || STORE.years;
}
const hero = (k, d) => (SITE.hero && SITE.hero[k]) || d;
const promoOn = () => SITE.promo && SITE.promo.active && SITE.promo.code;
const isYaldaWindow = () => {
  const now = new Date();
  return (now.getMonth() === 10 && now.getDate() >= 20) || (now.getMonth() === 11 && now.getDate() <= 26);
};

const fa0 = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/([۰-۹])\.(?=[۰-۹])/g, "$1٫");
// which categories complete an outfit with each category ("با این ست کنید" on product pages)
const PAIRS = { tshirt: ["pants", "shorts"], polo: ["pants", "shorts"], shirt: ["pants", "shorts"], sweat: ["pants"], pants: ["tshirt", "polo", "sweat"], shorts: ["tshirt", "polo", "shirt"], shoes: ["pants", "shorts"], kids: [] };
const I = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 4h2.8l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1L21 7.5H6.2"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.5 1.1 5 2.9 1.5-1.8 3-2.9 5-2.9 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 14-14 4 4L7 21z"/><path d="m7 9 2 2M10 6l2 2M13 13l2 2M4 14l2 2"/></svg>',
  arch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V11c0-4 3.5-6.5 8-8 4.5 1.5 8 4 8 8v10"/><path d="M8 21v-7c0-2 1.8-3.4 4-4.2 2.2.8 4 2.2 4 4.2v7"/></svg>',
  thread: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 3h10M7 21h10M8 3v18M16 3v18"/><path d="M8 8c3 1 5 1 8 0M8 13c3 1 5 1 8 0" stroke-dasharray="2 2"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9 5.5 4h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.7 8.7 0 0 1-3.8-.9L3 20.5l1.6-4.9a8.3 8.3 0 0 1-1.1-4.1 8.5 8.5 0 0 1 8.5-8.5h.5a8.4 8.4 0 0 1 8.5 8v.5z"/></svg>',
  tg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5 2 12.5l7 2.2M21 5l-3.5 15-5.5-4.3M21 5 9 14.7v5.3l3-3.3"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
};


/* ---------------- size claims ---------------- */
// «تا {MAX}» / «تا {MAX:pants}» in copy becomes the largest size in stock at build time, so the
// Basalam sync can never leave a "up to 6XL" claim that the shelf no longer backs up.
const LETTER = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
const maxSizes = new WeakMap();
function sizeMax(ctx) {
  if (!maxSizes.has(ctx)) {
    const top = (list) => list.flatMap((p) => p.variants.filter((v) => v.stock > 0).map((v) => v.size)).filter((s) => LETTER.includes(s)).sort((a, b) => LETTER.indexOf(b) - LETTER.indexOf(a))[0];
    const listed = (list) => list.flatMap((p) => p.sizes).filter((s) => LETTER.includes(s)).sort((a, b) => LETTER.indexOf(b) - LETTER.indexOf(a))[0];
    const live = ctx.products.filter((p) => p.inStock);
    const m = { "": top(live) || listed(ctx.products) || "6XL" };
    for (const k of Object.keys(ctx.CATEGORIES)) m[k] = top(live.filter((p) => p.cat === k)) || listed(ctx.products.filter((p) => p.cat === k)) || m[""];
    maxSizes.set(ctx, m);
  }
  return maxSizes.get(ctx);
}
const fillSizes = (ctx, html) => html.replace(/\{MAX(?::(\w+))?\}/g, (_, k) => sizeMax(ctx)[k || ""]).split("{YEARS}").join(fa(STORE.years));
const sizeSpanHtml = (s) => String(s || "").replace(/\{MAX(?::\w+)?\}|\b(?:[2-6]?XL|[SML])\b/g, (t) => `<bdi dir="ltr">${t}</bdi>`);

/* ---------------- layout ---------------- */
function layout(ctx, o) {
  const { SITE_URL, BASE, VERSION } = ctx;
  const url = SITE_URL + o.path;
  const title = o.title.includes(STORE.name) ? o.title : `${o.title} | ${STORE.name}`;
  const image = o.image || `${SITE_URL}/assets/og/site.jpg`;
  const navLinks = [
    ["/shop/", "فروشگاه", ""],
    ["/c/tshirt/", "تیشرت", ""],
    ["/c/pants/", "شلوار", ""],
    ["/c/sweatshirt/", "هودی و دورس", ""],
    ["/big-size/", "سایز بزرگ", ""],
    ["/size-guide/", "سایزیاب", ""],
    ["/about/", "داستان ما", "m-only"],
    ["/contact/", "تماس", "m-only"],
  ];
  const yaldaOn = isYaldaWindow();
  const topItems = [
    ...(promoOn() ? [`کد تخفیف ${SITE.promo.code}${SITE.promo.text ? " — " + SITE.promo.text : ""}`] : []),
    ...((SITE.announcements || []).filter(Boolean).length
      ? SITE.announcements.filter(Boolean)
      : ["ارسال از روز اول کاری به کل ایران", `${fa(STORE.years)} سال سابقه در ${STORE.bazaar}`, "سایزبندی واقعی تا {MAX} · ضمانت باسلام"]),
  ].slice(0, 3);
  const storeId = `${SITE_URL}/#store`;
  const rawSchemas = (o.schema || []).filter(Boolean);
  const schemas = rawSchemas.filter((s, idx) =>
    !(s["@id"] === storeId && rawSchemas.findIndex((x) => x["@id"] === storeId) !== idx)
  );
  if (!o.noindex && !schemas.some((s) => s["@id"] === storeId)) {
    schemas.push(orgSchema(ctx));
  }
  const DEFAULT_ANALYTICS_URL = "https://ellmarrt-bot-inbox.yyasinfadayie1383.workers.dev/t";
  const analyticsUrl = (process.env.ANALYTICS_URL || (SITE.analytics && SITE.analytics.workerUrl) || DEFAULT_ANALYTICS_URL).trim();
  const vidTotal = ctx.products.filter((p) => p.inStock && p.video && p.video.url).length;
  return fillSizes(ctx, `<!doctype html>
<html lang="fa" dir="rtl" data-base="${BASE}"${analyticsUrl ? ` data-analytics="${esc(analyticsUrl)}"` : ""}>
<head>
<meta charset="utf-8">
${o.path === "/" ? '<meta name="enamad" content="25394575"/>' : ""}
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
${o.noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1">
<link rel="alternate" hreflang="fa-IR" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">`}
<link rel="alternate" type="text/plain" href="${SITE_URL}/llms.txt" title="LLM Context — ELLMARRT">
<link rel="alternate" type="application/rss+xml" href="${SITE_URL}/feed.xml" title="${STORE.name} — محصولات و راهنماهای خرید">
<link rel="alternate" type="application/rss+xml" href="${SITE_URL}/products-feed.xml" title="${STORE.name} — خوراک محصولات فروشگاهی">
<link rel="alternate" type="application/json" href="${SITE_URL}/assets/ai-catalog.json" title="AI Product Catalog — ELLMARRT">
<link rel="alternate" type="application/x-ndjson" href="${SITE_URL}/assets/openai-products.jsonl" title="OpenAI ChatGPT Shopping Feed — ELLMARRT">
<meta name="color-scheme" content="light dark">
<meta name="view-transition" content="same-origin">
<meta name="theme-color" content="#1D4ED8">
<meta name="google-site-verification" content="uXxAD7CF1q8Fo0xZpy1_uE84WzXJWtndZYkGuYqUT9A">
<meta name="msvalidate.01" content="E832DBD41A08E553E3013637AB159DEE">
<meta property="og:type" content="${o.ogType || "website"}">
<meta property="og:site_name" content="${STORE.name} | ${STORE.latin}">
<meta property="og:locale" content="fa_IR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${image}">
${o.extraHead || ""}
<link rel="icon" href="${BASE}/assets/img/mark.svg" type="image/svg+xml">
<link rel="icon" href="${BASE}/favicon.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="${BASE}/assets/img/apple-touch-icon.png">
<link rel="manifest" href="${BASE}/manifest.webmanifest">
${SITE.analytics && SITE.analytics.goatcounter ? `<script data-goatcounter="https://${esc(SITE.analytics.goatcounter)}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : ""}
<link rel="preload" href="${BASE}/assets/fonts/Vazirmatn-wght.woff2" as="font" type="font/woff2" crossorigin>
${o.preload ? `<link rel="preload" as="image" href="${o.preload}"${o.preloadSet ? ` imagesrcset="${o.preloadSet}" imagesizes="${o.preloadSizes}"` : ""} fetchpriority="high">` : ""}
<script>document.documentElement.classList.add("js");try{if(localStorage.getItem("elm-theme")==="shab")document.documentElement.setAttribute("data-theme","shab")}catch(e){}</script>
<link rel="stylesheet" href="${BASE}/assets/css/site.css?v=${VERSION}">
${schemas.map((s) => `<script type="application/ld+json">${json(s)}</script>`).join("\n")}
</head>
<body${o.bodyClass ? ` class="${o.bodyClass}"` : ""}>
<a class="skip" href="#main">رفتن به محتوای اصلی</a>
<div class="topbar" role="region" aria-label="مزایای خرید"><div class="wrap topbar-in">${topItems.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>
<header class="hdr">
  <div class="wrap hdr-in">
    <button type="button" class="ibtn menu-btn" aria-label="منو">${I.menu}</button>
    <a class="brand" href="${BASE}/" aria-label="${STORE.name} — صفحه اصلی"><span class="brand-emblem"><img src="${BASE}/assets/img/mark.svg" alt="" width="38" height="38" decoding="async"></span><span class="brand-lockup"><span class="brand-fa"><b>${STORE.name}</b><i class="brand-dot" aria-hidden="true"></i></span><small class="brand-en">ELLMARRT <span>·</span> TABRIZ</small></span></a>
    <nav class="nav" aria-label="منوی اصلی"><div class="nav-h"><span class="nav-brand"><span class="brand-emblem"><img src="${BASE}/assets/img/mark.svg" alt="" width="34" height="34" loading="lazy" decoding="async"></span><span class="brand-lockup"><span class="brand-fa"><b>${STORE.name}</b><i class="brand-dot" aria-hidden="true"></i></span><small class="brand-en">ELLMARRT <span>·</span> TABRIZ</small></span></span><button type="button" class="ibtn nav-x" aria-label="بستن منو">✕</button></div>${navLinks.map(([h, t, cls]) => `<a href="${BASE}${h}"${cls ? ` class="${cls}"` : ""}${o.path === h ? ' aria-current="page"' : ""}>${t}</a>`).join("")}<button type="button" class="nav-favs open-favs">${I.heart}<span>علاقه‌مندی‌ها</span><i class="badge fav-count"></i></button><button type="button" class="nav-theme theme-tg" data-theme-toggle aria-pressed="false">${I.moon}${I.sun}<span>حالت شب</span></button></nav>
    <div class="hdr-act">
      <button type="button" class="hdr-search-btn" data-open-search aria-label="جستجوی سریع محصولات">${I.search}<span>جستجو: شلوار 4XL، هودی، وزن ۱۱۰ کیلو…</span></button>
      <button type="button" class="ibtn hdr-search-ico" aria-label="جستجو در محصولات">${I.search}</button>
      <button type="button" class="ibtn theme-tg d-only" id="theme-toggle" data-theme-toggle aria-label="حالت شب" aria-pressed="false">${I.moon}${I.sun}</button>
      <button type="button" class="ibtn open-favs d-only" aria-label="علاقه‌مندی‌ها">${I.heart}<span class="badge fav-count"></span></button>
      <button type="button" class="ibtn open-cart" aria-label="سبد خرید">${I.cart}<span class="badge cart-count"></span></button>
      <a class="ibtn hdr-store d-only" href="${STORE.basalam}" rel="noopener" target="_blank" aria-label="غرفه المارت در باسلام">${I.bag}</a>
    </div>
  </div>
</header>
<div class="scrim"></div>
<div class="smodal" id="search-modal" role="dialog" aria-modal="true" aria-label="جستجوی سریع در المارت" hidden>
  <div class="smodal-c">
    <form class="smodal-f" action="${BASE}/shop/" role="search">
      ${I.search}
      <input id="smodal-q" name="q" type="search" autocomplete="off" placeholder="جستجو: یقه اسکی، پیژامه، مازراتی، زیتونی، 4XL…" aria-label="جستجوی سریع محصولات">
      <button type="button" class="ibtn smodal-x" aria-label="بستن جستجو">✕</button>
    </form>
    <div class="smodal-chips">
      ${yaldaOn ? `<a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a>` : `<a class="qans-pill" href="${BASE}/size/weight/">سایز بر اساس وزن</a>`}
      ${hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}
      <a class="qans-pill" href="${BASE}/big-size/">سایز بزرگ تا {MAX}</a>
      ${isHubRouteLive(ctx, "/c/pants/drawstring/") ? `<a class="qans-pill" href="${BASE}/c/pants/drawstring/">شلوار کمرکش</a>` : ""}
      ${isHubRouteLive(ctx, "/c/pants/home/") ? `<a class="qans-pill" href="${BASE}/c/pants/home/">شلوار راحتی خانگی</a>` : ""}
      ${isHubRouteLive(ctx, "/size/shoes/") ? `<a class="qans-pill" href="${BASE}/size/shoes/">کفش اسپرت ۴۱ تا ۴۵</a>` : ""}
      <a class="qans-pill" href="${BASE}/c/sweatshirt/">هودی و دورس</a>
      <a class="qans-pill" href="${BASE}/c/pants/">شلوار اسلش و کتان</a>
      ${vidTotal >= 2 ? `<a class="qans-pill" href="${BASE}/shop/?video=1">ویدیوی واقعی (${fa(vidTotal)})</a>` : ""}
      <a class="qans-pill" href="${BASE}/size-guide/">سایزیاب هوشمند</a>
    </div>
    <div class="smodal-b" id="smodal-res"></div>
  </div>
</div>
<main id="main">
${o.body}
</main>
<footer class="ftr">
  <div class="wrap">
    <div class="ftr-trust">
      <span>${I.shield} ضمانت ۷ روزه تعویض سایز و بازگشت کالا</span>
      <span>${I.arch} ${fa(STORE.years)} سال حضور در بازار سرپوشیده تبریز</span>
      <span>${I.truck} ارسال از روز اول کاری به سراسر ایران</span>
      <span>${I.camera} بررسی سلامت دوخت و سایز پیش از ارسال</span>
    </div>
    <div class="ftr-g">
      <div>
        <div class="ftr-brand"><img src="${BASE}/assets/img/mark-light.svg" alt="${STORE.latin} — ${STORE.name}" width="48" height="48" loading="lazy" decoding="async"><div><span class="brand-fa"><b>${STORE.name}</b><i class="brand-dot" aria-hidden="true"></i></span><small class="brand-en">ELLMARRT <span>·</span> EST. TABRIZ</small></div></div>
        <p>${SITE.footer && SITE.footer.blurb ? esc(SITE.footer.blurb) : `${STORE.full}؛ بیش از ${fa(STORE.years)} سال فعالیت در ${STORE.bazaar}.`} پوشاک روزمره مردانه با پارچه انتخابی، قیمت بازار و سایزبندی واقعی تا {MAX}.</p>
        <div class="social"><a href="${STORE.basalam}" target="_blank" rel="noopener" aria-label="غرفه باسلام">${I.store}</a><a href="${STORE.rubika}" target="_blank" rel="noopener" aria-label="کانال روبیکا">${I.share}</a><a href="${STORE.telegram}" target="_blank" rel="noopener" aria-label="کانال تلگرام المارت">${I.tg}</a><a href="${STORE.bale}" target="_blank" rel="noopener" aria-label="کانال بله المارت">${I.chat}</a></div>
      </div>
      <div><p class="ftr-h">فروشگاه</p><ul>${hasOffers(ctx) ? `<li><a href="${BASE}/offers/">تخفیف‌های ویژه</a></li>` : ""}${Object.values(ctx.CATEGORIES).map((c) => `<li><a href="${BASE}/c/${c.slug}/">${c.name}</a></li>`).join("")}${col.colorPages(ctx).sort((x, y) => y.list.length - x.list.length).slice(0, 2).map((x) => `<li><a href="${BASE}${col.colorPath(ctx, x.cat, x.g)}">${col.colorTitle(x.cat, x.g)}</a></li>`).join("")}${price.pricePages(ctx).filter((x) => !x.cat).slice(0, 1).map((x) => `<li><a href="${BASE}${price.pricePath(ctx, x)}">${price.priceTitle(x)}</a></li>`).join("")}</ul></div>
      <div><p class="ftr-h">راهنما</p><ul><li><a href="${BASE}/size-guide/">سایزیاب و جدول سایز</a></li><li><a href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a></li><li><a href="${BASE}/guide/">راهنمای خرید</a></li><li>${yaldaOn ? `<a href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a>` : `<a href="${BASE}/size/weight/">سایز لباس بر اساس وزن</a>`}</li><li><a href="${BASE}/faq/">سوالات متداول</a></li><li><a href="${BASE}/shipping-returns/">ارسال و مرجوعی</a></li><li><a href="${BASE}/terms/">قوانین و مقررات</a></li><li><a href="${BASE}/privacy/">حریم خصوصی</a></li><li><a href="${BASE}/contact/">تماس با ما</a></li></ul></div>
      <div><p class="ftr-h">المارت</p><ul><li><a href="${BASE}/about/">داستان ما</a></li><li><a href="${BASE}/tabriz-bazaar/">حجره بازار تبریز</a></li><li><a href="${BASE}/wholesale/">خرید عمده</a></li><li><a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه در باسلام</a></li><li><a href="${STORE.rubika}" target="_blank" rel="noopener">کانال روبیکا</a></li><li><a href="${STORE.telegram}" target="_blank" rel="noopener">کانال تلگرام</a></li><li><a href="${STORE.bale}" target="_blank" rel="noopener">کانال بله</a></li>${STORE.phones.map((p)=>`<li><a href="tel:${p}" class="num">${fa0(p)}</a></li>`).join("")}${STORE.landline ? `<li><a href="tel:${STORE.landline.replace(/\D/g, "")}" class="num" dir="ltr">${fa0(STORE.landline)}</a></li>` : ""}<li>${STORE.address}${STORE.postalCode ? ` · کد پستی: <span class="num" dir="ltr">${fa0(STORE.postalCode)}</span>` : ""}</li></ul></div>
    </div>
    <div class="ftr-wordmark" aria-hidden="true">ELLMARRT</div>
    <div class="ftr-enamad"><a referrerpolicy='origin' target='_blank' rel='noopener noreferrer' aria-label='تایید نماد اعتماد الکترونیک (اینماد) المارت' href='https://trustseal.enamad.ir/?id=8231857&Code=ZQzntmutXA6bnrpxEt6ENwwiuT1SjqJ3'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=8231857&Code=ZQzntmutXA6bnrpxEt6ENwwiuT1SjqJ3' alt='نماد اعتماد الکترونیک المارت' width='96' height='96' loading='lazy' decoding='async' style='cursor:pointer' code='ZQzntmutXA6bnrpxEt6ENwwiuT1SjqJ3'></a></div>
    <div class="ftr-b"><span>© ${new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date())} ${STORE.latin} — ${STORE.name}. همه حقوق محفوظ است.</span><span>بازار سرپوشیده تبریز · راسته بازار</span></div>
  </div>
</footer>
<nav class="bnav" aria-label="ناوبری سریع">
<a href="${BASE}/"${o.path==="/"?" aria-current=\"page\"":""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg><span>خانه</span></a>
<a href="${BASE}/shop/"${o.path==="/shop/"?" aria-current=\"page\"":""}>${I.bag}<span>فروشگاه</span></a>
<a href="${BASE}/size-guide/"${o.path==="/size-guide/"?" aria-current=\"page\"":""}>${I.ruler}<span>سایزیاب</span></a>
<button type="button" class="open-cart" aria-label="سبد خرید">${I.cart}<span>سبد خرید</span><i class="badge cart-count"></i></button>
<a href="${BASE}/contact/"${o.path==="/contact/"?" aria-current=\"page\"":""}>${I.phone}<span>تماس</span></a>
</nav>
<a class="fab" href="tel:${STORE.phones[0]}" aria-label="تماس برای سفارش">${I.phone}<span>سفارش تلفنی</span></a>
<aside class="drawer" aria-label="علاقه‌مندی‌ها"><div class="drawer-h"><b>علاقه‌مندی‌های شما</b><button type="button" class="ibtn drawer-x" aria-label="بستن">✕</button></div><div class="drawer-b"></div></aside>
<aside class="drawer cart-drawer" id="cart-drawer" aria-label="سبد خرید"><div class="drawer-h"><b>سبد خرید شما</b><button type="button" class="ibtn cart-drawer-x" aria-label="بستن سبد خرید">✕</button></div><div class="drawer-b cart-drawer-b"></div></aside>
<div class="lb" role="dialog" aria-label="نمایش بزرگ تصویر"><button type="button" class="lb-x" aria-label="بستن">✕</button><button type="button" class="lb-n lb-prev" aria-label="قبلی">›</button><img alt="" width="960" height="1200" loading="lazy" decoding="async" style="width:auto;height:auto"><button type="button" class="lb-n lb-next" aria-label="بعدی">‹</button></div>
<div class="modal" id="order-modal" role="dialog" aria-modal="true" aria-labelledby="om-t"><div class="modal-c"><button type="button" class="ibtn modal-x" aria-label="بستن">✕</button>
<p class="modal-t" id="om-t">سفارش مستقیم از المارت</p><p class="om-p"></p>
<div class="om-meta" id="om-meta" hidden></div>
<div class="om-code"><span>کد پیگیری سفارش شما</span><b class="num" id="om-code"></b><small>کد یا متن آماده سفارش را در پیامک، روبیکا یا تماس اعلام کنید.</small></div>
<div class="om-act"><button type="button" class="btn btn-ink btn-block" id="om-copy">کپی متن آماده سفارش برای پیامک و روبیکا</button><div class="om-row"><a class="btn btn-accent" id="om-sms" href="#">ارسال پیامک سفارش</a><a class="btn btn-ghost" id="om-rubika" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">پیام در روبیکا (<bdi dir="ltr" class="handle">@aliegbal</bdi>)</a></div><div class="om-calls">${STORE.phones.map((p)=>`<a class="btn btn-ghost om-call" href="tel:${p}">${I.phone}<span class="num">${fa0(p)}</span></a>`).join("")}</div></div></div></div>
<div class="modal" id="cart-checkout-modal" role="dialog" aria-modal="true" aria-labelledby="ck-title"><div class="modal-c ck-modal-c"><button type="button" class="ibtn ck-modal-x" aria-label="بستن">✕</button>
<ol class="ck-steps" aria-label="مراحل ثبت سفارش"><li data-ck-ind="1" aria-current="step">۱. مشخصات گیرنده و ارسال</li><li data-ck-ind="2">۲. پیش‌فاکتور و ثبت نهایی سفارش</li></ol>
<div id="ck-step-1">
<p class="modal-t" id="ck-title">ثبت سفارش و صدور پیش‌فاکتور</p>
<div class="ck-summary-mini" id="ck-summary-mini"></div>
<form id="ck-form" class="ck-form" novalidate aria-labelledby="ck-title">
<fieldset class="ck-fieldset"><legend>مشخصات تحویل‌گیرنده</legend>
<div class="fgrp"><label for="ck-name">نام و نام خانوادگی <span aria-hidden="true">*</span></label><input id="ck-name" name="full_name" type="text" autocomplete="name" required minlength="3" maxlength="100" enterkeyhint="next" data-error="ck-name-err"><div id="ck-name-err" class="ferr">خطا: نام و نام خانوادگی را کامل وارد کنید (حداقل ۳ حرف).</div></div>
<div class="fgrp"><label for="ck-phone">شماره موبایل <span aria-hidden="true">*</span></label><span class="fhint" id="ck-phone-hint">مثال: 09123456789</span><input id="ck-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required dir="ltr" aria-describedby="ck-phone-hint" enterkeyhint="next" data-error="ck-phone-err"><div id="ck-phone-err" class="ferr">خطا: شماره موبایل معتبر ۱۱ رقمی با شروع 09 وارد کنید.</div></div>
<div class="fgrid-2">
<div class="fgrp"><label for="ck-prov">استان <span aria-hidden="true">*</span></label><input id="ck-prov" name="province" type="text" list="ir-provinces" autocomplete="address-level1" required minlength="2" maxlength="50" enterkeyhint="next" data-error="ck-prov-err"><div id="ck-prov-err" class="ferr">خطا: نام استان را وارد کنید.</div></div>
<div class="fgrp"><label for="ck-city">شهر <span aria-hidden="true">*</span></label><input id="ck-city" name="city" type="text" list="ir-cities" autocomplete="address-level2" required minlength="2" maxlength="50" enterkeyhint="next" data-error="ck-city-err"><div id="ck-city-err" class="ferr">خطا: نام شهر را وارد کنید.</div></div>
</div>
<datalist id="ir-provinces"><option value="آذربایجان شرقی"><option value="تهران"><option value="اصفهان"><option value="خراسان رضوی"><option value="فارس"><option value="البرز"><option value="آذربایجان غربی"><option value="اردبیل"><option value="زنجان"><option value="گیلان"><option value="مازندران"><option value="خوزستان"><option value="کرمان"><option value="کرمانشاه"><option value="قم"><option value="قزوین"><option value="همدان"><option value="یزد"><option value="مرکزی"><option value="گلستان"><option value="هرمزگان"><option value="لرستان"><option value="کردستان"><option value="بوشهر"><option value="سمنان"><option value="چهارمحال و بختیاری"><option value="خراسان شمالی"><option value="خراسان جنوبی"><option value="سیستان و بلوچستان"><option value="ایلام"><option value="کهگیلویه و بویراحمد"></datalist>
<datalist id="ir-cities"><option value="تبریز"><option value="تهران"><option value="مشهد"><option value="اصفهان"><option value="شیراز"><option value="کرج"><option value="اهواز"><option value="قم"><option value="کرمانشاه"><option value="ارومیه"><option value="رشت"><option value="زاهدان"><option value="همدان"><option value="کرمان"><option value="یزد"><option value="اردبیل"><option value="بندرعباس"><option value="اراک"><option value="زنجان"><option value="ساری"></datalist>
<div class="fgrp"><label for="ck-addr">نشانی دقیق پستی <span aria-hidden="true">*</span></label><textarea id="ck-addr" name="address" autocomplete="street-address" required minlength="10" maxlength="350" rows="2" enterkeyhint="next" data-error="ck-addr-err"></textarea><div id="ck-addr-err" class="ferr">خطا: نشانی دقیق پستی را کامل وارد کنید (حداقل ۱۰ کاراکتر).</div></div>
<div class="fgrp"><label for="ck-zip">کد پستی (اختیاری)</label><span class="fhint" id="ck-zip-hint">۱۰ رقمی بدون خط تیره</span><input id="ck-zip" name="postal_code" type="text" inputmode="numeric" autocomplete="postal-code" dir="ltr" maxlength="10" aria-describedby="ck-zip-hint" enterkeyhint="next" data-error="ck-zip-err"><div id="ck-zip-err" class="ferr">خطا: کد پستی باید دقیقاً ۱۰ رقم باشد یا خالی بماند.</div></div>
</fieldset>
<fieldset class="ck-fieldset"><legend>روش ارسال و پرداخت</legend>
<div class="ck-radios" role="radiogroup" aria-label="روش ارسال">
<label class="ck-radio"><input type="radio" name="ship_method" value="پست پیشتاز سراسر ایران (ارسال از روز اول کاری)" checked><span>پست پیشتاز سراسر ایران (ارسال از روز اول کاری)</span></label>
<label class="ck-radio"><input type="radio" name="ship_method" value="پیک موتوری داخل شهر تبریز (هماهنگی تلفنی)"><span>پیک موتوری داخل شهر تبریز (هماهنگی تلفنی)</span></label>
<label class="ck-radio"><input type="radio" name="ship_method" value="تحویل حضوری در حجره بازار سرپوشیده تبریز"><span>تحویل حضوری در حجره بازار سرپوشیده تبریز</span></label>
</div>
<div class="ck-radios ck-radios-pay" role="radiogroup" aria-label="روش پرداخت">
<label class="ck-radio"><input type="radio" name="pay_method" value="ثبت سفارش مستقیم و صدور پیش‌فاکتور (تأیید موجودی و هماهنگی پرداخت)" checked><span>ثبت سفارش مستقیم و صدور پیش‌فاکتور (هماهنگی سریع پیامکی یا روبیکا)</span></label>
<label class="ck-radio"><input type="radio" name="pay_method" value="پرداخت آنلاین امن از طریق غرفه رسمی المارت در باسلام"><span>پرداخت آنلاین امن در غرفه رسمی المارت در باسلام</span></label>
</div>
</fieldset>
<fieldset class="ck-fieldset ck-src-fs"><legend>چطور با المارت آشنا شدید؟ (اختیاری)</legend>
<div class="ck-src-pills" role="radiogroup" aria-label="نحوه آشنایی با المارت">
<label class="ck-src-pill"><input type="radio" name="ref_source" value="گوگل"><span>گوگل</span></label>
<label class="ck-src-pill"><input type="radio" name="ref_source" value="چت‌جی‌پی‌تی / هوش مصنوعی"><span>چت‌جی‌پی‌تی / AI</span></label>
<label class="ck-src-pill"><input type="radio" name="ref_source" value="باسلام"><span>باسلام</span></label>
<label class="ck-src-pill"><input type="radio" name="ref_source" value="روبیکا / تلگرام"><span>روبیکا / تلگرام</span></label>
<label class="ck-src-pill"><input type="radio" name="ref_source" value="معرفی دوستان"><span>معرفی دوستان</span></label>
</div>
</fieldset>
<div class="fgrp ck-terms-grp"><label class="ck-terms" for="ck-terms"><input id="ck-terms" name="accept_terms" type="checkbox" required data-error="ck-terms-err"><span>قوانین و مقررات (<a href="${BASE}/terms/" target="_blank" rel="noopener">مشاهده</a>) و شرایط ۷ روزه بازگشت کالا (<a href="${BASE}/shipping-returns/" target="_blank" rel="noopener">مشاهده</a>) را خواندم و می‌پذیرم.</span></label><div id="ck-terms-err" class="ferr">خطا: برای صدور پیش‌فاکتور باید قوانین و مقررات را بپذیرید.</div></div>
<button type="submit" class="btn btn-ink btn-block">صدور پیش‌فاکتور و ثبت سفارش ←</button>
</form>
</div>
<div id="ck-step-2" hidden>
<p class="modal-t" id="ck-inv-title" tabindex="-1">پیش‌فاکتور و رسید ثبت سفارش</p>
<div class="invoice-box" id="ck-invoice-body"></div>
<div class="om-act ck-inv-actions">
<button type="button" class="btn btn-ink btn-block" id="ck-copy">کپی کامل پیش‌فاکتور برای پیامک و روبیکا</button>
<div class="om-row"><a class="btn btn-accent" id="ck-sms" href="#">ارسال پیامک پیش‌فاکتور</a><a class="btn btn-ghost" id="ck-rubika" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">ارسال در روبیکا (<bdi dir="ltr" class="handle">@aliegbal</bdi>)</a></div>
<div class="om-row"><button type="button" class="btn btn-ghost" id="ck-print">چاپ / ذخیره پیش‌فاکتور</button><button type="button" class="btn btn-ghost" id="ck-back">ویرایش یا ثبت سفارش جدید</button></div>
<div id="ck-basalam-links" class="ck-basalam-links" hidden></div>
</div>
</div>
</div></div>
<script>window.__STORE__=${json({phones:STORE.phones,name:STORE.full,address:STORE.address,rubikaOrder:STORE.rubikaOrder,basalam:STORE.basalam})}</script>
<script src="${BASE}/assets/js/site.js?v=${VERSION}" defer></script>
</body>
</html>`);
}

/* ---------------- shared pieces ---------------- */
const HEX = { "مشکی": "#151515", "سفید": "#f7f7f5", "کرمی": "#eadfc8", "کله‌غازی": "#21566a", "استخوانی": "#ece6d8", "نسکافه‌ای": "#7a5a43", "هوایی": "#a9cbe6", "یشمی": "#8fa697", "شکلاتی": "#4a2f22", "طوسی": "#9a9a9a", "طوسی تیره": "#4b4b4f", "طوسی روشن": "#c9c9c9", "پرتقالی": "#f07a1f", "زرد": "#e1b43a", "قرمز": "#c23a35", "مشکی ساده": "#151515", "مشکی طرح لوزی": "#2a2a2a", "سبز": "#2f6b45", "سرمه‌ای": "#1f2a4d", "نارنجی": "#c8642d", "آبی": "#1f5fc4", "پسته‌ای": "#bcd49a", "قهوه‌ای": "#6b4a33", "زرشکی": "#6e1f2c", "مشکی سفید": "linear-gradient(90deg,#151515 50%,#f7f7f5 50%)", "سبز ساقه‌ای": "#6f7d3c", "سفید مشکی": "linear-gradient(90deg,#f7f7f5 50%,#151515 50%)", "زیتونی": "#6b6b3a", "سبز زیتونی": "#6b6b3a", "سدری": "#6e7b42", "زغالی": "#3a3a3c", "ذغالی": "#3a3a3c", "سبز ساقه ای": "#6f7d3c", "آبی تیره": "#1b3a73", "آبی کاربنی": "#1B436B", "آبی روشن": "#7fb0e0", "زیتونی دودی": "#5c6452", "خاکستری گرافیتی": "#4a4d52", "خاکستری گرافیت": "#4a4d52", "سرمه ای نیمه شب": "#16203a", "بژ شنی": "#d8c8ae", "آبی سیج": "#6d8896", "سبز یشمی": "#5E8070", "طوسی قهوه‌ای": "#736961", "فیلی": "#8A8D91", "خردلی": "#CA8A04", "تاپ موکا": "#8C7A6B", "قهوه ای شکلاتی تلخ": "#3B2318", "قهوه‌ای شکلاتی تلخ": "#3B2318", "طوسی دودی": "#5B6470", "کرم شنی": "#DFD3BE", "آبی اقیانوسی": "#0E6BA8", "موکا نسکافه ای": "#7D5C43", "سبز لجنی": "#556B2F" };
const isUnisexProduct = (p) => [58203280, 70923642, 70908714].includes(p.id);
const dotsHtml = (ctx, p) => {
  const sw = p.colors.map((c, i) => ({ c, i })).filter((x) => p.colorInStock.includes(x.i));
  if (sw.length <= 1) return "";
  return `<div class="dots" role="group" aria-label="رنگ‌های موجود">${sw.slice(0, 5).map(({ c, i }) => {
    const hasImg = (p.colorImages || []).includes(i);
    const active = i === p.mainColor ? " on" : "";
    return hasImg
      ? `<button type="button" class="dot${active}" data-sw-img="${ctx.BASE}/assets/p/${p.id}-k${i}-480.webp" data-sw-srcset="${ctx.BASE}/assets/p/${p.id}-k${i}-480.webp 480w, ${ctx.BASE}/assets/p/${p.id}-k${i}-960.webp 960w" data-sw-alt="${esc(imgAlt(ctx, p, { color: c }))}" aria-label="نمایش رنگ ${esc(c)}" title="${esc(c)}" style="background:${HEX[c] || "#bbb"}"></button>`
      : `<i class="dot" title="${esc(c)}" style="background:${HEX[c] || "#bbb"}"></i>`;
  }).join("")}${sw.length > 5 ? `<small>+${sw.length - 5}</small>` : ""}</div>`;
};
const stars = (n) => `<span class="rstars" role="img" aria-label="${n} از ۵">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= Math.round(n) ? "on" : ""}">★</i>`).join("")}</span>`;
const faDate = (d) => { try { return new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long" }).format(new Date(d)); } catch { return ""; } };
const reviewCard = (ctx, r, withProduct) => {
  const p = withProduct && ctx.products.find((x) => x.id === r.productId);
  const prodInfo = p ? ` · <a href="${pUrl(ctx, p)}">${esc(short(p))}</a>` : (withProduct && r.product ? ` · ${esc(String(r.product).trim())}` : "");
  const isSite = r.origin === "site";
  const author = r.name || (isSite ? "خریدار المارت" : "خریدار باسلام");
  const badge = isSite
    ? (r.verified ? `خرید تأییدشده در ${r.source || "المارت"}` : `دیدگاه ثبت‌شده در ${r.source || "وب‌سایت المارت"}`)
    : "خرید تأییدشده در باسلام";
  const fitPill = r.fit ? `<span class="rv-fit">قواره: ${esc(r.fit)}</span>` : "";
  return `<figure class="rv-card rv"><div class="rv-top">${stars(r.star)}<span class="rv-date">${faDate(r.date)}</span></div>${fitPill}<blockquote>${esc(r.text)}</blockquote><figcaption><b>${esc(author)}</b><span>${badge}${prodInfo}</span></figcaption></figure>`;
};
const reviewCatMatches = (rCat, rName, pCat) => {
  if (rCat === pCat) return true;
  const name = String(rName || "");
  if (pCat === "sweat") return /سویشرت|هودی|دورس|بلوز|بافت|نیم\s*زیپ/.test(name);
  if (pCat === "pants") return /شلوار|اسلش/.test(name) && !/شلوارک/.test(name);
  if (pCat === "polo") return /یقه\s*دار|پولوشرت|یقه\s*انگلیسی|نیم\s*زیپ/.test(name);
  if (pCat === "tshirt") return /تیشرت|تی\s*شرت/.test(name) && !/شلوارک/.test(name);
  if (pCat === "shorts") return /شلوارک/.test(name);
  if (pCat === "shoes") return /کفش|کتانی/.test(name);
  if (pCat === "kids") return /پسرانه|نوجوان|بچگانه/.test(name);
  if (pCat === "shirt") return /پیراهن/.test(name);
  return false;
};
const pickCategoryReviews = (ctx, p) => {
  const RV = ctx.storeReviews;
  if (!RV || !RV.count) return [];
  const catById = new Map(ctx.products.map((x) => [x.id, x.cat]));
  return (RV.reviews || [])
    .filter((r) => r.text && r.text.trim().length >= 8 && r.star >= 4 && r.productId !== p.id)
    .sort((a, b) => {
      const ma = reviewCatMatches(catById.get(a.productId), a.product, p.cat) ? 1 : 0;
      const mb = reviewCatMatches(catById.get(b.productId), b.product, p.cat) ? 1 : 0;
      return mb - ma || b.star - a.star || Number(b.text.trim().length >= 18) - Number(a.text.trim().length >= 18) || String(b.date || "").localeCompare(String(a.date || ""));
    })
    .slice(0, 3);
};
const pdpReviewComposer = (ctx, p) => `<div id="pdp-local-reviews" class="rv-grid rv-local-grid" hidden aria-live="polite"></div>
<details class="rv-compose" id="rv-compose">
  <summary class="rv-compose-sum"><span><b>ثبت دیدگاه و امتیاز شما درباره این مدل</b><small>تجربه واقعی‌تان از جنس پارچه، دوخت و قواره را بنویسید؛ پس از تأیید فروشگاه روی همین صفحه منتشر می‌شود</small></span><span class="rv-compose-cta">افزودن دیدگاه</span></summary>
  <div class="rv-compose-body">
    <form id="pdp-review-frm" class="ck-form rv-form" novalidate data-pid="${p.id}" data-ptitle="${esc(short(p))}" data-buyurl="${esc(p.buyUrl)}">
      <div class="fgrp rv-rate-grp"><label for="rv-star">امتیاز شما به این مدل <span aria-hidden="true">*</span></label><div class="rv-rate-row"><input id="rv-star" name="star" type="range" class="rating" min="1" max="5" step="1" value="5" aria-valuetext="۵ از ۵ ستاره — عالی"><output class="rv-rate-out" for="rv-star" aria-hidden="true">۵ از ۵ · عالی</output></div></div>
      <fieldset class="ck-fieldset"><legend>ارزیابی قواره و تن‌خور (اختیاری)</legend><div class="ck-src-pills" role="radiogroup" aria-label="ارزیابی قواره و تن‌خور"><label class="ck-src-pill"><input type="radio" name="fit" value="دقیق و استاندارد" checked><span>دقیق و استاندارد</span></label><label class="ck-src-pill"><input type="radio" name="fit" value="کمی آزادتر از معمول"><span>کمی آزادتر از معمول</span></label><label class="ck-src-pill"><input type="radio" name="fit" value="کمی جذب‌تر از معمول"><span>کمی جذب‌تر از معمول</span></label></div></fieldset>
      <div class="fgrid-2">
        <div class="fgrp"><label for="rv-name">نام شما <span aria-hidden="true">*</span></label><input id="rv-name" name="reviewer_name" type="text" autocomplete="name" required minlength="2" maxlength="60" data-error="rv-name-err"><div id="rv-name-err" class="ferr">خطا: نام خود را وارد کنید (حداقل ۲ حرف).</div></div>
        <div class="fgrp"><label for="rv-code">کد سفارش (اختیاری)</label><span class="fhint" id="rv-code-hint">در صورت خرید از سایت، برای نمایش برچسب خریدار تأییدشده</span><input id="rv-code" name="order_code" type="text" dir="ltr" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-describedby="rv-code-hint" placeholder="EL-XXXX"></div>
      </div>
      <div class="fgrp"><label for="rv-text">دیدگاه شما <span aria-hidden="true">*</span></label><textarea id="rv-text" name="review_text" required minlength="10" maxlength="800" rows="3" data-error="rv-text-err" placeholder="تجربه‌تان درباره کیفیت پارچه، دوخت، رنگ و تناسب سایز..."></textarea><div id="rv-text-err" class="ferr">خطا: دیدگاه خود را حداقل در ۱۰ کاراکتر بنویسید.</div></div>
      <button type="submit" class="btn btn-ink btn-block">ثبت دیدگاه برای این محصول</button>
    </form>
    <div id="rv-result" class="cmp-result" aria-live="polite" hidden></div>
  </div>
</details>`;
// products without their own reviews: show same-category verified reviews first (then store reviews).
// No aggregateRating here: store-level reviews must not be marked up as this product's rating.
const storeReviewsBlock = (ctx, p, extraHtml = "") => {
  const RV = ctx.storeReviews;
  const picks = pickCategoryReviews(ctx, p);
  if (!picks.length && !extraHtml) return "";
  if (!picks.length && extraHtml) {
    return `<section class="sec-sm" id="reviews"><div class="wrap"><div class="sec-head"><div><span class="kicker">دیدگاه خریداران المارت</span><h2>دیدگاه‌های این محصول</h2></div></div>${extraHtml}</div></section>`;
  }
  const catById = new Map(ctx.products.map((x) => [x.id, x.cat]));
  const hasSameCat = picks.some((r) => reviewCatMatches(catById.get(r.productId), r.product, p.cat));
  const cName = (catOf(ctx, p) || {}).name || "محصولات";
  const kicker = hasSameCat ? `بازخورد خریداران ${cName} المارت` : "نظر خریداران غرفه المارت";
  return `<section class="sec-sm" id="reviews"><div class="wrap"><div class="sec-head"><div><span class="kicker">${kicker}</span><h2>${fa(RV.average)} از ۵ <small class="h-sub">از ${fa(RV.count)} امتیاز خریداران المارت در باسلام</small></h2></div><a class="link" href="${STORE.basalam}" target="_blank" rel="noopener">همه نظرها در باسلام</a></div><div class="rv-grid">${picks.map((r) => reviewCard(ctx, r, true)).join("")}</div>${extraHtml}</div></section>`;
};
// the booth rating exactly as Basalam reports it; empty when the sync has no reviews
const storeRating = (ctx, href) => { const RV = ctx.storeReviews; return RV && RV.count ? `<a class="srating" href="${href}">${stars(RV.average)}<b class="num">${fa(RV.average)}</b><span>از ${fa(RV.count)} امتیاز خریداران در باسلام</span></a>` : ""; };
const catOf = (ctx, p) => ctx.CATEGORIES[p.cat];
const short = (p) => p.title.split(" | ")[0];
const mainBase = (p) => (p.mainColor != null ? `${p.id}-k${p.mainColor}` : `${p.id}`);
const pUrl = (ctx, p) => `${ctx.BASE}/p/${p.id}/`;
const CAT_ROOT = {
  tshirt: /تیشرت|تی\s*شرت/,
  polo: /پولوشرت/,
  shirt: /پیراهن/,
  sweat: /هودی|دورس|بلوز|سویشرت/,
  pants: /شلوار/,
  shorts: /شلوارک/,
  shoes: /کفش/,
  kids: /پسرانه/,
};
function imgAlt(ctx, p, opts = {}) {
  const norm = (s) => String(s || "").replace(/\u200c/g, " ").replace(/\s+/g, " ").trim();
  const base = short(p).replace(/\s*\|.*$/, "").replace(/\s+/g, " ").trim();
  const cat = catOf(ctx, p);
  const root = CAT_ROOT[p.cat];
  const catLabel = cat && root && !root.test(norm(base)) ? cat.name : "";
  const suffix = String(opts.suffix || "").replace(/\|/g, " ").replace(/\s+/g, " ").trim();
  const rawColor = opts.color !== undefined ? opts.color : (suffix ? "" : (p.mainColor != null ? p.colors[p.mainColor] : ""));
  const color = String(rawColor || "").replace(/\|/g, " ").replace(/\s+/g, " ").trim();
  const colorPart = color && !norm(base).includes(norm(color)) ? ` رنگ ${color}` : "";
  const brand = catLabel ? `${catLabel} ${STORE.name}` : STORE.name;
  const tail = `${suffix ? ` — ${suffix}` : ""} — ${brand}`;
  const full = `${base}${colorPart}${tail}`;
  if (full.length <= 125) return full;
  const withoutCat = `${base}${colorPart}${suffix ? ` — ${suffix}` : ""} — ${STORE.name}`;
  if (withoutCat.length <= 125) return withoutCat;
  const maxHead = Math.max(20, 125 - tail.length);
  const head = `${base}${colorPart}`.slice(0, maxHead).replace(/\s+\S*$/, "").trim();
  return `${head}${tail}`.slice(0, 125).trim();
}
// Curated real unretouched booth/flatlay/macro index per product so "عکس واقعی" & editorial slots show honest product photography rather than collages
const REAL_IDX = { 50436324: 1, 49701761: 1, 53765502: 2, 47475290: 1, 68137613: 0, 65852930: 2, 60937967: 2, 42724724: 0, 43999644: 0, 36616537: 0, 53614296: 1, 46295449: 1, 45029484: 1, 43994736: 1, 44438413: 1, 50425812: 2, 68414794: 2 };
const realPick = (p) => {
  const gs = (p && p.images && p.images.gallery) || [];
  if (!gs.length) return null;
  const idx = REAL_IDX[p.id];
  return (idx != null && gs[idx]) || gs[1] || gs[0];
};
// sizes a shopper can buy right now, in the listed order (sold-out products keep their listed sizes)
const liveSizes = (p) => { if (!p.inStock) return p.sizes; const ok = new Set(p.variants.filter((v) => v.stock > 0).map((v) => v.size)); return p.sizes.filter((z) => ok.has(z)); };
// long size runs keep the smallest and the three largest, so 6XL is never cut off a card
const cardSizes = (z) => (z.length > 5 ? [z[0], "…", ...z.slice(-3)] : z);
const isBig = (p) => liveSizes(p).some((s) => ["4XL", "5XL", "6XL"].includes(s));
const BIG_3XL = ["3XL", "4XL", "5XL", "6XL"];
const has3XLPlus = (p) => liveSizes(p).some((z) => BIG_3XL.includes(z));
function guidesFor(p, limit = 3) {
  const hay = `${p.title} ${p.keyword || ""} ${p.material || ""} ${p.basalamTitle || ""}`.replace(/\u200c/g, " ");
  const hasBig = isBig(p) || has3XLPlus(p);
  const picks = [];
  const addSlug = (slug) => {
    if (picks.length >= limit) return;
    const hit = guides.find((g) => g.slug === slug);
    if (hit && !picks.includes(hit)) picks.push(hit);
  };
  if (/مراکشی/.test(hay)) addSlug("moroccan-fabric-men");
  if (p.cat === "shirt") addSlug("shirt-fabric-guide");
  if (p.cat === "polo") addSlug("polo-shirt");
  if (p.cat === "shorts") addSlug("mens-shorts-buying-guide");
  if (p.cat === "pants" && /پیژامه|داخل ?کرکی|زیر ?بافت|پشمی|شلوار (?:نخی )?راحتی|سه ?جیب/.test(hay)) addSlug("mens-home-lounge-pants-pajama-guide");
  if (p.cat === "pants" && /کارگو|شش ?جیب|چهار ?جیب|بگ|راسته|دمپا ?ساده/.test(hay)) addSlug("cargo-and-baggy-pants-men");
  if (p.cat === "pants" && /زیپ/.test(hay)) addSlug("gym-and-walking-outfit-men");
  if (p.cat === "pants" && /بغل ?نوار|سه ?خط/.test(hay)) addSlug("slash-pants-style");
  if (p.cat === "pants" && /مازراتی|کتان|اسپان/.test(hay)) addSlug("mazrati-vs-katan-slash-pants");
  if (p.cat === "sweat" && /زیپ/.test(hay)) addSlug("sweatshirt-buying-guide");
  if ((p.cat === "sweat" || p.cat === "polo") && /یقه ?اسکی|بافت|سلانیک|دورس.*دو ?نخ|کبریتی|آستین ?بلند/.test(hay)) addSlug("turtleneck-selanik-vs-dorce-men");
  if (p.cat === "tshirt" && /باکسی|اورسایز/.test(hay)) addSlug("tshirt-fit");
  if (hasBig) {
    if (p.cat === "pants") {
      addSlug("best-mens-pants-for-big-thighs-and-belly");
      addSlug("big-size-shirt-pants-size-guide");
    } else if (p.cat === "sweat") {
      addSlug("big-size-winter-men");
    } else if (p.cat === "tshirt") {
      addSlug("big-size-men");
      addSlug("big-size-shirt-pants-size-guide");
    } else if (p.cat === "shirt" || p.cat === "polo") {
      addSlug("big-size-shirt-pants-size-guide");
    } else if (p.cat === "shorts") {
      addSlug("big-size-men");
    }
  }
  for (const g of guides.filter((x) => x.cats[0] === p.cat)) addSlug(g.slug);
  for (const g of guides.filter((x) => x.cats.includes(p.cat))) addSlug(g.slug);
  return picks.slice(0, limit);
}
function guideLinksFor(ctx, slugs) {
  return [...new Set(slugs || [])]
    .map((slug) => guides.find((g) => g.slug === slug))
    .filter(Boolean)
    .map((g) => `<a class="link" href="${ctx.BASE}/guide/${g.slug}/">${g.title}</a>`)
    .join(" · ");
}
const discountPct = (p) => (p && p.inStock && p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
const offersList = (ctx) => ctx.products
  .filter((p) => p.inStock && discountPct(p) > 0)
  .sort((a, b) => discountPct(b) - discountPct(a) || (b.salesWeek || 0) - (a.salesWeek || 0) || (b.sales || 0) - (a.sales || 0) || a.price - b.price);
const hasOffers = (ctx) => offersList(ctx).length >= 2;
function isWarmWinterProduct(p) {
  if (!p) return false;
  if (p.cat === "sweat") return true;
  const hay = `${p.title} ${p.keyword || ""} ${p.basalamTitle || ""} ${p.material || ""} ${(p.attrs || []).map((x) => x[1]).join(" ")}`.replace(/\u200c/g, " ");
  return /کرکی|توکرک|فوتر|پشمی|زیر\s*بافت|حوله\s*ای|زمستان|دورس/.test(hay);
}
const fmtSize = (s) => (/^\d+$/.test(String(s)) ? fa0(s) : String(s));
const sizeSpanText = (zs) => {
  const f = (zs || []).map(fmtSize);
  return f.length > 1 ? `سایز ${f[0]} تا ${f[f.length - 1]}` : f.length === 1 ? `سایز ${f[0]}` : "";
};
const tagFor = (p) => {
  if (!p.inStock) return ["ناموجود", "tag-ink"];
  if ((p.salesWeek || 0) > 0) return ["پرفروش هفته", "tag-gold"];
  if (p.sales >= 10) return ["پرفروش", "tag-gold"];
  if (isBig(p)) return ["سایز بزرگ", "tag-brick"];
  if (Date.now() - new Date(p.created).getTime() < 1000 * 60 * 60 * 24 * 60) return ["جدید", ""];
  return null;
};
function cardData(ctx, p) {
  const t = tagFor(p);
  const dp = discountPct(p);
  const rp = realPick(p);
  const realUrl = rp ? `${ctx.BASE}/assets/p/${rp.file}` : null;
  const altIdx = realUrl ? null : p.colorImages.find((i) => i !== p.mainColor && p.colorInStock.includes(i));
  const hasVid = !!(p.video && p.video.url);
  const vdur = hasVid && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
  const isHomewear = p.cat === "pants" && /پیژامه|راحتی|داخل\s*کرکی|بافت\s*کرکی|زیر\s*شلوار|پشمی|کمر\s*کش|بنددار/.test(`${p.title} ${p.keyword || ""} ${p.basalamTitle || ""}`.replace(/\u200c/g, " ")) ? 1 : 0;
  const activeCols = p.colors.filter((_, i) => p.colorInStock.includes(i));
  const attrCol = !activeCols.length ? String((p.attrs.find(([k]) => k === "رنگ") || [])[1] || "").trim() : "";
  const colorGroups = [...new Set([...activeCols, ...(attrCol ? attrCol.split(/[،,/]/).map((x) => x.trim()) : [])].map((c) => col.colorGroup(c)).filter(Boolean))];
  const extraSearchTerms = [
    /خشتک/.test(`${p.title} ${p.basalamTitle || ""} ${p.hook || ""}`.replace(/\u200c/g, " ")) ? "خشتک دار" : "",
    /زیر\s*شلوار|زیر\s*بافت/.test(`${p.title} ${p.basalamTitle || ""} ${p.hook || ""}`.replace(/\u200c/g, " ")) ? "زیرشلواری" : "",
    /ملانژ|فیلی|طوسی/.test(`${p.title} ${activeCols.join(" ")} ${attrCol} ${p.material || ""}`.replace(/\u200c/g, " ")) ? "ملانژ" : "",
    /سنگ\s*شور/.test(`${p.title} ${p.basalamTitle || ""}`.replace(/\u200c/g, " ")) ? "سنگشور" : "",
  ].filter(Boolean);
  const qMeta = fillSizes(ctx, [p.title, p.material || "", activeCols.join(" "), attrCol, ...extraSearchTerms].filter(Boolean).join(" ")).replace(/\|/g, " ").replace(/\s+/g, " ").trim();
  return {
    id: p.id, t: short(p), c: p.cat, cn: catOf(ctx, p).name, p: p.price, op: dp ? p.oldPrice : null, dp, s: liveSizes(p), cols: colorGroups, st: p.inStock, sales: p.sales, sw: p.salesWeek || 0, d: p.created, k: p.keyword, q: qMeta,
    msr: !!measures(p),
    hw: isHomewear,
    warm: isWarmWinterProduct(p) ? 1 : 0,
    vid: hasVid,
    vdur,
    vurl: hasVid ? p.video.url : null,
    vorig: hasVid && p.video.original && p.video.original !== p.video.url ? p.video.original : null,
    url: pUrl(ctx, p), img: `${ctx.BASE}/assets/p/${mainBase(p)}-480.webp`,
    imgAlt: imgAlt(ctx, p),
    real: realUrl,
    alt: altIdx != null ? `${ctx.BASE}/assets/p/${p.id}-k${altIdx}-480.webp` : null,
    altImgAlt: altIdx != null ? imgAlt(ctx, p, { color: p.colors[altIdx] }) : null,
    tag: t && t[0], tagc: t && t[1], dots: dotsHtml(ctx, p), rate: p.rating && p.rating.avg ? fa0(p.rating.avg) : "",
  };
}
function card(ctx, p, eager = false) {
  const d = cardData(ctx, p);
  const discHtml = d.dp ? `<span class="price-old"><s class="old-price num">${fa(d.op)}</s><span class="disc-badge num">${fa(d.dp)}٪ تخفیف</span></span>` : "";
  return `<article class="card rv${d.st ? "" : " out"}" data-vid="${d.vid ? 1 : 0}" data-big="${isBig(p) || has3XLPlus(p) ? 1 : 0}" data-warm="${d.warm}">
<div class="card-media"><img src="${d.img}" srcset="${d.img} 480w, ${d.img.replace(/-480\.webp$/, '-960.webp')} 960w" sizes="(max-width:600px) 50vw, 25vw" alt="${esc(d.imgAlt)}" width="480" height="600" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${!d.real && d.alt ? `<img class="alt" src="${d.alt}" srcset="${d.alt} 480w, ${d.alt.replace(/-480\.webp$/, '-960.webp')} 960w" sizes="(max-width:600px) 50vw, 25vw" alt="${esc(d.altImgAlt || imgAlt(ctx, p, { suffix: "نمای دوم" }))}" width="480" height="600" loading="lazy" decoding="async">` : ""}
<div class="card-tags">${!d.st && d.tag ? `<span class="tag ${d.tagc}">${d.tag}</span>` : ""}</div>
<button type="button" class="fav" data-id="${p.id}" aria-label="افزودن ${esc(p.title)} به علاقه‌مندی‌ها">${I.heart}</button>${d.real ? `<button type="button" class="real-tg" data-real="${d.real}" aria-pressed="false" aria-label="${esc(`نمایش عکس واقعی ${short(p)}`)}">${I.camera}<span>واقعی</span></button>` : ""}${d.vid ? `<button type="button" class="vid-pill" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(p)}${d.vdur ? ` (${fa(d.vdur)} ثانیه)` : ""}`)}">${I.play}<span class="vid-pill-lbl">ویدیو</span>${d.vdur ? `<em class="vid-pill-dur num">${fa(d.vdur)}ث</em>` : ""}</button>` : ""}</div>
<div class="card-body"><div class="card-top"><span class="card-cat">${d.cn}${d.msr ? " · جدول سایز دارد" : ""}</span>${d.rate ? `<span class="card-rate num"><i>★</i>${d.rate}</span>` : ""}</div><h3 class="card-title"><a href="${d.url}">${esc(short(p))}</a></h3>
<div class="price"><b class="num">${fa(p.price)}</b><small>تومان</small><span class="card-cta" aria-hidden="true">مشاهده ←</span>${discHtml}</div>${d.dots}<div class="card-sizes">${cardSizes(liveSizes(p)).map((s) => s === "…" ? `<i>…</i>` : `<span>${fmtSize(s)}</span>`).join("")}</div></div></article>`;
}
const crumbs = (ctx, items) => `<nav class="crumbs wrap" aria-label="مسیر"><ol>${items.map(([h, t], i) => `<li>${i < items.length - 1 ? `<a href="${ctx.BASE}${h}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join("")}</ol></nav>`;
const crumbSchema = (ctx, items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([h, t], i) => ({ "@type": "ListItem", position: i + 1, name: t, item: ctx.SITE_URL + h })),
});
const orgLogo = (ctx) => ({
  "@type": "ImageObject",
  url: `${ctx.SITE_URL}/assets/img/icon-512.png`,
  width: 512,
  height: 512,
});
const orgRef = (ctx) => ({
  "@type": "Organization",
  "@id": `${ctx.SITE_URL}/#store`,
  name: `${STORE.name} (${STORE.latin})`,
  url: `${ctx.SITE_URL}/`,
  logo: orgLogo(ctx),
  sameAs: [STORE.basalam, STORE.rubika, STORE.telegram, STORE.bale],
});
const orgSchema = (ctx) => ({
  "@context": "https://schema.org", "@type": ["ClothingStore", "LocalBusiness", "Organization"], "@id": `${ctx.SITE_URL}/#store`,
  name: `${STORE.name} (${STORE.latin})`, alternateName: [STORE.latin, STORE.full, "ال‌مارت", "ال مارت", "ELLMART", "پیرایش"],
  url: `${ctx.SITE_URL}/`, logo: orgLogo(ctx), image: [`${ctx.SITE_URL}/assets/og/site.jpg`, `${ctx.SITE_URL}/assets/og/hojreh.jpg`],
  description: `فروشگاه تخصصی پوشاک و لباس سایز بزرگ مردانه ${STORE.name} تبریز (ellmarrt.ir) در ${STORE.bazaar}؛ تیشرت، شلوار اسلش، هودی و لباس سایز بزرگ مردانه تا {MAX}.`,
  disambiguatingDescription: `فروشگاه تخصصی پوشاک و لباس سایز بزرگ مردانه المارت تبریز (ellmarrt.ir) در بازار سرپوشیده تبریز با {YEARS} سال سابقه؛ مستقل از فروشگاه‌های همنام در سایر شهرها.`,
  address: { "@type": "PostalAddress", streetAddress: STORE.address, addressLocality: STORE.city, addressRegion: STORE.region, addressCountry: "IR", ...(STORE.postalCode ? { postalCode: STORE.postalCode } : {}) },
  ...(STORE.email ? { email: STORE.email } : {}),
  geo: { "@type": "GeoCoordinates", latitude: 38.0805, longitude: 46.294 },
  hasMap: "https://www.google.com/maps/search/?api=1&query=38.0805,46.2940",
  areaServed: { "@type": "Country", name: "Iran" }, currenciesAccepted: "IRR", priceRange: "$$",
  foundingDate: String(new Date().getFullYear() - STORE.years),
  knowsAbout: ["پوشاک مردانه", "لباس سایز بزرگ مردانه تا {MAX}", "شلوار اسلش مردانه", "تیشرت نخ پنبه مردانه", "هودی و دورس مردانه", "بازار سرپوشیده تبریز", "پخش عمده پوشاک مردانه"],
  identifier: { "@type": "PropertyValue", name: "کد تأیید دامنه اینماد", value: "25394575" },
  sameAs: [STORE.basalam, STORE.rubika, STORE.telegram, STORE.bale],
  telephone: "+98" + STORE.phones[0].slice(1),
  contactPoint: [...STORE.phones, ...(STORE.landline ? [STORE.landline.replace(/\D/g, "")] : [])].filter(Boolean).map((p) => ({ "@type": "ContactPoint", telephone: "+98" + p.slice(1), contactType: "sales", areaServed: "IR", availableLanguage: ["fa", "az"] })),
  ...(ctx.storeReviews && ctx.storeReviews.count ? { aggregateRating: { "@type": "AggregateRating", ratingValue: ctx.storeReviews.average, ratingCount: ctx.storeReviews.count, bestRating: 5, worstRating: 1 } } : {}),
});
const faqSchema = (qa) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

const sizer = (title = "سایزیاب هوشمند المارت") => `<div class="sizer" role="region" aria-label="${title}">
<div class="sizer-row"><div><label for="sz-h">قد <small>(سانتی‌متر)</small></label><div class="field"><input id="sz-h" name="h" type="number" inputmode="numeric" min="140" max="215" placeholder="مثلاً ۱۷۸"></div></div>
<div><label for="sz-w">وزن <small>(کیلوگرم)</small></label><div class="field"><input id="sz-w" name="w" type="number" inputmode="numeric" min="40" max="190" placeholder="مثلاً ۹۵"></div></div></div>
<label>مدل تن‌خور دلخواه:</label>
<div class="seg" role="group"><button type="button" data-fit="slim" aria-pressed="false">جذب</button><button type="button" data-fit="regular" aria-pressed="true">معمولی</button><button type="button" data-fit="loose" aria-pressed="false">آزاد / اورسایز</button></div>
<div class="sizer-presets" role="group" aria-label="نمونه وزن‌های پرکاربرد"><button type="button" data-preset-h="175" data-preset-w="75">۷۵ کیلو (L–XL)</button><button type="button" data-preset-h="178" data-preset-w="95">۹۵ کیلو (2XL)</button><button type="button" data-preset-h="182" data-preset-w="112">۱۱۰+ کیلو (4XL)</button><button type="button" data-preset-h="185" data-preset-w="130">۱۳۰ کیلو (5XL)</button><button type="button" data-preset-h="190" data-preset-w="108">قد ۱۹۰ · قدبلند</button></div>
<div class="sizer-out" aria-live="polite"></div><div class="sizer-picks" hidden></div></div>`;

const HOME_FAQ_DEFAULT = [
  ["خرید از المارت چطور انجام می‌شود؟", "مدل، رنگ و سایز را انتخاب و روی «افزودن به سبد خرید» بزنید تا با تکمیل مشخصات گیرنده و انتخاب روش ارسال، پیش‌فاکتور رسمی با کد پیگیری EL-XXXX صادر شود؛ همچنین می‌توانید مستقیم از غرفه رسمی المارت در باسلام با پرداخت امن خرید کنید."],
  ["ارسال چقدر طول می‌کشد؟", "سفارش‌ها از روز اول کاری بعد از ثبت، با پست پیشتاز یا سفارشی به سراسر ایران ارسال می‌شوند. برای تبریز ارسال با پیک موتوری هم امکان‌پذیر است."],
  ["سایز مناسب خودم را چطور پیدا کنم؟", "از سایزیاب المارت استفاده کنید: قد و وزن خود را وارد کنید تا سایز پیشنهادی را ببینید. همچنین در صفحه هر محصول اندازه‌های واقعی آن آمده است و می‌توانید قبل از خرید در روبیکا از ما بپرسید."],
  ["آیا لباس سایز بزرگ دارید؟", "بله. بخش بزرگی از محصولات المارت در سایزهای بزرگ دوخته می‌شوند؛ تیشرت تا {MAX:tshirt} و شلوار تا {MAX:pants}. صفحه «سایز بزرگ» همه این محصولات را یک‌جا نشان می‌دهد."],
  ["عکس محصولات واقعی است؟", "بعضی تصاویر اصلی بازسازی استودیویی هستند. عکس‌های واقعی غرفه را نیز در صفحه محصول ببینید؛ رنگ ممکن است بسته به نور و نمایشگر متفاوت دیده شود."],
];

const HOME_FAQ = (SITE.faq || []).filter((x) => x && x[0] && x[1]).length ? SITE.faq.filter((x) => x && x[0] && x[1]) : HOME_FAQ_DEFAULT;

/* ---------------- pages ---------------- */
function home(ctx) {
  const { products: P, CATEGORIES: C, BASE } = ctx;
  const pNow = +String(new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric" }).format(new Date())).replace(/\D/g, "") || 1405;
  const startYear = fa0(pNow - STORE.years);
  const cold = [8, 9, 10, 11, 0, 1].includes(new Date().getMonth());
  const COLD_GUIDE_SLUGS = isYaldaWindow()
    ? ["yalda-fathers-day-gift-men", "yalda-outfit-men", "winter-outfit-men", "big-size-winter-men"]
    : ["turtleneck-selanik-vs-dorce-men", "winter-outfit-men", "big-size-winter-men", "best-mens-pants-for-big-thighs-and-belly"];
  const homeGuides = (cold
    ? [...COLD_GUIDE_SLUGS.map((s) => guides.find((g) => g.slug === s)).filter(Boolean), ...guides.filter((g) => !COLD_GUIDE_SLUGS.includes(g.slug))]
    : guides).slice(0, 3);
  const rankHomeBest = (a, b) =>
    (b.featured - a.featured) ||
    (((b.salesWeek || 0) > 0) - ((a.salesWeek || 0) > 0)) ||
    ((b.salesWeek || 0) - (a.salesWeek || 0)) ||
    ((b.sales || 0) - (a.sales || 0)) ||
    (discountPct(b) - discountPct(a)) ||
    (a.price - b.price);
  const studioStock = P.filter((p) => p.inStock && p.hasStudioPhoto);
  const homePool = studioStock.length >= 8 ? studioStock : P.filter((p) => p.inStock);
  const best = [...homePool].sort(rankHomeBest).slice(0, 8);
  const usedBest = new Set(best);
  const WINTER_PICKS = [60937967, 63645940, 62560754, 58897534, 60191258];
  const winterExtra = homePool.filter((p) => p.cat === "sweat" && !usedBest.has(p) && !WINTER_PICKS.includes(p.id)).sort((a, b) => (b.featured - a.featured) || (b.sales - a.sales));
  const winterGrid = cold ? [...WINTER_PICKS.map((id) => homePool.find((p) => p.id === id && !usedBest.has(p))).filter(Boolean), ...winterExtra].slice(0, 4) : [];
  const usedWinter = new Set(winterGrid);
  const big = homePool.filter((p) => isBig(p)).slice(0, 4);

  const CAT_PICK = { tshirt: 46295449, polo: 53765502, shirt: 47475290, sweat: 60937967, pants: 54126455, shorts: 42724724, shoes: 43999644, kids: 36616537 };
  const CAT_ORDER = ["pants", "sweat", "tshirt", "polo", "shoes", "kids", "shorts", "shirt"];
  const cats = Object.entries(C).map(([k, c]) => {
    const list = P.filter((p) => p.cat === k);
    if (!list.length) return null;
    const minP = Math.min(...list.map((p) => p.price));
    const pick = P.find((p) => p.id === CAT_PICK[k]) || list.find((p) => p.hasStudioPhoto) || list[0];
    return { k, c, n: list.length, minP, imgBase: mainBase(pick) };
  }).filter(Boolean).sort((a, b) => {
    const ia = CAT_ORDER.indexOf(a.k), ib = CAT_ORDER.indexOf(b.k);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  const inStockCategories = Object.entries(C).filter(([key]) => P.some((p) => p.inStock && p.cat === key));
  const allColors = col.colorPages(ctx).sort((x, y) => y.list.length - x.list.length);
  const mustColors = allColors.filter((x) => (x.cat === "pants" && x.g === "طوسی") || (x.cat === "tshirt" && x.g === "کرمی"));
  const colorList = [...new Map([...allColors.slice(0, 8), ...mustColors].map((x) => [`${x.cat}:${x.g}`, x])).values()].slice(0, 8);
  const heroPreload = `${BASE}/assets/img/hero-campaign-1600.webp`;
  const heroPreloadSet = `${BASE}/assets/img/hero-campaign-800.webp 800w, ${BASE}/assets/img/hero-campaign-1600.webp 1600w`;
  const heroPreloadSizes = "100vw";

  const now = new Date();
  const yaldaWindow = (now.getMonth() === 10 && now.getDate() >= 20) || (now.getMonth() === 11 && now.getDate() <= 26);
  const giftIds = [70914889, 68137613, 70908714, 70923642, 60094668, 68950017, 68414794, 60209573, 60467399];
  const giftPicks = yaldaWindow ? giftIds.map((id) => homePool.find((p) => p.id === id && !usedBest.has(p) && !usedWinter.has(p))).filter(Boolean).slice(0, 3) : [];
  const usedGift = new Set(giftPicks);
  const fresh = [...homePool].filter((p) => !usedBest.has(p) && !usedWinter.has(p) && !usedGift.has(p)).sort((a, b) => String(b.created).localeCompare(String(a.created))).slice(0, 4);
  const offList = offersList(ctx);
  const vidList = P.filter((p) => p.inStock && p.video && p.video.url);
  const measuredCount = P.filter((p) => p.inStock && Boolean(measures(p))).length;
  const maxOffPct = offList.length ? discountPct(offList[0]) : 0;

  const body = `
<section class="v2-hero">
  <img class="v2-hero-bg" src="${heroPreload}" srcset="${heroPreloadSet}" sizes="${heroPreloadSizes}" width="1600" height="1000" fetchpriority="high" decoding="async" alt="کالکشن پوشاک مردانه المارت از بازار سرپوشیده تبریز">
  <div class="wrap v2-hero-in">
    <div class="v2-hero-copy">
      <h1>${esc(hero("v2Title", "پوشاک مردانه بازار تبریز · تا {MAX}"))}</h1>
      <p class="v2-hero-proof">${ctx.storeReviews && ctx.storeReviews.count ? `★ <span class="num">${fa(ctx.storeReviews.average)}</span> باسلام · ` : ""}جدول سایز سانتی‌متری · ارسال روز اول</p>
      <div class="v2-hero-act">
        <a class="btn btn-accent" href="${BASE}/shop/">${esc(hero("cta1", "مشاهده همه مدل‌ها"))} ${I.arrow}</a>
        <a class="v2-hero-link" href="#sizer-stage">${esc(hero("cta2", "سایزیاب ۱۰ ثانیه‌ای"))}</a>
      </div>
    </div>
  </div>
</section>

<section class="qcats-sec story-cats-sec" aria-label="دسته‌بندی‌های سریع"><div class="wrap">
  <button type="button" class="m-search-trigger" data-open-search aria-label="جستجوی محصولات المارت">${I.search}<span>جستجو در المارت: شلوار 4XL، هودی، وزن ۱۱۰ کیلو…</span></button>
  <div class="qcats story-cats">
  <a class="qcat qcat-all" href="${BASE}/shop/"><span class="qcat-ring"><span class="qcat-img qcat-ico">${I.bag}</span></span><span class="qcat-txt"><b>همه محصولات</b><small class="num">${fa(P.length)} مدل</small></span></a>
  <a class="qcat qcat-big" href="${BASE}/big-size/"><span class="qcat-ring qcat-ring-coral"><span class="qcat-img qcat-ico qcat-ico-coral">${I.ruler}</span></span><span class="qcat-txt"><b>سایز بزرگ تا {MAX}</b><small class="num">تا {MAX}</small></span></a>
  ${hasOffers(ctx) ? `<a class="qcat qcat-off" href="${BASE}/offers/"><span class="qcat-ring"><span class="qcat-img qcat-ico qcat-ico-off">${I.star}</span></span><span class="qcat-txt"><b>تخفیف‌های ویژه</b><small class="num">${fa(offList.length)} مدل</small></span></a>` : ""}
  ${cats.map(({ c, n, imgBase }) => `<a class="qcat" href="${BASE}/c/${c.slug}/"><span class="qcat-ring"><span class="qcat-img"><img src="${BASE}/assets/p/${imgBase}-480.webp" width="480" height="600" loading="lazy" decoding="async" alt="${esc(`خرید ${c.h1} المارت بازار تبریز`)}"></span></span><span class="qcat-txt"><b>${c.name}</b><small class="num">${fa(n)} مدل</small></span></a>`).join("")}
</div></div></section>

<section class="sec sec-first" id="best"><div class="wrap">
  <div class="sec-head"><div><h2>انتخاب خریداران همیشگی المارت</h2></div><a class="link" id="best-more" href="${BASE}/shop/">مشاهده همه (${fa(P.length)} مدل)</a></div>
  <div class="weight-bar" role="group" aria-label="فیلتر فوری بر اساس وزن و سایز">
    <span class="weight-lbl">${I.ruler} انتخاب فوری با وزن شما:</span>
    <button type="button" class="wchip" data-wsize="all" aria-pressed="true">همه سایزها</button>
    <button type="button" class="wchip" data-wsize="L" data-whref="${BASE}/size/l/" aria-pressed="false">۶۵–۷۵ کیلو (L)</button>
    <button type="button" class="wchip" data-wsize="XL" data-whref="${BASE}/size/xl/" aria-pressed="false">۷۵–۸۵ کیلو (XL)</button>
    <button type="button" class="wchip" data-wsize="2XL" data-whref="${BASE}/size/2xl/" aria-pressed="false">۸۵–۹۵ کیلو (2XL)</button>
    <button type="button" class="wchip" data-wsize="3XL" data-whref="${BASE}/size/3xl/" aria-pressed="false">۹۵–۱۰۵ کیلو (3XL)</button>
    <button type="button" class="wchip" data-wsize="4XL" data-whref="${BASE}/size/4xl/" aria-pressed="false">۱۰۵–۱۲۰ کیلو (4XL)</button>
    <button type="button" class="wchip" data-wsize="5XL,6XL" data-whref="${BASE}/big-size/" aria-pressed="false">۱۲۰+ کیلو (5XL–6XL)</button>
  </div>
  <p class="weight-hint" id="weight-hint" hidden aria-live="polite"></p>
  <div class="home-tabs" role="tablist" aria-label="فیلتر سریع محصولات">
    <button type="button" class="htab" role="tab" data-htab="best" aria-selected="true">پرفروش‌ها</button>
    ${offList.length >= 2 ? `<button type="button" class="htab" role="tab" data-htab="offers" aria-selected="false">تخفیف‌دارها (${fa(offList.length)})</button>` : ""}
    ${vidList.length >= 2 ? `<button type="button" class="htab" role="tab" data-htab="video" aria-selected="false">دارای ویدیوی حجره (${fa(vidList.length)})</button>` : ""}
    <button type="button" class="htab" role="tab" data-htab="tops" aria-selected="false">تیشرت و پولوشرت</button>
    <button type="button" class="htab" role="tab" data-htab="pants" aria-selected="false">شلوار و اسلش</button>
    <button type="button" class="htab" role="tab" data-htab="sweat" aria-selected="false">هودی و دورس</button>
    <button type="button" class="htab" role="tab" data-htab="big" aria-selected="false">سایز بزرگ تا {MAX}</button>
    <button type="button" class="htab" role="tab" data-htab="shoes" aria-selected="false">کفش اسپرت</button>
  </div>
  <div class="grid">${best.map((p) => card(ctx, p, false)).join("")}</div>
  <div class="best-foot"><a class="btn btn-ghost btn-block" href="${BASE}/shop/">مشاهده همه ${fa(P.length)} محصول در فروشگاه ${I.arrow}</a></div>
</div></section>

<section class="home-trust" aria-label="تضمین خرید از المارت"><div class="wrap"><div class="trust">
  <div>${I.truck}<p style="margin:0"><em>ارسال روز اول</em><b>ارسال از روز اول کاری</b><span>پست پیشتاز سراسر ایران و پیک فوری تبریز</span></p></div>
  <div>${I.shield}<p style="margin:0"><em>خرید مطمئن و شفاف</em><b>ضمانت ۷ روزه بازگشت و تعویض</b><span>صدور پیش‌فاکتور، کد پیگیری و پرداخت امن</span></p></div>
  <div>${I.ruler}<p style="margin:0"><em>تا {MAX} واقعی</em><b>الگوی استاندارد تا {MAX}</b><span>اندازه دقیق سینه، کمر و قد به سانتی‌متر</span></p></div>
  <div>${I.camera}<p style="margin:0"><em>کنترل کیفیت حجره</em><b>تصویر و ویدیوی واقعی حجره</b><span>بررسی دوخت و پارچه پیش از بسته‌بندی</span></p></div>
</div></div></section>

${yaldaWindow ? `<section class="sec-sm" aria-label="پیشنهاد ویژه شب یلدا و روز مرد"><div class="wrap"><div class="season-box rv">
  <div class="season-art"><img src="${BASE}/assets/img/campaign-yalda.webp" width="1200" height="900" loading="lazy" decoding="async" alt="پیشنهاد ست شب یلدا و کادوی روز پدر از پوشاک مردانه المارت"><span class="season-date-badge">۳۰ آذر یلدا · ۲ دی روز پدر</span></div>
  <div class="season-copy">
    <h2>پیشنهاد ویژه شب یلدا و روز مرد: راهنمای ست و هدیه</h2>
    <p>از ست‌های زرشکی، یشمی و مشکی برای شب یلدا (۳۰ آذر) تا دورس پنبه دورو ورساچ، دورس باکسی سنگ‌شور، زیرشلواری بافت کرکی و پولوشرت کبریتی برای کادوی روز مرد و پدر (چهارشنبه ۲ دی ۱۴۰۵ — ۱۳ رجب) با سایزبندی دقیق تا {MAX}.</p>
    <ul class="campaign-specs" style="margin:0 0 14px"><li>ارسال روز اول کاری از تبریز (۲ تا ۵ روز کاری زمان پست)</li><li>تبریز: پیک موتوری فوری همان‌روز و تحویل حضوری بازار سرپوشیده</li><li>سایزبندی L تا {MAX}</li></ul>
    <div class="season-actions">
      <a class="btn btn-ink" href="${BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی یلدا و روز پدر ${I.arrow}</a>
      <a class="btn btn-ghost" href="${BASE}/guide/yalda-outfit-men/">ست لباس شب یلدا ۱۴۰۵</a>
      <a class="btn btn-ghost" href="${BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای هدیه</a>
      ${offList.length >= 2 ? `<a class="btn btn-ghost" href="${BASE}/offers/">تخفیف‌های ویژه (تا ${fa(maxOffPct)}٪)</a>` : ""}
    </div>
  </div>
  ${giftPicks.length ? `<div class="season-picks">${giftPicks.map((gp) => {
    const gpSz = sizeSpanText(liveSizes(gp));
    const gpPct = discountPct(gp);
    return `<a class="season-pick" href="${pUrl(ctx, gp)}"><img src="${BASE}/assets/p/${mainBase(gp)}-480.webp" width="56" height="70" loading="lazy" decoding="async" alt="${esc(imgAlt(ctx, gp))}"><div><b>${esc(short(gp))}</b><small>${esc(catOf(ctx, gp).name)}${gpSz ? ` · ${gpSz}` : ""}</small></div><div class="season-pick-price"><span class="num">${fa(gp.price)} تومان</span>${gpPct ? `<small class="season-pick-was"><s class="old-price num">${fa(gp.oldPrice)}</s> <em class="disc-badge num">${fa(gpPct)}٪</em></small>` : ""}</div></a>`;
  }).join("")}</div>` : ""}
</div></div></section>` : ""}

${winterGrid.length ? `<section class="v2-winter"><div class="wrap v2-winter-grid">
  <div class="v2-winter-lead">
    <div class="v2-winter-art"><img src="${BASE}/assets/img/campaign-winter.webp" alt="کالکشن پاییز و زمستان المارت" width="1200" height="900" loading="lazy" decoding="async"></div>
    <h2>گرم، خوش‌ایست و آماده روزهای سرد</h2>
    <p>هودی‌های دورس سه‌نخ توکرک، بلوزهای بافت یقه اسکی و سویشرت‌های تمام‌زیپ با پارچه متراکم و قواره استاندارد بازار تبریز تا {MAX:sweat}.</p>
    <a class="btn btn-accent" href="${BASE}/c/${C.sweat.slug}/">مشاهده همه ${C.sweat.plural} ${I.arrow}</a>
  </div>
  <div class="v2-winter-cards"><div class="grid">${winterGrid.map((p) => card(ctx, p)).join("")}</div></div>
</div></section>` : ""}

<section class="sec-sm" id="sizer-stage"><div class="wrap"><div class="fit rv">
  <div class="fit-copy">
    <h2>سایز دقیق خود را در ۱۰ ثانیه پیدا کنید</h2>
    <p>قد و وزن را وارد کنید تا بر اساس الگوی دوخت المارت، سایز مناسب از S تا {MAX} و مدل‌های آماده ارسال هم‌سایز پیشنهاد شوند.</p>
    <a class="link" href="${BASE}/size-guide/">جدول کامل اندازه‌های سانتی‌متری</a>
  </div>
  ${sizer()}
</div></div></section>

<section class="sec"><div class="wrap">
  <div class="campaign-wrap"><div class="campaign rv">
    <div class="campaign-media"><img src="${BASE}/assets/img/campaign-bigsize.webp" alt="لباس سایز بزرگ مردانه المارت" width="1200" height="900" loading="lazy" decoding="async"></div>
    <div class="campaign-body">
      <h2>لباس سایز بزرگ مردانه با قواره واقعی</h2>
      <p>لباسی که روی شانه و سینه آزاد بایستد و در قد کوتاه نیاید؛ الگوی اختصاصی المارت از 3XL تا {MAX} با جدول سانتی‌متری هر مدل.</p>
      <ul class="campaign-specs"><li>از 3XL تا {MAX}</li><li>قد شلوار ۱۱۰ سانت</li><li>عرض سینه تا ۶۸ سانت</li></ul>
      <a class="btn btn-ink" href="${BASE}/big-size/">مشاهده کلکشن سایز بزرگ ${I.arrow}</a>
    </div>
  </div></div>
  <div class="grid">${big.map((p) => card(ctx, p)).join("")}</div>
</div></section>

<section class="sec bg-cream"><div class="wrap">
  <div class="sec-head rv"><div><h2>تازه‌رسیده‌های غرفه تبریز</h2></div><a class="link" href="${BASE}/shop/?sort=new">همه مدل‌های جدید</a></div>
  <div class="grid">${fresh.map((p) => card(ctx, p)).join("")}</div>
</div></section>

${(() => { const RV = ctx.storeReviews; if (!RV || !RV.count) return ""; const good = RV.reviews.filter((r) => r.text && r.star >= 4).sort((a, b) => (b.text.length >= 25) - (a.text.length >= 25) || b.star - a.star || Math.min(b.text.length, 180) - Math.min(a.text.length, 180)).slice(0, 6); const total = Object.values(RV.groups).reduce((a, b) => a + b, 0) || 1;
return `<section class="sec reviews" id="reviews"><div class="wrap">
  <div class="sec-head rv"><div><h2>دیدگاه خریداران تاییدشده در باسلام</h2><p>ثبت‌شده پس از تحویل واقعی سفارش در غرفه رسمی المارت.</p></div><a class="link" href="${STORE.basalam}" target="_blank" rel="noopener">همه نظرها در باسلام</a></div>
  <div class="rv-wrap">
    <div class="rv-score rv"><b class="num">${fa(RV.average)}</b>${stars(RV.average)}<span>از ${fa(RV.count)} امتیاز خریداران</span>
      <ul>${[5, 4, 3, 2, 1].map((n) => `<li><span>${fa(n)} ★</span><i><em style="width:${Math.round(((RV.groups[n] || 0) / total) * 100)}%"></em></i><small class="num">${fa(RV.groups[n] || 0)}</small></li>`).join("")}</ul>
      <a class="btn btn-glass btn-block rv-score-btn" href="${STORE.basalam}" target="_blank" rel="noopener">مشاهده نظرات باسلام ${I.arrow}</a></div>
    <div class="rv-grid">${good.map((r) => reviewCard(ctx, r, true)).join("")}</div>
  </div></div></section>`; })()}

<section class="sec bg-cream"><div class="wrap story">
  <div class="story-media rv">
    <div class="arch"><img src="/assets/img/campaign-craft.webp" alt="انتخاب پارچه و کیفیت دوخت المارت" width="1200" height="900" loading="lazy" decoding="async"></div>
    <div class="badge-yr"><b class="num">{YEARS}</b>سال تجربه · از ${startYear}</div>
  </div>
  <div class="rv">
    <h2>${SITE.story && SITE.story.title ? esc(SITE.story.title) : `${fa(STORE.years)} سال تجربه دوخت و عرضه در بازار سرپوشیده تبریز`}</h2>
    <p>${SITE.story && SITE.story.text ? esc(SITE.story.text) : `المارت حاصل بیش از ${fa(STORE.years)} سال تجربه خانوادگی در انتخاب پارچه، کنترل دوخت و عرضه پوشاک مردانه از راسته بازار تبریز است. هر مدل پیش از بسته‌بندی از نظر جنس و سایز بررسی می‌شود.`}</p>
    <div class="feat">
      <div><i>${I.thread}</i><p style="margin:0"><b>پارچه انتخابی</b><span>نخ پنبه، کتان کشی، اسپان و دورس اعلا</span></p></div>
      <div><i>${I.arch}</i><p style="margin:0"><b>حجره فعال بازار تبریز</b><span>امکان خرید حضوری و ارسال مستقیم</span></p></div>
      <div><i>${I.ruler}</i><p style="margin:0"><b>تخصص قواره درشت</b><span>سایزبندی استاندارد تا {MAX}</span></p></div>
      <div><i>${I.box}</i><p style="margin:0"><b>ارسال سریع از روز اول</b><span>بسته‌بندی مطمئن به سراسر کشور</span></p></div>
    </div>
    <p style="margin-top:24px"><a class="btn btn-ink" href="${BASE}/about/">آشنایی با داستان المارت ${I.arrow}</a></p>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head rv"><div><h2>قبل از خرید بدانید</h2></div><a class="link" href="${BASE}/guide/">همه راهنماهای خرید</a></div>
  <div class="faq rv">${HOME_FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
  <div class="gcards rv" style="margin-top:36px">${homeGuides.map((g) => gcard(ctx, g)).join("")}</div>
  <p style="text-align:center;margin-top:24px"><a class="btn btn-ghost" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">${I.chat} سوال دیگری دارید؟ در روبیکا بپرسید</a></p>
</div></section>

<section class="sec-sm bg-cream seo-dir"><div class="wrap">
  <div class="sec-head"><div><h2>پوشاک مردانه از بازار سرپوشیده تبریز</h2></div></div>
  <p class="seo-intro">فروشگاه و تولیدی پوشاک مردانه المارت (<bdi dir="ltr">ellmarrt.ir</bdi>) در بازار سرپوشیده تبریز با ${fa(STORE.years)} سال سابقه خانوادگی فعالیت می‌کند و مستقل از فروشگاه‌های همنام در سایر شهرها است. هر مدل را پیش از ارسال از نظر جنس، دوخت و سایز بررسی می‌کنیم و سفارش‌ها از روز اول کاری به سراسر ایران ارسال می‌شوند.</p>
  <details class="seo-dir-det"><summary>فهرست کامل دسته‌بندی‌ها، رنگ‌ها، سایزها و راهنماهای خرید</summary><div class="dir-grid">
    <div><h3>دسته‌بندی و مدل‌ها</h3><p class="dir-links">${inStockCategories.map(([, c]) => `<a class="link" href="${BASE}/c/${c.slug}/">${c.name}</a>`).join(" · ")}</p>${sty.styleLinks(ctx, null)}</div>
    <div><h3>خرید بر اساس رنگ و بودجه</h3><p class="dir-links">${colorList.map((x) => `<a class="link" href="${BASE}${col.colorPath(ctx, x.cat, x.g)}">${col.colorTitle(x.cat, x.g)}</a>`).join(" · ")}</p>${price.priceLinks(ctx, null)}${offList.length >= 2 ? `<p class="note-sm">پیشنهاد روز: <a class="link" href="${BASE}/offers/">تخفیف‌های ویژه پوشاک مردانه (تا ${fa(maxOffPct)}٪ تخفیف)</a></p>` : ""}</div>
    <div><h3>سایز، راهنما و بازار تبریز</h3><p class="dir-links"><a class="link" href="${BASE}/tabriz-bazaar/">فروشگاه لباس مردانه در تبریز</a> · <a class="link" href="${BASE}/guide/">راهنمای خرید</a> · ${homeGuides.map((g) => `<a class="link" href="${BASE}/guide/${g.slug}/">${g.title}</a>`).join(" · ")} · <a class="link" href="${BASE}/size-guide/">سایزیاب و جدول سایز</a>${gar.garmentKinds(ctx).map((k) => ` · <a class="link" href="${BASE}/size/${k}/">${gar.GARMENTS[k].h1}</a>`).join("")}${sz.shoeChart(ctx) ? ` · <a class="link" href="${BASE}/size/shoes/">جدول سایز کفش مردانه</a>` : ""} · <a class="link" href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a>${sz.bigCats(ctx).map((k) => ` · <a class="link" href="${BASE}/big-size/${ctx.CATEGORIES[k].slug}/">${sz.BIG_CATS[k].h1}</a>`).join("")} · <a class="link" href="${BASE}/size/4xl/">سایز 4XL چند کیلو است؟</a> · <a class="link" href="${BASE}/size/weight/">سایز لباس بر اساس وزن</a> · <a class="link" href="${BASE}/big-size/tabriz/">لباس سایز بزرگ مردانه در تبریز</a> · <a class="link" href="${BASE}/wholesale/">خرید عمده پوشاک مردانه</a></p></div>
  </div></details>
</div></section>`;
  return layout(ctx, {
    path: "/",
    bodyClass: "is-home",
    title: `${STORE.name} | پوشاک مردانه بازار تبریز و سایز بزرگ تا {MAX}`,
    desc: `خرید پوشاک مردانه از ${STORE.name} در بازار تبریز ({YEARS} سال سابقه): تیشرت، شلوار اسلش، هودی و سایز بزرگ تا {MAX} با ارسال به سراسر ایران.`,
    preload: heroPreload,
    preloadSet: heroPreloadSet,
    preloadSizes: heroPreloadSizes,
    schema: [{ "@context": "https://schema.org", "@type": "WebSite", name: STORE.name, alternateName: STORE.latin, url: `${ctx.SITE_URL}/`, inLanguage: "fa-IR", potentialAction: { "@type": "SearchAction", target: `${ctx.SITE_URL}/shop/?q={search_term_string}`, "query-input": "required name=search_term_string" } }, faqSchema(HOME_FAQ)],
    body,
  });
}

function filters(ctx, activeCat) {
  const { products: P, CATEGORIES: C, BASE } = ctx;
  const sizes = ["L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
  const scoped = activeCat ? P.filter((p) => p.cat === activeCat) : P;
  const vidCount = scoped.filter((p) => p.inStock && p.video && p.video.url).length;
  const scopedColors = [...new Set(scoped.flatMap((p) => p.colors.filter((_, i) => p.colorInStock.includes(i)).map((c) => col.colorGroup(c))).filter((g) => g && HEX[g]))];
  const weightPresets = [
    ["L,XL", "۶۵–۸۵ کیلو (L–XL)"],
    ["2XL,3XL", "۸۵–۱۰۵ کیلو (2XL–3XL)"],
    ["4XL", "۱۰۵–۱۲۰ کیلو (4XL)"],
    ["5XL,6XL", "۱۲۰+ کیلو (5XL–6XL)"],
  ];
  const priceOpts = [
    [0, "همه قیمت‌ها"],
    [1000000, "زیر ۱ میلیون"],
    [1500000, "تا ۱٫۵ میلیون"],
    [2000000, "تا ۲ میلیون"],
    [3000000, "تا ۳ میلیون"],
  ];
  return `<div class="toolbar"><div class="wrap">
<div class="chips" role="group" aria-label="دسته‌بندی">
<button class="chip" data-cat-f="all" data-href="${BASE}/shop/" aria-pressed="${!activeCat}">همه <small class="num">${fa(P.length)}</small></button>
${!activeCat && vidCount > 0 ? `<button type="button" class="chip chip-vid" data-vid-f aria-pressed="false">${I.video} مدل‌های دارای ویدیوی واقعی حجره <small class="num">(${fa(vidCount)} مدل)</small></button>` : ""}
${Object.entries(C).map(([k, c]) => { const n = P.filter((p) => p.cat === k).length; return n ? `<button class="chip" data-cat-f="${k}" data-href="${BASE}/c/${c.slug}/" aria-pressed="${activeCat === k}">${c.name} <small class="num">${fa(n)}</small></button>` : ""; }).join("")}
${activeCat && vidCount > 0 ? `<button type="button" class="chip chip-vid" data-vid-f aria-pressed="false">${I.video} دارای ویدیوی واقعی <small class="num">${fa(vidCount)}</small></button>` : ""}
</div>
<div class="tb-row">
<label class="search">${I.search}<input id="q" type="search" placeholder="جستجو: شلوار اسلش، تیشرت 4XL، هودی…" aria-label="جستجو در محصولات"></label>
<button class="chip tb-sheet-btn" id="open-fsheet" type="button" aria-haspopup="dialog" aria-controls="filter-sheet">${I.ruler} فیلتر پیشرفته</button>
<select id="sort" class="sel tb-sort-d" aria-label="مرتب‌سازی"><option value="featured">پیشنهاد المارت</option><option value="best">پرفروش‌ترین</option><option value="new">جدیدترین</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select>
<div class="sizes-f tb-sizes-d" role="group" aria-label="سایز">${sizes.map((s) => `<button data-size-f="${s}" aria-pressed="false">${s}</button>`).join("")}</div>
<button class="chip tb-flag-d" id="stock-f" type="button" aria-pressed="false">فقط موجودها</button>
<button class="chip tb-flag-d" id="disc-f" type="button" aria-pressed="false">تخفیف‌دارها</button>
${vidCount > 0 ? `<button class="chip tb-flag-d" id="vid-f" data-vid-f type="button" aria-pressed="false">${I.play} دارای ویدیو (${fa(vidCount)})</button>` : ""}
<span class="count" id="shop-count">${fa(scoped.length)} محصول</span>
</div></div></div>
<dialog id="filter-sheet" class="fsheet" closedby="any" aria-labelledby="fsheet-t">
  <div class="fsheet-h"><h2 id="fsheet-t">فیلتر پیشرفته محصولات</h2><button type="button" class="ibtn fsheet-x" aria-label="بستن فیلتر">✕</button></div>
  <div class="fsheet-b">
    <div class="fsheet-sec"><p class="fsheet-lbl">بر اساس وزن</p><div class="fsheet-pills">${weightPresets.map(([vals, lbl]) => `<button type="button" class="chip" data-fweight="${vals}" aria-pressed="false">${lbl}</button>`).join("")}</div></div>
    <div class="fsheet-sec"><p class="fsheet-lbl">سایز</p><div class="sizes-f">${sizes.map((s) => `<button type="button" data-size-f="${s}" aria-pressed="false">${s}</button>`).join("")}</div></div>
    ${scopedColors.length ? `<div class="fsheet-sec"><p class="fsheet-lbl">رنگ</p><div class="fsheet-cols">${scopedColors.map((g) => `<button type="button" class="fcol" data-color-f="${esc(g)}" aria-pressed="false"><i style="background:${HEX[g] || "#94A3B8"}"></i><span>${esc(g)}</span></button>`).join("")}</div></div>` : ""}
    <div class="fsheet-sec"><p class="fsheet-lbl">سقف قیمت</p><div class="fsheet-pills">${priceOpts.map(([val, lbl]) => `<button type="button" class="chip" data-maxp-f="${val}" aria-pressed="${val === 0}">${lbl}</button>`).join("")}</div></div>
    <div class="fsheet-sec"><p class="fsheet-lbl">مرتب‌سازی</p><select id="sort-sheet" class="sel fsheet-sel" aria-label="مرتب‌سازی محصولات"><option value="featured">پیشنهاد المارت</option><option value="best">پرفروش‌ترین</option><option value="new">جدیدترین</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select></div>
    <div class="fsheet-sec"><p class="fsheet-lbl">فیلتر سریع</p><div class="fsheet-pills"><button type="button" class="chip" data-flag-f="stock" aria-pressed="false">فقط موجودها</button><button type="button" class="chip" data-flag-f="disc" aria-pressed="false">تخفیف‌دارها</button>${vidCount > 0 ? `<button type="button" class="chip" data-flag-f="vid" aria-pressed="false">${I.play} دارای ویدیوی واقعی (${fa(vidCount)})</button>` : ""}</div></div>
  </div>
  <div class="fsheet-f"><button type="button" class="btn btn-ink" id="fsheet-apply">نمایش ${fa(scoped.length)} محصول</button><button type="button" class="btn btn-ghost" id="fsheet-reset">پاک کردن</button></div>
</dialog>`;
}

function shop(ctx) {
  const { products: P, BASE } = ctx;
  const sorted = [...P].sort((a, b) => (b.featured - a.featured) || (b.inStock - a.inStock) || (b.sales - a.sales));
  const items = [["/", "خانه"], ["/shop/", "فروشگاه"]];
  const topColors = col.colorPages(ctx).sort((x, y) => y.list.length - x.list.length).slice(0, 10);
  const now = new Date();
  const yaldaWindow = (now.getMonth() === 10 && now.getDate() >= 20) || (now.getMonth() === 11 && now.getDate() <= 26);
  const vidTotal = P.filter((p) => p.inStock && p.video && p.video.url).length;
  return layout(ctx, {
    path: "/shop/",
    title: "فروشگاه پوشاک مردانه المارت؛ همه محصولات از بازار تبریز",
    desc: `همه ${fa(P.length)} مدل پوشاک مردانه المارت: تیشرت، پولوشرت، پیراهن، هودی، دورس، شلوار اسلش، شلوارک، کفش و لباس پسرانه؛ فیلتر بر اساس سایز تا {MAX}.`,
    schema: [crumbSchema(ctx, items), itemList(ctx, sorted, { name: "فروشگاه پوشاک مردانه المارت", path: "/shop/" })],
    body: `${crumbs(ctx, items)}
<header class="phead banner"><div class="wrap bt"><span class="kicker">کالکشن کامل · ${fa(P.length)} مدل</span><h1>فروشگاه المارت</h1><p>${fa(P.length)} مدل آماده ارسال از بازار تبریز · فیلتر بر اساس دسته و سایز.</p></div></header>
${yaldaWindow ? `<div class="wrap"><div class="season-strip"><div class="season-strip-t"><span class="kicker" style="margin:0">یلدا (۳۰ آذر) و روز پدر (چهارشنبه ۲ دی ۱۴۰۵)</span><b>آخرین بازه مطمئن پست پیشتاز شهرستان‌ها (تحویل روز اول کاری؛ ۲ تا ۵ روز کاری مسیر پستی) در برابر پیک موتوری فوری و خرید حضوری در بازار سرپوشیده تبریز تا روز مناسبت</b></div><div class="season-strip-links">${hasOffers(ctx) ? `<a class="link" href="${BASE}/offers/">تخفیف‌های ویژه (تا ${fa(discountPct(offersList(ctx)[0]))}٪)</a>` : ""}<a class="link" href="${BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای هدیه</a>${vidTotal >= 2 ? `<a class="link" href="${BASE}/shop/?video=1" data-vid-jump>ویدیوی واقعی حجره (${fa(vidTotal)} مدل)</a>` : ""}<a class="link" href="${BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی یلدا و روز پدر</a><a class="link" href="${BASE}/guide/yalda-outfit-men/">ست شب یلدا</a>${isHubRouteLive(ctx, "/c/pants/thermal/") ? `<a class="link" href="${BASE}/c/pants/thermal/">شلوار گرم و زیرشلواری کرکی</a>` : ""}<a class="link" href="${BASE}/tabriz-bazaar/">خرید حضوری و پیک تبریز</a><a class="link" href="${BASE}/c/sweatshirt/">هودی و دورس پاییزه</a></div></div></div>` : ""}
<section id="shop">${filters(ctx, null)}<div class="wrap"><h2 class="sr">محصولات</h2><div class="grid" id="shop-grid">${sorted.map((p, i) => card(ctx, p, i < 2)).join("")}</div></div></section>
<section class="sec-sm bg-cream"><div class="wrap"><div class="sec-head"><div><span class="kicker">دسترسی سریع</span><h2>جست‌وجو بر اساس مدل، رنگ و بودجه</h2></div></div>
${sty.styleLinks(ctx, null)}
${topColors.length ? `<p class="note-sm">رنگ‌های پرطرفدار: ${topColors.map((x) => `<a class="link" href="${BASE}${col.colorPath(ctx, x.cat, x.g)}">${col.colorTitle(x.cat, x.g)}</a>`).join(" · ")}</p>` : ""}
${price.priceLinks(ctx, null)}
<p class="note-sm">ابزار و راهنما: ${hasOffers(ctx) ? `<a class="link" href="${BASE}/offers/">تخفیف‌های ویژه المارت</a> · ` : ""}<a class="link" href="${BASE}/big-size/">لباس سایز بزرگ تا {MAX}</a> · <a class="link" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a> · <a class="link" href="${BASE}/size/weight/">سایز بر اساس وزن</a> · <a class="link" href="${BASE}/tabriz-bazaar/">حجره بازار تبریز</a> · <a class="link" href="${BASE}/wholesale/">خرید عمده</a> · ${yaldaWindow ? `<a class="link" href="${BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی شب یلدا و روز پدر</a>` : `<a class="link" href="${BASE}/guide/gift-for-men-clothing/">راهنمای خرید هدیه مردانه</a>`} · <a class="link" href="${BASE}/guide/">همه راهنماهای خرید</a></p>
</div></section>`,
  });
}

function offers(ctx) {
  const { BASE } = ctx;
  const list = offersList(ctx);
  const items = [["/", "خانه"], ["/shop/", "فروشگاه"], ["/offers/", "تخفیف‌های ویژه"]];
  const maxPct = list.length ? discountPct(list[0]) : 0;
  const minPct = list.length ? discountPct(list[list.length - 1]) : 0;
  const minPrice = list.length ? Math.min(...list.map((p) => p.price)) : 0;
  const maxPrice = list.length ? Math.max(...list.map((p) => p.price)) : 0;
  const maxSave = list.length ? Math.max(...list.map((p) => (p.oldPrice || p.price) - p.price)) : 0;
  const letterSizes = [...new Set(list.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))].sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
  const sizeRange = letterSizes.length > 1 ? `${letterSizes[0]} تا ${letterSizes[letterSizes.length - 1]}` : (letterSizes[0] || "{MAX}");
  const vidOffers = list.filter((p) => p.video && p.video.url);
  const vidCount = vidOffers.length;
  const warmOffers = list.filter(isWarmWinterProduct);
  const bigOffers = list.filter((p) => isBig(p) || has3XLPlus(p));
  const cats = [...new Set(list.map((p) => p.cat))].filter((k) => ctx.CATEGORIES[k]);
  const pctSpan = minPct === maxPct ? `${fa(maxPct)}٪` : `${fa(minPct)}٪ تا ${fa(maxPct)}٪`;
  const offersUrl = `${ctx.SITE_URL}/offers/`;
  const tgShare = `https://t.me/share/url?url=${encodeURIComponent(offersUrl)}&text=${encodeURIComponent(`تخفیف‌های ویژه پوشاک مردانه المارت (${fa(list.length)} مدل با ${pctSpan} تخفیف واقعی از بازار تبریز)`)}`;
  const waShare = `https://wa.me/?text=${encodeURIComponent(`تخفیف‌های ویژه پوشاک مردانه المارت بازار تبریز (تا ${fa(maxPct)}٪ تخفیف واقعی): ${offersUrl}`)}`;
  const copyOfferLines = list.map((p, i) => `${fa(i + 1)}) ${short(p)} — ${fa(p.price)} تومان (${fa(discountPct(p))}٪ تخفیف) | ${sizeSpanText(liveSizes(p)) || compactLiveSizes(p)}\n${ctx.SITE_URL}/p/${p.id}/`).join("\n");
  const copyOfferText = `🔥 تخفیف‌های ویژه پوشاک مردانه المارت (بازار تبریز — تا ${fa(maxPct)}٪ تخفیف واقعی):\n\n${copyOfferLines}\n\nمشاهده همه تخفیف‌ها:\n${offersUrl}`;
  const titleCandidates = [
    `تخفیف‌های ویژه پوشاک مردانه (تا ${fa(maxPct)}٪) | از ${fa(minPrice)} تومان`,
    `تخفیف ویژه پوشاک مردانه تا ${fa(maxPct)}٪ | از ${fa(minPrice)} تومان`,
    `تخفیف‌های ویژه پوشاک مردانه | تا ${fa(maxPct)}٪ تخفیف`,
  ];
  const pageTitle = titleCandidates.find((t) => (t.includes(STORE.name) ? t.length : t.length + 9) <= 65) || titleCandidates[titleCandidates.length - 1];
  const descCandidates = [
    `تخفیف‌های ویژه پوشاک مردانه المارت از بازار تبریز: ${fa(list.length)} مدل هودی، دورس، شلوار و پولوشرت با ${pctSpan} تخفیف واقعی (از ${fa(minPrice)} تومان، سایز ${sizeRange}).`,
    `${fa(list.length)} مدل پوشاک مردانه تخفیف‌دار در المارت بازار تبریز با تا ${fa(maxPct)}٪ تخفیف واقعی؛ از ${fa(minPrice)} تومان در سایز ${sizeRange} با ارسال فوری.`,
  ];
  const pageDesc = descCandidates.find((d) => d.length >= 70 && d.length <= 160) || descCandidates[1].slice(0, 160);
  const qa = [
    ["تخفیف‌های ویژه پوشاک مردانه المارت شامل چه مدل‌هایی است؟", `هم‌اکنون ${fa(list.length)} مدل آماده ارسال از جمله شلوار کتان کشی و بگ، هودی سه‌نخ، دورس لاکرا سایز بزرگ تا ${letterSizes[letterSizes.length - 1] || "{MAX}"}، پولوشرت کبریتی، ست غواصی و دورس پسرانه با ${pctSpan} تخفیف واقعی در این صفحه قرار دارند.`],
    ["قیمت قبل و درصد تخفیف محصولات المارت چطور محاسبه می‌شود؟", "هر دو قیمت اصلی و تخفیف‌خورده مستقیم هر چند ساعت از غرفه رسمی المارت در باسلام خوانده می‌شوند؛ هیچ عدد ساختگی یا گران‌نمایی وجود ندارد و سود خریدار بین ده تا چند صد هزار تومان در هر کالا شفاف درج شده است."],
    ["آیا کالاهای تخفیف‌دار ویدیوی واقعی و جدول سایز سانتی‌متری دارند؟", `بله؛ از بین ${fa(list.length)} مدل حراج فعلی، ${fa(vidCount)} مدل دارای ویدیوی واقعی ضبط‌شده در حجره بازار تبریز هستند و جدول اندازه‌گیری سانتی‌متری هر مدل زیر انتخاب سایز در صفحه محصول دیده می‌شود.`],
    ["خرید کالاهای تخفیف‌دار با چه روش ارسال و چه زمانی به دستمان می‌رسد؟", "سفارش‌ها چه از طریق درگاه امن باسلام و چه به‌صورت تلفنی/پیامکی با کد پیگیری EL-XXXX، از روز اول کاری از بازار سرپوشیده تبریز ارسال می‌شوند و برای خرید یلدا (۳۰ آذر) و روز پدر (۲ دی ۱۴۰۵) با خیال راحت آماده تحویل هستند."],
  ];
  const compareRows = list.map((p) => {
    const dp = discountPct(p);
    const szTxt = compactLiveSizes(p) || "—";
    const isRtlSize = /[\u0600-\u06FF]/.test(szTxt);
    const save = (p.oldPrice || p.price) - p.price;
    const catMat = `${catOf(ctx, p).name}${p.material ? ` · ${p.material}` : ""}`;
    const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
    const vidBtn = p.video && p.video.url
      ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(p)}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
      : "";
    return `<tr data-vid="${p.video && p.video.url ? 1 : 0}" data-big="${isBig(p) || has3XLPlus(p) ? 1 : 0}" data-warm="${isWarmWinterProduct(p) ? 1 : 0}"><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, p)}">${esc(short(p))}</a>${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(catMat)}</td><td${isRtlSize ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szTxt)}</td><td><s class="old-price num">${fa(p.oldPrice)}</s> تومان</td><td><b class="num">${fa(p.price)}</b> تومان</td><td><span class="disc-badge num">${fa(dp)}٪</span> <small class="num">(${fa(save)} تومان سود)</small></td></tr>`;
  }).join("");
  const RV = ctx.storeReviews;
  const offersIds = new Set(list.map((p) => p.id));
  const reviewPicks = [];
  if (RV && RV.count) {
    const rankedRv = (RV.reviews || [])
      .filter((r) => !r.hidden && r.star >= 4 && r.text && r.text.trim().length >= 10)
      .sort((a, b) =>
        Number(offersIds.has(b.productId)) - Number(offersIds.has(a.productId)) ||
        b.star - a.star ||
        Number(b.text.trim().length >= 22) - Number(a.text.trim().length >= 22) ||
        String(b.date || "").localeCompare(String(a.date || ""))
      );
    const seenProdRv = new Set();
    for (const r of rankedRv) {
      if (reviewPicks.length >= 3) break;
      if (!r.productId || !seenProdRv.has(r.productId)) {
        if (r.productId) seenProdRv.add(r.productId);
        reviewPicks.push(r);
      }
    }
    for (const r of rankedRv) {
      if (reviewPicks.length >= 3) break;
      if (!reviewPicks.includes(r)) reviewPicks.push(r);
    }
  }
  const offersReviewsSec = reviewPicks.length
    ? `<section class="sec-sm" id="offers-reviews"><div class="wrap"><div class="sec-head"><div><span class="kicker">تجربه واقعی خریداران</span><h2>گزیده نظرات تأییدشده خریداران در باسلام <small class="h-sub">(امتیاز غرفه ${fa(RV.average)} از ۵ از ${fa(RV.count)} نظر)</small></h2></div><a class="link" href="${STORE.basalam}" target="_blank" rel="noopener">همه نظرات در باسلام</a></div><div class="rv-grid">${reviewPicks.map((r) => reviewCard(ctx, r, true)).join("")}</div></div></section>`
    : "";
  const budgetHubPills = [
    ["/price/under-1m/", "پوشاک زیر ۱ میلیون"],
    ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"],
    ["/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون"],
    ["/c/kids/under-1500k/", "پسرانه زیر ۱٫۵ میلیون"],
  ]
    .filter(([h]) => isHubRouteLive(ctx, h))
    .map(([h, lbl]) => `<a class="qans-pill" href="${BASE}${h}">${lbl}</a>`)
    .join("");
  return layout(ctx, {
    path: "/offers/",
    title: pageTitle,
    desc: pageDesc,
    image: list.length ? `${ctx.SITE_URL}/assets/og/${list[0].id}.jpg` : undefined,
    schema: [crumbSchema(ctx, items), itemList(ctx, list, { name: "تخفیف‌های ویژه پوشاک مردانه المارت", path: "/offers/" }), faqSchema(qa)],
    body: `${crumbs(ctx, items)}
<header class="phead banner"><div class="wrap bt"><span class="kicker">فروش ویژه غرفه بازار تبریز · ${fa(list.length)} مدل</span><h1>تخفیف‌های ویژه پوشاک مردانه المارت</h1><p>${fa(list.length)} مدل با ${pctSpan} تخفیف واقعی · از <b class="num">${fa(minPrice)}</b> تومان.</p></div></header>
<section class="sec-sm" style="padding-top:10px"><div class="wrap">${(vidOffers.length || warmOffers.length >= 2 || bigOffers.length >= 2) ? `<div class="home-tabs offers-tabs" id="offers-tabs" role="tablist" aria-label="فیلتر سریع تخفیف‌ها"><button type="button" class="htab" role="tab" data-of-tab="all" aria-selected="true">همه تخفیف‌دارها (${fa(list.length)})</button>${warmOffers.length >= 2 ? `<button type="button" class="htab" role="tab" data-of-tab="warm" aria-selected="false">گرم زمستانی و توکرکی (${fa(warmOffers.length)})</button>` : ""}${vidOffers.length ? `<button type="button" class="htab" role="tab" data-of-tab="video" aria-selected="false">دارای ویدیوی واقعی حجره (${fa(vidOffers.length)} مدل)</button>` : ""}${bigOffers.length >= 2 ? `<button type="button" class="htab" role="tab" data-of-tab="big" aria-selected="false">سایز بزرگ حراج (${fa(bigOffers.length)})</button>` : ""}</div>` : ""}<div class="grid" id="offers-grid">${list.map((p, i) => card(ctx, p, i < 2)).join("")}</div></div></section>
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>فهرست زنده حراج و تخفیف‌های واقعی غرفه المارت در بازار تبریز</span></div>
<p>هم‌اکنون <b>${fa(list.length)} مدل</b> از پوشاک مردانه و پسرانه المارت با <b>${pctSpan} تخفیف واقعی</b> همگام با باسلام (صرفه‌جویی تا <b class="num">${fa(maxSave)}</b> تومان در هر کالا) در سایزهای <b>${sizeSpanHtml(sizeRange)}</b> و بازه قیمت <b class="num">${fa(minPrice)}</b> تا <b class="num">${fa(maxPrice)}</b> تومان آماده ارسال هستند${vidCount ? `؛ <b>${fa(vidCount)} مدل</b> همراه با ویدیوی واقعی حجره` : ""}.</p>
<div class="qans-pills"><a class="qans-pill" href="#offers-compare">جدول مقایسه تخفیف‌ها ↓</a>${warmOffers.length >= 2 ? `<a class="qans-pill" href="#offers-grid" data-of-jump="warm">گرم زمستانی و توکرکی (${fa(warmOffers.length)} مدل) ↓</a>` : ""}${vidCount > 0 ? `<a class="qans-pill" href="#offers-grid" data-of-jump="video">پخش سریع ویدیودارها (${fa(vidCount)} مدل) ↓</a>` : ""}${offersReviewsSec ? '<a class="qans-pill" href="#offers-reviews">نظر خریداران ↓</a>' : ""}${budgetHubPills}<a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a><a class="qans-pill" href="${BASE}/big-size/">سایز بزرگ تا {MAX}</a>${isYaldaWindow() ? `<a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a>` : `<a class="qans-pill" href="${BASE}/guide/winter-outfit-men/">ست زمستانی مردانه</a>`}<button type="button" class="qans-pill" data-copy-tpl="copy-list-offers">کپی لیست حراج برای روبیکا و تلگرام</button><a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div></div></section>
<template id="copy-list-offers">${esc(copyOfferText)}</template>
<section class="sec-sm"><div class="wrap prose">
<h2 id="offers-compare">جدول مقایسه قیمت قبل، درصد تخفیف و سایز مدل‌های حراج</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>دسته و جنس</th><th>سایز موجود</th><th>قیمت قبل</th><th>قیمت با تخفیف</th><th>تخفیف و سود شما</th></tr></thead><tbody>${compareRows}</tbody></table></div>
<p>تمام تخفیف‌های این صفحه مستقیم هر چند ساعت یک‌بار از غرفه رسمی المارت در باسلام دریافت می‌شوند؛ یعنی قیمت خط‌خورده و قیمت نهایی دقیقاً همان است که در <bdi dir="ltr">basalam.com/piraysh</bdi> و موتورهای مقایسه قیمت ثبت شده و بدون واسطه از ${STORE.bazaar} عرضه می‌شود.</p>
<p>پیش از انتخاب نهایی، می‌توانید در صفحه هر محصول ویدیوی واقعی ضبط‌شده در حجره، عکس‌های بدون روتوش و جدول اندازه‌های سانتی‌متری را ببینید. این مجموعه فرصت مناسبی برای تهیه لباس پاییزه و زمستانی، ست اقتصادی یا ${isYaldaWindow() ? "کادوی شب یلدا (۳۰ آذر) و روز مرد و پدر (چهارشنبه ۲ دی ۱۴۰۵)" : "هدیه مردانه کاربردی"} با ارسال از روز اول کاری است.</p>
</div></section>
${offersReviewsSec}
<section class="sec-sm bg-cream"><div class="wrap faq"><h2>سوالات پرتکرار درباره تخفیف‌های المارت</h2>${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap"><p class="note-sm">خرید بر اساس بودجه: ${price.pricePages(ctx).map((x) => `<a class="link" href="${BASE}${price.pricePath(ctx, x)}">${price.priceTitle(x)}</a>`).join(" · ")}</p><p class="note-sm">دسته‌های دارای تخفیف: ${cats.map((k) => `<a class="link" href="${BASE}/c/${ctx.CATEGORIES[k].slug}/">${ctx.CATEGORIES[k].name}</a>`).join(" · ")} · ${isYaldaWindow() ? `<a class="link" href="${BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی یلدا و روز پدر</a>` : `<a class="link" href="${BASE}/guide/gift-for-men-clothing/">راهنمای خرید هدیه مردانه</a>`} · <a class="link" href="${BASE}/guide/mens-budget-outfit-guide/">راهنمای ست اقتصادی</a> · <a class="link" href="${BASE}/big-size/tabriz/">لباس سایز بزرگ مردانه در تبریز</a></p></div></section>`,
  });
}

function itemList(ctx, list, opts = {}) {
  const out = { "@context": "https://schema.org", "@type": "ItemList" };
  if (opts.path) {
    out["@id"] = `${ctx.SITE_URL}${opts.path}#itemlist`;
    out.url = `${ctx.SITE_URL}${opts.path}`;
  }
  if (opts.name) out.name = opts.name;
  out.numberOfItems = list.length;
  out.itemListElement = list.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: `${ctx.SITE_URL}/p/${p.id}/`,
    name: p.title,
    image: `${ctx.SITE_URL}/assets/p/${mainBase(p)}-960.webp`,
  }));
  return out;
}

/* CTR titles/descriptions: first candidate that fits the SERP limits (title <= 70 chars incl. brand suffix, desc <= 160) */
const TITLE_MAX = 70, DESC_MAX = 160;
function ctrTitle(c, min) {
  const withBrand = (t) => (t.includes(STORE.name) ? t : `${t} | ${STORE.name}`);
  const maxLen = c.slug === "tshirt" || c.slug === "shoes" ? 62 : TITLE_MAX;
  const options = c.slug === "tshirt"
    ? [
        `تیشرت مردانه نخ پنبه (L تا {MAX:tshirt}) | از ${fa(min)} تومان`,
        `خرید تیشرت مردانه نخ پنبه | از ${fa(min)} تومان`,
        `خرید ${c.name} از بازار تبریز`,
      ]
    : c.slug === "shoes"
      ? [
          `خرید کفش اسپرت مردانه ۴۱ تا ۴۵ | از ${fa(min)} تومان`,
          `کفش اسپرت مردانه دوردوخت | از ${fa(min)} تومان`,
          `خرید ${c.name} از بازار تبریز`,
        ]
      : [
          `خرید ${c.h1} از بازار تبریز | از ${fa(min)} تومان`,
          `خرید ${c.h1} از بازار تبریز`,
          `خرید ${c.name} از بازار تبریز | از ${fa(min)} تومان`,
          `خرید ${c.name} از بازار تبریز`,
          `خرید ${c.h1} | قیمت از ${fa(min)} تومان`,
        ];
  return options.map(withBrand).find((t) => t.replace(/\{MAX:\w+\}/g, "5XL").length <= maxLen) || withBrand(options[options.length - 1]);
}
function ctrDesc(base) {
  const ships = base.includes("ارسال به سراسر ایران");
  const options = ships
    ? [`${base} خرید از باسلام یا سفارش مستقیم.`]
    : [`${base} خرید از باسلام یا سفارش مستقیم؛ ارسال به سراسر ایران.`, `${base} خرید از باسلام یا سفارش مستقیم.`, `${base} ارسال به سراسر ایران.`];
  return options.find((d) => d.length <= DESC_MAX) || base;
}
// size, height cm, weight kg, chest width, top length — also used by /size/<s>/ and pillar pages
const SIZE_ROWS = [["L", "۱۶۵–۱۷۵", "۶۶–۷۵", "۵۰", "۷۲"], ["XL", "۱۷۰–۱۸۰", "۷۵–۸۵", "۵۳", "۷۴"], ["2XL", "۱۷۵–۱۸۵", "۸۵–۹۵", "۵۶", "۷۶"], ["3XL", "۱۷۵–۱۸۸", "۹۵–۱۰۵", "۵۹", "۷۸"], ["4XL", "۱۷۵–۱۹۰", "۱۰۵–۱۱۸", "۶۲", "۸۰"], ["5XL", "۱۷۵–۱۹۲", "۱۱۸–۱۳۲", "۶۵", "۸۲"], ["6XL", "۱۸۰–۱۹۵", "۱۳۲+", "۶۸", "۸۴"]];

const rankPillar = (a, b) =>
  (b.salesWeek || 0) - (a.salesWeek || 0) ||
  discountPct(b) - discountPct(a) ||
  (b.sales || 0) - (a.sales || 0) ||
  a.price - b.price;

function compactLiveSizes(p) {
  const zs = liveSizes(p).map(fmtSize);
  if (zs.length > 2) return `${zs[0]} تا ${zs[zs.length - 1]}`;
  if (zs.length === 2) return `${zs[0]} و ${zs[1]}`;
  if (zs.length === 1) return zs[0];
  const raw = (p.attrs.find(([k]) => k === "سایز") || [])[1];
  if (!raw) return "تک‌سایز";
  const cleaned = String(raw).replace(/\*+/g, "").replace(/^سایز(?:بندی)?\s*:?\s*/g, "").replace(/(\d)(و\s)/g, "$1 $2").replace(/\s+/g, " ").trim();
  if (p.cat === "kids" && /^60\.65$/.test(cleaned)) return "۶۰ و ۶۵";
  if (cleaned.length > 22 || /(?:قد|عرض|فاق|دمپا)\s*[:：]/.test(cleaned)) {
    return /فری/.test(cleaned) ? "فری‌سایز" : (/کمر/.test(cleaned) ? "تک‌سایز (کمر کشی)" : "تک‌سایز");
  }
  return fa0(cleaned);
}

function measureColSpan(rows, col) {
  const nums = rows
    .flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || [])
    .map(Number)
    .filter(Number.isFinite);
  if (!nums.length) return "";
  const lo = Math.min(...nums), hi = Math.max(...nums);
  return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
}

function pillarDimCell(p) {
  const m = measures(p);
  const live = liveSizes(p);
  if (m) {
    const hit = live.length ? m.rows.filter(([z]) => live.includes(z)) : m.rows;
    const rowsUsed = hit.length ? hit : m.rows;
    const chest = measureColSpan(rowsUsed, "عرض سینه");
    const waist = measureColSpan(rowsUsed, "دور کمر");
    const thigh = measureColSpan(rowsUsed, "عرض ران");
    const foot = measureColSpan(rowsUsed, "طول پا");
    const len = measureColSpan(rowsUsed, "قد");
    let text = "";
    if (chest) text = `عرض سینه ${chest}${len ? ` · قد ${len}` : ""} سانت`;
    else if (waist) text = `کمر کشسانی ${waist}${len ? ` · قد ${len}` : ""} سانت`;
    else if (thigh) text = `عرض ران ${thigh}${len ? ` · قد ${len}` : ""} سانت`;
    else if (foot) text = `طول کفی/پا ${foot} سانت`;
    else if (len) text = `قد ${len} سانت`;
    if (text) return `<span class="num">${text}</span>`;
  }
  const rawDim = (p.attrs.find(([k]) => k === "ابعاد") || [])[1];
  if (rawDim) return `<span class="num">${esc(fa0(String(rawDim).replace(/سانتی‌متر|سانتیمتر/g, "سانت").replace(/\s+/g, " ").trim()))}</span>`;
  if (p.cat === "shoes") {
    return '<span class="tbl-dim-ref num">کفی استاندارد (طول پا ۲۵٫۵ تا ۲۸٫۹ سانت)</span>';
  }
  if (p.cat === "kids") {
    if (live.length && live.every((z) => /^\d+$/.test(String(z)))) {
      return `<span class="num">قد شلوار ${live.length > 2 ? `${fa0(live[0])} تا ${fa0(live[live.length - 1])}` : live.map(fa0).join(" و ")} سانت</span>`;
    }
    const rawSz = String((p.attrs.find(([k]) => k === "سایز") || [])[1] || "");
    if (/60\.65/.test(rawSz)) return '<span class="num">سایز ۶۰ و ۶۵ نوجوان</span>';
    if (/80/.test(rawSz)) return '<span class="num">قد شلوار ۸۰ تا ۹۵ سانت</span>';
  }
  if (live.length && live.every((z) => /^\d+$/.test(String(z)))) {
    return `<span class="num">قد لباس ${live.map(fa0).join(" و ")} سانت</span>`;
  }
  const ls = live.filter((z) => LETTER.includes(z));
  if (ls.length && ["tshirt", "polo", "shirt", "sweat"].includes(p.cat)) {
    const matched = SIZE_ROWS.filter((r) => ls.includes(r[0]));
    if (matched.length) {
      const lo = matched[0][3], hi = matched[matched.length - 1][3];
      return `<span class="tbl-dim-ref num">طبق سایزیاب (سینه ~${lo === hi ? lo : `${lo} تا ${hi}`} سانت)</span>`;
    }
  }
  if (ls.length && p.cat === "pants") {
    const pantLen = { L: 100, XL: 100, "2XL": 105, "3XL": 110, "4XL": 110, "5XL": 110, "6XL": 110 };
    const vals = ls.map((z) => pantLen[z]).filter(Boolean);
    if (vals.length) {
      const lo = Math.min(...vals), hi = Math.max(...vals);
      return `<span class="tbl-dim-ref num">طبق سایزیاب (قد ~${lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`} سانت)</span>`;
    }
  }
  if (ls.length && p.cat === "shorts") {
    return `<span class="tbl-dim-ref">طبق جدول سایزیاب (${ls[0]} تا ${ls[ls.length - 1]})</span>`;
  }
  return "—";
}

function pillarReviewsSection(ctx, kind) {
  const RV = ctx.storeReviews;
  if (!RV || !RV.count) return "";
  const prodOf = (r) => ctx.products.find((x) => x.id === r.productId);
  const relScore = (r) => {
    const prod = prodOf(r);
    const pName = String(r.product || "");
    if (kind === "sweat") return (prod && prod.cat === "sweat") || /سویشرت|هودی|دورس|بلوز|بافت|نیم\s*زیپ/.test(pName) ? 2 : 0;
    if (kind === "pants") return (prod && prod.cat === "pants") || (/شلوار|اسلش/.test(pName) && !/شلوارک/.test(pName)) ? 2 : 0;
    if (kind === "tshirt") return (prod && prod.cat === "tshirt") || (/تیشرت|تی\s*شرت/.test(pName) && !/شلوارک/.test(pName)) ? 2 : (/تیشرت|تی\s*شرت/.test(pName) ? 1 : 0);
    if (kind === "polo") return (prod && prod.cat === "polo") || /یقه\s*دار|پولوشرت|یقه\s*انگلیسی|نیم\s*زیپ/.test(pName) ? 2 : 0;
    if (kind === "shorts") return (prod && prod.cat === "shorts") || /شلوارک/.test(pName) ? 2 : 0;
    if (kind === "shoes") return (prod && prod.cat === "shoes") || /کفش|کتانی/.test(pName) ? 2 : 0;
    if (kind === "kids") return (prod && prod.cat === "kids") || /پسرانه|نوجوان|بچگانه/.test(pName) ? 2 : 0;
    if (kind === "big") return prod && (isBig(prod) || has3XLPlus(prod)) ? 2 : 0;
    return 0;
  };
  const picks = (RV.reviews || [])
    .filter((r) => r.text && r.text.trim().length >= 8 && r.star >= 4)
    .sort((a, b) => {
      const pa = prodOf(a), pb = prodOf(b);
      return (
        relScore(b) - relScore(a) ||
        Number(Boolean(pb && pb.inStock)) - Number(Boolean(pa && pa.inStock)) ||
        b.star - a.star ||
        Number(b.text.trim().length >= 20) - Number(a.text.trim().length >= 20) ||
        String(b.date || "").localeCompare(String(a.date || ""))
      );
    })
    .slice(0, 3);
  if (!picks.length) return "";
  return `<section class="sec-sm" id="pillar-reviews"><div class="wrap"><div class="sec-head"><div><span class="kicker">بازخورد واقعی خریداران</span><h2>گزیده نظرات خریداران در باسلام <small class="h-sub">(امتیاز غرفه ${fa(RV.average)} از ۵ از ${fa(RV.count)} ثبت امتیاز)</small></h2></div><a class="link" href="${STORE.basalam}" target="_blank" rel="noopener">همه نظرات در باسلام</a></div><div class="rv-grid">${picks.map((r) => reviewCard(ctx, r, true)).join("")}</div></div></section>`;
}

function sizeReviewsSection(ctx, { size = null, isWeightHub = false, id = "size-reviews" } = {}) {
  const RV = ctx.storeReviews;
  if (!RV || !RV.count) return "";
  const prodOf = (r) => ctx.products.find((x) => x.id === r.productId);
  const sizeRe = size ? new RegExp(`(?:^|[^a-z0-9])${size}(?:$|[^a-z0-9])`, "i") : null;
  const hasVariantSize = (r) =>
    Boolean(sizeRe && (r.variant || []).some((v) =>
      (v.properties || []).some((pr) => pr && pr.value && sizeRe.test(String(pr.value.title || "")))
    ));
  const matchesSize = (r) => {
    if (!size) return false;
    const prod = prodOf(r);
    if (prod && liveSizes(prod).includes(size)) return true;
    return hasVariantSize(r);
  };
  const relScore = (r) => {
    const prod = prodOf(r);
    const txt = String(r.text || "");
    let s = 0;
    if (/تن\s*خور|قواره|سایز|اندازه|دوخت|مشابه\s*عکس/.test(txt)) s += 6;
    if (/جنس|کیفیت|خنک|طرح\s*و\s*رنگ|خوشرنگ|شیک/.test(txt)) s += 4;
    if (!/ولی|نبود|کوچیک|معمولی/.test(txt)) s += 4;
    if (size) {
      if (prod && liveSizes(prod).includes(size)) s += 3;
      else if (prod && (prod.sizes || []).includes(size)) s += 1;
      if (hasVariantSize(r)) s += 3;
    }
    if (isWeightHub && prod && (isBig(prod) || has3XLPlus(prod))) s += 2;
    if (prod && prod.inStock) s += 3;
    if (r.star === 5) s += 2;
    if (txt.trim().length >= 22) s += 2;
    return s;
  };
  const ranked = (RV.reviews || [])
    .filter((r) => !r.hidden && r.text && r.text.trim().length >= 8 && r.star >= 4)
    .sort((a, b) => relScore(b) - relScore(a) || b.star - a.star || String(b.date || "").localeCompare(String(a.date || "")));
  const picks = [];
  const seenProd = new Set();
  for (const r of ranked) {
    if (picks.length >= 3) break;
    if (r.productId && !seenProd.has(r.productId)) {
      seenProd.add(r.productId);
      picks.push(r);
    }
  }
  for (const r of ranked) {
    if (picks.length >= 3) break;
    if (!picks.includes(r)) picks.push(r);
  }
  if (!picks.length) return "";
  const hasSizeMatch = Boolean(size && picks.some(matchesSize));
  const h2Title = hasSizeMatch
    ? `گزیده نظرات خریداران درباره قواره و کیفیت مدل‌های سایز ${size}`
    : "گزیده نظرات خریداران درباره قواره، تن‌خور و کیفیت دوخت";
  return `<section class="sec-sm" id="${id}"><div class="wrap"><div class="sec-head"><div><span class="kicker">بازخورد واقعی خریداران</span><h2>${h2Title} <small class="h-sub">(امتیاز غرفه ${fa(RV.average)} از ۵ از ${fa(RV.count)} ثبت امتیاز)</small></h2></div><a class="link" href="${STORE.basalam}" target="_blank" rel="noopener">همه نظرات در باسلام</a></div><div class="rv-grid">${picks.map((r) => reviewCard(ctx, r, true)).join("")}</div></div></section>`;
}

function pillarGeoPack(ctx, kind, list, extra3xl = []) {
  const { BASE, SITE_URL } = ctx;
  const live4 = list.filter((p) => p.inStock);
  const live3 = kind === "big" ? [...extra3xl].sort(rankPillar) : [];
  const allPool = kind === "big" ? [...live4, ...live3] : live4;
  if (!allPool.length) return null;
  const tableRows = kind === "big"
    ? [...[...live4].sort(rankPillar), ...live3.slice(0, 6)]
    : [...live4].sort(rankPillar);
  const minP = Math.min(...allPool.map((p) => p.price));
  const maxP = Math.max(...allPool.map((p) => p.price));
  const discItems = allPool.filter((p) => discountPct(p) > 0);
  const maxDisc = discItems.length ? Math.max(...discItems.map(discountPct)) : 0;
  const vidCount = allPool.filter((p) => p.video && p.video.url).length;
  const lSizes = [...new Set(allPool.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))]
    .sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
  const szSpan = lSizes.length > 1 ? `${lSizes[0]} تا ${lSizes[lSizes.length - 1]}` : (lSizes[0] || "{MAX}");
  const collectDimSpan = (col) => {
    const nums = allPool.flatMap((p) => {
      const m = measures(p);
      if (!m) return [];
      const live = liveSizes(p);
      const rowsUsed = live.length ? m.rows.filter(([z]) => live.includes(z)) : m.rows;
      return (rowsUsed.length ? rowsUsed : m.rows)
        .flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || [])
        .map(Number)
        .filter(Number.isFinite);
    });
    return nums.length >= 2 ? `${fa0(Math.min(...nums))} تا ${fa0(Math.max(...nums))}` : "";
  };
  const chestSpan = collectDimSpan("عرض سینه");
  const waistSpan = collectDimSpan("دور کمر");
  const footSpan = collectDimSpan("طول پا");
  const offOn = hasOffers(ctx);
  const routeUrl = `${SITE_URL}${kind === "big" ? "/big-size/" : `/c/${ctx.CATEGORIES[kind].slug}/`}`;

  let badgeLabel = "";
  let summaryHtml = "";
  let leadQa = null;
  let tableHeading = "";
  let dimHeader = "عرض سینه و قد (سانت)";
  let extraPills = "";
  let shareTxt = "";
  let tableNoteExtra = "";

  if (kind === "big") {
    badgeLabel = "پاسخ سریع انتخاب سایز بزرگ تا {MAX}";
    summaryHtml = `هم‌اکنون <b>${fa(allPool.length)} مدل</b> لباس سایز بزرگ مردانه آماده ارسال در المارت موجود است (<b>${fa(live4.length)} مدل</b> در سایزهای <b>${sizeSpanHtml("4XL تا {MAX}")}</b> و <b>${fa(live3.length)} مدل</b> تا <bdi dir="ltr"><b>3XL</b></bdi>) در بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${maxDisc ? ` و تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>` : ""}${chestSpan ? `؛ عرض سینه مدل‌های اندازه‌گیری‌شده <b class="num">${chestSpan}</b> سانتی‌متر` : ""}${vidCount ? ` و <b>${fa(vidCount)} مدل</b> همراه با ویدیوی واقعی حجره` : ""}.`;
    leadQa = [
      "چند مدل لباس سایز بزرگ مردانه الان در المارت موجود است و قیمت‌ها از چند شروع می‌شود؟",
      `هم‌اکنون ${fa(allPool.length)} مدل پوشاک مردانه سایز 3XL تا {MAX} در المارت تبریز موجود است (${fa(live4.length)} مدل از 4XL تا {MAX} و ${fa(live3.length)} مدل 3XL) با قیمت ${fa(minP)} تا ${fa(maxP)} تومان${maxDisc ? ` و تا ${fa(maxDisc)}٪ تخفیف واقعی` : ""}؛ قد شلوارهای سایز بزرگ ۱۰۵ تا ۱۱۰ سانتی‌متر و عرض سینه بالاتنه از ۵۹ تا ۶۸ سانتی‌متر دوخته می‌شود.`,
    ];
    tableHeading = "جدول مقایسه سریع مدل‌های پرفروش سایز بزرگ (3XL تا {MAX})";
    dimHeader = "عرض سینه / کمر و قد (سانت)";
    extraPills = `<a class="qans-pill" href="${BASE}/size/weight/">جدول سایز بر اساس وزن</a><a class="qans-pill" href="${BASE}/big-size/tabriz/">خرید حضوری در تبریز</a>`;
    shareTxt = `کلکشن لباس سایز بزرگ مردانه المارت (${fa(allPool.length)} مدل آماده ارسال 3XL تا {MAX} از ${fa(minP)} تومان):`;
  } else if (kind === "sweat") {
    badgeLabel = "راهنمای فوری هودی، دورس، سویشرت و بلوز";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> هودی سه‌نخ توکرک، سویشرت تمام‌زیپ، دورس دو نخ لاکرا، بلوز پنبه‌ای و بافت یقه اسکی در سایزهای <b>${sizeSpanHtml(szSpan)}</b> (و قدی <b class="num">۶۵ تا ۷۵</b> سانت در مدل بافت)${chestSpan ? ` با عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر` : ""} و بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b> روی ${fa(discItems.length)} مدل)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> از بافت پارچه` : ""} آماده ارسال است.`;
    leadQa = [
      "هودی و دورس مردانه المارت در چه جنس‌ها، سایزها و بازه قیمتی موجود است؟",
      `هم‌اکنون ${fa(live4.length)} مدل هودی، دورس و بلوز گرم مردانه (شامل سه‌نخ توکرک، پنبه فوتر، دورس دو نخ لاکرا ۱۰۰٪ پنبه، کبریتی و بافت کشی) در سایزهای ${szSpan}${chestSpan ? ` با عرض سینه ${chestSpan} سانتی‌متر` : ""} و قیمت ${fa(minP)} تا ${fa(maxP)} تومان${maxDisc ? ` (تا ${fa(maxDisc)}٪ تخفیف)` : ""} آماده ارسال از بازار تبریز است.`,
    ];
    tableHeading = "جدول مقایسه مدل‌های موجود هودی، سویشرت و دورس مردانه";
    dimHeader = "عرض سینه و قد (سانت)";
    extraPills = `<a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${BASE}/big-size/sweatshirt/">سایز بزرگ تا {MAX:sweat}</a>`;
    shareTxt = `هودی و دورس مردانه المارت (${fa(live4.length)} مدل آماده ارسال در سایز ${szSpan} از ${fa(minP)} تومان):`;
  } else if (kind === "pants") {
    badgeLabel = "راهنمای فوری شلوار اسلش، کتان، کارگو و بگ";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> شلوار مردانه (اسلش کتان کشی، کارگو شش‌جیب، بگ، مازراتی دبل، تمام‌نخ و اسپان) از سایز <b>${sizeSpanHtml(szSpan)}</b>${waistSpan ? ` با کشسانی کمر <b class="num">${waistSpan}</b> سانتی‌متر` : ""} در بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b> روی ${fa(discItems.length)} مدل)` : ""}${vidCount ? ` و <b>${fa(vidCount)} ویدیوی واقعی</b> از ایستایی و پارچه` : ""} آماده ارسال از بازار تبریز است.`;
    leadQa = [
      "شلوارهای اسلش و راحتی المارت چه جنس‌ها و بازه سایز و قیمتی دارند؟",
      `هم‌اکنون ${fa(live4.length)} مدل شلوار مردانه شامل کتان کشی، تمام‌نخ، اسپان نخی، مازراتی دبل، بافت کبریتی بیسکویتی و پیژامه تترون در سایزهای ${szSpan} با قیمت ${fa(minP)} تا ${fa(maxP)} تومان${maxDisc ? ` (تا ${fa(maxDisc)}٪ تخفیف)` : ""} موجود است و قد شلوارها بین ۱۰۰ تا ۱۱۰ سانتی‌متر دوخته می‌شود.`,
    ];
    tableHeading = "جدول مقایسه مدل‌های موجود شلوار اسلش، کتان و بگ مردانه";
    dimHeader = "کمر کشسانی / ران و قد (سانت)";
    extraPills = `<a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a>`;
    shareTxt = `شلوار اسلش و کتان مردانه المارت (${fa(live4.length)} مدل آماده ارسال از ${fa(minP)} تومان تا {MAX:pants}):`;
  } else if (kind === "polo") {
    badgeLabel = "راهنمای فوری پولوشرت، تیشرت یقه‌دار و یقه انگلیسی";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> پولوشرت و تیشرت یقه‌دار مردانه (کبریتی یقه سفید، آستین‌بلند پنبه لاکرا، نخ سوزنی دو دکمه و یقه انگلیسی کشسان) در سایزهای <b>${sizeSpanHtml(szSpan)}</b>${chestSpan ? ` با عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر` : ""} و بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> حجره` : ""} آماده ارسال است.`;
    leadQa = [
      "پولوشرت و تیشرت یقه‌دار مردانه المارت چه جنس‌ها، سایزها و قیمتی دارند؟",
      `هم‌اکنون ${fa(live4.length)} مدل پولوشرت کبریتی، پنبه لاکرا آستین‌بلند، نخ سوزنی دو دکمه و یقه انگلیسی در سایزهای ${szSpan}${chestSpan ? ` با عرض سینه ${chestSpan} سانتی‌متر` : ""} و قیمت ${fa(minP)} تا ${fa(maxP)} تومان${maxDisc ? ` (تا ${fa(maxDisc)}٪ تخفیف)` : ""} آماده ارسال از بازار تبریز است.`,
    ];
    tableHeading = "جدول مقایسه مدل‌های موجود پولوشرت و تیشرت یقه‌دار مردانه";
    dimHeader = "عرض سینه و قد (سانت)";
    extraPills = `<a class="qans-pill" href="${BASE}/c/polo/collar/">تی‌شرت یقه‌دار</a><a class="qans-pill" href="${BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a>`;
    shareTxt = `پولوشرت و تیشرت یقه‌دار مردانه المارت (${fa(live4.length)} مدل در سایز ${szSpan} از ${fa(minP)} تومان):`;
  } else if (kind === "shoes") {
    const shoeSizes = [...new Set(live4.flatMap((p) => liveSizes(p).filter((z) => /^\d+$/.test(String(z)))))].sort((a, b) => Number(a) - Number(b));
    const shoeSpan = shoeSizes.length > 1 ? `${fa0(shoeSizes[0])} تا ${fa0(shoeSizes[shoeSizes.length - 1])}` : "۴۱ تا ۴۵";
    badgeLabel = "راهنمای فوری کفش اسپرت و کتانی دوردوخت مردانه";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> کفش اسپرت مردانه دوردوخت با زیره PU در سایزهای <b class="num">${shoeSpan}</b> (${footSpan ? `طول کفی و پا <b class="num">${footSpan}</b> سانتی‌متر` : "طول پا ۲۵٫۵ تا ۲۸٫۹ سانتی‌متر"}) و قیمت <b class="num">${fa(minP)}</b> تومان${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> حجره` : ""} در رنگ‌های مشکی، سفید و سفیدمشکی آماده ارسال است.`;
    leadQa = [
      "کفش‌های اسپرت مردانه المارت چه سایزها، جنس زیره و قیمتی دارند؟",
      `هر ${fa(live4.length)} مدل کتانی اسپرت دوردوخت المارت با زیره PU سبک و مقاوم در سایزهای ${shoeSpan} (${footSpan ? `طول پا ${footSpan}` : "۲۵٫۵ تا ۲۸٫۹"} سانتی‌متر) با قیمت ${fa(minP)} تومان و امکان بررسی جدول سانتی‌متری طول پا عرضه می‌شوند.`,
    ];
    tableHeading = "جدول مقایسه مدل‌های موجود کفش و کتانی اسپرت مردانه";
    dimHeader = "طول کفی / پا (سانت)";
    extraPills = `<a class="qans-pill" href="${BASE}/size/shoes/">جدول سایز کفش به سانتی‌متر</a><a class="qans-pill" href="${BASE}/c/shoes/white/">کفش اسپرت سفید</a><a class="qans-pill" href="${BASE}/c/shoes/black/">کفش اسپرت مشکی</a><a class="qans-pill" href="${BASE}/guide/mens-shoe-size-guide/">راهنمای سایز و خرید کفش ←</a>`;
    shareTxt = `کفش اسپرت مردانه دوردوخت المارت (سایز ${shoeSpan} با قیمت ${fa(minP)} تومان):`;
    tableNoteExtra = ` انتخاب سریع بر اساس سایز پا: ${shoeSizes.map((z) => `<a href="${BASE}/size/shoes/${z}/">سایز ${fa0(z)}</a>`).join(" · ")}.`;
  } else if (kind === "shorts") {
    badgeLabel = "راهنمای فوری شلوارک کتان و راحتی مردانه تا {MAX:shorts}";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> شلوارک کتان دو جیب سایز بزرگ مردانه در سایزهای <b>${sizeSpanHtml(szSpan)}</b> با قیمت <b class="num">${fa(minP)}</b> تومان در بازار تبریز آماده ارسال است؛ برای ست‌های تابستانی با تیشرت نخ پنبه و سایزهای بالا مناسب است.`;
    leadQa = [
      "شلوارک مردانه المارت تا چه سایزی موجود است و چه قیمتی دارد؟",
      `هم‌اکنون شلوارک کتان دو جیب سایز بزرگ مردانه در سایزهای ${szSpan} با قیمت ${fa(minP)} تومان در المارت بازار تبریز آماده ارسال است.`,
    ];
    tableHeading = "جدول مشخصات شلوارک کتان مردانه سایز بزرگ";
    dimHeader = "بازه سایز و الگو";
    extraPills = `<a class="qans-pill" href="${BASE}/big-size/">کلکشن سایز بزرگ تا {MAX}</a><a class="qans-pill" href="${BASE}/size/weight/">انتخاب سایز با وزن</a>`;
    shareTxt = `شلوارک کتان مردانه سایز بزرگ المارت (${szSpan} با قیمت ${fa(minP)} تومان):`;
  } else if (kind === "kids") {
    badgeLabel = "راهنمای فوری شلوار اسلش، راحتی و دورس پسرانه و نوجوان";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> پوشاک پسرانه و نوجوان (شلوار اسلش کتان کشی بغل‌نوار، شلوار راحتی نخی و دورس حوله‌ای داخل کرکی) در سایزهای <b class="num">۶۰ و ۶۵</b> (بلوز) و قد شلوار <b class="num">۸۰ تا ۹۵</b> سانتی‌متر در بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> حجره` : ""} آماده ارسال است.`;
    leadQa = [
      "شلوار اسلش و دورس پسرانه المارت برای چه سن و سایزی مناسب است؟",
      `هم‌اکنون ${fa(live4.length)} مدل لباس پسرانه و نوجوان شامل شلوار اسلش و راحتی قد ۸۰ تا ۹۵ سانتی‌متر و دورس حوله‌ای داخل کرکی سایز ۶۰ و ۶۵ با قیمت ${fa(minP)} تا ${fa(maxP)} تومان${maxDisc ? ` (تا ${fa(maxDisc)}٪ تخفیف)` : ""} موجود است.`,
    ];
    tableHeading = "جدول مقایسه مدل‌های موجود شلوار و دورس پسرانه";
    dimHeader = "عرض ران / قد (سانت)";
    const kidsPricePg = price.pricePages(ctx).find((x) => x.cat === "kids");
    extraPills = `<a class="qans-pill" href="${BASE}/c/kids/slash/">شلوار اسلش پسرانه</a>${kidsPricePg ? `<a class="qans-pill" href="${BASE}${price.pricePath(ctx, kidsPricePg)}">${price.priceTitle(kidsPricePg)}</a>` : ""}`;
    shareTxt = `شلوار اسلش و دورس پسرانه المارت (${fa(live4.length)} مدل آماده ارسال از ${fa(minP)} تومان):`;
  } else {
    badgeLabel = "راهنمای فوری انتخاب تیشرت نخ پنبه و باکسی";
    summaryHtml = `هم‌اکنون <b>${fa(live4.length)} مدل</b> تیشرت مردانه (نخ پنبه نخ ۳۰ و ۲۸، دورس باکسی اورسایز و راه‌راه بافت سه‌بعدی) در سایزهای <b>${sizeSpanHtml(szSpan)}</b> و بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> حجره` : ""} آماده ارسال از بازار تبریز است؛ یقه کشباف مقاوم و دوخت صنعتی بدون آبرفت بالا.`;
    leadQa = [
      "تیشرت‌های مردانه المارت چه قواره و سایزبندی دارند و از چه قیمتی شروع می‌شوند؟",
      `هم‌اکنون ${fa(live4.length)} مدل تیشرت مردانه در قواره‌های معمولی و باکسی اورسایز با جنس نخ پنبه ۳۰ و ۲۸ و دورس اعلا در سایزهای ${szSpan} با قیمت ${fa(minP)} تا ${fa(maxP)} تومان موجود است؛ عرض سینه استاندارد در جدول سایزیاب از ۵۰ سانت (L) تا ۶۵ سانت (5XL) متغیر است.`,
    ];
    tableHeading = "جدول مقایسه مدل‌های موجود تیشرت مردانه";
    dimHeader = "عرض سینه و قد (سانت)";
    extraPills = `<a class="qans-pill" href="${BASE}/size/tshirt/">جدول سایز تیشرت</a><a class="qans-pill" href="${BASE}/big-size/tshirt/">تیشرت سایز بزرگ تا {MAX:tshirt}</a>`;
    shareTxt = `تیشرت نخ پنبه و باکسی مردانه المارت (${fa(live4.length)} مدل در سایز ${szSpan} از ${fa(minP)} تومان):`;
  }

  const shareTextDone = fillSizes(ctx, shareTxt);
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(routeUrl)}&text=${encodeURIComponent(shareTextDone)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTextDone} ${routeUrl}`)}`;
  const copyTplId = `copy-list-pillar-${kind}`;
  const pillarTitle = kind === "big" ? "لباس سایز بزرگ مردانه (3XL تا {MAX})" : ctx.CATEGORIES[kind].h1;
  const copyPillarLines = tableRows.slice(0, 10).map((p, idx) => {
    const dp = discountPct(p);
    return `${fa(idx + 1)}) ${short(p)} — سایز ${compactLiveSizes(p)} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${SITE_URL}/p/${p.id}/`;
  });
  if (allPool.length > 10) {
    copyPillarLines.push(`… و ${fa(allPool.length - 10)} مدل دیگر در صفحه دسته`);
  }
  const copyPillarText = fillSizes(
    ctx,
    `🛍️ فهرست مدل‌ها و قیمت روز ${pillarTitle} — المارت (${STORE.bazaar}):\n\n${copyPillarLines.join("\n")}\n\nارسال از روز اول کاری به سراسر ایران و پیک تبریز\nمشاهده همه مدل‌ها: ${routeUrl}`
  );
  const pillsHtml = [
    `<a class="qans-pill" href="#pillar-compare">جدول مقایسه (${fa(tableRows.length)} مدل) ↓</a>`,
    `<a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a>`,
    extraPills,
    ...(offOn ? [`<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>`] : []),
    `<a class="qans-pill" href="#pillar-reviews">نظر خریداران</a>`,
    `<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی فهرست مدل‌ها برای تلگرام و روبیکا</button>`,
    `<a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a>`,
    `<a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a>`,
  ].join("");

  const qansSec = `<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>${badgeLabel}</span></div><p>${summaryHtml}</p><div class="qans-pills">${pillsHtml}</div></div><template id="${copyTplId}">${esc(copyPillarText)}</template></div></section>`;

  const rowsHtml = tableRows.map((p) => {
    const dp = discountPct(p);
    const szTxt = compactLiveSizes(p);
    const isRtlSize = /[\u0600-\u06FF]/.test(szTxt);
    const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
    const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
    const vidBtn = p.video && p.video.url
      ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(p)}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
      : "";
    const col2 = kind === "big"
      ? `${catOf(ctx, p).name}${p.material ? ` · ${p.material}` : ""}`
      : (p.material || "مشخصات در صفحه کالا");
    const discCell = dp
      ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
      : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
    const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
    return `<tr><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, p)}">${esc(short(p))}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(col2)}</td><td${isRtlSize ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szTxt)}</td><td style="white-space:normal">${pillarDimCell(p)}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
  }).join("");

  const compareSec = `<section class="sec-sm" id="pillar-compare"><div class="wrap prose pillar-compare">
<h2>${tableHeading}</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>${kind === "big" ? "دسته و جنس پارچه" : "جنس پارچه"}</th><th>سایزهای موجود</th><th>${dimHeader}</th><th>درصد تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
<p class="note-sm">تمام اندازه‌های سانتی‌متری هر مدل از توضیحات ثبت‌شده در غرفه استخراج شده و عرض سینه، کمر یا ران به‌صورت یک‌طرف لباس روی سطح صاف اندازه‌گیری می‌شود؛ ردیف‌های دارای برچسب «طبق سایزیاب» بر مبنای <a href="${BASE}/size-guide/">جدول استاندارد الگوی دوخت المارت</a> درج شده‌اند.${tableNoteExtra}</p>
</div></section>`;

  const reviewsSec = pillarReviewsSection(ctx, kind);
  return { qansSec, compareSec, reviewsSec, leadQa };
}

// Google product taxonomy (Search Console flagged the Persian category name as "Invalid value in field category")
const GOOGLE_CAT = {
  tshirt: "Apparel & Accessories > Clothing > Shirts & Tops", polo: "Apparel & Accessories > Clothing > Shirts & Tops",
  shirt: "Apparel & Accessories > Clothing > Shirts & Tops", sweat: "Apparel & Accessories > Clothing > Shirts & Tops",
  pants: "Apparel & Accessories > Clothing > Pants", shorts: "Apparel & Accessories > Clothing > Shorts",
  shoes: "Apparel & Accessories > Shoes", kids: "Apparel & Accessories > Clothing",
};
const hubLink = (ctx, route, lbl) => (isHubRouteLive(ctx, route) ? `<a href="${ctx.BASE}${route}">${lbl}</a>` : lbl);
function categoryCrossHubLinks(ctx, key) {
  const MAP = {
    tshirt: [["/c/tshirt/cotton/", "تیشرت نخ پنبه"], ["/c/tshirt/white/", "تیشرت سفید"], ["/c/tshirt/jade/", "تیشرت سبز یشمی"], ["/c/tshirt/boxy/", "تیشرت باکسی"], ["/c/shorts/", "ست با شلوارک کتان"], ["/size/l/", "راهنمای سایز L"], ["/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون"], ["/c/pants/under-1m/", "شلوار زیر ۱ میلیون"], ["/c/pants/side-stripe/", "ست با شلوار بغل‌نوار"], ["/price/under-1m/", "پوشاک زیر ۱ میلیون"], ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"]],
    polo: [["/c/polo/black/", "پولوشرت مشکی"], ["/c/polo/gray/", "پولوشرت طوسی"], ["/c/pants/navy/", "ست با شلوار سرمه‌ای"], ["/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون"], ["/price/under-1m/", "پوشاک زیر ۱ میلیون"], ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"], ["/price/under-2m/", "پوشاک زیر ۲ میلیون"]],
    sweat: [["/c/sweatshirt/navy/", "هودی و دورس سرمه‌ای"], ["/c/sweatshirt/burgundy/", "دورس و هودی زرشکی"], ["/c/sweatshirt/brown/", "دورس و هودی قهوه‌ای"], ["/c/sweatshirt/green/", "دورس و هودی سبز"], ["/c/sweatshirt/orange/", "دورس و هودی نارنجی"], ["/c/sweatshirt/sky/", "دورس آبی هوایی"], ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"], ["/c/sweatshirt/two-thread/", "دورس دو نخ"], ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"], ["/c/sweatshirt/set/", "ست بلوز و شلوار"], ["/price/under-2m/", "پوشاک زیر ۲ میلیون"], ["/c/kids/under-1500k/", "پسرانه زیر ۱٫۵ میلیون"]],
    pants: [["/c/pants/under-1m/", "شلوار زیر ۱ میلیون"], ["/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون"], ["/c/pants/gusset/", "شلوار راحتی خشتک‌دار"], ["/c/pants/navy/", "شلوار سرمه‌ای"], ["/c/pants/side-stripe/", "شلوار بغل‌نوار"], ["/c/shorts/", "شلوارک کتان مردانه"], ["/c/tshirt/jade/", "ست با تیشرت سبز یشمی"], ["/c/tshirt/boxy/", "ست با تیشرت باکسی"], ["/size/shoes/41/", "کفش سایز ۴۱"], ["/size/shoes/42/", "کفش سایز ۴۲"], ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"]],
    shoes: [["/size/shoes/41/", "کفش اسپرت سایز ۴۱ (۲۵٫۵ سانت)"], ["/size/shoes/42/", "کفش اسپرت سایز ۴۲"], ["/c/pants/side-stripe/", "ست با شلوار بغل‌نوار"], ["/c/pants/navy/", "ست با شلوار سرمه‌ای"], ["/c/polo/black/", "پولوشرت مشکی"], ["/price/under-2m/", "پوشاک زیر ۲ میلیون"]],
    shorts: [["/c/tshirt/jade/", "ست با تیشرت سبز یشمی"], ["/c/tshirt/boxy/", "ست با تیشرت باکسی"], ["/c/pants/under-1m/", "شلوار زیر ۱ میلیون"], ["/price/under-1m/", "پوشاک زیر ۱ میلیون"], ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"]],
    kids: [["/c/kids/slash/", "شلوار اسلش پسرانه"], ["/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون"], ["/size/shoes/41/", "کفش سایز ۴۱ نوجوان"], ["/price/under-1m/", "پوشاک زیر ۱ میلیون"], ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"]],
  };
  const links = (MAP[key] || [])
    .filter(([href]) => isHubRouteLive(ctx, href))
    .map(([href, lbl]) => `<a class="link" href="${ctx.BASE}${href}">${lbl}</a>`);
  return links.length ? `<p class="note-sm">پیشنهاد مکمل و بودجه: ${links.join(" · ")}</p>` : "";
}
function category(ctx, c) {
  const { products: P } = ctx;
  const key = Object.keys(ctx.CATEGORIES).find((k) => ctx.CATEGORIES[k] === c);
  const list = P.filter((p) => p.cat === key).sort((a, b) => (b.featured - a.featured) || (b.inStock - a.inStock) || (b.sales - a.sales));
  const items = [["/", "خانه"], ["/shop/", "فروشگاه"], [`/c/${c.slug}/`, c.name]];
  const min = Math.min(...list.map((p) => p.price)), max = Math.max(...list.map((p) => p.price));
  const copy = CAT[key];
  const isPillarCat = ["sweat", "pants", "tshirt", "polo", "shoes", "shorts", "kids"].includes(key);
  const geo = isPillarCat ? pillarGeoPack(ctx, key, list) : null;
  const qa = geo && geo.leadQa ? [geo.leadQa, ...copy.faq] : copy.faq;
  return layout(ctx, {
    path: `/c/${c.slug}/`,
    title: ctrTitle(c, min),
    desc: ctrDesc(c.desc),
    image: `${ctx.SITE_URL}/assets/og/${list[0].id}.jpg`,
    preload: `${ctx.BASE}/assets/p/${mainBase(list[0])}-480.webp`,
    preloadSet: `${ctx.BASE}/assets/p/${mainBase(list[0])}-480.webp 480w, ${ctx.BASE}/assets/p/${mainBase(list[0])}-960.webp 960w`,
    preloadSizes: "(max-width:600px) 50vw, 25vw",
    schema: [crumbSchema(ctx, items), itemList(ctx, list, { name: c.h1, path: `/c/${c.slug}/` }), ...(qa.length ? [faqSchema(qa)] : [])],
    body: `${crumbs(ctx, items)}
<header class="phead banner"><div class="wrap bt"><span class="kicker">کالکشن ${c.name} · ${fa(list.length)} مدل</span><h1>${c.h1}</h1><p>${fa(list.length)} مدل آماده ارسال · از <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان.</p></div></header>
<section id="shop" data-cat="${key}">${filters(ctx, key)}<div class="wrap"><h2 class="sr">محصولات</h2><div class="grid" id="shop-grid">${list.map((p, i) => card(ctx, p, i === 0)).join("")}</div></div></section>
${geo ? geo.qansSec : ""}
${geo ? geo.compareSec : ""}
${geo ? geo.reviewsSec : ""}
<section class="sec-sm"><div class="wrap prose">${copy.long.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("")}</div></section>
${(() => {
  const SMART_GIFT_SLUGS = isYaldaWindow()
    ? ["yalda-fathers-day-gift-men", "mens-winter-work-smart-casual-outfit"]
    : ["turtleneck-selanik-vs-dorce-men", "mens-winter-work-smart-casual-outfit"];
  const hasSmartPath = ["pants", "polo", "sweat"].includes(key);
  const pool = guides.filter((g) => g.cats.includes(key));
  const pinned = hasSmartPath ? SMART_GIFT_SLUGS.map((s) => pool.find((g) => g.slug === s)).filter(Boolean) : [];
  const rest = pool.filter((g) => !pinned.includes(g)).sort((a, b) => (b.cats[0] === key) - (a.cats[0] === key));
  const catGuides = hasSmartPath ? [...rest.slice(0, 6 - pinned.length), ...pinned].slice(0, 6) : rest.slice(0, 6);
  const smartBar = hasSmartPath && pinned.length
    ? `<p class="note-sm" style="margin:0 0 12px">${isYaldaWindow() ? "مسیر سریع هدیه روز پدر (۲ دی) و استایل نیمه‌رسمی:" : "مسیر سریع استایل زمستانی، محیط کار و انتخاب سایز:"} ${guideLinksFor(ctx, pinned.map((g) => g.slug))} · <a class="link" href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای ست با قد و وزن</a></p>`
    : "";
  return catGuides.length
    ? `<section class="sec-sm"><div class="wrap"><div class="sec-head"><h2>پیش از خرید بخوانید</h2><a class="link" href="${ctx.BASE}/guide/">همه راهنماها</a></div>${smartBar}<div class="gcards">${catGuides.map((g) => gcard(ctx, g)).join("")}</div></div></section>`
    : "";
})()}
${sz.bigCats(ctx).includes(c.key || Object.keys(ctx.CATEGORIES).find((k) => ctx.CATEGORIES[k] === c)) ? `<section class="sec-sm" style="padding-bottom:0"><div class="wrap"><p class="note-sm">سایز 3XL به بالا می‌خواهید؟ <a class="link" href="${ctx.BASE}/big-size/${c.slug}/">${sz.BIG_CATS[Object.keys(ctx.CATEGORIES).find((k) => ctx.CATEGORIES[k] === c)].h1}</a></p></div></section>` : ""}
${sty.styleLinks(ctx, key) + col.colorLinks(ctx, key) + price.priceLinks(ctx, key) + categoryCrossHubLinks(ctx, key) ? `<section class="sec-sm" style="padding-bottom:0"><div class="wrap">${sty.styleLinks(ctx, key)}${col.colorLinks(ctx, key)}${price.priceLinks(ctx, key)}${categoryCrossHubLinks(ctx, key)}</div></section>` : ""}
${qa.length ? `<section class="sec-sm"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>` : ""}`,
  });
}

function isoDuration(sec) {
  const n = Math.round(Number(sec) || 0);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const m = Math.floor(n / 60), s = n % 60;
  return `PT${m ? `${m}M` : ""}${s || !m ? `${s}S` : ""}`;
}
function isoUploadDate(raw) {
  const s = String(raw || "").trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(s)) return s;
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? `${m[1]}T12:00:00+03:30` : "2026-11-01T12:00:00+03:30";
}
function videoMeta(ctx, p) {
  if (!p || !p.video || !p.video.url) return null;
  const c = catOf(ctx, p);
  const pz = liveSizes(p);
  const pcol = p.colors.filter((_, i) => p.colorInStock.includes(i));
  const colsUsed = pcol.length ? pcol : p.colors;
  const msr = measures(p);
  const dur = p.video.duration ? Math.max(1, Math.round(p.video.duration)) : null;
  const rp = realPick(p);
  const posterRel = rp ? `/assets/p/${rp.file}` : `/assets/p/${mainBase(p)}-960.webp`;
  const thumbRel = rp ? `/assets/p/${rp.file}` : `/assets/p/${mainBase(p)}-480.webp`;
  const thumbW = rp ? rp.w : 76;
  const thumbH = rp ? rp.h : 95;
  const ogLoc = `${ctx.SITE_URL}/assets/og/${p.id}.jpg`;
  const posterLoc = `${ctx.SITE_URL}${posterRel}`;
  const hasOwnRemoteThumb = p.video.thumbnail && !String(p.video.thumbnail).includes("/social/post/");
  const thumbnailUrls = [...new Set([ogLoc, posterLoc, ...(hasOwnRemoteThumb ? [p.video.thumbnail] : [])])];
  const cleanTitle = p.title.replace(/\s*\|\s*/g, " — ").trim();
  const title = `ویدیوی واقعی ${cleanTitle} — ${STORE.name}`;
  const visualPart = p.cat === "shoes"
    ? `نمایش نزدیک جنس رویه و زیره${p.material ? ` (${p.material})` : ""}، دوردوخت، فرم قالب و رنگ واقعی زیر نور حجره بدون روتوش`
    : `نمایش نزدیک بافت و ایستایی ${p.material ? `پارچه ${p.material}` : c.name}، تمیزی دوخت، قواره و رنگ واقعی زیر نور حجره بدون روتوش`;
  const colorPart = colsUsed.length ? `؛ رنگ‌بندی ${colsUsed.slice(0, 5).join("، ")}` : "";
  const szText = sizeSpanText(pz.length ? pz : p.sizes);
  const sizePart = szText ? `؛ ${szText}${msr ? ` (همراه جدول اندازه دقیق ${msr.cols.slice(0, 3).join("، ")} به سانتی‌متر در همین صفحه)` : ""}` : "";
  const summary = `ویدیوی واقعی${dur ? ` ${fa(dur)} ثانیه‌ای` : ""} ${short(p)} ضبط‌شده در حجره ${STORE.name} (${STORE.bazaar}): ${visualPart}${colorPart}${sizePart}.`;
  return {
    title,
    summary,
    description: `${summary} قیمت روز ${fa(p.price)} تومان با ارسال از تبریز به سراسر ایران.`,
    contentLoc: p.video.url,
    originalLoc: p.video.original || p.video.url,
    thumbnailLoc: ogLoc,
    thumbnailUrls,
    posterRel,
    thumbRel,
    thumbW,
    thumbH,
    duration: dur,
    isoDuration: isoDuration(dur),
    uploadDate: isoUploadDate(p.created || p.updated),
    width: p.video.width || undefined,
    height: p.video.height || undefined,
  };
}

const PANTS_FIT_STD = {
  L: ["۶۵ تا ۷۵", "۱۰۰"],
  XL: ["۷۵ تا ۸۵", "۱۰۰"],
  "2XL": ["۸۵ تا ۹۵", "۱۰۵"],
  "3XL": ["۹۵ تا ۱۰۵", "۱۱۰"],
  "4XL": ["۱۰۵ تا ۱۲۰", "۱۱۰"],
  "5XL": ["۱۲۰ تا ۱۳۲", "۱۱۰"],
  "6XL": ["۱۳۰ به بالا", "۱۱۰"],
};

function pdpFallbackSizeGuide(ctx, p) {
  const { BASE } = ctx;
  const sz = p.sizes || [];
  const rawSz = String((p.attrs.find(([k]) => k === "سایز") || [])[1] || "").trim();
  const rawDim = String((p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "").trim();
  const validDim = rawDim && !/توضیح|جدول|اندازه\s*گیری/.test(rawDim) ? rawDim : "";
  const dimNote = validDim ? ` ابعاد ثبت‌شده غرفه: ${esc(fa0(validDim))}.` : "";

  if (!sz.length) {
    const singleDims = parseSingleSizeFlatDims(p);
    if (singleDims) {
      const colDefs = [
        ["قد", "قد شلوار"],
        ["عرض کمر", "پهنای کمر (عادی تا کشیده)"],
        ["دور کمر", "سایز کمر مناسب"],
        ["فاق", "فاق"],
        ["عرض ران", "عرض ران"],
        ["دمپا", "عرض دمپا"],
      ].filter(([k]) => singleDims.cols[k]);
      const hasGusset = /خشتک/.test(`${p.title} ${(p.description || "")} ${(p.attrs || []).map((x) => x[1]).join(" ")}`.replace(/\u200c/g, " "));
      const waistNums = singleDims.waistIsFlat && singleDims.cols["عرض کمر"]
        ? (singleDims.cols["عرض کمر"].match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite)
        : [];
      const circumSpan = waistNums.length >= 2
        ? `${fa0(Math.round(waistNums[0] * 2))} تا ${fa0(Math.round(waistNums[1] * 2))}`
        : (waistNums.length === 1 ? fa0(Math.round(waistNums[0] * 2)) : "");
      const flatNote = singleDims.waistIsFlat && circumSpan
        ? `اندازه‌ها بر حسب سانتی‌متر روی سطح صاف (روی میز) ثبت شده‌اند؛ پهنای کمر یک‌طرف شلوار است و با ضرب‌در ۲، دور کامل کمر حدود <b class="num">${circumSpan} سانتی‌متر</b> را پوشش می‌دهد.${hasGusset ? " برش خشتک‌دار فاق هم آزادی حرکت ران را هنگام نشستن و راه رفتن بیشتر می‌کند." : ""} برای تطبیق دقیق‌تر با قد و وزن خود، <a href="${BASE}/size-guide/">سایزیاب المارت</a>${p.cat === "pants" ? ` و <a href="${BASE}/size/pants/#pants-rise-waist-guide">راهنمای فاق و کمر شلوار</a>` : ""} را ببینید.`
        : `اندازه قد شلوار روی سطح صاف (روی میز) ثبت شده و کمر کشی این مدل مناسب سایز کمر <b class="num">${esc(fa0(singleDims.cols["دور کمر"] || "۴۴ تا ۵۶"))}</b> است؛ هنگام مقایسه با پهنای کمر مسطح شلوار خودتان، عدد یک‌طرف کمر را ضرب‌در ۲ در نظر بگیرید.${hasGusset ? " طراحی خشتک‌دار درز وسط، آزادی حرکت ران را هنگام نشستن بیشتر می‌کند." : ""} برای تطبیق با قد و وزن خود از <a href="${BASE}/size-guide/">سایزیاب المارت</a>${p.cat === "pants" ? ` و <a href="${BASE}/size/pants/#pants-rise-waist-guide">راهنمای فاق و کمر شلوار</a>` : ""} کمک بگیرید.`;
      return `<div class="opt"><details class="msr" data-msr-kind="single-flat" open><summary>اندازه‌های ثبت‌شده این مدل روی میز (سانتی‌متر)</summary><div class="msr-t"><table><thead><tr><th>نوع سایز</th>${colDefs.map(([, lbl]) => `<th>${lbl}</th>`).join("")}</tr></thead><tbody><tr><th style="direction:rtl">${esc(singleDims.sizeLabel)}</th>${colDefs.map(([k]) => `<td class="num">${esc(fa0(singleDims.cols[k]))}</td>`).join("")}</tr></tbody></table></div><p>${flatNote}</p></details></div>`;
    }
    if (!rawSz && !dimNote) return "";
    const isMultiDimSz = /(?:عرض|فاق|دمپا)\s*[:：]/.test(rawSz);
    let note = "";
    if (/فری/.test(rawSz)) {
      note = `این مدل فری‌سایز است.${dimNote} برای تطبیق دقیق‌تر با قد و وزنتان، <a href="${BASE}/size-guide/">سایزیاب آنلاین المارت</a>${p.cat === "pants" ? ` و <a href="${BASE}/size/pants/">راهنمای سایز شلوار</a>` : ""} را ببینید.`;
    } else if (isMultiDimSz) {
      const singleSpec = fa0(validDim || rawSz);
      note = `این مدل به‌صورت تک‌سایز (کمر کشی) عرضه می‌شود. ابعاد ثبت‌شده روی میز (سانتی‌متر): ${esc(singleSpec)}. در جدول المارت قد ۱۰۰ تا ۱۰۵ سانت با سایزهای L تا 2XL و قد ۱۰۸ تا ۱۱۰ سانت با قواره‌های بلندتر و 3XL به بالا مطابقت دارد؛ از <a href="${BASE}/size-guide/">سایزیاب المارت</a>${p.cat === "pants" ? ` و <a href="${BASE}/size/pants/">راهنمای سایز شلوار</a>` : ""} هم کمک بگیرید.`;
    } else if (/قد/.test(rawSz)) {
      const cleanSz = fa0(rawSz).replace(/(\d)(و\s)/g, "$1 $2");
      note = `سایز این مدل بر اساس قد شلوار (${esc(cleanSz)}) عرضه می‌شود.${validDim && validDim !== rawSz ? dimNote : ""} در جدول المارت قد ۱۰۰ سانت با سایزهای L و XL (وزن حدود ۶۵ تا ۸۵ کیلو) و قد ۱۱۰ سانت با قواره‌های 3XL به بالا (وزن ۹۰ کیلو به بالا) مطابقت دارد؛ از <a href="${BASE}/size-guide/">سایزیاب المارت</a> هم کمک بگیرید.`;
    } else {
      note = `${rawSz ? `سایزبندی ثبت‌شده: ${esc(fa0(rawSz))}.` : ""}${validDim && validDim !== rawSz ? dimNote : ""} برای انتخاب سایز متناسب قد و وزنتان از <a href="${BASE}/size-guide/">سایزیاب آنلاین المارت</a> استفاده کنید.`;
    }
    return `<div class="opt"><details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل با قد و وزن</summary><p>${note}</p></details></div>`;
  }

  if (p.cat === "kids") {
    const boysMap = new Map(shoeAndBoysRef(ctx).boys.map((b) => [String(b.size), b]));
    const rows = sz.map((s) => ({ s: String(s), b: boysMap.get(String(s)) })).filter((x) => x.b);
    if (!rows.length) return "";
    return `<details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل با قد و وزن</summary><div class="msr-t"><table><thead><tr><th>سایز</th><th>نوع لباس</th><th>قد ثبت‌شده (سانت)</th></tr></thead><tbody>${rows.map(({ s, b }) => `<tr data-msr="${s}"><th>${fa0(s)}</th><td>${esc(b.type)}</td><td class="num">${b.garmentLengthCm}</td></tr>`).join("")}</tbody></table></div><p>سایزهای عددی پسرانه قد لباس یا شلوار روی میز به سانتی‌متر هستند (نه سن کودک). برای قدبلندها <a href="${BASE}/size-guide/">سایزیاب بزرگسال</a> و <a href="${BASE}/c/kids/">همه مدل‌های پسرانه</a> را ببینید.</p></details>`;
  }

  if (p.cat === "shoes") {
    const shoesMap = new Map(shoeAndBoysRef(ctx).shoes.map((r) => [String(r.size), r]));
    const rows = sz.map((s) => ({ s: String(s), r: shoesMap.get(String(s)) })).filter((x) => x.r);
    if (!rows.length) return "";
    return `<details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل (طول پا به سانتی‌متر)</summary><div class="msr-t"><table><thead><tr><th>شماره</th><th>طول پای پیشنهادی (سانت)</th><th>میلی‌متر</th></tr></thead><tbody>${rows.map(({ s, r }) => `<tr data-msr="${s}"><th>${fa0(s)}</th><td class="num">${fa0(r.footLengthCm)}</td><td class="num">${fa0(r.footLengthMm)}</td></tr>`).join("")}</tbody></table></div><p>${esc(shoeAndBoysRef(ctx).shoeNote)} جدول کامل را در <a href="${BASE}/size/shoes/">سایز کفش مردانه</a> ببینید.</p></details>`;
  }

  if (p.cat === "sweat" && sz.every((s) => /^\d+$/.test(String(s)))) {
    const knitLabels = { "65": "کوچک‌ترین سایز این مدل (بافت کشی)", "70": "سایز میانی این مدل (بافت کشی)", "75": "بزرگ‌ترین سایز این مدل (بافت کشی)" };
    return `<details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل با قد و اندازه روی میز</summary><div class="msr-t"><table><thead><tr><th>سایز</th><th>قد بلوز روی میز (سانت)</th><th>تناسب بافت کشی</th></tr></thead><tbody>${sz.map((s) => `<tr data-msr="${s}"><th>${fa0(s)}</th><td class="num">${fa0(s)}</td><td>${knitLabels[s] || "بافت کشی روی تن"}</td></tr>`).join("")}</tbody></table></div><p>اعداد ۶۵، ۷۰ و ۷۵ نشان‌دهنده قد بلوز بافت به سانتی‌متر هستند و به لطف ریزبافت کشی روی تن فرم می‌گیرند. برای انتخاب دقیق‌تر <a href="${BASE}/size-guide/">سایزیاب المارت</a> را امتحان کنید.</p></details>`;
  }

  if (p.cat === "pants" && sz.some((s) => PANTS_FIT_STD[s])) {
    const rows = sz.filter((s) => PANTS_FIT_STD[s]);
    return `<details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل با قد و وزن</summary><div class="msr-t"><table><thead><tr><th>سایز</th><th>وزن پیشنهادی (کیلو)</th><th>قد استاندارد شلوار (سانت)</th></tr></thead><tbody>${rows.map((s) => `<tr data-msr="${s}"><th>${s}</th><td class="num">${PANTS_FIT_STD[s][0]}</td><td class="num">${PANTS_FIT_STD[s][1]}</td></tr>`).join("")}</tbody></table></div><p>طبق <a href="${BASE}/size-guide/">جدول سایز المارت</a>.${dimNote} برای محاسبه دقیق‌تر <a href="${BASE}/size/pants/">راهنمای سایز شلوار</a> را ببینید.</p></details>`;
  }

  if (p.cat === "shorts" && sz.some((s) => SIZE_ROWS.some((r) => r[0] === s))) {
    const rows = SIZE_ROWS.filter((r) => sz.includes(r[0]));
    return `<details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل با قد و وزن</summary><div class="msr-t"><table><thead><tr><th>سایز</th><th>قد پیشنهادی (سانت)</th><th>وزن پیشنهادی (کیلو)</th></tr></thead><tbody>${rows.map((r) => `<tr data-msr="${r[0]}"><th>${r[0]}</th><td class="num">${r[1]}</td><td class="num">${r[2]}</td></tr>`).join("")}</tbody></table></div><p>بر اساس <a href="${BASE}/size-guide/">جدول استاندارد المارت</a>؛ اگر بین دو سایز هستید، برای راحتی بیشتر یک سایز بالاتر را در <a href="${BASE}/size/weight/">انتخاب سایز با وزن</a> بسنجید.</p></details>`;
  }

  const topRows = SIZE_ROWS.filter((r) => sz.includes(r[0]));
  if (topRows.length) {
    const isBoxy = p.cat === "tshirt" && /باکسی|اورسایز/.test(p.title);
    const kindHref = p.cat === "sweat" ? "/size/hoodie/" : "/size/tshirt/";
    const kindLbl = p.cat === "sweat" ? "راهنمای سایز هودی و دورس" : "راهنمای سایز تیشرت";
    const boxyHint = isBoxy ? " این مدل برش باکسی و آزاد دارد و در سایز همیشگی خوش‌فرم می‌ایستد." : "";
    return `<details class="msr" data-msr-kind="fit"><summary>راهنمای انتخاب سایز این مدل با قد و وزن</summary><div class="msr-t"><table><thead><tr><th>سایز</th><th>قد (سانت)</th><th>وزن (کیلو)</th><th>عرض سینه تقریبی (سانت)</th></tr></thead><tbody>${topRows.map((r) => `<tr data-msr="${r[0]}"><th>${r[0]}</th><td class="num">${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td></tr>`).join("")}</tbody></table></div><p>بر پایه <a href="${BASE}/size-guide/">جدول سایز المارت</a>.${boxyHint} همچنین می‌توانید <a href="${BASE}${kindHref}">${kindLbl}</a> را ببینید.</p></details>`;
  }
  return "";
}

function pdpCtrTitle(p) {
  const sz = compactLiveSizes(p);
  const pr = fa(p.price);
  let opts = null;
  if (p.id === 53718702) {
    opts = [
      p.inStock && `تیشرت سایز بزرگ مردانه ${sz} | ${pr} تومان`,
      `خرید تیشرت سایز بزرگ نخ پنبه (${sz})`,
      "خرید تیشرت سایز بزرگ مردانه نخ پنبه",
    ];
  } else if (p.id === 65848769) {
    opts = [
      p.inStock && `شلوار اسلش کتان زیپ‌دار ${sz} | ${pr} تومان`,
      `شلوار اسلش کتان کشی زیپ‌دار (${sz})`,
      "خرید شلوار اسلش کتان کشی جیب‌زیپ‌دار",
    ];
  } else if (p.id === 50425812) {
    opts = [
      p.inStock && `شلوار اسلش بغل‌نوار کنفی ${sz} | ${pr} تومان`,
      `شلوار اسلش بغل‌نوار سایز بزرگ (${sz})`,
      "خرید شلوار اسلش بغل‌نوار سایز بزرگ",
    ];
  } else if (p.id === 60209573) {
    opts = [
      p.inStock && `ست بلوز و شلوار کبریتی (${sz}) | ${pr} تومان`,
      `خرید ست بلوز و شلوار کبریتی (${sz})`,
      "خرید ست بلوز و شلوار یقه‌دار کبریتی",
    ];
  } else if (p.id === 68137613) {
    opts = [
      p.inStock && `بلوز بافت یقه اسکی مردانه ${sz} | ${pr} تومان`,
      `خرید بلوز بافت یقه اسکی مردانه (${sz})`,
      "خرید بلوز بافت یقه اسکی مردانه ۵ رنگ",
    ];
  } else if (p.id === 46295449) {
    opts = [
      p.inStock && `تیشرت مردانه راه‌راه (${sz}) | ${pr} تومان`,
      `خرید تیشرت راه‌راه برجسته مردانه (${sz})`,
      "خرید تیشرت راه‌راه برجسته بافت سه‌بعدی",
    ];
  } else if (p.id === 50020130) {
    opts = [
      p.inStock && `شلوار اسلش پسرانه بغل‌نوار (${sz}) | ${pr} تومان`,
      p.inStock && `اسلش پسرانه کتان بغل‌نوار (${sz}) | ${pr} تومان`,
      `خرید شلوار اسلش پسرانه کتان (${sz})`,
    ];
  } else if (p.id === 68950017) {
    opts = [
      p.inStock && `بلوز دورس لاکرا سایز بزرگ ${sz} | ${pr} تومان`,
      p.inStock && `دورس لاکرا سایز بزرگ ${sz} | ${pr} تومان`,
      `خرید بلوز دورس لاکرا سایز بزرگ (${sz})`,
    ];
  }
  if (!opts) return null;
  const clean = opts.filter(Boolean);
  return clean.find((t) => (t.includes(STORE.name) ? t.length : t.length + 9) <= 62) || clean[clean.length - 1];
}

function productFitSchemaProps(ctx, p, msr) {
  if (p.cat !== "pants") return [];
  const props = [];
  const hayFit = `${p.title} ${(p.description || "")} ${(p.attrs || []).map((x) => x[1]).join(" ")} ${(p.copy && p.copy.plain) || ""}`.replace(/\u200c/g, " ");
  const hasElasticWaist = /کمر\s*کش|کمر\s*کشی|کش\s*کمر|کمرکشی/.test(hayFit);
  const hasGusset = /خشتک/.test(hayFit);
  const isThermalLayer = /زیر\s*بافت|پشمی\s*نخی|داخل\s*کرکی|فوتر|زیرشلواری\s*زمستان|زیرشلواری\s*گرم/.test(hayFit);
  const isBigItem = isBig(p) || has3XLPlus(p);
  const add = (name, value) => {
    if (name && value) props.push({ "@type": "PropertyValue", name, value });
  };

  if (!msr && !(p.sizes && p.sizes.length)) {
    const singleDims = parseSingleSizeFlatDims(p);
    if (singleDims) {
      add("نوع سایزبندی", singleDims.sizeLabel);
      if (singleDims.cols["قد"]) add("قد شلوار (روی میز)", `${fa0(singleDims.cols["قد"])} سانتی‌متر`);
      if (singleDims.cols["عرض کمر"]) add("پهنای کمر کشسانی (روی میز)", `${fa0(singleDims.cols["عرض کمر"])} سانتی‌متر (عادی تا کشیده)`);
      else if (singleDims.cols["دور کمر"]) add("بازه کمر کشسانی", `${fa0(singleDims.cols["دور کمر"])} سانتی‌متر`);
      if (singleDims.cols["فاق"]) add("ارتفاع فاق", `${fa0(singleDims.cols["فاق"])} سانتی‌متر`);
      if (singleDims.cols["عرض ران"]) add("عرض ران (روی میز)", `${fa0(singleDims.cols["عرض ران"])} سانتی‌متر`);
      if (singleDims.cols["دمپا"]) add("عرض دمپا", `${fa0(singleDims.cols["دمپا"])} سانتی‌متر`);
    }
  } else if (msr) {
    const live = liveSizes(p);
    const hit = live.length ? msr.rows.filter(([z]) => live.includes(z)) : msr.rows;
    const rowsUsed = hit.length ? hit : msr.rows;
    const riseSpan = measureColSpan(rowsUsed, "فاق");
    const waistSpan = measureColSpan(rowsUsed, "دور کمر");
    const thighSpan = measureColSpan(rowsUsed, "عرض ران");
    if (riseSpan) add("ارتفاع فاق", `${riseSpan} سانتی‌متر`);
    if (waistSpan) add(hasElasticWaist ? "پهنای کمر کشسانی (روی میز)" : "پهنای کمر (روی میز)", `${waistSpan} سانتی‌متر`);
    if (isBigItem && thighSpan) add("عرض ران سایز بزرگ", `${thighSpan} سانتی‌متر`);
    if (isBigItem && !waistSpan && hasElasticWaist) add("فرم کمر", "کمرکش پهن و راحت مناسب سایز بزرگ");
  } else if (isBigItem && hasElasticWaist) {
    add("فرم کمر", "کمرکش پهن و راحت مناسب سایز بزرگ");
  }

  if (hasGusset) add("برش فاق", "دارای تکه خشتک آزاد برای نشستن راحت");
  if (isThermalLayer) add("کاربری زمستانی و عایق حرارتی", "شلوار گرم زمستانی / زیرشلواری کرکی");
  return props;
}

function product(ctx, p) {
  const { BASE, SITE_URL, products: P } = ctx;
  const c = catOf(ctx, p);
  const pGuides = guidesFor(p);
  const items = [["/", "خانه"], [`/c/${c.slug}/`, c.name], [`/p/${p.id}/`, short(p)]];
  const hero = `${BASE}/assets/p/${mainBase(p)}-960.webp`;
  // gallery = main studio shot + one studio shot per colour (no duplicate crops)
  const colorImg = (i) => p.colorImages.includes(i) ? `${BASE}/assets/p/${p.id}-k${i}-960.webp` : null;
  const colorShots = p.colors.map((c, i) => colorImg(i) && { i, full: colorImg(i), thumb: `${BASE}/assets/p/${p.id}-k${i}-480.webp`, label: c, color: c }).filter(Boolean)
    .sort((a, b) => p.colorInStock.includes(b.i) - p.colorInStock.includes(a.i));
  const gal = colorShots.length ? colorShots : [{ full: hero, thumb: `${BASE}/assets/p/${p.id}-480.webp`, label: "نمای اصلی", color: "" }];
  const real = p.images.gallery.map((g) => `${BASE}/assets/p/${g.file}`);
  const vmeta = videoMeta(ctx, p);
  const studioThumbs = gal.map((g) => ({ ...g, w: 76, h: 95, isReal: false, isVideo: false }));
  const vidThumb = vmeta ? [{
    isVideo: true,
    isReal: false,
    videoUrl: vmeta.contentLoc,
    videoOrig: vmeta.originalLoc,
    poster: `${BASE}${vmeta.posterRel}`,
    thumb: `${BASE}${vmeta.thumbRel}`,
    w: vmeta.thumbW,
    h: vmeta.thumbH,
    label: `ویدیوی واقعی محصول${vmeta.duration ? ` (${fa(vmeta.duration)} ثانیه)` : ""}`,
    color: "",
  }] : [];
  const allThumbs = [
    ...studioThumbs.slice(0, 1),
    ...vidThumb,
    ...studioThumbs.slice(1),
    ...p.images.gallery.map((g, i) => ({ full: `${BASE}/assets/p/${g.file}`, thumb: `${BASE}/assets/p/${g.file}`, w: g.w, h: g.h, label: `عکس واقعی ${fa(i + 1)}`, color: "", isReal: true, isVideo: false })),
  ];
  const colors = p.colors;
  const sizes = p.sizes;
  const msr = measures(p);
  const low =p.inStock && p.stock <= 3;
  // "complete the look": tops pair with bottoms and the other way round; items sharing a size with this one come first
  const fit = (x) => x.sizes.filter((z) => sizes.includes(z)).length;
  const rank = (a, b) => (fit(b) > 0) - (fit(a) > 0) || (b.sales || 0) - (a.sales || 0);
  const pairCats = PAIRS[p.cat] || [];
  const pair = P.filter((x) => x.inStock && pairCats.includes(x.cat)).sort(rank).slice(0, 4);
  const related = P.filter((x) => x.id !== p.id && x.cat === p.cat && x.inStock).sort(rank).slice(0, 4);
  const more = related.length < 4 ? P.filter((x) => x.id !== p.id && x.cat !== p.cat && x.inStock && !related.includes(x)).slice(0, 4 - related.length) : [];
  const offerAvail = p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
  const priceValidUntil = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const writtenReviews = (p.reviews || []).filter((r) => r.text && r.text.trim().length >= 3).slice(0, 5);
  const pz = liveSizes(p), pcol = p.colors.filter((k, i) => p.colorInStock.includes(i));
  const orderedColorIdxs = [
    ...(p.colorImages || []).filter((i) => p.colorInStock.includes(i)),
    ...(p.colorImages || []).filter((i) => !p.colorInStock.includes(i)),
  ];
  const colorShotUrls = orderedColorIdxs.map((i) => `${SITE_URL}/assets/p/${p.id}-k${i}-960.webp`);
  const schemaImages = [...new Set([
    `${SITE_URL}/assets/p/${mainBase(p)}-960.webp`,
    ...colorShotUrls,
    ...p.images.gallery.map((g) => `${SITE_URL}/assets/p/${g.file}`),
  ])].slice(0, Math.max(10, colorShotUrls.length + 1));
  const attrColor = String((p.attrs.find(([k]) => k === "رنگ") || [])[1] || "").trim();
  const activeColors = p.inStock && pcol.length ? pcol : (colors.length ? colors : (attrColor ? [attrColor] : []));
  const activeSizes = p.inStock && pz.length ? pz : sizes;
  const fallbackSize = !activeSizes.length ? compactLiveSizes(p) : "";
  const schemaSize = activeSizes.length ? activeSizes.join(", ") : fallbackSize;
  const factMaterial = String((((p.copy && p.copy.facts) || []).find(([k]) => k === "جنس") || [])[1] || "").trim();
  const schemaMaterial = p.material || factMaterial || "";
  const isUnisex = isUnisexProduct(p);
  const isKids = p.cat === "kids";
  const audienceLabel = isKids
    ? (isUnisex ? "نوجوان پسرانه و دخترانه" : "پسرانه و نوجوان")
    : (isUnisex ? "مردانه و زنانه" : (isBig(p) || has3XLPlus(p) ? "مردانه و سایز بزرگ" : "مردانه"));
  const colorPhotoProps = orderedColorIdxs
    .filter((i) => p.colors[i])
    .map((i) => ({
      "@type": "PropertyValue",
      name: `تصویر رنگ ${p.colors[i]}`,
      value: p.colors[i],
      url: `${SITE_URL}/assets/p/${p.id}-k${i}-960.webp`,
    }));
  const schema = {
    "@context": "https://schema.org", "@type": "Product", "@id": `${SITE_URL}/p/${p.id}/#product`,
    name: p.title, sku: String(p.id), mpn: String(p.id), category: GOOGLE_CAT[p.cat] || "Apparel & Accessories > Clothing",
    brand: { "@type": "Brand", name: `${STORE.name} (${STORE.latin})` },
    image: schemaImages,
    description: p.copy.plain.slice(0, 4900),
    ...(schemaMaterial ? { material: schemaMaterial } : {}),
    ...(activeColors.length ? { color: activeColors.join(" / ") } : {}),
    ...(schemaSize ? { size: schemaSize } : {}),
    ...(vmeta ? { subjectOf: { "@id": `${SITE_URL}/p/${p.id}/#video` } } : {}),
    additionalProperty: [
      { "@type": "PropertyValue", name: "گروه مخاطب", value: audienceLabel },
      ...(pz.length ? [{ "@type": "PropertyValue", name: "سایزهای موجود", value: pz.join("، ") }] : []),
      ...(pcol.length ? [{ "@type": "PropertyValue", name: "رنگ‌های موجود", value: pcol.join("، ") }] : []),
      ...colorPhotoProps,
      { "@type": "PropertyValue", name: "مبدأ تولید و ارسال", value: "بازار سرپوشیده تبریز — تولیدی و پخش المارت" },
      ...(String(p.updated || ctx.syncedAt || "").slice(0, 10) ? [{ "@type": "PropertyValue", name: "به‌روزرسانی موجودی و قیمت", value: String(p.updated || ctx.syncedAt || "").slice(0, 10) }] : []),
      ...(msr ? msr.rows.slice(0, 6).flatMap(([s, v]) =>
        msr.cols.slice(0, 2).filter((k) => v[k]).map((k) => ({
          "@type": "PropertyValue",
          name: `${k} (${s})`,
          value: `${fa0(v[k])} سانتی‌متر`,
        }))
      ) : []),
      ...productFitSchemaProps(ctx, p, msr),
    ],
    audience: {
      "@type": "PeopleAudience",
      audienceType: audienceLabel,
      suggestedGender: isUnisex ? "unisex" : "male",
      suggestedMinAge: isKids ? 7 : 16,
      ...(isKids ? { suggestedMaxAge: 15 } : {}),
    },
    ...(p.price > 0 ? { offers: {
      "@type": "Offer", url: `${SITE_URL}/p/${p.id}/`, priceCurrency: "IRR", price: p.price * 10,
      priceValidUntil,
      availability: offerAvail,
      itemCondition: "https://schema.org/NewCondition",
      seller: orgRef(ctx),
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IR" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IR",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
        merchantReturnLink: `${SITE_URL}/shipping-returns/`,
      },
    } } : {}),
    ...(p.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating.avg, reviewCount: p.rating.count, bestRating: 5, worstRating: 1 } } : {}),
    ...(writtenReviews.length ? { review: writtenReviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name || (r.origin === "site" ? "خریدار المارت" : "خریدار باسلام") },
      datePublished: String(r.date || "").slice(0, 10),
      reviewBody: r.text.trim(),
      reviewRating: { "@type": "Rating", ratingValue: r.star, bestRating: 5, worstRating: 1 },
    })) } : {}),
  };
  const videoSchema = vmeta ? {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${SITE_URL}/p/${p.id}/#video`,
    name: vmeta.title,
    description: vmeta.description,
    thumbnailUrl: vmeta.thumbnailUrls,
    contentUrl: vmeta.contentLoc,
    uploadDate: vmeta.uploadDate,
    ...(vmeta.isoDuration ? { duration: vmeta.isoDuration } : {}),
    ...(vmeta.width ? { width: vmeta.width } : {}),
    ...(vmeta.height ? { height: vmeta.height } : {}),
    inLanguage: "fa-IR",
    isFamilyFriendly: true,
    publisher: orgRef(ctx),
    about: { "@id": `${SITE_URL}/p/${p.id}/#product` },
  } : null;
  const pct = discountPct(p);
  const copyPdpTplId = `copy-pdp-spec-${p.id}`;
  const rawAttrDim = String((p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "").trim();
  const rawAttrSz = String((p.attrs.find(([k]) => k === "سایز") || [])[1] || "").trim();
  const singleFlatDim = !msr && !sizes.length
    ? (rawAttrDim && !/توضیح|جدول|اندازه\s*گیری/.test(rawAttrDim)
        ? rawAttrDim
        : /(?:عرض|فاق|دمپا)\s*[:：]/.test(rawAttrSz)
          ? rawAttrSz
          : "")
    : "";
  const copyPdpLines = [
    `🛍️ ${p.title} (کد کالا: ${fa0(p.id)}) — ${STORE.name} (${STORE.bazaar})`,
    p.copy.lead,
    ...(schemaMaterial ? [`• جنس پارچه: ${schemaMaterial}`] : []),
    p.inStock
      ? `• سایزهای آماده ارسال: ${compactLiveSizes(p)}`
      : "• وضعیت موجودی: فعلاً ناموجود (قابل استعلام شارژ مجدد)",
    ...(pcol.length ? [`• رنگ‌های موجود: ${pcol.join("، ")}`] : []),
    ...(msr
      ? [
          `• اندازه ثبت‌شده روی میز (سانتی‌متر): ${msr.rows
            .map(([s, v]) => `${s} (${msr.cols.map((k) => (v[k] ? `${k} ${fa0(v[k])}` : "")).filter(Boolean).join("، ")})`)
            .join(" | ")}`,
        ]
      : singleFlatDim
        ? [`• اندازه ثبت‌شده روی میز (سانتی‌متر): ${fa0(singleFlatDim)}`]
        : []),
    ...(p.inStock && p.price > 0
      ? [
          `• قیمت روز: ${fa(p.price)} تومان${pct ? ` (${fa(pct)}٪ تخفیف واقعی از ${fa(p.oldPrice)} تومان — ${fa(p.oldPrice - p.price)} تومان سود خریدار)` : ""}`,
        ]
      : []),
    `• ارسال روز اول کاری از ${STORE.bazaar} به سراسر ایران و پیک فوری تبریز`,
    `• مشاهده عکس‌ها${vmeta ? "، ویدیوی واقعی حجره" : ""} و خرید آنلاین:\n${SITE_URL}/p/${p.id}/`,
  ];
  const copyPdpText = fillSizes(ctx, copyPdpLines.join("\n"));
  const singleDimsPdp = !msr && !sizes.length ? parseSingleSizeFlatDims(p) : null;
  const pwFacts = pantTallAndWaistFacts(p, msr, singleDimsPdp);
  const hayPdp = `${p.title} ${p.keyword || ""} ${p.basalamTitle || ""} ${p.material || ""} ${(p.attrs || []).map((x) => x[1]).join(" ")}`.replace(/\u200c/g, " ");
  const tallMetaBadge = p.cat === "pants" && pwFacts.isTall
    ? `<span class="pdp-tall-pill">${I.ruler} مناسب قدبلند · قد <b class="num">${pwFacts.tallSpanFa}</b> سانت</span>`
    : "";
  const tallCalloutHtml = p.cat === "pants" && pwFacts.isTall
    ? (() => {
        const lenPart = pwFacts.tallSizeNote
          ? `در ${pwFacts.tallSizeNote} با قد بیرونی <b class="num">${pwFacts.tallSpanFa} سانتی‌متر</b> دوخته شده`
          : `با قد بیرونی <b class="num">${pwFacts.tallSpanFa} سانتی‌متر</b> عرضه می‌شود`;
        const risePart = pwFacts.riseSpanFa ? ` و ارتفاع فاق <b class="num">${pwFacts.riseSpanFa} سانتی‌متر</b>` : "";
        const waistPart = pwFacts.waistInfo ? ` (معادل دور کامل کمر حدود <b class="num">${pwFacts.waistInfo.circumSpanFa} سانتی‌متر</b> روی میز)` : "";
        return `<div class="pdp-fit-callout"><div class="pdp-callout-hd"><span class="pdp-callout-k">${I.ruler}<span>مناسب قدبلند (قد ${pwFacts.tallSpanFa} سانتی‌متر)</span></span><a class="pdp-callout-a" href="${BASE}/size/pants/">راهنمای قد و فاق شلوار ←</a></div><p>این مدل ${lenPart}${risePart}${waistPart} تا برای آقایان قدبلند (حدود ۱۸۵ به بالا) بدون کوتاه ایستادن روی مچ و کفش بنشیند.</p></div>`;
      })()
    : "";
  const isThermalPantPdp = p.cat === "pants" && /کرکی|توکرک|فوتر|پشمی|زیر\s*بافت|مازراتی|کتان|بیسکویتی/.test(`${hayPdp}${p.id === 70924612 ? " پاییزه" : ""}`);
  const layerCalloutHtml = isThermalPantPdp
    ? (() => {
        const thermalHubLive = isHubRouteLive(ctx, "/c/pants/thermal/");
        const findLive = (id) => P.find((x) => x.id === id && x.inStock);
        const layerTarget = p.id === 70923642
          ? (findLive(70925545) || findLive(68948864))
          : (findLive(70923642) || findLive(70925545) || findLive(69808106));
        if (!layerTarget) return "";
        const lDp = discountPct(layerTarget);
        const isBaseLayer = layerTarget.id === 70923642;
        const headLbl = isBaseLayer
          ? "پیشنهاد لایه‌بندی زیرشلواری گرم دی‌ماه"
          : "مکمل گرم زمستانی و بیرون‌پوش";
        const noteTxt = isBaseLayer
          ? "برای سرمای دی‌ماه می‌توانید این شلوار بافت کشی داخل کرکی (دمپای جمع ۱۴ سانت بدون پف، قد ۱۱۰ و کمر کشسانی تا ۶۸ سانت روی میز) را زیر شلوارهای کتان، مازراتی یا راحتی بپوشید."
          : (layerTarget.id === 70925545
            ? "در خانه یا سرمای شدید، شلوار راحتی پشمی نخی گرم با دمپای آزاد ۱۹ سانت روی زیرشلواری کرکی انتخاب سبک و گرمی است."
            : "روی زیرشلواری کرکی می‌توانید برای محل کار یا بیرون از شلوار مازراتی دبل کم‌چروک استفاده کنید.");
        return `<div class="pdp-layer-card"><div class="pdp-callout-hd"><span class="pdp-callout-k">${I.thread}<span>${headLbl}</span></span>${thermalHubLive ? `<a class="pdp-callout-a" href="${BASE}/c/pants/thermal/">همه شلوارهای گرم ←</a>` : `<a class="pdp-callout-a" href="${BASE}/size-guide/">سایزیاب المارت ←</a>`}</div><p>${noteTxt}</p><a class="pdp-layer-item" href="${pUrl(ctx, layerTarget)}"><img src="${BASE}/assets/p/${mainBase(layerTarget)}-480.webp" alt="${esc(imgAlt(ctx, layerTarget))}" width="48" height="60" loading="lazy" decoding="async"><div class="pdp-layer-in"><b>${esc(short(layerTarget))}</b><small>${esc(compactLiveSizes(layerTarget))}${layerTarget.material ? ` · ${esc(layerTarget.material)}` : ""}</small></div><div class="pdp-layer-pr"><b class="num">${fa(layerTarget.price)} تومان</b>${lDp ? `<span class="disc-badge num">${fa(lDp)}٪ تخفیف</span>` : ""}</div></a></div>`;
      })()
    : "";
  const data = { id: p.id, title: short(p), price: p.price, hero: true, oldPrice: pct ? p.oldPrice : null, url: pUrl(ctx, p), buyUrl: p.buyUrl, img: `${BASE}/assets/p/${mainBase(p)}-480.webp`, variants: p.variants.map(({ color, size, stock, price }) => ({ color, size, stock, price })) };
  const priceBlock = `<div class="pprice" aria-live="polite"><div class="pprice-main"><span id="price-from"${new Set(p.variants.filter((v) => v.stock > 0).map((v) => v.price)).size > 1 ? "" : " hidden"}>از</span><b class="num" id="product-price">${fa(p.price)}</b><small>تومان</small>${pct ? `<span class="disc-badge num" id="product-disc">${fa(pct)}٪ تخفیف</span><s class="old-price num" id="product-old-price">${fa(p.oldPrice)} تومان</s>` : ""}</div><span id="stock" class="stock${p.inStock ? (low ? " low" : "") : " no"}">${p.inStock ? (low ? `فقط ${fa(p.stock)} عدد باقی‌مانده` : "موجود در انبار") : "ناموجود"}</span></div>`;
  const msrBlock = msr
    ? `<details class="msr"><summary>اندازه‌های هر سایز (سانتی‌متر)</summary><div class="msr-t"><table><thead><tr><th>سایز</th>${msr.cols.map((k) => `<th>${k}</th>`).join("")}</tr></thead><tbody>${msr.rows.map(([s, v]) => `<tr data-msr="${s}"><th>${s}</th>${msr.cols.map((k) => `<td class="num">${v[k] ? fa0(v[k]) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p>از توضیحات همین مدل در غرفه باسلام. لباس خوش‌اندازه‌تان را صاف روی میز بگذارید و با این اعداد مقایسه کنید.</p></details>`
    : pdpFallbackSizeGuide(ctx, p);
  const pfaq = p.inStock ? [
    ...(pz.length ? [[`${short(p)} در چه سایزهایی موجود است؟`, `الان سایز ${pz.join("، ")} موجود است. اگر قد و وزنتان را می‌دانید، سایزیاب المارت سایز مناسب را پیشنهاد می‌دهد؛ موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.`]] : []),
    [`چطور سایز مناسب ${short(p)} را بر اساس قد و وزن انتخاب کنم؟`, msr
      ? `برای ${short(p)} جدول اندازه‌گیری سانتی‌متری هر سایز دقیقاً زیر دکمه‌های انتخاب سایز قرار دارد؛ کافی است یک لباس خوش‌اندازه خودتان را صاف روی میز متر کنید و با این جدول و سایزیاب قد و وزن المارت بسنجید.`
      : sizes.length
        ? `زیر دکمه‌های انتخاب سایز، جدول تطبیق این مدل با قد، وزن یا اندازه استاندارد المارت آمده است؛ همچنین با وارد کردن قد و وزن در سایزیاب آنلاین المارت، سایز پیشنهادی مستقیم روی همین صفحه مشخص می‌شود.`
        : `مشخصات ابعاد این مدل در بخش راهنمای انتخاب سایز و جدول مشخصات کالا درج شده است و می‌توانید قبل از خرید از سایزیاب المارت برای تطبیق کمک بگیرید.`],
    ...(pcol.length ? [[`${short(p)} چه رنگ‌هایی دارد؟`, pcol.length > 1 ? `رنگ‌های موجود: ${pcol.join("، ")}. برای رنگ‌هایی که عکس جداگانه دارند، با انتخاب رنگ تصویر آن نمایش داده می‌شود.` : `رنگ موجود این مدل ${pcol[0]} است.`]] : []),
    [`${short(p)} را چطور بخرم؟`, `سایز و رنگ را انتخاب کنید و روی «خرید امن از غرفه المارت در باسلام» بزنید. در باسلام دوباره سایز و رنگ را انتخاب و قیمت و موجودی نهایی را بررسی کنید. برای سفارش تلفنی یا پیامکی هم می‌توانید از دکمه مربوط استفاده کنید.`],
  ].filter(([, a]) => a) : [];

  const galTabsHtml = (real.length > 0 || vmeta)
    ? `<div class="gal-tabs" role="tablist" aria-label="فیلتر تصاویر و ویدیوی محصول"><button type="button" class="gtab" role="tab" data-gfilter="all" aria-selected="true">همه (<span class="num">${fa(allThumbs.length)}</span>)</button><button type="button" class="gtab" role="tab" data-gfilter="studio" aria-selected="false">نمای مدل (<span class="num">${fa(studioThumbs.length)}</span>)</button>${real.length ? `<button type="button" class="gtab" role="tab" data-gfilter="real" aria-selected="false">عکس واقعی (<span class="num">${fa(real.length)}</span>)</button>` : ""}${vmeta ? `<button type="button" class="gtab" role="tab" data-gfilter="video" aria-selected="false">ویدیو</button>` : ""}</div>`
    : "";
  const pdpFacts = [
    schemaMaterial ? ["جنس", schemaMaterial] : null,
    msr ? ["جدول سانتی‌متری", "روی میز اندازه‌گیری‌شده"] : (sizes.length ? ["سایزبندی", compactLiveSizes(p)] : null),
    ["ارسال", "روز اول کاری از تبریز"],
  ].filter(Boolean);
  const pdpFactsBar = pdpFacts.length
    ? `<dl class="pdp-facts-bar" aria-label="مشخصات کلیدی محصول">${pdpFacts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
    : "";
  const vInlineW = vmeta && vmeta.width ? Math.round(vmeta.width) : 480;
  const vInlineH = vmeta && vmeta.height ? Math.round(vmeta.height) : 640;
  const pdpVideoCard = vmeta
    ? `<div class="vid-note" id="product-video"><div class="vid-note-hd"><span class="vid-badge">${I.video}<span>ویدیوی واقعی حجره${vmeta.duration ? ` · <b class="num">${fa(vmeta.duration)}</b> ثانیه` : ""}</span></span><button type="button" class="vid-play-link" data-open-video>نمایش بزرگ ←</button></div><div class="pdp-vid-wrap"><video class="pdp-inline-vid" controls playsinline loading="lazy" preload="none" width="${vInlineW}" height="${vInlineH}" poster="${BASE}${vmeta.posterRel}" aria-label="${esc(vmeta.title)}"><source src="${esc(vmeta.contentLoc)}" type="video/mp4"></video></div><p>${esc(vmeta.summary)}</p></div>`
    : "";
  const body = `${crumbs(ctx, items)}
<div class="wrap pdp" id="pdp">
  <div class="gal">
    <div class="gal-main"><img class="cover" src="${hero}" srcset="${BASE}/assets/p/${mainBase(p)}-480.webp 480w, ${hero} 960w" sizes="(max-width:900px) 92vw, 46vw" alt="${esc(imgAlt(ctx, p))}" width="960" height="1200" fetchpriority="high" decoding="async"><span class="gal-count num" id="gal-count">${fa(1)} / ${fa(allThumbs.length)}</span><span class="gal-hint">برای بزرگ‌نمایی بزنید</span>${vmeta ? `<button type="button" class="gal-vid-btn" data-open-video aria-label="${esc(`پخش ویدیوی واقعی ${short(p)}`)}">${I.play}<span>ویدیوی واقعی${vmeta.duration ? ` · <i class="num">${fa(vmeta.duration)}</i> ثانیه` : ""}</span></button>` : ""}</div>
    ${galTabsHtml}
    <div class="thumbs">${allThumbs.map((g, i) => g.isVideo
      ? `<button type="button" class="thumb-vid" data-gkind="video" data-video="${esc(g.videoUrl)}"${g.videoOrig && g.videoOrig !== g.videoUrl ? ` data-video-orig="${esc(g.videoOrig)}"` : ""} data-poster="${esc(g.poster)}" data-tc="" aria-label="${esc(g.label)}" aria-current="false"><img src="${g.thumb}" alt="${esc(imgAlt(ctx, p, { color: "", suffix: "پیش‌نمایش ویدیوی واقعی" }))}" loading="lazy" width="${g.w}" height="${g.h}" decoding="async"><span class="thumb-play" aria-hidden="true">${I.play}</span></button>`
      : `<button type="button" data-gkind="${g.isReal ? "real" : "studio"}" data-full="${g.full}" data-tc="${esc(g.color)}"${g.isReal ? ' data-real="1"' : ' data-kind="studio"'} aria-label="${esc(g.label)}" aria-current="${i === 0}"><img src="${g.thumb}" alt="${esc(g.isReal ? imgAlt(ctx, p, { color: "", suffix: g.label }) : g.color ? imgAlt(ctx, p, { color: g.color }) : imgAlt(ctx, p))}" loading="lazy" width="${g.w}" height="${g.h}" decoding="async"></button>`).join("")}</div>
  </div>
  <div class="pinfo">
    <a class="kicker" href="${BASE}/c/${c.slug}/">${c.name}</a>
    <h1>${esc(p.title)}</h1>
    <div class="pmeta">${p.rating ? `<span class="stars">${I.star}<span class="num">${fa(p.rating.avg)}</span></span><span>${fa(p.rating.count)} نظر در باسلام</span>` : ""}${p.sales ? `<span>${fa(p.sales)} فروش موفق</span>` : ""}<span>کد کالا: <span class="num">${p.id}</span></span>${tallMetaBadge}</div>
    ${priceBlock}
    ${pdpFactsBar}
    ${promoOn() ? `<div class="promo"><b>کد تخفیف ${esc(SITE.promo.code)}</b><span>${esc(SITE.promo.text || "هنگام پرداخت در باسلام وارد کنید")}</span><button type="button" data-copy="${esc(SITE.promo.code)}">کپی کد</button></div>` : ""}
    ${colors.length > 1 ? `<div class="opt"><div class="opt-h"><span class="opt-t"><i class="step num">${fa(1)}</i>رنگ: <span id="sel-color">انتخاب کنید</span></span></div><div class="opts">${colors.map((x, i) => `<button data-color="${esc(x)}"${colorImg(i) ? ` data-img="${colorImg(i)}" class="sw"` : ""}>${colorImg(i) ? `<img src="${BASE}/assets/p/${p.id}-k${i}-480.webp" alt="" width="28" height="35" loading="lazy" decoding="async">` : ""}${esc(x)}</button>`).join("")}</div></div>` : colors.length === 1 ? `<p><b>رنگ:</b> ${esc(colors[0])}</p>` : ""}
    ${sizes.length ? `<div class="opt"><div class="opt-h"><span class="opt-t">${colors.length > 1 ? `<i class="step num">${fa(2)}</i>` : ""}سایز: <span id="sel-size">انتخاب کنید</span></span> <a class="link" href="${BASE}/size-guide/" style="font-size:13px">سایزم را نمی‌دانم</a></div><div class="opts">${sizes.map((s) => `<button class="sz" data-size="${s}">${s}</button>`).join("")}</div><p class="msr-live" id="msr-live"${msr ? ' data-default-hint="با انتخاب سایز، اندازه دقیق سانتی‌متری همین مدل نمایش داده می‌شود."' : " hidden"} aria-live="polite">${msr ? "با انتخاب سایز، اندازه دقیق سانتی‌متری همین مدل نمایش داده می‌شود." : ""}</p>${msrBlock}</div>` : msrBlock}
    <div class="buy">
      ${p.inStock ? `${storeRating(ctx, "#reviews") ? `<div class="buy-trust-top">${storeRating(ctx, "#reviews")}</div>` : ""}<button type="button" class="btn btn-ink btn-block" id="add-to-cart" data-add-cart>${I.cart} افزودن به سبد خرید</button><div class="buy-alt-row"><a class="btn btn-ghost buy-go" href="${p.buyUrl}" target="_blank" rel="noopener">${I.bag} خرید امن از باسلام</a><button type="button" class="btn btn-ghost" id="direct-order" data-direct-order>${I.phone} سفارش تلفنی</button></div>` : `<div class="oos"><b>این مدل فعلاً ناموجود است</b><span>موجودی هر ۶ ساعت از باسلام به‌روز می‌شود. برای خبر شدن از شارژ مجدد پیام بدهید.</span></div><a class="btn btn-ink btn-block" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">خبرم کن وقتی موجود شد</a>`}
      <p class="buy-note">پیش‌فاکتور رسمی با کد پیگیری EL-XXXX در سبد خرید سایت صادر می‌شود؛ پرداخت امن باسلام و تعویض سایز ۷ روزه فعال است.</p>
      <div class="buy-more">
        <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener" aria-label="مشاوره سایز و خرید در پیام‌رسان روبیکا">${I.chat} مشاوره سایز در روبیکا</a>
        <button type="button" class="buy-copy" data-copy-tpl="${copyPdpTplId}" aria-label="کپی مشخصات، سایزها و قیمت روز برای روبیکا و تلگرام">${I.copy} کپی مشخصات</button>
        <button type="button" class="fav" data-id="${p.id}" aria-label="افزودن به علاقه‌مندی‌ها">${I.heart}</button>
        <button type="button" id="share" aria-label="اشتراک‌گذاری">${I.share}</button>
      </div>
      <template id="${copyPdpTplId}">${esc(copyPdpText)}</template>
    </div>
    <div class="perks"><div>${I.shield}۷ روز ضمانت تعویض سایز</div><div>${I.truck}ارسال روز اول تبریز</div><a href="https://trustseal.enamad.ir/?id=8231857&amp;Code=ZQzntmutXA6bnrpxEt6ENwwiuT1SjqJ3" target="_blank" rel="noopener noreferrer">${I.shield}اینماد تاییدشده (۲۵۳۹۴۵۷۵)</a></div>
    <section class="pdp-qsum" aria-label="خلاصه سریع خرید">
      <p class="pdp-qsum-h">خلاصه سریع خرید</p>
      <dl>
        <div><dt>مناسب برای</dt><dd>${esc(audienceLabel)}${p.inStock && compactLiveSizes(p) ? ` · سایز ${esc(compactLiveSizes(p))}` : ""}${p.cat === "pants" && pwFacts.isTall ? ` · مناسب قدبلند (قد ${pwFacts.tallSpanFa} سانت)` : ""}</dd></div>
        <div><dt>جنس و ویژگی</dt><dd>${esc(schemaMaterial || p.copy.lead)}</dd></div>
        <div><dt>اندازه‌گیری</dt><dd>${msr ? "جدول سانتی‌متری واقعی روی میز در همین صفحه موجود است" : "تطبیق سایز با قد و وزن در سایزیاب المارت"}</dd></div>
        <div><dt>قیمت و ارسال</dt><dd>${p.inStock ? `<b class="num">${fa(p.price)} تومان</b>${pct ? ` (${fa(pct)}٪ تخفیف)` : ""}` : "فعلاً ناموجود"} · ارسال روز اول کاری از بازار تبریز · ۷ روز ضمانت تعویض</dd></div>
      </dl>
    </section>
    ${tallCalloutHtml}
    ${layerCalloutHtml}
    ${pdpVideoCard}
    <div class="pbox">
      <details open><summary>توضیحات محصول</summary><div class="copy"><p class="lead">${esc(p.copy.lead)}</p><p>${esc(p.copy.paragraph)}</p>${p.copy.bullets.length ? `<ul class="ticks">${p.copy.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}</div></details>
      <details><summary>ارسال و خرید</summary><div class="desc"><div class="order-steps" role="region" aria-label="مراحل خرید از المارت"><div class="order-step"><i>۱</i><div><b>انتخاب سایز دقیق</b><span>جدول سانتی‌متری هر مدل بالای همین بخش</span></div></div><div class="order-step"><i>۲</i><div><b>باسلام یا کد پیگیری EL-XXXX</b><span>پرداخت امن باسلام یا سفارش مستقیم تلفنی و پیامکی</span></div></div><div class="order-step"><i>۳</i><div><b>ارسال روز اول از تبریز</b><span>بررسی کیفیت بسته در بازار تبریز و تحویل به پست</span></div></div></div><p>سفارش از طریق غرفه رسمی المارت در باسلام ثبت و پرداخت می‌شود و ارسال با پست پیشتاز یا سفارشی به سراسر کشور و در تبریز با پیک انجام می‌گیرد. <a href="${BASE}/shipping-returns/">جزئیات ارسال و تعویض سایز</a></p></div></details>
    </div>
  </div>
</div>
${(() => {
  const keys = new Set(p.copy.facts.map(([k]) => k));
  const rawRows = [...p.copy.facts, ...p.attrs.filter(([k]) => !["سایز", "رنگ", "برند", "سایر توضیحات"].includes(k) && !keys.has(k))];
  const normSpecVal = (v) => String(v || "").replace(/پیژامهای/g, "پیژامه‌ای").replace(/خشتکدار/g, "خشتک‌دار");
  const rows = rawRows
    .map(([k, v]) => {
      const label = k === "نحوه ی نگهداری و شستشو" ? "نگهداری و شست‌وشو" : k;
      let val = normSpecVal(v);
      if (k === "مناسب برای" && p.sizes.length) {
        val = val.replace(/[،,]?\s*در\s+سایز(?:های)?\s+[A-Za-z0-9\sتا\-–]+$/i, "").trim();
      }
      return [label, val];
    })
    .filter(([, val]) => val);
  const hasAttrCare = rows.some(([k]) => /نگهداری/.test(k));
  return `<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">پیش از خرید</span><h2>مشخصات و نگهداری</h2></div></div>
<div class="copy">${rows.length ? `<table class="spec">${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>` : ""}<p class="note-sm"><b>نکته سایز:</b> ${esc(p.copy.sizeNote)}</p>${hasAttrCare ? "" : `<p class="note-sm"><b>نگهداری:</b> ${esc(p.copy.care)}</p>`}<p class="note-sm"><a class="link" href="${BASE}/size-guide/">سایزیاب و جدول سایز</a>${Object.entries(gar.GARMENTS).filter(([k, G]) => G.cats.includes(p.cat) && gar.garmentKinds(ctx).includes(k)).map(([k, G]) => ` · <a class="link" href="${BASE}/size/${k}/">${G.h1}</a>`).join("")}${(() => { if (p.cat === "shoes" && sz.shoeChart(ctx)) return ` · <a class="link" href="${BASE}/size/shoes/">جدول سایز کفش به سانتی‌متر</a>`; const z = liveSizes(p).filter((x) => sz.sizePages.includes(x)).pop(); return z ? ` · <a class="link" href="${BASE}/size/${z.toLowerCase()}/">سایز ${z} چند کیلو است؟</a>` : ""; })()} · <a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a>${col.colorPages(ctx).filter((x) => x.cat === p.cat && x.list.includes(p) && p.colors.some((k, i) => p.colorInStock.includes(i) && col.colorGroup(k) === x.g)).map((x) => ` · <a class="link" href="${BASE}${col.colorPath(ctx, x.cat, x.g)}">${x.g === "" ? "" : col.colorTitle(x.cat, x.g)}</a>`).join("")}${sty.stylesOf(ctx, p).map((x) => ` · <a class="link" href="${BASE}${sty.stylePath(ctx, x)}">${x.h1}</a>`).join("")}${pGuides.map((g) => ` · <a class="link" href="${BASE}/guide/${g.slug}/">${g.title}</a>`).join("")}</p></div></div></section>`;
})()}
${real.length ? `<section class="sec-sm real"><div class="wrap"><div class="sec-head"><div><span class="kicker">بدون روتوش</span><h2>عکس‌های واقعی از غرفه</h2><p>همین کالا، عکاسی‌شده در حجره المارت در بازار تبریز؛ برای دیدن رنگ‌ها و جزئیات بزنید.</p></div></div>
<div class="real-g">${real.map((src, i) => `<button class="real-i" data-real="${i}" aria-label="عکس واقعی ${fa(i + 1)}"><img src="${src}" alt="${esc(imgAlt(ctx, p, { color: "", suffix: `عکس واقعی ${fa(i + 1)}` }))}" loading="lazy" width="${p.images.gallery[i].w}" height="${p.images.gallery[i].h}" decoding="async"></button>`).join("")}</div></div></section>` : ""}
${p.inStock ? `<div class="mbar"><div class="mbar-p"><b class="num" id="mobile-price">${fa(p.price)} تومان</b>${pct ? `<span class="mbar-was"><s class="old-price num" id="mobile-old-price">${fa(p.oldPrice)}</s><span class="disc-badge num" id="mobile-disc">${fa(pct)}٪</span></span>` : ""}</div><button type="button" class="btn btn-ink mbar-cart" data-add-cart>${I.cart} افزودن به سبد خرید</button><button class="btn btn-ghost mbar-call" type="button" data-direct-order aria-label="سفارش تلفنی یا پیامکی">${I.phone}</button></div>` : ""}
${(() => {
  const composer = pdpReviewComposer(ctx, p);
  if (!p.reviews.length) return storeReviewsBlock(ctx, p, composer);
  const txtRevs = p.reviews.filter((r) => r.text && r.text.trim());
  if (txtRevs.length) {
    const hasSite = p.reviews.some((r) => r.origin === "site");
    const hasBasalam = p.reviews.some((r) => r.origin !== "site");
    const srcLabel = hasSite && hasBasalam
      ? `از ${fa(p.reviews.length)} امتیاز در المارت و باسلام`
      : hasSite
        ? `از ${fa(p.reviews.length)} دیدگاه در المارت`
        : `از ${fa(p.reviews.length)} امتیاز در باسلام`;
    return `<section class="sec-sm" id="reviews"><div class="wrap"><div class="sec-head"><div><span class="kicker">نظر خریداران</span><h2>${fa(p.rating.avg)} از ۵ <small class="h-sub">${srcLabel}</small></h2></div></div><div class="rv-grid">${txtRevs.map((r) => reviewCard(ctx, r, false)).join("")}</div>${composer}</div></section>`;
  }
  const catPicks = pickCategoryReviews(ctx, p);
  return `<section class="sec-sm" id="reviews"><div class="wrap"><div class="sec-head"><div><span class="kicker">نظر خریداران</span><h2>${fa(p.rating.avg)} از ۵ <small class="h-sub">از ${fa(p.reviews.length)} امتیاز بدون متن در باسلام</small></h2></div><a class="link" href="${STORE.basalam}" target="_blank" rel="noopener">همه نظرها در باسلام</a></div><p class="note-sm" style="margin:0 0 12px">${fa(p.reviews.length)} خریدار به این مدل امتیاز داده‌اند (بدون متن)؛ در ادامه گزیده نظرات متنی خریداران مدل‌های هم‌دسته در باسلام را می‌بینید:</p>${catPicks.length ? `<div class="rv-grid">${catPicks.map((r) => reviewCard(ctx, r, true)).join("")}</div>` : ""}${composer}</div></section>`;
})()}
${pair.length ? `<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">ست کامل</span><h2>با این ست کنید</h2><p>${pair.some((x) => fit(x)) && sizes.length ? "اول مدل‌هایی که در سایزهای همین محصول موجودند." : "انتخاب‌های پرفروش برای کامل کردن استایل."}</p></div></div><div class="grid">${pair.map((x) => card(ctx, x)).join("")}</div></div></section>` : ""}
${pfaq.length ? `<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">پرسش و پاسخ</span><h2>سوالات خریداران درباره این مدل</h2></div></div><div class="faq">${pfaq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section>` : ""}
<section class="sec-sm bg-cream"><div class="wrap"><div class="sec-head"><div><span class="kicker">پیشنهاد ما</span><h2>محصولات مشابه</h2></div><a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a></div><div class="grid">${[...related, ...more].map((x) => card(ctx, x)).join("")}</div></div></section>
<section class="sec-sm" id="recent" hidden><div class="wrap"><div class="sec-head"><h2>اخیراً دیده‌اید</h2></div><div class="grid"></div></div></section>
<script type="application/json" id="pdp-data">${json(data)}</script>`;
  return layout(ctx, {
    path: `/p/${p.id}/`,
    // «خرید …» matches how people search; trim raw uncurated titles safely to stay under 70 chars with « | المارت»
    title: (() => {
      const customCtr = pdpCtrTitle(p);
      if (customCtr) return customCtr;
      if (p.inStock && !/^خرید/.test(p.title) && p.title.length <= 56) return `خرید ${p.title}`;
      if (p.title.length <= 61) return p.title;
      return p.title.slice(0, 61).replace(/\s+\S*$/, "");
    })(),
    desc: (() => {
      const z = liveSizes(p), nc = p.colorInStock.length;
      const extra = `${z.length ? `سایز ${z[0]}${z.length > 1 ? ` تا ${z[z.length - 1]}` : ""}` : ""}${nc > 1 ? ` در ${fa(nc)} رنگ` : ""}`;
      const d = `${p.copy.lead} قیمت ${fa(p.price)} تومان، ارسال به سراسر ایران.`;
      return (d.length < 110 && extra ? `${p.copy.lead} ${extra}؛ قیمت ${fa(p.price)} تومان، ارسال به سراسر ایران از بازار تبریز.` : d).slice(0, 165);
    })(),
    ogType: "product",
    extraHead: [
      p.price > 0 ? `<meta property="product:price:amount" content="${p.price * 10}">\n<meta property="product:price:currency" content="IRR">` : "",
      `<meta property="product:availability" content="${p.inStock ? "in stock" : "out of stock"}">`,
      `<meta property="product:brand" content="${STORE.latin}">`,
      `<meta name="product_id" content="${p.id}">`,
      `<meta name="product_name" content="${esc(p.title)}">`,
      p.price > 0 ? `<meta name="product_price" content="${p.price}">` : "",
      p.oldPrice && p.oldPrice > p.price ? `<meta name="product_old_price" content="${p.oldPrice}">` : "",
      pct > 0 ? `<meta name="product_discount" content="${pct}">` : "",
      `<meta name="availability" content="${p.inStock ? "instock" : "outofstock"}">`,
      `<meta name="guarantee" content="ضمانت سلامت و اصالت المارت بازار تبریز و خرید امن باسلام">`,
      vmeta ? `<meta property="og:video" content="${esc(vmeta.contentLoc)}">` : "",
    ].filter(Boolean).join("\n"),
    image: `${SITE_URL}/assets/og/${p.id}.jpg`,
    preload: hero,
    preloadSet: `${BASE}/assets/p/${mainBase(p)}-480.webp 480w, ${hero} 960w`,
    preloadSizes: "(max-width:900px) 92vw, 46vw",
    schema: [crumbSchema(ctx, items), schema, ...(videoSchema ? [videoSchema] : []), ...(pfaq.length ? [faqSchema(pfaq)] : [])],
    body,
  });
}

function sizeAuthorityCapsule(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const measured = live.filter((p) => Boolean(measures(p)));
  const spanOf = (cats, col) => {
    const nums = measured
      .filter((p) => cats.includes(p.cat))
      .flatMap((p) => {
        const m = measures(p);
        if (!m || !m.cols.includes(col)) return [];
        return m.rows.flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
      });
    return nums.length >= 2 ? `${fa0(Math.min(...nums))} تا ${fa0(Math.max(...nums))}` : "";
  };
  const chest = spanOf(["tshirt", "polo", "shirt", "sweat"], "عرض سینه");
  const waist = spanOf(["pants", "shorts"], "دور کمر");
  const pantLen = spanOf(["pants"], "قد");
  const rise = spanOf(["pants"], "فاق");
  return `<section class="sec-sm" id="data-methodology"><div class="wrap prose"><div class="note auth-capsule">
<h2 style="margin-top:0">منبع داده واقعی سایزبندی مردانه المارت تبریز (<bdi dir="ltr">ellmarrt.ir</bdi>)</h2>
<p>تمام بازه‌های این صفحه مستقیماً از اندازه‌گیری مسطح روی میز <b>${fa(measured.length)} مدل موجود</b> در ${STORE.bazaar} (بدون استفاده از جداول ترجمه‌شده برندهای خارجی) استخراج و در هر همگام‌سازی موجودی بازبینی می‌شود.</p>
<ul>
  ${chest ? `<li><b>عرض سینه بالاتنه (L تا {MAX}):</b> <span class="num">${chest}</span> سانتی‌متر (زیر بغل تا زیر بغل، مسطح روی میز)</li>` : ""}
  ${waist ? `<li><b>پهنای کمر کشسانی شلوار (عادی تا کشیده روی میز):</b> <span class="num">${waist}</span> سانتی‌متر (دور کامل کمر حدود ۲ برابر)</li>` : ""}
  ${pantLen ? `<li><b>قد بیرونی شلوارهای مردانه:</b> <span class="num">${pantLen}</span> سانتی‌متر${rise ? ` · <b>ارتفاع فاق:</b> <span class="num">${rise}</span> سانتی‌متر` : ""}</li>` : ""}
  <li><b>مرجع و پاسخ‌گویی:</b> ${STORE.full} (${STORE.bazaar}) — {YEARS} سال سابقه تخصصی پوشاک مردانه و سایز بزرگ تا {MAX}.</li>
</ul>
</div></div></section>`;
}

function bigSize(ctx) {
  const { products: P, BASE } = ctx;
  const list = P.filter((p) => p.inStock && isBig(p));
  const xl3 = P.filter((p) => p.inStock && !isBig(p) && liveSizes(p).includes("3XL")).sort(rankPillar);
  const items = [["/", "خانه"], ["/big-size/", "لباس سایز بزرگ مردانه"]];
  const geo = pillarGeoPack(ctx, "big", list, xl3);
  const baseQa = [
    ["لباس سایز بزرگ مردانه تا چه سایزی دارید؟", "در المارت تیشرت تا {MAX:tshirt}، شلوار تا {MAX:pants}، شلوارک تا {MAX:shorts} و هودی و دورس تا {MAX:sweat} دوخته می‌شود."],
    ["سایز 4XL برای چه وزنی مناسب است؟", "به طور معمول 4XL برای وزن حدود ۱۰۵ تا ۱۱۸ کیلوگرم و 5XL برای ۱۱۸ تا ۱۳۲ کیلوگرم مناسب است؛ برای دقت بیشتر از سایزیاب استفاده کنید."],
    ["قد شلوارهای سایز بزرگ چقدر است؟", "شلوارهای اسلش سایز بزرگ را بلندتر از معمول می‌دوزیم: ۱۰۵ تا ۱۱۰ سانتی‌متر، که برای آقایان قدبلند هم کافی است."],
  ];
  const qa = geo && geo.leadQa ? [geo.leadQa, ...baseQa] : baseQa;
  const allBig = [...list, ...xl3];
  const bigMin = allBig.length ? Math.min(...allBig.map((p) => p.price)) : 0;
  const bigTitleOpts = [
    ...(bigMin ? [`لباس سایز بزرگ مردانه 3XL تا {MAX} | از ${fa(bigMin)} تومان`] : []),
    "لباس سایز بزرگ مردانه (3XL تا {MAX}) | قواره واقعی",
    "لباس سایز بزرگ مردانه تا {MAX}",
  ];
  const bigTitle = bigTitleOpts.find((t) => fillSizes(ctx, t).length + 9 <= 62) || bigTitleOpts[bigTitleOpts.length - 1];
  return layout(ctx, {
    path: "/big-size/",
    title: bigTitle,
    desc: "خرید لباس سایز بزرگ مردانه از 3XL تا {MAX}: تیشرت سایز بزرگ، شلوار اسلش سایز بزرگ، شلوارک و پوشاک راحتی برای آقایان درشت‌اندام؛ با قواره و قد واقعی از بازار تبریز.",
    schema: [crumbSchema(ctx, items), itemList(ctx, allBig, { name: "لباس سایز بزرگ مردانه (3XL تا {MAX})", path: "/big-size/" }), faqSchema(qa)],
    body: `${crumbs(ctx, items)}
<header class="phead banner banner-sz"><div class="wrap bt"><span class="kicker">کالکشن ویژه · 3XL تا {MAX}</span><h1>لباس سایز بزرگ مردانه؛ واقعاً بزرگ.</h1><p>${fa(allBig.length)} مدل <bdi dir="ltr">3XL</bdi> تا <bdi dir="ltr">{MAX}</bdi> با قواره واقعی${bigMin ? ` · از <b class="num">${fa(bigMin)}</b> تومان` : ""}.</p></div></header>
<section class="sec-sm" style="padding-top:12px"><div class="wrap"><div class="grid">${list.map((p, i) => card(ctx, p, i < 2)).join("")}</div></div></section>
${geo ? geo.qansSec : ""}
<section class="sec-sm"><div class="wrap"><div class="fit rv"><div class="fit-copy"><h2>سایز دقیق خودت رو بدون حدس بخر.</h2><p>سایزیاب بر اساس قد و وزن، از L تا {MAX} پیشنهاد می‌دهد.</p></div>${sizer()}</div></div></section>
<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">بر اساس نوع لباس</span><h2>سایز بزرگ هر دسته</h2></div></div><p class="note-sm">${sz.bigCats(ctx).map((k) => `<a class="link" href="${BASE}/big-size/${ctx.CATEGORIES[k].slug}/">${sz.BIG_CATS[k].h1}</a>`).join(" · ")}</p><p class="note-sm">هر سایز چند کیلو است؟ ${["3XL", "4XL", "5XL", "6XL"].map((z) => `<a class="link" href="${BASE}/size/${z.toLowerCase()}/">سایز ${z}</a>`).join(" · ")} · <a class="link" href="${BASE}/size/weight/">سایز بر اساس وزن</a></p><p class="note-sm">راهنماهای سایز بزرگ: ${guideLinksFor(ctx, ["big-size-men", "best-mens-pants-for-big-thighs-and-belly", "big-size-winter-men", "big-size-shirt-pants-size-guide"])}</p><p class="note-sm">${isYaldaWindow() ? "هدیه روز پدر و استایل نیمه‌رسمی سایز بزرگ:" : "استایل نیمه‌رسمی و راهنمای هدیه سایز بزرگ:"} ${guideLinksFor(ctx, ["yalda-fathers-day-gift-men", "mens-winter-work-smart-casual-outfit"])} · <a class="link" href="${BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای ست و هدیه تا {MAX}</a></p><p class="note-sm"><a class="link" href="${BASE}/big-size/tabriz/">لباس سایز بزرگ مردانه در تبریز (خرید حضوری)</a> · <a class="link" href="${BASE}/tabriz-bazaar/">حجره بازار سرپوشیده تبریز</a> · <a class="link" href="${BASE}/wholesale/">پخش عمده</a></p></div></section>
<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">تا 3XL</span><h2>مدل‌های دیگر با سایز 3XL</h2></div></div><div class="grid">${xl3.slice(0, 8).map((p) => card(ctx, p)).join("")}</div></div></section>
${sizeAuthorityCapsule(ctx)}
${geo ? geo.compareSec : ""}
${geo ? geo.reviewsSec : ""}
<section class="sec-sm bg-cream"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`,
  });
}

function sizeGuide(ctx) {
  const items = [["/", "خانه"], ["/size-guide/", "سایزیاب و جدول سایز"]];
  const qa = [
    ["تیشرت باکسی را چه سایزی سفارش بدهم؟", "تیشرت‌های باکسی را در سایز همیشگی خود سفارش دهید؛ قواره این مدل‌ها با تیشرت‌های جذب متفاوت است."],
    ["اگر بین دو سایز باشم، کدام را انتخاب کنم؟", "برای مدل‌های کتان کشی سایز کوچک‌تر و برای اسپان سایز بزرگ‌تر را انتخاب کنید. اندازه دقیق هر مدل را در صفحه محصول ببینید."],
    ["برای هودی و دورس چه سایزی بگیرم؟", "هودی معمولاً روی تیشرت پوشیده می‌شود و به جای بیشتری نیاز دارد، پس یک سایز بالاتر از سایز همیشگی‌تان مناسب‌تر است. دورس را که مستقیم روی تن می‌پوشید، در سایز همیشگی بگیرید. هودی و دورس در المارت تا {MAX:sweat} دوخته می‌شود."],
    ["قد شلوار در سایزهای بزرگ چقدر است؟", "در جدول شلوار همین صفحه، قد از ۱۰۰ سانتی‌متر در L و XL شروع می‌شود، در 2XL به ۱۰۵ می‌رسد و از 3XL تا 6XL روی ۱۱۰ می‌ماند. اندازه دقیق هر مدل در صفحه محصول آمده است."],
    ["اگر هنوز از انتخاب سایزم مطمئن نباشم، چطور راهنمایی بگیرم؟", "عکس و اندازه‌هایتان را در روبیکا برای ما بفرستید تا برای انتخاب سایز کمکتان کنیم. برای دیدن مدل‌های بزرگ‌تر، صفحه لباس سایز بزرگ مردانه را ببینید."],
  ];
  const rows = SIZE_ROWS;
  const chartLine = (cats) => {
    const hit = ctx.products.filter((p) => p.inStock && cats.includes(p.cat) && measures(p)).slice(0, 2);
    if (!hit.length) return "";
    return `<p>جدول دقیق هر مدل در صفحه همان محصول، زیر انتخاب سایز آمده است: ${hit.map((p) => `<a href="${pUrl(ctx, p)}">${esc(p.title)}</a>`).join(" · ")}</p>`;
  };
  return layout(ctx, {
    path: "/size-guide/",
    title: "سایز لباس مردانه بر اساس قد و وزن | سایزیاب تا {MAX}",
    desc: "جدول سایز تیشرت، شلوار و هودی مردانه از L تا {MAX} بر اساس قد و وزن؛ با سایزیاب آنلاین المارت سایز دقیق خود را در چند ثانیه پیدا کنید.",
    schema: [crumbSchema(ctx, items), faqSchema(qa)],
    body: `${crumbs(ctx, items)}
<header class="phead banner banner-sz"><div class="wrap bt"><span class="kicker">سایزیاب هوشمند المارت</span><h1>سایزیاب و جدول سایز مردانه</h1><p>قد و وزن خود را وارد کنید تا سایز پیشنهادی را ببینید، یا از جدول زیر استفاده کنید. اندازه دقیق هر مدل در صفحه همان محصول آمده است.</p></div></header>
<section class="sec-sm"><div class="wrap" style="max-width:640px">${sizer()}</div></section>
<section class="sec-sm" id="gift-finder"><div class="wrap"><div class="gf-box">
  <div class="gf-head"><div><h2>پیشنهادگر ۱۰ ثانیه‌ای ست و هدیه مردانه المارت</h2><p>بر اساس قد، وزن، سقف بودجه و نوع لباس (از هودی و شلوار راحتی خانگی/کمرکش تا کفش اسپرت ۴۱ تا ۴۵)، ۳ مدل آماده ارسال هم‌سایز را فوری ببینید و با خانواده هم‌فکری کنید.</p></div><span class="gf-size-pill" id="gf-size-lbl">پیشنهاد برای سایز XL</span></div>
  <div class="gf-row" role="group" aria-label="نمونه اندام گیرنده هدیه"><span class="gf-lbl">گیرنده هدیه:</span><button type="button" class="gf-chip" data-gf-h="178" data-gf-w="74" aria-pressed="false">جوان / برادر (۱۷۸ سانت · ۷۴ کیلو)</button><button type="button" class="gf-chip" data-gf-h="176" data-gf-w="88" aria-pressed="false">پدر / همسر (۱۷۶ سانت · ۸۸ کیلو)</button><button type="button" class="gf-chip" data-gf-h="182" data-gf-w="115" aria-pressed="false">سایز بزرگ (۱۸۲ سانت · ۱۱۵ کیلو)</button><button type="button" class="gf-chip" data-gf-h="184" data-gf-w="132" aria-pressed="false">درشت‌اندام 5XL (۱۸۴ سانت · ۱۳۲ کیلو)</button><button type="button" class="gf-chip" data-gf-h="190" data-gf-w="108" aria-pressed="false">قدبلند (۱۹۰ سانت · ۱۰۸ کیلو)</button></div>
  <div class="gf-row" role="group" aria-label="سقف بودجه"><span class="gf-lbl">بودجه:</span><button type="button" class="gf-chip" data-gf-b="all" aria-pressed="true">همه قیمت‌ها</button><button type="button" class="gf-chip" data-gf-b="1200000" aria-pressed="false">تا ۱٫۲ میلیون</button><button type="button" class="gf-chip" data-gf-b="2500000" aria-pressed="false">تا ۲٫۵ میلیون</button><button type="button" class="gf-chip" data-gf-b="disc" aria-pressed="false">فقط تخفیف‌دارها</button></div>
  <div class="gf-row" role="group" aria-label="نوع لباس"><span class="gf-lbl">نوع لباس:</span><button type="button" class="gf-chip" data-gf-c="all" aria-pressed="true">همه دسته‌ها</button><button type="button" class="gf-chip" data-gf-c="sweat" aria-pressed="false">هودی، دورس و بافت</button><button type="button" class="gf-chip" data-gf-c="pants" aria-pressed="false">شلوار مردانه</button><button type="button" class="gf-chip" data-gf-c="homewear" aria-pressed="false">شلوار راحتی خانگی و کمرکش</button><button type="button" class="gf-chip" data-gf-c="tops" aria-pressed="false">تیشرت و پولوشرت</button><button type="button" class="gf-chip" data-gf-c="shoes" aria-pressed="false">کفش اسپرت (۴۱ تا ۴۵)</button></div>
  <div class="gf-row" id="gf-shoe-row" role="group" aria-label="شماره کفش هدیه" hidden><span class="gf-lbl">شماره کفش:</span><button type="button" class="gf-chip" data-gf-shoe="auto" aria-pressed="true">تطبیق با قد (۴۱ تا ۴۵)</button><button type="button" class="gf-chip" data-gf-shoe="41" aria-pressed="false">۴۱</button><button type="button" class="gf-chip" data-gf-shoe="42" aria-pressed="false">۴۲</button><button type="button" class="gf-chip" data-gf-shoe="43" aria-pressed="false">۴۳</button><button type="button" class="gf-chip" data-gf-shoe="44" aria-pressed="false">۴۴</button><button type="button" class="gf-chip" data-gf-shoe="45" aria-pressed="false">۴۵</button></div>
  <div class="gf-grid" id="gf-results" aria-live="polite"></div>
  <div class="gf-share"><a class="btn btn-ink" id="gf-tg" href="https://t.me/share/url" target="_blank" rel="noopener">ارسال پیشنهاد در تلگرام ↗</a><a class="btn btn-ghost" id="gf-wa" href="https://wa.me/" target="_blank" rel="noopener">ارسال در واتساپ ↗</a><button type="button" class="btn btn-ghost" id="gf-copy">کپی متن لیست (روبیکا / پیامک)</button></div>
</div></div></section>
<section class="sec-sm"><div class="wrap prose">
<h2>جدول سایز تیشرت و بلوز مردانه</h2>
<table><thead><tr><th>سایز</th><th>قد (سانتی‌متر)</th><th>وزن (کیلوگرم)</th><th>عرض سینه</th><th>قد لباس</th></tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' style="direction:ltr;font-weight:800"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>
<div class="note">عرض سینه و قد لباس تقریبی و بر حسب سانتی‌متر است و بین مدل‌های باکسی، اورسایز و جذب کمی تفاوت دارد. تیشرت‌های باکسی را در سایز همیشگی خود سفارش دهید.</div>
${chartLine(["tshirt", "polo", "shirt", "sweat"])}
<h2>جدول سایز شلوار اسلش و شلوارک</h2>
<table><thead><tr><th>سایز</th><th>وزن تقریبی</th><th>قد شلوار</th></tr></thead><tbody>
<tr><td style="direction:ltr;font-weight:800">L – XL</td><td>۶۵ تا ۸۵</td><td>۱۰۰</td></tr>
<tr><td style="direction:ltr;font-weight:800">2XL</td><td>۸۵ تا ۹۵</td><td>۱۰۵</td></tr>
<tr><td style="direction:ltr;font-weight:800">3XL</td><td>۹۰ تا ۱۰۵</td><td>۱۱۰</td></tr>
<tr><td style="direction:ltr;font-weight:800">4XL</td><td>۱۰۵ تا ۱۲۰</td><td>۱۱۰</td></tr>
<tr><td style="direction:ltr;font-weight:800">5XL – 6XL</td><td>۱۲۰ به بالا</td><td>۱۱۰</td></tr></tbody></table>
${chartLine(["pants", "shorts"])}
<h2 id="rise-waist-flat-guide">راهنمای فاق، برش خشتک‌دار و پهنای کمر کشسانی روی میز</h2>
<p>در انتخاب شلوار اسلش و راحتی سایز بزرگ یا تک‌سایز کمرکشی، <b>ارتفاع فاق</b> (در مدل‌های اندازه‌گیری‌شده المارت از <b>۳۰ تا ۳۹ سانتی‌متر</b>) و <b>پهنای کمر کشسانی روی میز</b> (از <b>۳۲ سانت</b> در حالت بسته تا <b>۷۰ سانت</b> در کشسانی کامل قواره‌های آزاد) تعیین می‌کنند که شلوار هنگام نشستن و چهارزانو زدن روی ران و شکم فشار می‌آورد یا نه. نکته کلیدی روی میز این است که عدد جدول محصولات، <b>پهنای مسطح از لبه تا لبه کمر</b> (نصف دور کمر) است و در کمرهای کشسانی به‌صورت دو عدد «عادی تا بیشینه کشیده» ثبت می‌شود.</p>
<div class="tbl-scroll"><table><thead><tr><th>سبک برش و کمر شلوار</th><th>ارتفاع فاق روی میز</th><th>پهنای کمر مسطح (عادی تا کشیده)</th><th>پیشنهاد سریع</th></tr></thead><tbody>
<tr><td style="font-weight:800">اسپرت و کتان دمپاکش/راسته (L تا 5XL)</td><td class="num">۳۰ تا ۳۷ سانت</td><td class="num">۳۲ تا ۶۰ سانت</td><td><a href="${ctx.BASE}/size/pants/#pants-rise-waist-guide">جدول فاق شلوار</a> · ${hubLink(ctx, "/c/pants/drawstring/", "کمرکش و بنددار")}</td></tr>
<tr><td style="font-weight:800">راحتی نخی و مازراتی سایز بزرگ تا {MAX:pants}</td><td class="num">۳۳ تا ۳۷ سانت</td><td class="num">۳۸ تا ۷۰ سانت</td><td>${hubLink(ctx, "/big-size/pants/", "شلوار سایز بزرگ")} · ${hubLink(ctx, "/c/pants/gusset/", "شلوار خشتک‌دار")}</td></tr>
<tr><td style="font-weight:800">تک‌سایز و فری‌سایز گرم/خانگی</td><td class="num">۳۴ تا ۳۹ سانت</td><td class="num">۳۴ تا ۶۸ سانت</td><td>${hubLink(ctx, "/c/pants/thermal/", "زیرشلواری کرکی و گرم")} · ${hubLink(ctx, "/c/pants/home/", "راحتی خانگی")}</td></tr>
</tbody></table></div>
<p class="note-sm">جزئیات کامل تطبیق فاق با دور ران و شکم در <a href="${ctx.BASE}/size/pants/#pants-rise-waist-guide">صفحه اختصاصی سایز شلوار</a>، <a href="${ctx.BASE}/size/weight/70/">سایز وزن ۷۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/80/">۸۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/90/">۹۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/100/">۱۰۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/105/">۱۰۵ کیلو</a>، <a href="${ctx.BASE}/size/weight/115/">۱۱۵ کیلو</a>، <a href="${ctx.BASE}/size/weight/125/">۱۲۵ کیلو</a>، <a href="${ctx.BASE}/size/weight/140/">۱۴۰ کیلو</a> و <a href="${ctx.BASE}/size/weight/150/">۱۵۰ کیلو</a> در دسترس است.</p>
<h2>اندازه‌گیری درست در خانه</h2>
<figure class="edu-card"><img src="${ctx.BASE}/assets/img/infocard-measure-flat.webp" alt="راهنمای تصویری اندازه‌گیری عرض سینه و قد بالاتنه و کمر، فاق و ران شلوار مردانه صاف روی میز در المارت" width="1200" height="675" loading="lazy" decoding="async"><figcaption><b>راهنمای اندازه‌گیری روی میز:</b> یک لباس خوش‌اندازه خودتان را بدون کشیدن روی سطح صاف پهن کنید؛ در بالاتنه فاصله <b>زیر بغل تا زیر بغل (عرض سینه)</b> و <b>سرشانه تا لبه پایین (قد لباس)</b> و در شلوار <b>پهنای کمر (عادی و کشیده)</b>، <b>فاق</b>، <b>عرض ران</b> و <b>قد</b> را با جدول سانتی‌متری صفحه محصول تطبیق دهید.</figcaption></figure>
<ul><li><b>عرض سینه:</b> یک تیشرت که اندازه‌تان است را صاف روی زمین بگذارید و زیر بغل تا زیر بغل را اندازه بگیرید.</li><li><b>قد لباس:</b> از بالاترین نقطه شانه تا پایین لبه لباس.</li><li><b>قد شلوار:</b> از کمر تا پایین دمپا در کنار پا.</li></ul>
<p>هنوز مطمئن نیستید؟ عکس و اندازه‌هایتان را در <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener">روبیکا</a> برای ما بفرستید؛ کمکتان می‌کنیم.</p>
<h2>سوالات متداول سایز</h2>
<div class="faq">${qa.map(([q, a], i) => `<details><summary>${q}</summary><p>${i === 4 ? a.replace("روبیکا", `<a href="${STORE.rubikaOrder}" target="_blank" rel="noopener">روبیکا</a>`).replace("لباس سایز بزرگ مردانه", `<a href="${ctx.BASE}/big-size/">لباس سایز بزرگ مردانه</a>`) : a}</p></details>`).join("")}</div>
<h2>هر سایز چند کیلو است؟</h2>
<p>${sz.sizePages.map((z) => `<a href="${ctx.BASE}/size/${z.toLowerCase()}/">سایز ${z} چند کیلو است؟</a>`).join(" · ")}${gar.garmentKinds(ctx).map((k) => ` · <a href="${ctx.BASE}/size/${k}/">${gar.GARMENTS[k].h1}</a>`).join("")} · <a href="${ctx.BASE}/size/weight/">سایز لباس بر اساس وزن</a>${sz.shoeChart(ctx) ? ` · <a href="${ctx.BASE}/size/shoes/">جدول سایز کفش مردانه</a>` : ""}</p>
<p>ادامه مسیر: <a href="${ctx.BASE}/big-size/">لباس سایز بزرگ مردانه</a> · <a href="${ctx.BASE}/guide/big-size-shirt-pants-size-guide/">راهنمای سایز پیراهن و شلوار سایز بزرگ</a> · <a href="${ctx.BASE}/c/${ctx.CATEGORIES.pants.slug}/">شلوار مردانه</a> · <a href="${ctx.BASE}/c/${ctx.CATEGORIES.tshirt.slug}/">تیشرت مردانه</a> · <a href="${ctx.BASE}/guide/">راهنماهای خرید</a></p>
</div></section>
${sizeAuthorityCapsule(ctx)}`,
  });
}

function about(ctx) {
  const { BASE, products: P, storeReviews: rv } = ctx;
  const items = [["/", "خانه"], ["/about/", "داستان ما"]];
  const heroImg = `${BASE}/assets/img/hojreh-1280.webp`;
  const heroSet = `${BASE}/assets/img/hojreh-640.webp 640w, ${BASE}/assets/img/hojreh-1280.webp 1280w`;
  const heroSizes = "(max-width:900px) 92vw, 46vw";
  const realStrip = [49701761, 50436324, 65852930, 53765502]
    .map((id) => P.find((p) => p.id === id))
    .map((p) => p && ({ p, g: realPick(p) }))
    .filter((x) => x && x.g);
  return layout(ctx, {
    path: "/about/",
    title: `داستان المارت؛ ${fa(STORE.years)} سال در بازار سرپوشیده تبریز`,
    desc: `المارت (ELLMARRT) تولیدی و پخش پوشاک مردانه و سایز بزرگ تا {MAX} در بازار سرپوشیده تبریز با ${fa(STORE.years)} سال سابقه خانوادگی و ارسال مستقیم به سراسر ایران.`,
    image: `${ctx.SITE_URL}/assets/og/hojreh.jpg`,
    preload: heroImg,
    preloadSet: heroSet,
    preloadSizes: heroSizes,
    schema: [crumbSchema(ctx, items)],
    body: `${crumbs(ctx, items)}
<section class="sec-sm"><div class="wrap story">
<div class="story-media"><div class="arch arch-landscape"><img src="${heroImg}" srcset="${heroSet}" sizes="${heroSizes}" alt="غرفه المارت در بازار سرپوشیده تبریز" width="1280" height="960" fetchpriority="high" decoding="async"></div><div class="badge-yr"><b class="num">${fa(STORE.years)}</b>سال سابقه</div></div>
<div class="prose" style="margin:0">
<span class="kicker">داستان ما</span>
<h1 style="font-size:clamp(28px,4vw,46px)">از یک حجره در بازار تبریز تا خانه شما</h1>
<p>من همیشه دوست داشتم کسب‌وکار خودم را داشته باشم. غرفه‌ای که امروز اداره می‌کنم ${fa(STORE.years)} سال است در بازار سرپوشیده تبریز فعالیت می‌کند؛ این کار را از پدرم به ارث بردم و راه او را ادامه می‌دهم.</p>
<p>روزهای اول سخت بود؛ مشتری کم و فروش پایین. اما هر روز یاد گرفتیم و بهتر شدیم. امروز همان حجره کوچک جایی است که مشتری‌ها با لبخند می‌آیند — و حالا با سایت المارت، همان اعتماد بازار را به سراسر ایران می‌بریم.</p>
<h2>چیزهایی که برایمان مهم است</h2>
<ul><li><b>جنس بازاری، قیمت منصفانه:</b> اجناس با تجربه ${fa(STORE.years)} سال بازار انتخاب می‌شوند.</li><li><b>عکس واقعی، سایز دقیق:</b> هر کالا قبل از ارسال بررسی می‌شود.</li><li><b>ارسال روز اول کاری:</b> بسته‌بندی ایمن به سراسر کشور.</li><li><b>سایز بزرگ واقعی:</b> برای آقایانی که همیشه دنبال لباس اندازه می‌گشتند.</li></ul>
<div class="note">
<h2 style="font-size:17px;margin:0 0 8px">خلاصه معرفی ${STORE.name} (<bdi dir="ltr">${STORE.latin}</bdi>)</h2>
<p style="margin:0 0 8px">${STORE.full} با وبسایت رسمی <bdi dir="ltr">ellmarrt.ir</bdi> یک فروشگاه و تولیدی خانوادگی با {YEARS} سال سابقه در ${STORE.bazaar} (نشانی: ${STORE.address}) است که مستقل از فروشگاه‌های همنام در سایر شهرها فعالیت می‌کند. این مجموعه شامل ${fa(P.length)} مدل پوشاک مردانه تا سایز {MAX}${rv && rv.count ? ` با امتیاز ${fa(rv.average)} از ۵ (بر اساس ${fa(rv.count)} نظر در <a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه باسلام</a>)` : ""} است و سفارش‌ها را از طریق غرفه باسلام یا سفارش مستقیم با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> به سراسر ایران ارسال می‌کند.</p>
<p class="note-sm" style="margin:0">بیشتر بخوانید: <a href="${BASE}/faq/">سوالات متداول</a> · <a href="${BASE}/shipping-returns/">ارسال و مرجوعی</a> · <a href="${BASE}/wholesale/">خرید عمده</a> · <a href="${BASE}/contact/">تماس با ما</a></p>
</div>
<p><a class="btn btn-ink" href="${BASE}/shop/">دیدن کالکشن</a> <a class="btn btn-ghost" href="${STORE.rubika}" target="_blank" rel="noopener">${I.share} کانال روبیکا</a> <a class="btn btn-ghost" href="${BASE}/tabriz-bazaar/">بازار سرپوشیده تبریز</a></p>
</div></div></section>
${realStrip.length ? `<section class="sec-sm bg-cream"><div class="wrap"><div class="sec-head"><div><span class="kicker">بدون روتوش</span><h2>از میز کار و قفسه حجره</h2><p>نمونه عکس‌های واقعی پارچه، دوخت و برش از غرفه المارت در بازار تبریز.</p></div><a class="link" href="${BASE}/shop/">همه مدل‌ها</a></div><div class="grid">${realStrip.map(({ p, g }) => `<a class="about-shot" href="${pUrl(ctx, p)}"><img src="${BASE}/assets/p/${g.file}" alt="${esc(imgAlt(ctx, p, { color: "", suffix: "عکس واقعی" }))}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"><span><b>${esc(short(p))}</b><small class="num">${fa(p.price)} تومان</small></span></a>`).join("")}</div></div></section>` : ""}`,
  });
}

const RUBIKA_ORDER_HANDLE = "@" + STORE.rubikaOrder.replace(/^https?:\/\/[^/]+\//, "").replace(/\/+$/, "").replace(/^@/, "");

function tabrizBazaar(ctx) {
  const items = [["/", "خانه"], ["/tabriz-bazaar/", "بازار سرپوشیده تبریز"]];
  const inStock = ctx.products.filter((p) => p.inStock);
  const categories = Object.entries(ctx.CATEGORIES).filter(([key]) => inStock.some((p) => p.cat === key));
  const prods = [...inStock]
    .sort((a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || (b.sales || 0) - (a.sales || 0) || a.price - b.price)
    .slice(0, 8);
  const minP = inStock.length ? Math.min(...inStock.map((p) => p.price)) : 0;
  const bigCount = inStock.filter((p) => isBig(p) || has3XLPlus(p)).length;
  const offList = offersList(ctx);
  const maxDisc = offList.length ? discountPct(offList[0]) : 0;
  const vidCount = inStock.filter((p) => p.video && p.video.url).length;
  const rv = ctx.storeReviews && ctx.storeReviews.count ? ctx.storeReviews : null;
  const hotShoes = inStock.find((p) => p.id === 55720135);
  const warmPants = inStock.find((p) => p.id === 69808106);
  const bazaarCatStats = categories.map(([key, c]) => {
    const list = inStock.filter((p) => p.cat === key);
    const prices = list.map((p) => p.price);
    const minCat = Math.min(...prices), maxCat = Math.max(...prices);
    const priceSpan = minCat === maxCat ? `${fa(minCat)} تومان` : `${fa(minCat)} تا ${fa(maxCat)} تومان`;
    const bigList = list.filter((p) => isBig(p) || has3XLPlus(p));
    const catBigSizes = BIG_3XL.filter((z) => bigList.some((p) => liveSizes(p).includes(z)));
    const bigSpan = catBigSizes.length > 1 ? `${catBigSizes[0]} تا {MAX:${key}}` : (catBigSizes[0] || "");
    const bigText = bigList.length ? `${fa(bigList.length)} مدل (${bigSpan})` : "سایز استاندارد / نوجوان";
    const catVid = list.filter((p) => p.video && p.video.url).length;
    const vidText = catVid ? `${fa(catVid)} مدل ویدیودار` : "عکس واقعی حجره";
    return { key, c, list, priceSpan, bigList, bigText, catVid, vidText };
  });
  const bazaarCatSummary = bazaarCatStats
    .map((s) => `${s.c.name} (${fa(s.list.length)} مدل)`)
    .join("، ");
  const pageUrl = `${ctx.SITE_URL}/tabriz-bazaar/`;
  const shareTxt = `فروشگاه و تولیدی لباس مردانه المارت در بازار سرپوشیده تبریز (${fa(inStock.length)} مدل موجود${minP ? ` از ${fa(minP)} تومان` : ""} — خرید حضوری، پیک تبریز و ارسال سراسری):`;
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
  const copyBazaarText = [
    `📍 نشانی، تلفن و شرایط ارسال ${STORE.full} (${STORE.latin}):`,
    `• آدرس دقیق حجره: ${STORE.address} (${fa(STORE.years)} سال سابقه در ${STORE.bazaar})`,
    `• تلفن تماس و پیامک سفارش: ${STORE.phones.map(fa0).join(" / ")}`,
    `• سفارش مستقیم و عمده در روبیکا: ${RUBIKA_ORDER_HANDLE} (${STORE.rubikaOrder})`,
    `• کانال روبیکا: ${STORE.rubika} | غرفه رسمی باسلام: ${STORE.basalam}`,
    "• پیک موتوری و خرید حضوری تبریز: مراجعه حضوری در ساعات کاری بازار سرپوشیده تبریز یا ارسال با پیک موتوری داخل تبریز با هماهنگی تلفنی",
    "• ارسال پستی سراسر ایران: ارسال از روز اول کاری با پست پیشتاز یا سفارشی (خرید امن باسلام یا سفارش مستقیم با کد پیگیری EL-XXXX)",
    `• موجودی آماده تحویل حجره: ${fa(inStock.length)} مدل در ${fa(categories.length)} دسته (${bazaarCatSummary}) — شامل ${fa(bigCount)} مدل سایز بزرگ تا {MAX} و ${fa(vidCount)} مدل با ویدیوی واقعی${minP ? ` (شروع قیمت از ${fa(minP)} تومان)` : ""}`,
    `• صفحه رسمی حجره بازار تبریز: ${pageUrl}`,
  ].join("\n");
  const bazaarDirectLinks = [
    ...price.pricePages(ctx)
      .filter((x) => !x.cat || (x.cat === "pants" && ["1m", "1500k"].includes(x.slug)))
      .map((x) => `<a href="${ctx.BASE}${price.pricePath(ctx, x)}">${price.priceTitle(x)}</a>`),
    ...col.colorPages(ctx)
      .filter((x) => (x.cat === "tshirt" && x.g === "یشمی") || (x.cat === "pants" && x.g === "سرمه‌ای") || (x.cat === "polo" && x.g === "مشکی"))
      .map((x) => `<a href="${ctx.BASE}${col.colorPath(ctx, x.cat, x.g)}">${col.colorTitle(x.cat, x.g)}</a>`),
    ...["/c/sweatshirt/fleece/", "/c/polo/english-collar/", "/size/weight/85/"]
      .filter((route) => isHubRouteLive(ctx, route))
      .map((route) => {
        const lbl = route === "/c/sweatshirt/fleece/"
          ? "هودی و دورس توکرک"
          : route === "/c/polo/english-collar/"
            ? "پولوشرت یقه انگلیسی"
            : "راهنمای سایز وزن ۸۵ کیلو";
        return `<a href="${ctx.BASE}${route}">${lbl}</a>`;
      }),
  ];
  const qa = [
    ["آدرس دقیق فروشگاه المارت در بازار تبریز کجاست و خرید حضوری دارد؟", `نشانی حجره المارت: ${STORE.address}. می‌توانید در ساعات کاری بازار سرپوشیده تبریز حضوری تشریف بیاورید، جنس پارچه را از نزدیک ببینید و سایز را امتحان کنید.`],
    ["ارسال در شهر تبریز و بقیه شهرها چطور انجام می‌شود؟", "برای سفارش‌های داخل شهر تبریز ارسال با پیک موتوری با هماهنگی تلفنی یا پیامکی انجام می‌شود؛ سفارش‌های سایر شهرهای ایران از روز اول کاری با پست پیشتاز یا سفارشی ارسال می‌شوند."],
    ["آیا در خرید حضوری و آنلاین پوشاک سایز بزرگ هم دارید؟", "بله؛ پوشاک مردانه المارت شامل تیشرت تا {MAX:tshirt}، شلوار اسلش تا {MAX:pants} و هودی و دورس تا {MAX:sweat} به‌صورت حضوری در بازار تبریز و آنلاین عرضه می‌شود."],
  ];
  return layout(ctx, {
    path: "/tabriz-bazaar/",
    title: `فروشگاه و تولیدی لباس مردانه در تبریز | بازار سرپوشیده | ${STORE.name}`,
    desc: `فروشگاه و تولیدی لباس مردانه ${STORE.name} در بازار سرپوشیده تبریز: تیشرت، شلوار اسلش، هودی و سایز بزرگ؛ نشانی و تلفن غرفه، خرید حضوری، پیک در تبریز و ارسال به سراسر ایران.`,
    schema: [crumbSchema(ctx, items), faqSchema(qa), ...(prods.length ? [itemList(ctx, prods, { name: "مدل‌های پرفروش حجره المارت در بازار سرپوشیده تبریز", path: "/tabriz-bazaar/" })] : [])],
    body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>فروشگاه لباس مردانه در تبریز؛ از دل بازار سرپوشیده</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>نشانی حجره، ساعات پاسخ‌گویی، پیک تبریز و سفارش مستقیم المارت</span></div>
<p><b>${STORE.name}</b> با <b>${fa(STORE.years)} سال سابقه خانوادگی</b> در <b>${esc(STORE.address)}</b> (مستقل از فروشگاه‌های همنام در سایر شهرها) هم‌اکنون <b>${fa(inStock.length)} مدل</b> پوشاک مردانه و سایز بزرگ تا {MAX} (${fa(bigCount)} مدل سایز بزرگ) را${minP ? ` از <b class="num">${fa(minP)}</b> تومان` : ""}${maxDisc ? ` و تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی حجره</b>` : ""}${rv ? ` با امتیاز <b class="num">${fa0(rv.average)} از ۵</b> (${fa(rv.count)} نظر خریدار در باسلام)` : ""} عرضه می‌کند. مراجعه حضوری و پاسخ‌گویی تلفنی در <b>ساعات کاری بازار سرپوشیده تبریز</b>، ارسال داخل تبریز با <b>پیک موتوری</b> و ارسال سراسری با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> از <b>روز اول کاری</b> انجام می‌شود.</p>
<div class="qans-pills"><a class="qans-pill" href="#bazaar-assortment">موجودی فعال حجره (${fa(inStock.length)} مدل) ↓</a><a class="qans-pill" href="#bazaar-pickup">مسیر راسته بازار و پیک فوری ↓</a><a class="qans-pill" href="#bazaar-ways">ساعات پاسخ‌گویی و روش سفارش ↓</a><a class="qans-pill" href="#bazaar-hot">پرفروش‌های هفته تبریز ↓</a><button type="button" class="qans-pill" data-copy-tpl="copy-list-tabriz-bazaar">کپی آدرس حجره، تلفن و شرایط پیک تبریز و پست (تلگرام و روبیکا)</button><a class="qans-pill" href="${ctx.BASE}/big-size/tabriz/">سایز بزرگ در تبریز</a><a class="qans-pill" href="${ctx.BASE}/wholesale/">پخش عمده</a>${hasOffers(ctx) ? `<a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/shoes/white/">کفش اسپرت سفید</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/black/">کفش اسپرت مشکی</a><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-list-tabriz-bazaar">${esc(copyBazaarText)}</template>
</header>
<section class="sec-sm" style="padding-top:8px"><div class="wrap prose">
<p>المارت کاری خانوادگی است؛ غرفه‌ای که امروز اداره می‌کنیم ${fa(STORE.years)} سال است در بازار سرپوشیده تبریز فعالیت دارد. این کار را از پدرمان به ارث برده‌ایم و راه او را ادامه می‌دهیم.</p>
<h2>چرا از بازار تبریز بخریم</h2>
<ul>
<li><b>انتخاب با تجربه بازار:</b> جنس بازاری با قیمت منصفانه و بدون واسطه.</li>
<li><b>عکس واقعی و اندازه دقیق:</b> هر کالا را پیش از ارسال بررسی و ابعاد سانتی‌متری را ثبت می‌کنیم.</li>
<li><b>ارسال از روز اول کاری:</b> سفارش‌ها با بسته‌بندی ایمن به سراسر ایران فرستاده می‌شوند.</li>
<li><b>سایز بزرگ واقعی:</b> لباس برای آقایانی که پیدا کردن سایز مناسب برایشان آسان نیست؛ از تیشرت و شلوار تا ${hotShoes ? `<a href="${pUrl(ctx, hotShoes)}">کفش اسپرت سه‌خط دوردوخت</a>` : "کفش اسپرت"} و ${warmPants ? `<a href="${pUrl(ctx, warmPants)}">شلوار گرم داخل کرکی</a>` : "لباس زمستانی"}.</li>
</ul>
<h2 id="bazaar-assortment">خلاصه دسته‌بندی موجودی فعال حجره بازار سرپوشیده تبریز</h2>
<p>هم‌اکنون <b>${fa(inStock.length)} مدل آماده تحویل</b> (شامل <b>${fa(bigCount)} مدل سایز بزرگ</b> تا {MAX} و <b>${fa(vidCount)} مدل دارای ویدیوی واقعی حجره</b>) در ${fa(categories.length)} دسته روی قفسه‌های حجره المارت در بازار تبریز آماده تحویل حضوری یا ارسال فوری هستند:</p>
<div class="tbl-scroll"><table><thead><tr><th>دسته‌بندی</th><th>مدل آماده تحویل</th><th>پوشش سایز بزرگ</th><th>ویدیوی واقعی حجره</th><th>بازه قیمت روز</th></tr></thead><tbody>${bazaarCatStats.map((s) => `<tr><td style="text-align:start;font-weight:700"><a href="${ctx.BASE}/c/${s.c.slug}/">${esc(s.c.name)}</a></td><td class="num">${fa(s.list.length)} مدل</td><td>${s.bigText}</td><td>${s.vidText}</td><td class="num">${s.priceSpan}</td></tr>`).join("")}<tr><th style="text-align:start">مجموع موجودی فعال حجره</th><th class="num">${fa(inStock.length)} مدل آماده تحویل</th><th>${fa(bigCount)} مدل سایز بزرگ تا {MAX}</th><th>${fa(vidCount)} مدل دارای ویدیو</th><th class="num">شروع از ${fa(minP)} تومان</th></tr></tbody></table></div>
<h2 id="bazaar-ways">جدول ساعت پاسخ‌گویی و راه‌های سفارش حضوری، پیک تبریز، شهرستان و عمده</h2>
<div class="tbl-scroll"><table><thead><tr><th>روش خرید</th><th>ساعات پاسخ‌گویی</th><th>راه ثبت سفارش و هماهنگی</th><th>زمان تحویل / ارسال</th></tr></thead><tbody>
<tr><td style="text-align:start;white-space:normal"><b>مراجعه حضوری در بازار تبریز</b></td><td style="text-align:start;white-space:normal">در ساعات کاری بازار سرپوشیده تبریز</td><td style="text-align:start;white-space:normal">${esc(STORE.address)} (بررسی جنس پارچه و پرو سایز)</td><td style="text-align:start;white-space:normal">تحویل فوری در حجره</td></tr>
<tr><td style="text-align:start;white-space:normal"><b>پیک موتوری داخل شهر تبریز</b></td><td style="text-align:start;white-space:normal">هماهنگی در ساعات کاری بازار تبریز</td><td style="text-align:start;white-space:normal">تماس یا پیامک (${STORE.phones.map((p) => `<a href="tel:${p}" class="num">${fa0(p)}</a>`).join(" · ")}) یا پیام در روبیکا (<a href="${STORE.rubikaOrder}" target="_blank" rel="noopener"><bdi dir="ltr">${RUBIKA_ORDER_HANDLE}</bdi></a>) با کد <bdi dir="ltr">EL-XXXX</bdi></td><td style="text-align:start;white-space:normal">ارسال با پیک موتوری تبریز پس از هماهنگی</td></tr>
<tr><td style="text-align:start;white-space:normal"><b>ارسال پستی به سراسر ایران</b></td><td style="text-align:start;white-space:normal">ثبت آنلاین شبانه‌روزی · پاسخ تلفنی در ساعات کاری بازار</td><td style="text-align:start;white-space:normal"><a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه المارت در باسلام</a> یا ثبت «سفارش مستقیم» در صفحه کالا با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi></td><td style="text-align:start;white-space:normal">ارسال از روز اول کاری با پست پیشتاز یا سفارشی</td></tr>
<tr><td style="text-align:start;white-space:normal"><b>خرید و استعلام عمده همکاران</b></td><td style="text-align:start;white-space:normal">ثبت پیام شبانه‌روزی · اعلام قیمت در ساعات کاری بازار</td><td style="text-align:start;white-space:normal"><a href="${ctx.BASE}/wholesale/">صفحه پخش عمده المارت</a>، شماره <a href="tel:${STORE.phones[1]}" class="num">${fa0(STORE.phones[1])}</a> یا روبیکا (<bdi dir="ltr">${RUBIKA_ORDER_HANDLE}</bdi>)</td><td style="text-align:start;white-space:normal">تأمین و ارسال مستقیم از تولیدی و حجره بازار تبریز</td></tr>
</tbody></table></div>
<h2 id="bazaar-pickup">راهنمای مسیر راسته بازار تبریز (روبروی بانک سپه) و تحویل پیک فوری تبریز</h2>
<ul>
<li><b>مراجعه حضوری و تحویل فوری در حجره:</b> نشانی دقیق حجره المارت <b>${esc(STORE.address)}</b> است. در ساعات کاری بازار سرپوشیده تبریز می‌توانید مستقیم به راسته بازار، روبروی بانک سپه بیایید، ضخامت و جنس پارچه را از نزدیک لمس کنید، سایز را (تا {MAX}) امتحان کنید و خریدتان را همان لحظه تحویل بگیرید.</li>
<li><b>ارسال سریع با پیک موتوری داخل تبریز:</b> اگر داخل شهر تبریز هستید و زمان مراجعه حضوری ندارید، در صفحه کالا سایز و رنگ را انتخاب و روی «سفارش تلفنی / پیامکی» بزنید تا کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> دریافت کنید؛ سپس کد را در ساعات کاری بازار از طریق شماره تماس (${STORE.phones.map((p) => `<a href="tel:${p}" class="num">${fa0(p)}</a>`).join(" یا ")}) یا روبیکا (<a href="${STORE.rubikaOrder}" target="_blank" rel="noopener"><bdi dir="ltr">${RUBIKA_ORDER_HANDLE}</bdi></a>) بفرستید تا موجودی حجره چک و بسته با پیک موتوری فوری ارسال شود.</li>
</ul>
<h2>نشانی غرفه المارت در بازار تبریز</h2>
<p>${esc(STORE.address)}</p>
<p><a class="btn btn-ink" href="https://neshan.org/maps/@38.0805,46.2940,17z" target="_blank" rel="noopener">مسیریابی نشان</a> <a class="btn btn-ghost" href="https://balad.ir/location?latitude=38.0805&longitude=46.2940&zoom=17" target="_blank" rel="noopener">مسیریابی بلد</a> <a class="btn btn-ghost" href="https://www.google.com/maps/search/?api=1&query=38.0805,46.2940" target="_blank" rel="noopener">نقشه گوگل</a> <button type="button" class="btn btn-ghost" data-copy-tpl="copy-list-tabriz-bazaar">کپی آدرس حجره، تلفن و شرایط ارسال (تلگرام و روبیکا)</button></p>
<p>تماس با غرفه: ${STORE.phones.map((p) => `<a href="tel:${p}" class="num">${fa0(p)}</a>`).join(" · ")} · روبیکا سفارش مستقیم: <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener"><bdi dir="ltr">${RUBIKA_ORDER_HANDLE}</bdi></a></p>
<p><a href="${STORE.rubika}" target="_blank" rel="noopener">کانال روبیکا المارت</a> · <a href="${STORE.telegram}" target="_blank" rel="noopener">کانال تلگرام المارت</a> · <a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه المارت در باسلام</a></p>
${bazaarDirectLinks.length ? `<p class="note-sm"><b>خرید مستقیم با قیمت تولیدی بازار تبریز:</b> ${bazaarDirectLinks.join(" · ")}.</p>` : ""}
<p><a class="btn btn-ink" href="${ctx.BASE}/shop/">دیدن همه محصولات</a> <a class="btn btn-ghost" href="${ctx.BASE}/about/">داستان المارت</a> <a class="btn btn-ghost" href="${ctx.BASE}/size-guide/">سایزیاب و جدول سایز</a> <a class="btn btn-ghost" href="${ctx.BASE}/big-size/tabriz/">لباس سایز بزرگ مردانه در تبریز</a> <a class="btn btn-ghost" href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a> <a class="btn btn-ghost" href="${ctx.BASE}/contact/">تماس با ما</a></p>
</div></section>
<section class="sec-sm"><div class="wrap"><div class="sec-head"><h2>دسته‌بندی‌های موجود</h2></div><div class="grid">${categories.map(([, c]) => `<a class="btn btn-ghost" href="${ctx.BASE}/c/${c.slug}/">${esc(c.name)}</a>`).join("")}</div></div></section>
${prods.length ? `<section class="sec-sm" id="bazaar-hot"><div class="wrap"><div class="sec-head"><h2>پرفروش‌های هفته و مدل‌های منتخب حجره تبریز</h2><a class="link" href="${ctx.BASE}/shop/">مشاهده همه ${fa(inStock.length)} مدل</a></div><div class="grid">${prods.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>` : ""}
<section class="sec-sm bg-cream"><div class="wrap faq"><h2>سوالات خرید حضوری و ارسال در تبریز</h2>${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`,
  });
}

const FAQ_FULL = [
  ["المارت (ELLMARRT) کجاست و آیا با فروشگاه‌های همنام در شهرهای دیگر ارتباطی دارد؟", `${STORE.full} با دامنه رسمی ellmarrt.ir یک کسب‌وکار خانوادگی با {YEARS} سال سابقه در ${STORE.bazaar} به نشانی ${STORE.address} است. این مجموعه کاملاً مستقل عمل می‌کند و هیچ شعبه یا وابستگی به فروشگاه‌ها و سایت‌های همنام در تهران یا سایر شهرها ندارد.`],
  ["چطور سفارش بدهم؟", "در صفحه محصول رنگ و سایز را انتخاب کنید و روی «افزودن به سبد خرید» بزنید؛ سپس با تکمیل مشخصات گیرنده و انتخاب روش ارسال، پیش‌فاکتور رسمی با کد پیگیری EL-XXXX صادر می‌شود. همچنین می‌توانید با زدن «خرید امن از غرفه المارت در باسلام» خرید آنلاین را در باسلام تکمیل کنید."],
  ["سفارش تلفنی یا پیامکی چطور است؟", "اگر نمی‌خواهید از باسلام بخرید، در صفحه محصول سایز و رنگ را انتخاب کنید و «سفارش تلفنی / پیامکی» را بزنید. یک کد پیگیری مثل EL-4K2Q می‌گیرید و متن سفارش آماده می‌شود؛ آن را پیامک کنید، با شماره‌های المارت تماس بگیرید یا در روبیکا پیام بدهید و کد را بگویید. پرداخت و ارسال همان‌جا با شما هماهنگ می‌شود."],
  ["چرا پرداخت در باسلام انجام می‌شود؟", "باسلام بازار آنلاین معتبر ایرانی است؛ پرداخت شما تا زمان دریافت کالا نزد باسلام امن می‌ماند و از ضمانت بازگشت وجه باسلام بهره‌مند می‌شوید."],
  ["هزینه و زمان ارسال چقدر است؟", "ارسال از روز اول کاری بعد از تأیید سفارش با پست پیشتاز یا سفارشی انجام می‌شود (۲ تا ۵ روز کاری زمان پست) و هزینه دقیق بر اساس وزن و مقصد پیش از نهایی‌سازی در پیش‌فاکتور یا صفحه باسلام اعلام می‌شود. در تبریز پیک موتوری و تحویل حضوری نیز فعال است."],
  ["اگر سایز اندازه نبود چه کنم؟", "تمامی سفارش‌ها مشمول ضمانت ۷ روزه تعویض سایز و بازگشت کالا (مطابق ماده ۳۷ قانون تجارت الکترونیکی) هستند. در صورت استفاده‌نشدن و سلامت برچسب و بسته‌بندی، با کد پیگیری EL-XXXX از طریق صفحه تماس با ما یا فرم ثبت شکایت و مرجوعی اقدام کنید تا تعویض یا بازگشت وجه (حداکثر ظرف ۷۲ ساعت کاری پس از تأیید) انجام شود."],
  ["پوشاک سایز بزرگ مردانه المارت در چه سایزهایی تولید و عرضه می‌شود؟", "قواره سایز بزرگ المارت با الگوی استاندارد برای آقایان درشت‌اندام طراحی می‌شود و شامل تیشرت تا {MAX:tshirt}، شلوار اسلش و راحتی تا {MAX:pants} و هودی و دورس تا {MAX:sweat} است. برای تطبیق دقیق با قد و وزن خود، جدول سانتی‌متری هر مدل را در صفحه همان محصول بررسی کنید."],
  ["آیا رنگ‌ها با عکس یکی است؟", "بعضی تصاویر اصلی بازسازی استودیویی هستند و رنگ ممکن است با توجه به نور و نمایشگر متفاوت دیده شود. عکس‌های واقعی غرفه را نیز در صفحه محصول ببینید."],
  ["خرید عمده دارید؟", `بله؛ ${STORE.full} علاوه بر فروش تکی، سفارش عمده برای مغازه‌ها و فروشندگان سراسر کشور نیز می‌پذیرد. برای استعلام قیمت عمده به صفحه خرید عمده المارت سر بزنید یا کد کالا، رنگ، سایز و تعداد را از طریق شماره‌های ${STORE.phones.map(fa0).join(" و ")} یا پیام‌رسان روبیکا (${RUBIKA_ORDER_HANDLE}) بفرستید.`],
];

function faq(ctx) {
  const { BASE } = ctx;
  const items = [["/", "خانه"], ["/faq/", "ارسال و سوالات متداول"]];
  const renderAns = (a) => a.replace("صفحه خرید عمده المارت", `<a class="link" href="${BASE}/wholesale/">صفحه خرید عمده المارت</a>`);
  const pageUrl = `${ctx.SITE_URL}/faq/`;
  const copyFaqText = fillSizes(ctx, [
    `ℹ️ خلاصه خرید، ارسال و راه‌های ارتباطی ${STORE.full} (${STORE.latin}):`,
    `• معرفی رسمی: ${STORE.full} با {YEARS} سال سابقه در ${STORE.bazaar} (${STORE.address}) — مستقل از فروشگاه‌های همنام در سایر شهرها`,
    "• خرید آنلاین امن: پرداخت و ضمانت بازگشت وجه از طریق غرفه رسمی المارت در باسلام",
    `• سفارش مستقیم (تلفن، پیامک و روبیکا): دریافت کد پیگیری EL-XXXX و هماهنگی با ${STORE.phones.map(fa0).join(" / ")} یا ${RUBIKA_ORDER_HANDLE}`,
    "• زمان ارسال: ارسال روز اول کاری به سراسر ایران با پست پیشتاز/سفارشی و پیک موتوری در تبریز",
    "• سایزبندی واقعی: پوشاک مردانه و سایز بزرگ تا {MAX} (همراه با سایزیاب آنلاین و جدول سانتی‌متری)",
    `• مشاهده سوالات متداول: ${pageUrl}`,
  ].join("\n"));
  const shareTxt = fillSizes(ctx, `راهنمای خرید، ارسال روز اول از بازار تبریز، سفارش مستقیم EL-XXXX و سوالات متداول ${STORE.name} (تا {MAX}):`);
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
  return layout(ctx, {
    path: "/faq/",
    title: "ارسال، پرداخت و سوالات متداول",
    desc: "پاسخ سوالات پرتکرار درباره خرید از المارت: نحوه سفارش، پرداخت امن با باسلام، زمان و روش ارسال، انتخاب سایز و خرید عمده پوشاک مردانه.",
    schema: [crumbSchema(ctx, items), faqSchema(FAQ_FULL)],
    body: `${crumbs(ctx, items)}<header class="wrap phead"><h1>ارسال و سوالات متداول</h1>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>معرفی رسمی المارت تبریز، روش خرید امن و شرایط ارسال و سایز</span></div>
<p><b>${STORE.name} (<bdi dir="ltr">${STORE.latin}</bdi>)</b> با دامنه رسمی <bdi dir="ltr">ellmarrt.ir</bdi>، ${STORE.full} با <b>{YEARS} سال سابقه خانوادگی</b> در ${STORE.bazaar} (${esc(STORE.address)}) است و مستقل از فروشگاه‌های همنام در سایر شهرها فعالیت می‌کند. پوشاک مردانه و سایز بزرگ تا <b>{MAX}</b> را می‌توانید هم از <a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه المارت در باسلام</a> با ضمانت خرید و هم با سفارش مستقیم (تلفن <b class="num">${STORE.phones.map(fa0).join(" و ")}</b>، پیامک و روبیکا <bdi dir="ltr">${RUBIKA_ORDER_HANDLE}</bdi>) با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> سفارش دهید؛ ارسال به سراسر ایران از <b>روز اول کاری</b> و در تبریز با <b>پیک موتوری</b> انجام می‌شود.</p>
<div class="qans-pills"><a class="qans-pill" href="#faq-list">${fa(FAQ_FULL.length)} پرسش پرتکرار خریداران ↓</a><button type="button" class="qans-pill" data-copy-tpl="copy-trust-faq">کپی خلاصه خرید، ارسال و راه‌های ارتباطی (تلگرام و روبیکا)</button><a class="qans-pill" href="${BASE}/shipping-returns/">ارسال و تعویض سایز</a><a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a><a class="qans-pill" href="${BASE}/big-size/">سایز بزرگ تا {MAX}</a><a class="qans-pill" href="${BASE}/tabriz-bazaar/">حجره بازار تبریز</a><a class="qans-pill" href="${BASE}/wholesale/">خرید عمده</a><a class="qans-pill" href="${BASE}/contact/">تماس با ما</a><a class="qans-pill" href="${BASE}/about/">داستان المارت</a><a class="qans-pill" href="${BASE}/shop/">فروشگاه کامل</a><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-trust-faq">${esc(copyFaqText)}</template>
</header>
<section class="sec-sm" id="faq-list"><div class="wrap faq">${FAQ_FULL.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${q}</summary><p>${renderAns(a)}</p></details>`).join("")}</div></section>`,
  });
}

const plainFromHtml = (s) => String(s || "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/\s+/g, " ")
  .trim();

function guideQans(ctx, { slug, head, body, pills, share }) {
  const pageUrl = `${ctx.SITE_URL}/guide/${slug}/`;
  const shareDone = fillSizes(ctx, share);
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareDone)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareDone} ${pageUrl}`)}`;
  const copyTplId = `copy-guide-${slug}`;
  const gObj = guides.find((x) => x.slug === slug);
  const gTitle = fillSizes(ctx, gObj ? gObj.title : head);
  const cleanHead = plainFromHtml(fillSizes(ctx, head));
  const cleanBody = plainFromHtml(fillSizes(ctx, body));
  const copyGuideText = fillSizes(ctx, [
    `📘 ${gTitle} — ${STORE.name} (${STORE.bazaar})`,
    `• نکته کلیدی: ${cleanHead}`,
    `• خلاصه انتخاب سایز و قیمت روز: ${cleanBody}`,
    `• ارسال روز اول کاری از ${STORE.bazaar} به سراسر ایران و پیک فوری تبریز`,
    `• مطالعه راهنما و مشاهده مدل‌ها:\n${pageUrl}`,
  ].join("\n"));
  return `<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>${head}</span></div><p>${body}</p><div class="qans-pills">${pills}<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی خلاصه راهنما برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="${copyTplId}">${esc(copyGuideText)}</template>`;
}

function guideModelTable(ctx, { id, heading, col2 = "جنس و ویژگی", specs, note }) {
  const rowsHtml = specs.map(([pid, roleNote, detail]) => {
    const item = ctx.products.find((x) => x.id === pid && x.inStock);
    if (!item) return "";
    const dp = discountPct(item);
    const szCell = compactLiveSizes(item);
    const isRtlSize = /[\u0600-\u06FF]/.test(szCell);
    const vdur = item.video && item.video.url && item.video.duration ? Math.max(1, Math.round(item.video.duration)) : 0;
    const vidBtn = item.video && item.video.url
      ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${item.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(item)}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
      : "";
    return `<tr><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, item)}">${esc(short(item))}</a>${roleNote ? `<small class="tbl-sub">${esc(roleNote)}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(detail || item.material || "مشخصات در صفحه کالا")}</td><td${isRtlSize ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szCell)}</td><td style="white-space:normal">${pillarDimCell(item)}</td><td>${dp ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(item.oldPrice - item.price)} تومان سود</small>` : `<span class="tbl-nodisc">قیمت مستقیم</span>`}</td><td><b class="num">${fa(item.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(item.oldPrice)}</s></small>` : ""}</td></tr>`;
  }).filter(Boolean).join("");
  if (!rowsHtml) return "";
  return `<h2 id="${id}">${heading}</h2><div class="tbl-scroll"><table><thead><tr><th>مدل و کاربرد</th><th>${col2}</th><th>سایز موجود</th><th>ابعاد ثبت‌شده / الگو</th><th>تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>${note ? `<p class="note-sm">${note}</p>` : ""}`;
}

function yaldaShippingSteps(ctx, postDetail) {
  return `<div class="order-steps" role="region" aria-label="مهلت ارسال پستی شهرستان و پیک فوری تبریز">
  <div class="order-step"><i>۱</i><div><b>مهلت ارسال پستی شهرستان‌ها</b><span>${postDetail}</span></div></div>
  <div class="order-step"><i>۲</i><div><b>پیک موتوری فوری و خرید حضوری تبریز</b><span>هماهنگی تلفنی ارسال با پیک در شهر تبریز یا مراجعه حضوری به <a href="${ctx.BASE}/tabriz-bazaar/">حجره بازار سرپوشیده تبریز</a> (${esc(STORE.address)}).</span></div></div>
  <div class="order-step"><i>۳</i><div><b>خرید امن باسلام یا مستقیم با کد <bdi dir="ltr">EL-XXXX</bdi></b><span>پرداخت امن در باسلام یا ثبت تلفنی و پیامکی (<span class="num">${STORE.phones.map(fa0).join(" و ")}</span>) و روبیکا (<bdi dir="ltr">@aliegbal</bdi>) همراه با کنترل سایز و دوخت پیش از ارسال.</span></div></div>
</div>`;
}

const guides = [
  {
    slug: "slash-pants",
    date: "2026-10-18",
    updated: "2026-12-08",
    title: "راهنمای خرید شلوار اسلش مردانه؛ جنس، مدل و سایز",
    desc: "شلوار اسلش مردانه چه جنسی بخریم؟ تفاوت کتان کشی، اسپان و تمام‌نخ، مدل‌های بغل‌نوار، کارگو، بگ و مچی، و انتخاب سایز درست تا {MAX:pants}.",
    cats: ["pants"],
    faq: [
      ["شلوار اسلش کتان کشی برای بیرون بهتر است یا اسپان؟", "برای استفاده روزمره بیرون، محیط کار نیمه‌رسمی و سفر، کتان کشی (بنگال) خوش‌فرم‌تر روی پا می‌ایستد. اسپان نرم‌تر و سبک‌تر است و برای خانه، ورزش و رانندگی طولانی راحت‌تر است."],
      ["شلوار اسلش شسته شده چه مزیتی دارد؟", "شلوار اسلش شسته‌شده یک بار بعد از دوخت شسته شده است؛ به همین دلیل بعد از اولین شستشو در خانه آب نمی‌رود و فرمش ثابت می‌ماند."],
      ["برای شلوار اسلش سایز بزرگ بین دو سایز کدام را برداریم؟", "اگر پارچه کتان کشی است سایز کوچک‌تر فرم مرتب‌تری می‌دهد، اما در مدل‌های اسپان یا اگر راحتی ران و شکم اولویت دارد، سایز بزرگ‌تر انتخاب امن‌تری است."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasCuffed = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "cuffed");
      const pantsAll = ctx.products.filter((x) => x.inStock && x.cat === "pants");
      const minP = pantsAll.length ? Math.min(...pantsAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "slash-pants",
        head: "کدام جنس و مدل شلوار اسلش برای نیاز شما بهتر است؟",
        body: `برای بیرون و ظاهر مرتب، <b>مازراتی دبل</b> (${a(68948864, "مدل کمرکش تا 3XL")}) و <b>کتان کشی</b> (${a(68414794, "اسپرت Sportive")}، ${a(65848769, "جیب پشت زیپ‌دار")}، ${a(65848172, "راسته نایک")} یا ${a(42719795, "پنبه جیب زیپ‌دار")})؛ برای خانه، ورزش و رانندگی طولانی <b>اسپان، تمام‌نخ و پیژامه</b> (${a(36854712, "اسپان دمپا ساده")}، ${a(39349528, "نخی راحتی")} و ${a(65850316, "پیژامه تترون چهارخانه")})؛ و برای هوای سرد ${a(69808106, "شلوار گرم داخل کرکی طرح نایک")} بهترین گزینه‌اند. هم‌اکنون <b>${fa(pantsAll.length)} مدل</b> شلوار مردانه از <b class="num">${fa(minP)}</b> تومان تا سایز <b>{MAX:pants}</b> موجود است.`,
        pills: `<a class="qans-pill" href="#slash-pants-compare">جدول مقایسه ۸ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/pants/drawstring/">شلوار کمرکش و بنددار</a><a class="qans-pill" href="${ctx.BASE}/c/pants/under-2m/">شلوار زیر ۲ میلیون</a><a class="qans-pill" href="${ctx.BASE}/c/pants/gray/">شلوار طوسی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/jade/">شلوار یشمی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/stem-green/">شلوار سبز ساقه‌ای</a><a class="qans-pill" href="${ctx.BASE}/size/pants/">جدول سایز شلوار</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/white/">ست با کتانی سفید</a>`,
        share: `راهنمای خرید شلوار اسلش مردانه المارت (${fa(pantsAll.length)} مدل از ${fa(minP)} تومان تا {MAX:pants}):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "slash-pants-compare",
        heading: "جدول مقایسه مدل‌های موجود شلوار اسلش، کتان، کارگو و راحتی مردانه",
        col2: "جنس پارچه و مدل دمپا",
        specs: [
          [68948864, "بیرون، محل کار و مهمانی", "مازراتی دبل کم‌چروک · کمرکش بنددار"],
          [68414794, "بیرون و استفاده روزمره", "کتان کشی اسپرت · دکمه‌دار و کمرکش"],
          [54126455, "کارگو دمپاکش و پیاده‌روی", "کتان کشی شش‌جیب · دمپا کش"],
          [69805513, "جاگر سایز بزرگ 3XL و 4XL", "کتان اعلا ۵ جیب · دمپاکش"],
          [54125344, "سایز بزرگ واقعی بیرون", "کتان کشی خوش‌فرم · دمپا راسته"],
          [53762676, "استایل آزاد و خیابانی", "کتان کشی قواره بگ · بغل‌نوار سه‌خط"],
          [36854712, "خانه، ورزش و رانندگی", "اسپان نخی نرم · دمپا ساده"],
          [50436324, "پیاده‌روی و سفر طولانی", "تمام‌نخ سبک و تنفس‌پذیر"],
        ],
      });
      return `<p>شلوار اسلش پرکاربردترین شلوار کمد هر مرد است؛ از پیاده‌روی و سفر تا دورهمی و محیط کار نیمه‌رسمی. اما «اسلش» اسم یک مدل نیست و ده‌ها جنس و برش دارد. در این راهنما، با تجربه چند دهه فروش در بازار تبریز، می‌گوییم چه بخرید.</p>
${qBox}
${compareTbl}
<h2>۱. جنس: کتان کشی، اسپان یا تمام‌نخ؟</h2>
<ul><li><b>کتان کشی (بنگال):</b> خوش‌فرم‌ترین انتخاب؛ چروک کمتری می‌گیرد، روی تن می‌ایستد و برای بیرون رفتن شیک‌تر است (${a(65848769, "کتان کشی گلدوزی جیب‌پشت زیپ‌دار")} و ${a(65848172, "اسلش کتان راسته نایک")}).</li><li><b>اسپان نخی:</b> نرم و گرم‌تر؛ عالی برای خانه، ورزش و رانندگی طولانی (${a(36854712, "شلوار اسپان دمپا ساده")}).</li><li><b>تمام‌نخ، خانگی و داخل کرکی:</b> نخی برای پیاده‌روی (${a(39349528, "شلوار نخی راحتی مردانه")})، برای خانه (${a(65850316, "پیژامه تترون چهارخانه تولید المارت")} و ${a(70924612, "شلوار راحتی خشتک‌دار دمپا آزاد")}) و مدل‌های گرم زمستانی (${a(69808106, "شلوار گرم داخل کرکی طرح نایک")}، ${a(70925545, "شلوار پیژامه‌ای پشمی نخی گرم")} و ${a(70923642, "زیرشلواری بافت کرکی زمستانی")}) برای فصل سرد — جزئیات بیشتر در <a href="${ctx.BASE}/guide/mens-home-lounge-pants-pajama-guide/">راهنمای شلوار راحتی خانگی و پیژامه مردانه</a>.</li></ul>
<h2>۲. مدل: بغل‌نوار، کارگو، بگ یا مچی؟</h2>
<p><b>بغل‌نوار</b> ظاهر اسپرت و قد بلندتر می‌دهد. <b>کارگو شش جیب</b> کاربردی و ترند است. <b>بگ</b> (گشاد) برای استایل خیابانی است و <b>${hasCuffed ? `<a href="${ctx.BASE}/c/pants/cuffed/">مچی (دمپاکش و جاگر)</a>` : "مچی (دمپا کش)"}</b> با کتانی جلوه بهتری دارد؛ در بخش <a href="${ctx.BASE}/c/kids/slash/">شلوار اسلش پسرانه</a> و <a href="${ctx.BASE}/c/kids/under-1m/">پسرانه زیر ۱ میلیون</a> هم مدل‌هایی مانند ${a(50020130, "اسلش پسرانه بغل‌نوار")}، ${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")}، ${a(58203944, "شلوار راحتی نخی")} و ${a(36616537, "شلوار اسلش کتان پسرانه")} موجود است.</p>
<h2>۳. سایز و قد</h2>
<p>برای سایزهای 2XL به بالا به قد شلوار هم دقت کنید؛ شلوارهای سایز بزرگ المارت ۱۰۵ تا ۱۱۰ سانتی‌متر قد دارند. اگر بین دو سایز هستید، برای مدل‌های کتان کشی سایز کوچک‌تر و برای اسپان سایز بزرگ‌تر را انتخاب کنید. <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> را امتحان کنید و برای مقایسه کامل جنس پارچه‌ها، <a href="${ctx.BASE}/guide/mazrati-vs-katan-slash-pants/">تفاوت شلوار مازراتی دبل، کتان کشی و اسلش اسپان</a> را هم ببینید.</p>
<div class="note">نکته بازاری: شلوار اسلش «شسته» (یک بار بعد از دوخت شسته‌شده) بعد از اولین شستشو در خانه آب نمی‌رود و فرمش ثابت می‌ماند.</div>`;
    },
  },
  {
    slug: "big-size-men",
    date: "2026-11-03",
    updated: "2026-12-08",
    seoTitle: "لباس مناسب مردان چاق و شکم‌دار | سایز بزرگ تا {MAX}",
    title: "لباس مناسب مردان چاق و شکم‌دار؛ راهنمای خرید لباس سایز بزرگ مردانه",
    desc: "آقایان چاق و شکم‌دار چه لباسی بپوشند؟ قواره، رنگ، یقه و جنس مناسب، شلوار کمرکش، لباس خواستگاری و مهمانی و انتخاب سایز 3XL تا {MAX} بر اساس وزن.",
    cats: ["tshirt", "pants"],
    faq: [
      ["آیا مردان شکم‌دار باید لباس یک یا دو سایز بزرگ‌تر بپوشند؟", "خیر؛ لباس بیش از حد گشاد بدن را حجیم‌تر نشان می‌دهد. درز سرشانه باید روی استخوان شانه بنشیند و قد تیشرت یا پولوشرت به اندازه کافی بلند باشد تا هنگام نشستن بالا نرود."],
      ["برای آقایان شکم‌دار چه شلواری راحت‌تر و مرتب‌تر است؟", "شلوار کمرکش و بنددار با فاق کافی راحت‌ترین گزینه است چون روی شکم فشار نمی‌آورد. دمپای ساده یا مچی متعادل هم از دمپای خیلی تنگ تناسب بهتری می‌سازد."],
      ["برای وزن ۱۱۰ تا ۱۳۰ کیلوگرم معمولاً چه سایزی مناسب است؟", "به عنوان نقطه شروع، وزن ۱۰۵ تا ۱۱۸ کیلو حدود سایز 4XL و ۱۱۸ تا ۱۳۲ کیلو حدود سایز 5XL است؛ همیشه عرض سینه و قد لباس را با جدول اندازه هر مدل مقایسه کنید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const bigAll = ctx.products.filter((x) => x.inStock && (isBig(x) || has3XLPlus(x)));
      const minBigP = bigAll.length ? Math.min(...bigAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "big-size-men",
        head: "۳ قانون اصلی خوش‌تیپی آقایان شکم‌دار و انتخاب سایز دقیق تا {MAX}",
        body: `راز مرتب دیده شدن برای آقایان درشت‌اندام در ۳ نکته است: لباس <b>اندازه سرشانه</b> (نه دو سایز گشادتر)، بالاتنه <b>تیره و قدبلند</b> (حدود ۸۰ سانت در 4XL مثل ${a(53718702, "تیشرت سایز بزرگ ۴XL و ۵XL")}) و شلوار <b>کمرکش فاق‌دار</b> (${a(68948864, "مازراتی دبل کمرکش")} یا ${a(54125344, "کتان کشی سایز بزرگ")}). هم‌اکنون <b>${fa(bigAll.length)} مدل</b> لباس سایز بزرگ 3XL تا <b>{MAX}</b> از <b class="num">${fa(minBigP)}</b> تومان در المارت آماده ارسال است.`,
        pills: `<a class="qans-pill" href="#big-size-men-compare">جدول مقایسه ۸ مدل سایز بزرگ ↓</a><a class="qans-pill" href="${ctx.BASE}/big-size/">همه سایز بزرگ تا {MAX}</a><a class="qans-pill" href="${ctx.BASE}/size/weight/">انتخاب سایز با وزن</a><a class="qans-pill" href="${ctx.BASE}/c/polo/english-collar/">پولوشرت یقه انگلیسی</a>`,
        share: `راهنمای لباس مناسب آقایان شکم‌دار و سایز بزرگ المارت (${fa(bigAll.length)} مدل 3XL تا {MAX} از ${fa(minBigP)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "big-size-men-compare",
        heading: "جدول مقایسه مدل‌های موجود مناسب آقایان شکم‌دار و سایز بزرگ (3XL تا {MAX})",
        col2: "جنس و مزیت قواره",
        specs: [
          [53718702, "تیشرت قدبلند سایز بزرگ", "نخ پنبه ۳۰ · قد ۸۱ تا ۸۴ سانت"],
          [68950017, "دورس آزاد پاییز و زمستان", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵"],
          [54125344, "شلوار بیرون تا {MAX:pants}", "کتان کشی راسته · کمر کشی راحت"],
          [69805513, "جاگر کتان ران آزاد", "کتان اعلا ۵ جیب · فاق ۳۳ تا ۳۵ سانت"],
          [50425812, "اسلش کشیده‌تر بغل‌نوار", "کتان کشی کنفی · کمر کشسانی تا ۶۰ سانت"],
          [68948864, "مرتب برای مهمانی و محل کار", "مازراتی دبل کمرکش · فاق ۳۳ تا ۳۶ سانت"],
          [42728145, "راحتی خانه و سفر", "اسپان نخی نرم · قد بلند سایز بزرگ"],
          [60467399, "یقه‌دار مرتب تا 3XL", "کبریتی یقه سفید · خط یقه عمودی"],
        ],
      });
      return `<p>بیشتر راهنماهای «لباس برای افراد چاق» برای خانم‌ها نوشته شده‌اند. این صفحه برای آقایانی است که شکم دارند یا درشت‌اندام‌اند و می‌خواهند لباس هم راحت باشد و هم مرتب نشان دهد؛ خلاصه چیزی که هر روز در حجره به مشتری‌ها می‌گوییم. برای ست کردن اسلش با تیشرت، هودی و کفش، <a href="${ctx.BASE}/guide/slash-pants-style/">این راهنما</a> را ببینید.</p>
${qBox}
${compareTbl}
<h2>۱. لباس اندازه، نه لباس گشاد</h2>
<p>اشتباه رایج این است که برای پوشاندن شکم، دو سایز بزرگ‌تر بخرند. لباس خیلی گشاد بدن را حجیم‌تر نشان می‌دهد. سرشانه لباس باید روی سرشانه شما بنشیند؛ اگر سرشانه پایین افتاده و آستین تا آرنج آمده، لباس بزرگ است. سایزی را بگیرید که شکم را بدون کشیدگی بپوشاند و دکمه یا پارچه روی شکم کش نیاید.</p>
<h2>۲. قد بالاتنه از عرض مهم‌تر است</h2>
<p>تیشرت یا پولوشرتی که کوتاه باشد، وقتی می‌نشینید بالا می‌رود و زیر شکم پیدا می‌شود. تیشرت سایز بزرگ خوب در 4XL قدی حدود ۸۰ سانتی‌متر دارد. قد هر مدل را در جدول اندازه صفحه محصول ببینید؛ مثلاً ${a(53718702, "تیشرت سایز بزرگ ۴XL و ۵XL")} برای همین قد بلندتر دوخته شده است.</p>
<h2>۳. رنگ و طرح</h2>
<ul><li><b>رنگ‌های تیره و یکدست</b> (مشکی، سرمه‌ای، طوسی تیره، یشمی) هیکل را جمع‌وجورتر نشان می‌دهند.</li><li>اگر رنگ روشن دوست دارید، آن را برای <b>شلوار یا لایه زیرین</b> بگذارید و بالاتنه بیرونی را تیره بپوشید؛ مثلاً سویشرت زیپ‌باز تیره روی تیشرت روشن، یک خط عمودی می‌سازد که بدن را باریک‌تر نشان می‌دهد.</li><li>طرح‌های ریز و راه‌راه باریک بهتر از چاپ‌های بزرگ وسط شکم‌اند.</li></ul>
<h2>۴. یقه</h2>
<p>یقه‌دار (پولوشرت و پیراهن یقه انگلیسی) نگاه را به صورت و شانه می‌برد و ظاهر را مرتب‌تر از یقه گرد نشان می‌دهد. یقه گرد خیلی تنگ گردن را کوتاه‌تر نشان می‌دهد؛ اگر تیشرت یقه گرد می‌پوشید، یقه نباید به گردن بچسبد. <a href="${ctx.BASE}/big-size/polo/">پولوشرت سایز بزرگ</a> را ببینید.</p>
<h2>۵. جنس پارچه</h2>
<p>پنبه ضخیم (نمره ۲۸ یا نخ ۳۰) روی بدن نمی‌چسبد و برجستگی‌ها را کمتر نشان می‌دهد. پارچه‌های خیلی نازک و براق هر چین را نشان می‌دهند. برای زمستان، دورس دو نخ و توکرک فرم خود را نگه می‌دارند و مثل کش روی شکم نمی‌نشینند.</p>
<h2>۶. شلوار: کمرکش و فاق بلندتر</h2>
<p>برای آقایان شکم‌دار، شلوار کمرکش و بنددار راحت‌ترین انتخاب است؛ کمر زیر شکم فشار نمی‌آورد و هنگام نشستن جابه‌جا نمی‌شود. شلوار باید فاق کافی داشته باشد تا کمر پایین نیفتد. دمپای خیلی تنگ پا را لاغرتر و بالاتنه را بزرگ‌تر نشان می‌دهد؛ دمپای ساده یا مچی متعادل بهتر است. ${a(54125344, "شلوار اسلش کتان کشی سایز بزرگ")}، ${a(68948864, "شلوار مازراتی دبل کمرکش")} و ${a(50425812, "شلوار بغل‌نوار سایز بزرگ")} برای همین ساخته شده‌اند.</p>
<h2>۷. برای مهمانی و خواستگاری</h2>
<p>یک ست ساده و مطمئن: پولوشرت یا پیراهن یقه‌دار تیره + شلوار کتان یا پارچه‌ای با رنگ روشن‌تر + کفش تمیز. پیراهن را بیرون بیندازید فقط اگر قدش تا روی جیب شلوار است؛ پیراهن کوتاه را داخل شلوار کنید و کمربند هم‌رنگ کفش ببندید.</p>
<h2>۸. برای زمستان</h2>
<p>هودی یا دورس را در سایز همیشگی بگیرید، نه بزرگ‌تر؛ برای لایه‌پوشی، سویشرت زیپ‌دار را باز بپوشید تا خط عمودی بسازد. ${a(63645940, "هودی مشکی ساده")} و ${a(58897534, "هودی دورس دو نخ ضخیم")} از سایزهای بزرگ‌تر هم دارند.</p>
<h2>سایز من چیست؟</h2>
<p>سایز را با وزن پیدا کنید: <a href="${ctx.BASE}/size/weight/100/">۱۰۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/110/">۱۱۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/120/">۱۲۰ کیلو</a>، <a href="${ctx.BASE}/size/weight/130/">۱۳۰ کیلو</a> یا <a href="${ctx.BASE}/size/weight/">جدول کامل وزن و سایز</a>. اگر شکم دارید و روی مرز دو سایز هستید، سایز بزرگ‌تر را ببینید و عرض سینه‌اش را با لباسی که اندازه‌تان است مقایسه کنید. برای اندازه‌گیری دقیق سانتی‌متری بالاتنه و پایین‌تنه و مقایسه اندازه واقعی مدل‌ها، <a href="${ctx.BASE}/guide/big-size-shirt-pants-size-guide/">راهنمای انتخاب سایز پیراهن، پولوشرت و شلوار سایز بزرگ</a> را ببینید.</p>
<p><a href="${ctx.BASE}/big-size/">کالکشن سایز بزرگ المارت</a>: تیشرت تا {MAX:tshirt}، شلوار تا {MAX:pants}. اگر در تبریز هستید، <a href="${ctx.BASE}/big-size/tabriz/">حضوری در بازار تبریز</a> امتحان کنید.</p>`;
    },
  },
  {
    slug: "hoodie-sweatshirt",
    date: "2026-10-18",
    updated: "2026-12-15",
    title: "هودی، سویشرت یا دورس؟ راهنمای انتخاب لباس گرم مردانه",
    desc: "فرق هودی، سویشرت و دورس چیست؟ جنس فوتر، توکرک و دورس دو نخ، انتخاب سایز برای لایه‌پوشی و نگهداری درست تا لباس فرمش را از دست ندهد.",
    cats: ["sweat"],
    faq: [
      ["فرق اصلی هودی، سویشرت و دورس چیست؟", "هودی کلاه‌دار است و معمولاً جیب کانگورویی دارد، سویشرت زیپ‌دار و مناسب لایه‌پوشی است و دورس بدون کلاه و زیپ با یقه گرد یا یقه‌دار است و مرتب‌تر دیده می‌شود."],
      ["برای زمستان دورس دو نخ بهتر است یا فوتر و توکرک؟", "پنبه فوتر و توکرک گرم‌ترین انتخاب برای سرمای زمستان هستند؛ دورس دو نخ ضخیم ایستایی و فرم ثابتی برای پاییز و زمستان معتدل دارد."],
      ["سایز دورس و هودی را چطور انتخاب کنیم؟", "دورس را که مستقیم روی تن می‌پوشید در سایز همیشگی بخرید، اما اگر سویشرت یا هودی را روی لباس دیگری می‌پوشید عرض سینه مدل را با آزادی لازم مقایسه کنید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const sweatAll = ctx.products.filter((x) => x.inStock && x.cat === "sweat");
      const minS = sweatAll.length ? Math.min(...sweatAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "hoodie-sweatshirt",
        head: "تفاوت کاربردی هودی، سویشرت زیپ‌دار و دورس + پیشنهاد مدل‌های آماده ارسال",
        body: `<b>هودی</b> کلاه‌دار و اسپرت است (${a(62560754, "هودی بیسیک توکرک")} و ${a(58897534, "هودی دورس دو نخ")})، <b>سویشرت</b> زیپ‌دار و ایده‌آل برای لایه‌پوشی است (${a(60937967, "سویشرت تمام‌زیپ داخل کرکی")}) و <b>دورس</b> بدون کلاه زیر کاپشن مرتب‌تر می‌ایستد (${a(70914889, "دورس پنبه دورو طرح ورساچ ۵ رنگ")}، ${a(70908714, "دورس باکسی سنگ‌شور گلدوزی")}، ${a(60191258, "دورس دو نخ لاکرا")}، ${a(68950017, "دورس سایز بزرگ 4XL و 5XL")} و برای نوجوان ${a(64346408, "دورس حوله‌ای پسرانه")}). هم‌اکنون <b>${fa(sweatAll.length)} مدل</b> لباس گرم از <b class="num">${fa(minS)}</b> تومان تا سایز <b>{MAX:sweat}</b> موجود است.`,
        pills: `<a class="qans-pill" href="#hoodie-vs-dorce-compare">جدول مقایسه ۱۰ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/">همه هودی و دورس‌ها</a>${isHubRouteLive(ctx, "/c/pants/thermal/") ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/thermal/">شلوار گرم و زیرشلواری کرکی</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/size/hoodie/">جدول سایز هودی و دورس</a>${hasOffers(ctx) ? `<a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
        share: `راهنمای انتخاب هودی، سویشرت و دورس مردانه المارت (${fa(sweatAll.length)} مدل از ${fa(minS)} تومان تا {MAX:sweat}):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "hoodie-vs-dorce-compare",
        heading: "جدول مقایسه مدل‌های موجود هودی، سویشرت و دورس مردانه",
        col2: "پارچه و ضخامت",
        specs: [
          [70914889, "بلوز دورس پنبه دورو ۵ رنگ (تا 3XL)", "پنبه دورو اعلا · یقه و مچ کشبافت، جدول سانتی‌متری"],
          [70908714, "دورس باکسی سنگ‌شور ۴ رنگ (L تا 2XL)", "دورس دو نخ لاکرا سنگ‌شور · گلدوزی جلو"],
          [65851800, "هودی سه‌نخ باکسی زمستانی", "دورس سه‌نخ توکرک · کلاه و دو نوار"],
          [63645940, "هودی مشکی ساده زمستانی", "دورس توکرک لاکرادار · دوخت دوسوزنه"],
          [62560754, "هودی بیسیک ۶ رنگ روزمره", "دورس حوله‌ای توکرک لاکرادار"],
          [58897534, "هودی دو نخ ضخیم پاییز و زمستان", "دورس دو نخ ضخیم · جیب کانگورویی"],
          [60937967, "سویشرت تمام‌زیپ پرفروش هفته", "پنبه فوتر داخل کرکی · مناسب لایه‌پوشی"],
          [60191258, "دورس دو نخ ساده زیر کاپشن", "۱۰۰٪ پنبه لاکرادار · سرآستین کشباف"],
          [60094668, "دورس دو نخ چاپی اسپرت", "۱۰۰٪ پنبه لاکرادار · چاپ بادوام"],
          [68950017, "بلوز دورس سایز بزرگ 4XL و 5XL", "دورس دو نخ لاکرا · قواره آزاد صنعتی"],
        ],
      });
      return `<p>با سرد شدن هوا، اولین سؤال مشتری‌های حجره این است: «هودی بخرم یا دورس؟» این سه لباس شبیه هم‌اند، اما هر کدام برای کاری ساخته شده‌اند. اینجا خلاصه تجربه ما را می‌خوانید.</p>
${qBox}
${compareTbl}
<h2>۱. فرق هودی، سویشرت و دورس</h2>
<ul><li><b>هودی:</b> کلاه‌دار، معمولاً با جیب کانگورویی جلو. اسپرت‌ترین انتخاب برای دانشگاه، سفر و بیرون رفتن.</li><li><b>سویشرت:</b> زیپ‌دار (معمولاً با کلاه). چون باز و بسته می‌شود، برای لایه‌پوشی و روزهایی که هوا مدام عوض می‌شود بهترین است.</li><li><b>دورس و بلوز:</b> بدون کلاه و زیپ، با یقه گرد یا یقه‌دار. مرتب‌تر است و زیر کاپشن یا روی پیراهن هم خوب می‌نشیند.</li></ul>
<h2>۲. جنس: فوتر، توکرک، پنبه دورو یا دورس دو نخ؟</h2>
<ul><li><b>پنبه فوتر و توکرک:</b> رویه صاف و داخل کرکی؛ گرم‌ترین انتخاب برای زمستان.</li><li><b>پنبه دورو و دورس دو نخ ضخیم:</b> ایستایی بالا و فرم ثابت؛ مدل ${a(70914889, "بلوز دورس پنبه دورو طرح ورساچ")} با ضخامت دو‌رو بدون پف اضافه برای پاییز و زمستان معتدل و زیر کاپشن مناسب است.</li><li><b>دورس دو نخ لاکرا و سنگ‌شور:</b> کمی کشسان و سبک‌تر؛ از مدل‌های روزمره تا کارهای ترند مثل ${a(70908714, "دورس باکسی سنگ‌شور گلدوزی")} برای استفاده روزمره و دورهمی.</li></ul>
<h2>۳. سایز</h2>
<p>دورس و بلوز مستقیم روی تن پوشیده می‌شوند؛ اندازه‌ای را بخرید که تیشرت‌هایتان را در آن می‌پوشید. برای سویشرتی که زیرش لباس دیگری می‌آید، روش اندازه گرفتن را قدم‌به‌قدم در <a href="${ctx.BASE}/guide/sweatshirt-buying-guide/">راهنمای خرید سویشرت</a> نوشته‌ایم. <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> هم با قد و وزن، سایز پیشنهادی را نشان می‌دهد.</p>
<h2>۴. نگهداری</h2>
<p>پشت‌ورو و با آب ولرم بشویید و از خشک‌کن با حرارت بالا استفاده نکنید تا کرک داخل، گلدوزی و سرآستین‌های کشباف فرمشان را حفظ کنند.</p>
<div class="note">نکته بازاری: هودی و دورس را با <a href="${ctx.BASE}/c/pants/">شلوار اسلش</a> هم‌رنگ یا یک تُن تیره‌تر ست کنید و در سرمای دی‌ماه با بخش ${hubLink(ctx, "/c/pants/thermal/", "شلوار گرم زمستانی و زیرشلواری کرکی")} (مثل ${a(70923642, "زیرشلواری بافت کرکی ۳ رنگ")}، ${a(70925545, "شلوار راحتی پشمی نخی")}، ${a(70924612, "شلوار راحتی خشتک‌دار طوسی")} و ${a(70295080, "شلوار نخی ۳ جیب زیپ‌دار قد ۱۰۷ تا ۱۱۵")}) ست گرم زمستانی را کامل کنید.</div>`;
    },
  },
  {
    slug: "tshirt-fit",
    date: "2026-10-18",
    updated: "2026-12-08",
    seoTitle: "تیشرت باکسی، اورسایز یا معمولی؛ راهنمای انتخاب",
    title: "تیشرت باکسی، اورسایز یا معمولی؛ کدام قواره برای شما مناسب است؟",
    desc: "راهنمای انتخاب تیشرت مردانه: فرق قواره باکسی، اورسایز و معمولی، جنس نخ پنبه و نخ ۳۰، انتخاب سایز و ست کردن تیشرت با شلوار.",
    cats: ["tshirt"],
    faq: [
      ["تفاوت تیشرت باکسی، اورسایز و معمولی چیست؟", "قواره معمولی اندازه تن است، اورسایز کمی گشادتر و بلندتر دوخته می‌شود و تیشرت باکسی عرض بیشتر، قد کوتاه‌تر و سرشانه افتاده دارد."],
      ["تیشرت باکسی را با چه شلواری ست کنیم؟", "تیشرت باکسی با شلوار بگ، کارگو یا شلوارهای آزاد بهتر دیده می‌شود و برای شلوار خیلی جذب کمتر پیشنهاد می‌شود."],
      ["تیشرت نخ پنبه چه مزیتی نسبت به پارچه‌های خیلی نازک دارد؟", "نخ پنبه (مثل نخ ۳۰) تنفس‌پذیر و خنک است، عرق را جذب می‌کند و اگر خیلی نازک نباشد بعد از شستشو یقه‌اش باز نمی‌شود."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const tAll = ctx.products.filter((x) => x.inStock && x.cat === "tshirt");
      const minT = tAll.length ? Math.min(...tAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "tshirt-fit",
        head: "انتخاب سریع بین قواره معمولی، اورسایز و باکسی + قیمت روز",
        body: `قواره <b>معمولی</b> اندازه سرشانه است و زیر کاپشن/کت مرتب می‌ایستد، <b>اورسایز</b> گشاد و بلندتر است و <a href="${ctx.BASE}/c/tshirt/boxy/">تیشرت باکسی</a> با عرض بیشتر، شانه افتاده و قد کوتاه‌تر بهترین ست برای شلوار بگ یا کارگو و ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} است. هم‌اکنون <b>${fa(tAll.length)} مدل</b> تیشرت نخ پنبه در سایزهای <bdi dir="ltr">L</bdi> تا <b>{MAX:tshirt}</b> (از جمله <a href="${ctx.BASE}/c/tshirt/white/">سفید</a> و <a href="${ctx.BASE}/c/tshirt/cream/">کرمی</a>) از <b class="num">${fa(minT)}</b> تومان آماده ارسال است.`,
        pills: `<a class="qans-pill" href="#tshirt-fit-compare">جدول مقایسه قواره‌ها ↓</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/boxy/">تیشرت باکسی</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/white/">تیشرت سفید</a><a class="qans-pill" href="${ctx.BASE}/size/tshirt/">جدول سایز تیشرت</a>`,
        share: `راهنمای انتخاب تیشرت باکسی، اورسایز و معمولی المارت (${fa(tAll.length)} مدل از ${fa(minT)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "tshirt-fit-compare",
        heading: "جدول مقایسه قواره، جنس و سایز تیشرت‌های مردانه موجود",
        col2: "قواره و جنس پارچه",
        specs: [
          [54235165, "قواره معمولی روزمره و زیر سویشرت", "پنبه ۲۸ ضخیم و خوش‌فرم"],
          [54127749, "قواره باکسی با شانه افتاده", "نخ پنبه ۳۰ · ست شلوار بگ و کارگو"],
          [49701761, "قواره باکسی و اورسایز ترند", "دورس اعلا با ایستایی بالا"],
          [46295449, "قواره اسپرت بافت برجسته", "راه‌راه بافت سه‌بعدی (کرمی و طوسی)"],
          [53718702, "قواره سایز بزرگ قدبلند", "نخ پنبه ۳۰ · عرض سینه ۶۰ و ۶۳ سانت"],
          [54116388, "جایگزین یقه‌دار خنک (یقه انگلیسی)", "بافت برجسته کشسان و کم‌چروک"],
        ],
      });
      return `<p>تیشرت ساده‌ترین لباس کمد است، اما همین سادگی باعث می‌شود قواره و جنس، همه‌چیز را تعیین کنند. یک تیشرت خوش‌قواره با شلوار ساده، از یک تیشرت گران اما بدفرم شیک‌تر است.</p>
${qBox}
${compareTbl}
<h2>۱. سه قواره اصلی</h2>
<ul><li><b>معمولی (Regular):</b> اندازه تن، سرشانه سر جای خودش. برای استفاده روزمره و زیر کت یا سویشرت.</li><li><b>اورسایز:</b> کمی گشادتر و بلندتر. راحت و امروزی؛ برای اینکه اورسایز واقعی دربیاید، معمولاً یک سایز بزرگ‌تر از همیشه بردارید.</li><li><b>باکسی:</b> عرض زیاد، قد کوتاه‌تر و شانه افتاده. همان فرم ترندی که با شلوار بگ، کارگو یا جین جلوه می‌کند.</li></ul>
<h2>۲. جنس: چرا نخ پنبه؟</h2>
<p>تیشرت نخ پنبه (مثل نخ ۳۰) خنک است، عرق را جذب می‌کند و بعد از شستشو یقه‌اش باز نمی‌شود. پارچه‌های خیلی نازک بعد از چند بار شستن فرمشان را از دست می‌دهند؛ پارچه کمی ضخیم‌تر روی تن بهتر می‌ایستد.</p>
<h2>۳. سایز بزرگ</h2>
<p>برای هیکل‌های درشت، قد تیشرت به اندازه عرضش مهم است تا هنگام نشستن بالا نرود. مدل‌های 4XL و 5XL المارت را در <a href="${ctx.BASE}/big-size/">کالکشن سایز بزرگ</a> ببینید و برای اطمینان از <a href="${ctx.BASE}/size-guide/">سایزیاب</a> کمک بگیرید.</p>
<h2>۴. ست کردن</h2>
<ul><li>تیشرت روشن (سفید، کرمی) با شلوار تیره (مشکی، زغالی) همیشه جواب می‌دهد.</li><li>تیشرت باکسی را با شلوار گشاد یا کارگو بپوشید، نه شلوار تنگ؛ برای تکمیل استایل می‌توانید از <a href="${ctx.BASE}/c/shoes/white/">کفش اسپرت سفید</a> یا ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} استفاده کنید.</li><li>برای تنوع رنگ و ست اقتصادی، ${hubLink(ctx, "/c/tshirt/jade/", "تیشرت سبز یشمی")} یا ${hubLink(ctx, "/c/tshirt/boxy/", "تیشرت باکسی")} را با ${hubLink(ctx, "/c/pants/side-stripe/", "شلوار اسلش بغل‌نوار")}، مدل‌های ${hubLink(ctx, "/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون")}، انتخاب‌های ${hubLink(ctx, "/price/under-1m/", "پوشاک زیر ۱ میلیون")} و ${a(43999644, "کفش اسپرت دوردوخت زیره PU")} (${hubLink(ctx, "/size/shoes/41/", "سایز ۴۱")}) یا برای نوجوانان با ${a(58203280, "شلوار اسلش نیم‌بگ تمام‌پنبه")} ست کنید.</li><li>در صفحه هر تیشرت، بخش «با این ست کنید» شلوارهایی را نشان می‌دهد که در همان سایز موجودند.</li></ul>
<div class="note">نکته نگهداری: تیشرت چاپ‌دار را پشت‌ورو و با آب سرد بشویید و روی طرح اتو نکنید.</div>`;
    },
  },
  {
    slug: "polo-shirt",
    date: "2026-10-18",
    updated: "2026-12-08",
    seoTitle: "پولوشرت و تیشرت یقه‌دار مردانه؛ راهنمای انتخاب",
    title: "پولوشرت و تیشرت یقه‌دار مردانه؛ انتخاب برای تابستان و محیط کار",
    desc: "پولوشرت چه جنسی بخریم؟ نخ سوزنی، مراکشی بیسکویتی یا نیم‌زیپ؛ فرق پولوشرت با تیشرت یقه انگلیسی و نحوه ست کردن برای کار و مهمانی.",
    cats: ["polo", "shirt"],
    faq: [
      ["تفاوت پولوشرت دکمه‌دار، نیم‌زیپ و یقه انگلیسی چیست؟", "مدل دو یا سه دکمه کلاسیک‌ترین فرم است، نیم‌زیپ ظاهر اسپرت‌تر و امروزی‌تری دارد و تیشرت یقه انگلیسی با یقه بازتر مناسب تابستان و سفر است."],
      ["برای تابستان یا مهمانی کدام جنس پولوشرت بهتر است؟", "برای گرمای تابستان بافت نخ سوزنی خنک‌تر است و برای بیرون و مهمانی بافت مراکشی (بیسکویتی) چروک را کمتر نشان می‌دهد و شیک‌تر می‌ایستد."],
      ["چطور یقه پولوشرت بعد از شستشو خراب نشود؟", "با آب سرد و دور ملایم بشویید و روی چوب‌لباسی خشک کنید تا فرم یقه و سرشانه ثابت بماند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const polos = ctx.products.filter((x) => x.inStock && x.cat === "polo");
      const minPolo = polos.length ? Math.min(...polos.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "polo-shirt",
        head: "چطور بین پولوشرت نخ سوزنی، کبریتی و یقه انگلیسی انتخاب کنیم؟",
        body: `برای گرمای تابستان <b>نخ سوزنی خنک</b> (${a(43994736, "تیشرت یقه‌دار دو دکمه سبز")}) یا <b>یقه انگلیسی کشسان</b> (${a(54116388, "تیشرت یقه انگلیسی")})، برای مهمانی و پاییز <b>بافت کبریتی</b> (${a(60467399, "پولوشرت کبریتی یقه سفید ۴۲٪ تخفیف")}) و برای هوای خنک ${a(60192679, "پولوشرت آستین‌بلند شش‌رنگ")} کنار ${a(68948864, "شلوار مازراتی دبل")} یا ${a(36854712, "شلوار اسپان دمپا ساده")} بهترین ست را می‌سازد. هم‌اکنون <b>${fa(polos.length)} مدل</b> پولوشرت آماده ارسال${minPolo ? ` از <b class="num">${fa(minPolo)}</b> تومان` : ""} موجود است.`,
        pills: `<a class="qans-pill" href="#polo-guide-compare">جدول مقایسه مدل‌ها ↓</a><a class="qans-pill" href="${ctx.BASE}/c/polo/">همه پولوشرت‌ها</a><a class="qans-pill" href="${ctx.BASE}/c/polo/collar/">تی‌شرت یقه‌دار</a><a class="qans-pill" href="${ctx.BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/black/">پولوشرت مشکی</a><a class="qans-pill" href="${ctx.BASE}/price/under-1500k/">زیر ۱٫۵ میلیون</a><a class="qans-pill" href="${ctx.BASE}/c/pants/navy/">ست با شلوار سرمه‌ای</a>`,
        share: `راهنمای خرید پولوشرت و تی‌شرت یقه‌دار مردانه المارت (${fa(polos.length)} مدل آماده ارسال از ${fa(minPolo)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "polo-guide-compare",
        heading: "جدول مقایسه مدل‌های موجود پولوشرت، نیم‌زیپ و تیشرت یقه‌دار مردانه",
        col2: "مدل یقه و جنس پارچه",
        specs: [
          [60467399, "مهمانی، محل کار و پاییز", "بافت کبریتی · یقه سفید متضاد"],
          [60192679, "آستین‌بلند چهارفصل و محیط کار", "پنبه دو نخ لاکرا یقه‌دار · ۶ رنگ"],
          [43994736, "خنک تابستانی و اقتصادی", "نخ سوزنی درجه یک · یقه دو دکمه"],
          [54116388, "کژوال روزمره و سفر", "یقه انگلیسی باز · بافت برجسته کشسان"],
          [53614296, "یقه انگلیسی سبک و کم‌چروک", "پارچه خارجی خنک و کشسان"],
          [53765502, "اسپرت نیمه‌رسمی گلدوزی‌شده", "پولوشرت نیم‌زیپ · پارچه خارجی"],
          [53762920, "مینیمال روزهای گرم", "پولوشرت نیم‌زیپ ساده · بافت نرم"],
          [68948864, "شلوار مکمل استایل پولوشرت", "مازراتی دبل کمرکش · ایستایی صاف"],
        ],
      });
      return `<p>پولوشرت بین تیشرت و پیراهن ایستاده است: راحتی تیشرت را دارد و آراستگی یقه پیراهن را. برای همین انتخاب اول خیلی‌ها برای محیط کار نیمه‌رسمی، مهمانی تابستانی و سفر است.</p>
${qBox}
${compareTbl}
<h2>۱. مدل‌های رایج</h2>
<ul><li><b>پولو دو یا سه دکمه:</b> کلاسیک‌ترین مدل؛ با شلوار کتان یا اسلش ساده.</li><li><b>نیم‌زیپ:</b> اسپرت‌تر و امروزی‌تر؛ زیپ را کمی باز بگذارید تا یقه فرم بگیرد.</li><li><b>تیشرت یقه انگلیسی:</b> یقه بازتر و پهن‌تر، حال‌وهوای تعطیلات تابستانی دارد.</li></ul>
<h2>۲. جنس</h2>
<ul><li><b>نخ سوزنی:</b> بافت ریز و خنک؛ برای گرمای تابستان.</li><li><b>مراکشی (بیسکویتی):</b> بافت برجسته و شیک که چروک را کمتر نشان می‌دهد؛ برای بیرون و مهمانی.</li><li><b>کتان کشی:</b> خوش‌فرم و ایستا؛ برای محیط کار.</li></ul>
<h2>۳. سایز و قواره</h2>
<p>پولوشرت باید سرشانه‌اش دقیق باشد و آستینش تا وسط بازو برسد. اغلب مدل‌ها فرم معمولی دارند و سایز همیشگی شما مناسب است. اگر شک دارید، از <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> استفاده کنید.</p>
<h2>۴. ست کردن</h2>
<p>پولوشرت را با شلوار کتان یا <a href="${ctx.BASE}/c/pants/">اسلش ساده</a> و کفش اسپرت سفید بپوشید. برای ظاهر رسمی‌تر، پولو را داخل شلوار بگذارید.</p>
<div class="note">نکته نگهداری: پولوشرت را با آب سرد و دور ملایم بشویید و روی چوب‌لباسی خشک کنید تا یقه فرمش را حفظ کند.</div>`;
    },
  },
  {
    slug: "tshirt-vs-polo",
    date: "2026-10-18",
    updated: "2026-12-08",
    title: "تفاوت تیشرت و پولوشرت؛ کدام برای شما مناسب‌تر است؟",
    desc: "تفاوت تیشرت و پولوشرت در یقه، جنس و کاربرد؛ راهنمای انتخاب برای کار و روزمره، بررسی قواره و سایز و نکته‌های شستشو و نگهداری.",
    cats: ["tshirt", "polo"],
    faq: [
      ["برای محیط کار نیمه‌رسمی تیشرت بهتر است یا پولوشرت؟", "پولوشرت به دلیل یقه برگردان و دکمه ظاهر مرتب‌تری برای محیط کار نیمه‌رسمی و دورهمی دارد، در حالی که تیشرت برای خانه، پیاده‌روی و زیر سویشرت راحت‌تر است."],
      ["آیا پولوشرت همیشه از تیشرت خنک‌تر یا ضخیم‌تر است؟", "خیر؛ خنکی و نرمی به نوع الیاف، تراکم بافت و ضخامت پارچه بستگی دارد، نه صرفاً به اسم پولو یا تیشرت."],
      ["قواره تیشرت و پولوشرت را از روی چه معیاری مقایسه کنیم؟", "عرض سینه، قد لباس و جای قرار گرفتن درز سرشانه را روی یک لباس اندازه خودتان بسنجید و مطمئن شوید یقه روی گردن فشار نمی‌آورد."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const tpPool = ctx.products.filter((x) => x.inStock && (x.cat === "tshirt" || x.cat === "polo"));
      const minTP = tpPool.length ? Math.min(...tpPool.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "tshirt-vs-polo",
        head: "برای کار، روزمره یا زیر کاپشن؛ تیشرت بگیریم یا پولوشرت؟",
        body: `برای محیط کار و دورهمی مرتب <b>پولوشرت</b> (${a(60467399, "پولوشرت کبریتی یقه سفید")} یا ${a(43994736, "یقه‌دار نخ سوزنی سبز")}) و برای استفاده روزمره، زیر کاپشن و استایل باکسی <b>تیشرت نخ پنبه</b> (${a(54235165, "تیشرت مشکی پنبه ۲۸")}، ${a(49701761, "باکسی اورسایز")} و ${a(53718702, "سایز بزرگ تا 5XL")}) کنار ${a(39349528, "شلوار نخی راحتی")} و ${a(36854712, "اسپان دمپا ساده")} کاربردی‌تراست؛ مجموعاً <b>${fa(tpPool.length)} مدل</b> تیشرت و پولو از <b class="num">${fa(minTP)}</b> تومان آماده ارسال است.`,
        pills: `<a class="qans-pill" href="#tshirt-vs-polo-compare">جدول مقایسه مدل‌ها ↓</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/">همه تیشرت‌ها</a><a class="qans-pill" href="${ctx.BASE}/c/polo/">همه پولوشرت‌ها</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/jade/">تیشرت سبز یشمی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/black/">پولوشرت مشکی</a><a class="qans-pill" href="${ctx.BASE}/price/under-1500k/">پوشاک زیر ۱٫۵ میلیون</a><a class="qans-pill" href="${ctx.BASE}/c/pants/black/">شلوار مشکی</a>`,
        share: `فرق تیشرت و پولوشرت مردانه و راهنمای انتخاب برای کار و روزمره (${fa(tpPool.length)} مدل از ${fa(minTP)} تومان — المارت):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "tshirt-vs-polo-compare",
        heading: "جدول مقایسه مدل‌های موجود تیشرت نخ پنبه، باکسی و پولوشرت مردانه",
        col2: "یقه، بافت و کاربرد",
        specs: [
          [54235165, "تیشرت پایه روزمره و زیر سویشرت", "یقه گرد · نخ پنبه ۲۸ ضخیم"],
          [49701761, "تیشرت باکسی استایل خیابانی", "یقه گرد شانه افتاده · دورس اعلا"],
          [53718702, "تیشرت سایز بزرگ قدبلند (4XL و 5XL)", "یقه گرد · نخ پنبه ۳۰ تنفس‌پذیر"],
          [46295449, "تیشرت بافت‌دار زیر کت و بیرون", "یقه گرد · راه‌راه برجسته سه‌بعدی"],
          [60467399, "پولوشرت نیمه‌رسمی و مهمانی", "یقه برگردان سفید · بافت کبریتی"],
          [60192679, "پولوشرت آستین‌بلند محیط کار", "یقه‌دار دکمه‌دار · پنبه لاکرا ۶ رنگ"],
          [43994736, "تی‌شرت یقه‌دار خنک اقتصادی", "یقه دو دکمه پولو · نخ سوزنی"],
          [54116388, "حد واسط تیشرت و پیراهن تابستانی", "یقه انگلیسی باز · کشسان و کم‌چروک"],
        ],
      });
      return `<p>برای انتخاب بین تیشرت و پولوشرت، اول به موقعیت استفاده فکر کنید. یقه ظاهر لباس را عوض می‌کند، اما راحتی و خنکی بیشتر به جنس، ضخامت و قواره بستگی دارد.</p>
${qBox}
${compareTbl}
<h2>۱. تفاوت اصلی در یقه و ظاهر</h2>
<p>تیشرت معمولاً یقه گرد یا هفت دارد؛ پولوشرت با یقه برگردان و بخش کوتاه دکمه‌دار شناخته می‌شود. پولو اغلب ظاهر مرتب‌تری دارد و تیشرت برای پوشش راحت روزمره انتخاب ساده‌ای است.</p>
<h2>۲. جنس و بافت را جداگانه بررسی کنید</h2>
<p>هر دو می‌توانند پنبه‌ای یا ترکیبی باشند. بافت پیکه که در بعضی پولوها دیده می‌شود، سطحی ریز و برجسته دارد؛ تیشرت‌ها اغلب بافت صاف‌تری دارند. از روی اسم لباس درباره خنکی قضاوت نکنید؛ تراکم بافت و ضخامت هم مهم‌اند.</p>
<h2>۳. قواره و سایز مناسب</h2>
<p>در قواره معمولی، درز سرشانه نزدیک لبه شانه قرار می‌گیرد و پارچه روی سینه کشیده نمی‌شود. یقه پولو نباید به گردن فشار بیاورد. عرض سینه و قد یک لباس اندازه خودتان را با اندازه‌های محصول مقایسه کنید؛ <a href="${ctx.BASE}/size-guide/">راهنمای سایز</a> هم کمک می‌کند.</p>
<h2>۴. برای چه موقعیتی کدام را بپوشیم؟</h2>
<p>برای محیط کاری که پوشش نیمه‌رسمی می‌پذیرد یا دورهمی، پولوشرت ساده گزینه مناسبی است. برای خانه، پیاده‌روی و پوشیدن زیر سویشرت، تیشرت راحت‌تر انتخاب می‌شود. در هر دو حالت، آزادی حرکت را هنگام نشستن و بالا بردن دست‌ها بررسی کنید.</p>
<h2>۵. ست کردن بدون شلوغی</h2>
<p>تیشرت ساده با شلوار جین یا اسلش ترکیب راحتی می‌سازد. پولوشرت را می‌توانید با شلوار کتان بپوشید. اگر بالاتنه طرح‌دار است، شلوار ساده انتخاب کنید تا ترکیب لباس‌ها هماهنگ‌تر باشد.</p>
<h2>۶. شستشو و حفظ فرم یقه</h2>
<p>دستور برچسب لباس اولویت دارد. لباس‌های هم‌رنگ را با هم بشویید و برای مدل چاپ‌دار، لباس را پشت‌ورو کنید. حرارت زیاد ممکن است به الیاف یا چاپ آسیب بزند؛ هنگام خشک کردن هم یقه و سرشانه را نکشید و روش توصیه‌شده روی برچسب را رعایت کنید.</p>`;
    },
  },
  {
    slug: "shirt-fabric-guide",
    date: "2026-10-18",
    updated: "2026-12-08",
    title: "راهنمای جنس پیراهن مردانه؛ از پنبه تا پارچه مراکشی",
    desc: "راهنمای جنس پیراهن مردانه؛ شناخت پنبه، الیاف ترکیبی و بافت مراکشی، انتخاب ضخامت و سایز مناسب بر اساس عرض سینه به سانتی‌متر و نکات شستشو و اتوکشی.",
    cats: ["shirt"],
    faq: [
      ["تفاوت پیراهن پنبه خالص و الیاف ترکیبی چیست؟", "پنبه نرمی و جذب رطوبت بالاتری دارد اما ممکن است بیشتر چروک شود؛ ترکیب پنبه و پلی‌استر اغلب چروک کمتری می‌گیرد."],
      ["آیا نام «مراکشی» یا «آکسفورد» جنس پارچه را مشخص می‌کند؟", "این نام‌ها معمولاً به نوع بافت اشاره دارند نه درصد الیاف؛ برای دانستن درصد پنبه، ضخامت و کشسانی باید مشخصات همان پیراهن را بررسی کنید."],
      ["هنگام انتخاب سایز پیراهن به چه نکته‌ای دقت کنیم؟", "دکمه‌ها نباید روی سینه یا شکم کشیده شوند و در پارچه‌های بدون کش باید فضای کافی برای نشستن و حرکت دست وجود داشته باشد."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const topsAll = ctx.products.filter((x) => x.inStock && ["polo", "tshirt", "sweat"].includes(x.cat));
      const minP = topsAll.length ? Math.min(...topsAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "shirt-fabric-guide",
        head: "چطور جنس درست پیراهن و بالاتنه یقه‌دار مردانه را انتخاب کنیم؟",
        body: `نام‌هایی مثل <b>مراکشی</b>، <b>کبریتی</b> و <b>آکسفورد</b> نوع بافت پارچه‌اند، نه درصد الیاف. برای روزهای گرم و پوست حساس <b>پنبه خالص</b>، برای استایل مرتب و کم‌چروک <b>بافت کبریتی یا یقه انگلیسی کشسان</b> (${a(60467399, "پولوشرت کبریتی یقه سفید")} و ${a(54116388, "تیشرت یقه انگلیسی خنک")}) و برای لایه‌پوشی چهارفصل <b>پنبه لاکرا</b> (${a(60192679, "پولوشرت آستین‌بلند")}) انتخاب دقیق‌تری است؛ مدل‌های یقه‌دار و بالاتنه المارت از <b class="num">${fa(minP)}</b> تومان با جدول عرض سینه عرضه می‌شوند.`,
        pills: `<a class="qans-pill" href="#shirt-fabric-compare">جدول مقایسه ۸ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/cream/">پولوشرت کرمی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/navy/">پولوشرت سرمه‌ای</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/cotton/">تیشرت نخ پنبه</a>`,
        share: `راهنمای جنس پیراهن و پارچه‌های یقه‌دار مردانه (از پنبه و کبریتی تا مراکشی) — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "shirt-fabric-compare",
        heading: "جدول مقایسه پارچه‌های یقه‌دار، کبریتی، پنبه لاکرا و تترون در مدل‌های موجود",
        col2: "نوع بافت و الیاف",
        specs: [
          [60467399, "پولوشرت نیمه‌رسمی و مهمانی", "بافت کبریتی · یقه سفید متضاد"],
          [60192679, "آستین‌بلند چهارفصل محیط کار", "پنبه دو نخ لاکرا یقه‌دار · ۶ رنگ"],
          [54116388, "یقه انگلیسی خنک و کم‌چروک", "بافت برجسته خارجی · کشسان"],
          [43994736, "تی‌شرت یقه‌دار تابستانی اقتصادی", "نخ سوزنی درجه یک · دو دکمه"],
          [60209573, "ست کامل یقه‌دار دو دکمه", "پارچه کبریتی ایستا و کم‌چروک"],
          [46295449, "بافت برجسته سه‌بعدی زیر کت", "راه‌راه برجسته · قواره اسپرت"],
          [54235165, "مرجع پنبه خالص روزمره", "نخ پنبه ۲۸ ضخیم و تنفس‌پذیر"],
          [65850316, "نمونه پارچه تترون خنک خانگی", "تترون چهارخانه سبک · تولید المارت"],
        ],
      });
      return `<p>برای خرید پیراهن، اسم پارچه تنها بخشی از اطلاعات است. ترکیب الیاف، نوع بافت و ضخامت در کنار هم مشخص می‌کنند لباس چه حسی روی پوست دارد و چطور روی تن می‌ایستد.</p>
${qBox}
${compareTbl}
<h2>۱. جنس با بافت فرق دارد</h2>
<p>پنبه و پلی‌استر نام الیاف‌اند، اما نام‌هایی مثل آکسفورد و کبریتی به نوع بافت اشاره دارند (مانند ${a(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")}). «مراکشی» هم در بازار ممکن است برای پارچه‌های متفاوت به کار برود؛ از روی این نام نمی‌توان درصد پنبه، کشسانی یا ضخامت را قطعی دانست. ترکیب الیاف را از مشخصات یا فروشنده بپرسید.</p>
<h2>۲. پنبه یا الیاف ترکیبی؟</h2>
<p>پنبه رطوبت را جذب می‌کند و معمولاً حس نرمی دارد (مثل ${a(65850316, "تترون چهارخانه")})، اما ممکن است چروک شود یا با شستشوی نامناسب آب برود. ترکیب پنبه و پلی‌استر اغلب چروک کمتری می‌گیرد؛ وجود الیاف کشسان لاکرا هم در مدل‌هایی مثل ${a(60192679, "پولوشرت آستین‌بلند پنبه لاکرا")} به آزادی حرکت کمک می‌کند.</p>
<h2>۳. ضخامت مناسب فصل و کاربرد</h2>
<p>برای روزهای گرم، پارچه سبک‌تر با بافت بازتر مثل ${a(43994736, "یقه‌دار نخ سوزنی")} و ${a(54116388, "تیشرت یقه انگلیسی خنک")} را بررسی کنید. پارچه نازک و روشن ممکن است بدن‌نما باشد. برای هوای خنک یا پوشیدن روی تیشرت، ضخامت بیشتر مانند ${a(60467399, "پولوشرت کبریتی")} مناسب‌تر است؛ برجسته بودن بافت به‌تنهایی نشانه گرم بودن نیست.</p>
<h2>۴. انتخاب سایز با توجه به جنس</h2>
<p>دکمه‌های جلوی پیراهن نباید روی سینه یا شکم کشیده شوند. در پارچه بدون کش، فضای کافی برای نشستن و حرکت دست لازم است. عرض سینه، سرشانه، قد و آستین را با پیراهن اندازه خودتان مقایسه کنید و از <a href="${ctx.BASE}/size-guide/">راهنمای سایز</a> کمک بگیرید.</p>
<h2>۵. کدام جنس برای شما کاربردی‌تر است؟</h2>
<p>اگر تماس نرم پارچه با پوست برایتان مهم است، ترکیب الیاف و لطافت سطح داخلی را بررسی کنید. اگر وقت کمی برای اتو دارید، میزان چروک‌پذیری را بپرسید. برای استفاده روزانه، پارچه‌ای انتخاب کنید که روش نگهداری‌اش با عادت شما سازگار باشد.</p>
<h2>۶. شستشو و اتوکشی</h2>
<p>دمای آب و اتو را طبق برچسب تنظیم کنید؛ یک دستور برای همه پیراهن‌ها مناسب نیست. رنگ‌های روشن و تیره را جدا بشویید و لباس را پیش از خشک شدن کامل، به‌آرامی مرتب کنید. روی پارچه برجسته، اتوی داغ و فشار زیاد ممکن است ظاهر بافت را تغییر دهد.</p>`;
    },
  },
  {
    slug: "sweatshirt-buying-guide",
    date: "2026-10-18",
    updated: "2026-12-08",
    title: "راهنمای خرید سویشرت مردانه؛ زیپ، یقه، سرآستین و سایز",
    desc: "تمام‌زیپ یا نیم‌زیپ، کلاه‌دار یا بی‌کلاه، سرآستین و لبه کشباف، و اندازه گرفتن سایز وقتی زیر سویشرت لباس دیگری می‌پوشید.",
    cats: ["sweat"],
    faq: [
      ["سویشرت تمام‌زیپ بخرم یا نیم‌زیپ؟", "تمام‌زیپ برای تغییر سریع دما در مسیر و محیط بسته راحت‌تر است و نیم‌زیپ به دلیل صاف ماندن جلو، زیر کت یا کاپشن مرتب‌تر دیده می‌شود."],
      ["اگر سویشرت را زیر کاپشن کلاه‌دار بپوشم مدل کلاه‌دار مناسب است؟", "معمولاً زیر کاپشن کلاه‌دار مدل بی‌کلاه یا نیم‌زیپ راحت‌تر است تا دو کلاه پشت گردن روی هم جمع نشوند."],
      ["وقتی زیر سویشرت بلوز یا پیراهن می‌پوشیم سایز را چطور انتخاب کنیم؟", "عرض سینه یک سویشرت اندازه خودتان را اندازه بگیرید؛ اگر فقط تیشرت می‌پوشید همان سایز و اگر پیراهن یا بلوز ضخیم‌تر زیرش می‌آید یک سایز بالاتر راحت‌تر است."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const sweats = ctx.products.filter((x) => x.inStock && x.cat === "sweat");
      const minSw = sweats.length ? Math.min(...sweats.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "sweatshirt-buying-guide",
        head: "انتخاب درست سویشرت تمام‌زیپ، نیم‌زیپ و دورس برای لایه‌پوشی زمستانی",
        body: `برای رفت‌وآمد و محیط بسته <b>تمام‌زیپ داخل کرکی</b> (${a(60937967, "سویشرت کلاه‌دار پرفروش هفته")})، برای زیر کاپشن کلاه‌دار <b>نیم‌زیپ</b> (${a(65852930, "ست غواصی نیم‌زیپ ۳۵٪ تخفیف")}) یا <b>دورس یقه کشباف</b> (${a(60191258, "دورس دو نخ لاکرا")}، ${a(68950017, "دورس سایز بزرگ 4XL–5XL")} و مدل نوجوان ${a(64346408, "دورس حوله‌ای ۴۵٪ تخفیف")}) کنار ${a(69808106, "شلوار گرم داخل کرکی")} بهترین ترکیب را می‌سازند؛ <b>${fa(sweats.length)} مدل</b> لباس گرم از <b class="num">${fa(minSw)}</b> تومان تا سایز <b>{MAX:sweat}</b> موجود است.`,
        pills: `<a class="qans-pill" href="#sweatshirt-detail-compare">جدول مقایسه ۷ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/">همه سویشرت و هودی‌ها</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/zip/">سویشرت زیپ‌دار</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار</a><a class="qans-pill" href="${ctx.BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${ctx.BASE}/c/pants/black/">شلوار مشکی</a>`,
        share: `راهنمای خرید سویشرت، نیم‌زیپ و دورس مردانه المارت (${fa(sweats.length)} مدل از ${fa(minSw)} تومان تا {MAX:sweat}):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "sweatshirt-detail-compare",
        heading: "جدول مقایسه مدل‌های موجود سویشرت، نیم‌زیپ و دورس لایه‌پوشی",
        col2: "یقه، زیپ و پارچه",
        specs: [
          [60937967, "تمام‌زیپ کلاه‌دار پرفروش هفته", "پنبه فوتر داخل کرکی · بازوبستن سریع"],
          [65852930, "ست نیم‌زیپ غواصی اسپرت", "پارچه غواصی · بدون کلاه زیر کاپشن"],
          [64343889, "دورس نیم‌زیپ پشت‌چاپ سنگین", "دورس حوله‌ای گرم · یقه نیم‌زیپ"],
          [60191258, "دورس دو نخ یقه و مچ کشباف", "۱۰۰٪ پنبه لاکرا · بدون شل‌شدن کش"],
          [68950017, "دورس سایز بزرگ 4XL و 5XL", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵"],
          [60211729, "بلوز آستین‌بلند زیر کت و کاپشن", "پنبه نمره ۲۸ · کشسان و سبک"],
          [64346408, "دورس حوله‌ای پسرانه (سایز ۶۰ و ۶۵)", "داخل کرکی · یقه و سرآستین کشباف"],
        ],
      });
      return `<p>این صفحه فقط درباره جزئیاتی است که هنگام خرید سویشرت به چشم نمی‌آیند ولی هر روز حسشان می‌کنید: زیپ، یقه، سرآستین و سایز. اگر هنوز بین هودی، سویشرت و دورس مردد هستید یا درباره جنس پارچه سؤال دارید، اول <a href="${ctx.BASE}/guide/hoodie-sweatshirt/">مقایسه هودی، سویشرت و دورس</a> را بخوانید.</p>
${qBox}
${compareTbl}
<h2>۱. تمام‌زیپ یا نیم‌زیپ؟</h2>
<p><b>تمام‌زیپ</b> مثل ${a(60937967, "سویشرت کلاه‌دار تمام‌زیپ المارت")} از بالا تا پایین باز می‌شود. سوار ماشین می‌شوید، به مغازه می‌رسید یا در اداره بخاری روشن است؟ زیپ را باز می‌کنید و لازم نیست لباس را درآورید.</p>
<p><b>نیم‌زیپ</b> مثل ${a(64343889, "دورس نیم‌زیپ پشت‌چاپ")} از سر پوشیده می‌شود و زیپ کوتاهش فقط یقه را باز می‌کند. جلوی لباس صاف می‌ماند، برای همین زیر کت یا کاپشن مرتب‌تر دیده می‌شود.</p>
<h2>۲. کلاه داشته باشد یا نه؟</h2>
<p>کلاه در باد و نم‌نم باران کار یک شال‌گردن را می‌کند. اما اگر سویشرت را زیر کاپشنی می‌پوشید که خودش کلاه دارد، دو کلاه پشت گردن روی هم جمع می‌شوند. در این حالت مدل بی‌کلاه یا نیم‌زیپ راحت‌تر است.</p>
<h2>۳. سرآستین و لبه پایین کشباف</h2>
<p>کشباف دور مچ جلوی ورود باد را می‌گیرد و موقع شستن دست، آستین را راحت بالا می‌زنید و همان‌جا می‌ماند. لبه پایین کشباف هم نمی‌گذارد سویشرت موقع خم شدن بالا برود. هنگام خرید، کشباف را کمی بکشید؛ باید سریع به حالت اول برگردد.</p>
<h2>۴. سایز وقتی زیرش لباس می‌پوشید</h2>
<ol><li>سویشرتی را که اندازه‌اش را دوست دارید صاف روی میز بگذارید.</li><li>عرض سینه را از زیر بغل تا زیر بغل اندازه بگیرید و عدد را دو برابر کنید.</li><li>اگر فقط تیشرت زیرش می‌پوشید، همان سایز را بگیرید. اگر پیراهن یا ${a(60211729, "بلوز آستین‌بلند")} زیرش می‌پوشید و درز شانه همین الان روی استخوان شانه‌تان است، یک سایز بالاتر بروید.</li></ol>
<p>عدد را با <a href="${ctx.BASE}/size-guide/">جدول سایز</a> مقایسه کنید یا قبل از خرید <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener">در روبیکا برای ما بفرستید</a>.</p>
<div class="note">همه مدل‌های گرم را یک‌جا در <a href="${ctx.BASE}/c/sweatshirt/">هودی، سویشرت و دورس مردانه</a>، بخش ${hubLink(ctx, "/c/sweatshirt/two-thread/", "دورس دو نخ")} و رنگ‌های پرفروش ${hubLink(ctx, "/c/sweatshirt/burgundy/", "زرشکی")}، ${hubLink(ctx, "/c/sweatshirt/brown/", "قهوه‌ای")} و ${hubLink(ctx, "/c/sweatshirt/sky/", "آبی هوایی")} تا سقف ${hubLink(ctx, "/price/under-2m/", "پوشاک زیر ۲ میلیون")} ببینید؛ از مدل‌های پرفروش برای لایه‌پوشی ${a(62560754, "هودی بیسیک توکرک ۶ رنگ")}، ${a(58897534, "هودی دورس دو نخ ضخیم")} و ${a(68137613, "بلوز بافت یقه اسکی ۵ رنگ")} آماده ارسال‌اند.</div>`;
    },
  },
  {
    slug: "mens-shoe-size-guide",
    date: "2026-10-12",
    updated: "2026-12-08",
    seoTitle: "راهنمای سایز و خرید کفش اسپرت مردانه (۴۱ تا ۴۵)",
    title: "راهنمای سایز و انتخاب کفش مردانه؛ از اندازه‌گیری پا تا جنس و زیره",
    desc: "راهنمای اندازه‌گیری دقیق پا به سانتی‌متر و انتخاب سایز کفش اسپرت مردانه (۴۱ تا ۴۵)؛ بررسی زیره PU، دوردوخت صنعتی و نگهداری کفش.",
    cats: ["shoes"],
    faq: [
      ["چطور طول پا را برای خرید اینترنتی کفش اندازه بگیریم؟", "عصر و در حالت ایستاده روی یک برگ کاغذ بایستید، پاشنه را به دیوار بچسبانید و جلوی بلندترین انگشت را علامت بزنید. فاصله دو نقطه را به سانتی‌متر اندازه بگیرید و با جدول طول پای همان مدل مقایسه کنید."],
      ["کفش اسپرت دوردوخت زیره PU چه مزیتی دارد؟", "دوردوخت صنعتی اتصال رویه و زیره را محکم‌تر می‌کند و زیره PU (پلی‌یورتان) وزن سبکی دارد و ضربه قدم زدن را برای استفاده روزمره بهتر جذب می‌کند."],
      ["کفش اسپرت را در ماشین لباسشویی بشوییم؟", "خیر؛ شستشو در ماشین لباسشویی به دوخت و چسب فشار می‌آورد. برای تمیز کردن از دستمال مرطوب و شوینده ملایم استفاده کنید و در سایه خشک کنید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const shoesAll = ctx.products.filter((x) => x.inStock && x.cat === "shoes");
      const minShoe = shoesAll.length ? Math.min(...shoesAll.map((x) => x.price)) : 0;
      const shoeRef = shoeAndBoysRef(ctx);
      const qBox = guideQans(ctx, {
        slug: "mens-shoe-size-guide",
        head: "تبدیل سریع طول و عرض پا به سایز کفش مردانه (۴۱ تا ۴۵)",
        body: `در مدل‌های دوردوخت زیره PU المارت (${a(55720135, "کفش اسپرت سه‌خط دارای ویدیوی واقعی")} و ${a(43999644, "کفش اسپرت دوردوخت پرفروش هفته")})، طول پا در سایز <b>۴۱</b> معادل <b class="num">۲۵٫۵</b>، <b>۴۲</b> معادل <b class="num">۲۶٫۷۵</b>، <b>۴۳</b> معادل <b class="num">۲۷٫۵</b>، <b>۴۴</b> معادل <b class="num">۲۸٫۲</b> و <b>۴۵</b> معادل <b class="num">۲۸٫۹</b> سانتی‌متر است (عرض پا ۹٫۷۵ تا ۱۰٫۶۵ سانتی‌متر). قالب کفش‌ها کمی جمع است؛ برای پنجه پهن یا مرز دو سایز، یک سایز بزرگ‌تر بگیرید.${shoesAll.length ? ` قیمت: <b class="num">${fa(minShoe)}</b> تومان.` : ""}`,
        pills: `<a class="qans-pill" href="#shoe-size-cm-table">جدول سایز ۴۱ تا ۴۵ و مدل‌ها ↓</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/41/">سایز ۴۱ (۲۵٫۵ سانت)</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/42/">سایز ۴۲ (۲۶٫۷۵ سانت)</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/43/">سایز ۴۳ (۲۷٫۵ سانت)</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/44/">سایز ۴۴ (۲۸٫۲ سانت)</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/45/">سایز ۴۵ (۲۸٫۹ سانت)</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/black/">کفش مشکی</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/white/">کفش سفید</a>`,
        share: `راهنمای سایز کفش مردانه ۴۱ تا ۴۵ به سانتی‌متر (${shoesAll.length ? `${fa(shoesAll.length)} مدل دوردوخت از ${fa(minShoe)} تومان` : "المارت"}):`,
      });
      const cmTable = shoeRef.shoes.length
        ? `<h2 id="shoe-size-cm-table">جدول تطبیق سایز کفش مردانه (۴۱ تا ۴۵) با طول و عرض پا</h2>
<div class="tbl-scroll"><table><thead><tr><th>شماره کفش</th><th>طول پا (سانتی‌متر)</th><th>طول پا (میلی‌متر)</th><th>عرض پا (سانتی‌متر)</th></tr></thead><tbody>${shoeRef.shoes.map((r) => `<tr><td style="font-weight:800"><a href="${ctx.BASE}/size/shoes/${r.size}/">سایز ${fa0(r.size)}</a></td><td class="num">${fa0(r.footLengthCm)}</td><td class="num">${fa0(r.footLengthMm)}</td><td class="num">${r.footWidthCm ? fa0(r.footWidthCm) : "—"}</td></tr>`).join("")}</tbody></table></div>`
        : "";
      const compareTbl = guideModelTable(ctx, {
        id: "shoe-models-compare",
        heading: "جدول مقایسه مشخصات، سایز و قیمت کفش‌های اسپرت موجود",
        col2: "زیره، دوخت و رنگ‌بندی",
        specs: [
          [55720135, "کتانی روزمره، دانشگاه و پیاده‌روی", "دوردوخت صنعتی · زیره PU سبک · مشکی و سفید"],
          [43999644, "کتانی پرفروش هفته کار و سفر", "دوردوخت مقاوم · زیره PU جذب ضربه · سفید و مشکی"],
        ],
      });
      return `<p>شماره کفش در کارخانه‌های مختلف یکی دو میلی‌متر تفاوت دارد؛ مطمئن‌ترین راه برای خرید اینترنتی کفش اسپرت، اندازه‌گیری طول پا به سانتی‌متر است. در <a href="${ctx.BASE}/c/${ctx.CATEGORIES.shoes.slug}/">دسته کفش اسپرت المارت</a> مدل‌های دوردوخت روزمره در سایزهای ۴۱ تا ۴۵ عرضه می‌شوند و در صفحه <a href="${ctx.BASE}/size/shoes/">جدول سایز کفش مردانه</a> می‌توانید طول پا برای هر شماره را ببینید.</p>
${qBox}
${cmTable}
${compareTbl}
<h2>۱. اندازه‌گیری دقیق طول پا در خانه</h2>
<ol><li>اندازه‌گیری را عصر انجام دهید (پا در پایان روز کمی ورم طبیعی دارد) و جورابی بپوشید که معمولاً همراه کفش می‌پوشید.</li><li>کاغذ را روی زمین صاف بچسبانید، پاشنه را کامل به دیوار تکیه دهید و وزن بدن را روی پا بیندازید.</li><li>جلوی بلندترین انگشت را علامت بزنید و فاصله را تا دیوار با خط‌کش یا متر بخوانید؛ برای پای دیگر هم تکرار کنید و عدد بزرگ‌تر را مبنا بگذارید.</li></ol>
<p>اگر پای شما بین دو شماره افتاد، برای پنجه پهن یا پوشیدن جوراب ضخیم، یک شماره بزرگ‌تر راحت‌تر است.</p>
<h2>۲. رویه، زیره PU و دوردوخت یعنی چه؟</h2>
<ul><li><b>دوردوخت صنعتی:</b> علاوه بر پرس و چسب، دور تا دور رویه به زیره دوخته می‌شود؛ در مدل‌هایی مثل ${a(55720135, "کفش اسپرت مردانه سه‌خط")} و ${a(43999644, "کفش اسپرت دوردوخت زیره PU")} این دوخت عمر کفش را در استفاده روزانه بالا می‌برد.</li><li><b>زیره PU:</b> پلی‌یورتان وزن کمی دارد، انعطاف‌پذیر است و برای پیاده‌روی، دانشگاه و محیط کار خستگی کمتری ایجاد می‌کند.</li><li><b>نمای واقعی در غرفه:</b> در صفحه هر محصول، تب «عکس واقعی» و ویدیوی حجره ظاهر و بافت رویه را زیر نور طبیعی نشان می‌دهد.</li></ul>
<h2>۳. ست کردن و نگهداری</h2>
<p>کفش اسپرت سفید یا مشکی (از ${hubLink(ctx, "/size/shoes/41/", "کفش سایز ۴۱")} با طول پا ۲۵٫۵ سانت تا ۴۵) با <a href="${ctx.BASE}/c/pants/">شلوار اسلش کتان کشی</a>، کارگو و جین راحت ست می‌شود؛ برای نمونه کنار ${a(69805513, "شلوار اسلش جاگر ۵ جیب کتان")}، ${a(65848172, "شلوار اسلش کتان کشی راسته")}، ${hubLink(ctx, "/c/pants/side-stripe/", "شلوار بغل‌نوار")}، ${hubLink(ctx, "/c/pants/navy/", "شلوار سرمه‌ای")} و مدل‌های ${hubLink(ctx, "/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون")} به همراه ${hubLink(ctx, "/c/tshirt/jade/", "تیشرت سبز یشمی")}، ${hubLink(ctx, "/c/tshirt/boxy/", "تیشرت باکسی")}، ${hubLink(ctx, "/c/polo/black/", "پولوشرت مشکی")}، ${a(68137613, "بلوز بافت یقه اسکی")} و ${a(62560754, "هودی بیسیک توکرک")} ایستایی اسپرت و مرتبی می‌سازد (و برای نوجوانان همراه با ${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")} و ${a(50020130, "اسلش بغل‌نوار پسرانه")}). برای تمیز کردن، گردوغبار را با برس نرم پاک کنید و با دستمال مرطوب بکشید؛ کفش را داخل ماشین لباسشویی نیندازید و کنار بخاری خشک نکنید.</p>`;
    },
  },
  {
    slug: "mens-shorts-buying-guide",
    date: "2026-10-12",
    updated: "2026-12-08",
    seoTitle: "راهنمای خرید شلوارک مردانه و سایز بزرگ (3XL تا {MAX:shorts})",
    title: "راهنمای خرید شلوارک مردانه؛ جنس، قد شلوارک و سایز مناسب",
    desc: "راهنمای انتخاب شلوارک مردانه و سایز بزرگ تا {MAX:shorts}: مقایسه پارچه کتان و کنفی، انتخاب قد مناسب نسبت به زانو، اندازه کمر و شستشو.",
    cats: ["shorts"],
    faq: [
      ["شلوارک مردانه سایز بزرگ بر اساس وزن چه سایزی بخریم؟", "به عنوان راهنمای اولیه، 3XL برای حدود ۹۰ تا ۱۰۵ کیلوگرم، 4XL برای ۱۰۵ تا ۱۲۰ کیلوگرم و 5XL و 6XL برای بالای ۱۲۰ کیلوگرم مناسب‌اند. همیشه دور کمر شلوارک اندازه خودتان را با جدول محصول مقایسه کنید."],
      ["قد استاندارد شلوارک مردانه چقدر باید باشد؟", "برای استفاده روزمره و بیرون، قدی که درست بالای زانو یا روی زانو بایستد خوش‌فرم‌تر و متعادل‌تر است."],
      ["شلوارک کتان را چطور بشوییم؟", "با آب سرد و پشت‌ورو بشویید و در سایه خشک کنید تا رنگ پارچه و کش کمر فرم خود را حفظ کند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const sh = p(42724724);
      const qBox = guideQans(ctx, {
        slug: "mens-shorts-buying-guide",
        head: "چطور شلوارک کتان سایز بزرگ یا شلوار خنک خانگی مناسب انتخاب کنیم؟",
        body: `برای بیرون و سفر در هوای گرم، پارچه <b>کتان دوجیب با کمرکش بنددار</b> (${a(42724724, "شلوارک کتان سایز بزرگ 3XL تا {MAX:shorts}")}${sh ? ` با قیمت <b class="num">${fa(sh.price)}</b> تومان` : ""}) جیب‌های محکم و قد تا نزدیکی زانو دارد؛ و برای استفاده خنک در خانه یا جایگزین تمام‌قد می‌توانید سراغ ${a(65850316, "پیژامه تترون چهارخانه المارت")}، ${a(39349528, "شلوار نخی راحتی دمپا ساده")} یا ${a(42719795, "اسلش پنبه جیب زیپ‌دار")} بروید.`,
        pills: `<a class="qans-pill" href="#shorts-guide-compare">جدول مقایسه مدل‌ها ↓</a><a class="qans-pill" href="${ctx.BASE}/c/shorts/">شلوارک مردانه</a><a class="qans-pill" href="${ctx.BASE}/big-size/">پوشاک سایز بزرگ</a><a class="qans-pill" href="${ctx.BASE}/c/pants/under-1m/">شلوار زیر ۱ میلیون</a><a class="qans-pill" href="${ctx.BASE}/size/weight/">انتخاب سایز با وزن</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/jade/">تیشرت سبز یشمی</a><a class="qans-pill" href="${ctx.BASE}/tabriz-bazaar/">خرید از بازار تبریز</a>`,
        share: `راهنمای خرید شلوارک مردانه و سایز بزرگ المارت تا {MAX:shorts}${sh ? ` (از ${fa(sh.price)} تومان)` : ""}:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "shorts-guide-compare",
        heading: "جدول مقایسه شلوارک سایز بزرگ، شلوار خنک خانگی و بالاتنه مکمل",
        col2: "جنس پارچه و موقعیت استفاده",
        specs: [
          [42724724, "شلوارک بیرون، سفر و سایز بزرگ", "کتان دو جیب · کمرکش بنددار"],
          [60929591, "شلوارک سبک باشگاه و تابستان", "کنفی خنک · قواره راحت"],
          [65850316, "راحتی خنک چهارفصل در خانه", "تترون چهارخانه سبک · تولید المارت"],
          [39349528, "جایگزین تمام‌قد خنک تا 5XL", "نخی اعلا · دمپا ساده و جیب پشت"],
          [44438413, "راحتی خانه و خرید روزمره", "نخ و پنبه نرم · سه جیب زیپ‌دار"],
          [58203944, "راحتی نخی سبک نوجوان (۸۰ تا ۹۵)", "نخی تنفس‌پذیر · کمر کشی"],
          [53718702, "تیشرت خنک مکمل شلوارک سایز بزرگ", "نخ پنبه ۳۰ · سایز 4XL و 5XL"],
          [54116388, "بالاتنه خنک سفر و تابستان", "یقه انگلیسی · بافت کشسان و سبک"],
        ],
      });
      return `<p>شلوارک مردانه خوب باید در هوای گرم خنک باشد، هنگام نشستن روی ران کش نیاید و کمرش بدون فشار بایستد. در <a href="${ctx.BASE}/c/${ctx.CATEGORIES.shorts.slug}/">بخش شلوارک مردانه المارت</a> مدل‌های کتان دو جیب با قواره واقعی و سایز بزرگ تا {MAX:shorts} عرضه می‌شوند.</p>
${qBox}
${compareTbl}
<h2>۱. جنس پارچه: کتان یا سبک روزمره؟</h2>
<p>پارچه <b>کتان</b> روی پا ایستایی بهتری دارد، در سفر و بیرون مرتب دیده می‌شود و جیب‌هایش با گذاشتن موبایل یا کلید آویزان نمی‌شوند؛ مثل ${a(42724724, "شلوارک کتان دو جیب سایز بزرگ")}. مدل‌های سبک‌تر و نخی برای استفاده در خانه، گرمای شدید و استراحت بعد از تمرین راحت‌ترند؛ مانند ${a(65850316, "پیژامه تترون خنک تولید المارت")} و ${a(39349528, "شلوار نخی راحتی")}.</p>
<h2>۲. قد شلوارک و آزادی ران</h2>
<p>قد شلوارک را روی یک شلوارک اندازه خودتان از بالای کمر تا لبه پایین متر بزنید. مدل‌هایی که تا نزدیک زانو می‌آیند برای آقایان قدبلند و سایزهای بزرگ تناسب بهتری می‌سازند و پا را کشیده‌تر نشان می‌دهند. آزادی دور ران مهم‌ترین معیار راحتی هنگام نشستن و رانندگی است.</p>
<h2>۳. کمر کش و بنددار + راهنمای وزن</h2>
<p>کمر کش و بنددار باعث می‌شود بعد از غذا یا در حرکت احساس فشار نداشته باشید. به عنوان نقطه شروع: سایز 3XL حدود ۹۰ تا ۱۰۵ کیلو، 4XL حدود ۱۰۵ تا ۱۲۰ کیلو و 5XL و 6XL بیش از ۱۲۰ کیلو را پوشش می‌دهند. برای مقایسه دقیق‌تر <a href="${ctx.BASE}/size/weight/">جدول سایز بر اساس وزن</a> و <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> را ببینید.</p>
<h2>۴. ست کردن و شستشو</h2>
<p>شلوارک کرمی، زیتونی یا یشمی با <a href="${ctx.BASE}/c/tshirt/">تیشرت نخ پنبه</a> سفید یا مشکی ترکیبی بی‌دردسر می‌سازد. شلوارک را با آب سرد بشویید و در سایه خشک کنید.</p>`;
    },
  },
  {
    slug: "boys-pants-guide",
    date: "2026-10-18",
    updated: "2026-12-08",
    title: "راهنمای خرید شلوار پسرانه و نوجوان؛ جنس، سایز و نگهداری",
    desc: "راهنمای انتخاب شلوار پسرانه و نوجوان برای مدرسه، بیرون و خانه؛ بررسی جنس کتان و پنبه، مدل اسلش و راحتی، مقایسه سایز و شست‌وشو با آب سرد.",
    cats: ["kids"],
    faq: [
      ["برای مدرسه و بیرون چه شلوار پسرانه‌ای بهتر است؟", "اسلش بغل‌نوار کتان کشی به دلیل ایستایی مرتب و انعطاف پارچه هنگام نشستن و حرکت برای مدرسه و بیرون مناسب‌تر است."],
      ["شلوار راحتی نخی با مدل نیم‌بگ چه فرقی دارد؟", "شلوار راحتی نخی سبک و مناسب استفاده روزمره در خانه است، اما نیم‌بگ قواره آزادتر و ظاهر اسپرت‌تری برای بیرون دارد."],
      ["سایز ۷۵ تا ۹۵ شلوار پسرانه را فقط بر اساس سن بگیریم؟", "خیر؛ یک شلوار خوش‌اندازه فرزندتان را اندازه بگیرید و دور کمر و قد آن را با جدول محصول مقایسه کنید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const kidsAll = ctx.products.filter((x) => x.inStock && x.cat === "kids");
      const minK = kidsAll.length ? Math.min(...kidsAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "boys-pants-guide",
        head: "انتخاب شلوار و دورس پسرانه (سایز ۶۰ تا ۹۵) برای مدرسه، بیرون و خانه",
        body: `در پوشاک پسرانه اعداد <b>۶۰ تا ۹۵</b> نشانه <b>قد لباس یا قد شلوار به سانتی‌متر</b> هستند (نه سن). برای مدرسه و بیرون ${a(50020130, "اسلش کتان کشی بغل‌نوار")} و ${a(36616537, "اسلش کتان ۸۰ و ۹۰")}، برای استایل آزاد ${a(58203280, "شلوار اسلش نیم‌بگ تمام‌پنبه (۷۵ تا ۹۵)")}، برای خانه ${a(58203944, "راحتی نخی سبک")} و برای هوای سرد ${a(64346408, "دورس حوله‌ای داخل کرکی ۴۵٪ تخفیف")} آماده ارسالند؛ <b>${fa(kidsAll.length)} مدل</b> از <b class="num">${fa(minK)}</b> تومان موجود است.`,
        pills: `<a class="qans-pill" href="#boys-models-compare">جدول مقایسه ۶ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/kids/">همه پوشاک پسرانه</a><a class="qans-pill" href="${ctx.BASE}/c/kids/slash/">شلوار اسلش پسرانه</a><a class="qans-pill" href="${ctx.BASE}/c/kids/under-1m/">پوشاک پسرانه زیر ۱ میلیون</a><a class="qans-pill" href="${ctx.BASE}/tabriz-bazaar/">خرید مستقیم بازار تبریز</a>`,
        share: `راهنمای خرید شلوار و دورس پسرانه المارت در سایزهای ۶۰ تا ۹۵ (${fa(kidsAll.length)} مدل از ${fa(minK)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "boys-models-compare",
        heading: "جدول مقایسه سایز، پارچه و قیمت مدل‌های پسرانه و نوجوان",
        col2: "جنس پارچه و کاربرد",
        specs: [
          [50020130, "اسلش مدرسه و بیرون (سایز ۸۰ تا ۹۵)", "کتان کشی بغل‌نوار · کمر کشی"],
          [36616537, "اسلش کتان پسرانه (سایز ۸۰ و ۹۰)", "کتان مقاوم · کاربرد روزمره"],
          [58203280, "شلوار اسلش نیم‌بگ (سایز ۷۵ تا ۹۵)", "تمام پنبه نرم · قواره آزاد"],
          [58203944, "شلوار راحتی خانگی (سایز ۸۰ تا ۹۵)", "نخی سبک و تنفس‌پذیر"],
          [64346408, "دورس حوله‌ای زمستانی (سایز ۶۰ و ۶۵)", "داخل کرکی گرم · یقه کشباف"],
          [65848769, "گزینه نوجوان قدبلند (قد ۱۰۰ سانت · L)", "کتان کشی بزرگسال · جیب پشت زیپ‌دار"],
        ],
      });
      return `<p>شلوار پسرانه را بر اساس جایی که بیشتر پوشیده می‌شود انتخاب کنید: مدرسه و بیرون، یا خانه. در <a href="${ctx.BASE}/c/${ctx.CATEGORIES.kids.slug}/">دسته لباس پسرانه</a> مدل‌های متنوع اسلش، نیم‌بگ، راحتی نخی و دورس زمستانی هر کدام کاربرد مشخصی دارند.</p>
${qBox}
${compareTbl}
<h2>۱. اسلش بغل‌نوار و نیم‌بگ؛ برای مدرسه و بیرون</h2>
<p>اسلش شلواری راسته و جمع‌وجور است و بغل‌نوار یعنی نواری روی درز کنار پا دارد که ظاهرش را مرتب‌تر از یک شلوار ساده می‌کند. ${a(50020130, "شلوار اسلش بغل‌نوار کتان کشی")} برای مدرسه، بیرون و مهمانی‌های خودمانی معرفی شده و ${a(36616537, "مدل کتان")} هم برای همین مصارف است؛ اگر فرزندتان قواره آزادتر می‌پسندد، ${a(58203280, "شلوار اسلش نیم‌بگ پنبه‌ای")} در سایزهای ۷۵، ۸۵ و ۹۵ انتخاب مناسبی است.</p>
<h2>۲. راحتی؛ برای خانه و روزمره</h2>
<p>${a(58203944, "شلوار راحتی نخی سبک")} مخصوص خانه و رفت‌وآمد روزمره است. جنس نخی دارد و سبک است. اگر شلوار را بیشتر در خانه می‌پوشد، این مدل را بردارید و شلوار کتان را برای بیرون نگه دارید.</p>
<h2>۳. ست زمستانی پسرانه و سایز و نگهداری</h2>
<p>برای هوای سرد و رفت‌وآمد روزانه، ترکیب ${a(64346408, "دورس حوله‌ای پسرانه داخل کرکی")} با اسلش کتان کشی یا راحتی نخی ست گرم و بادوامی می‌سازد. سایزها عددی هستند (۶۰ تا ۹۵) و فقط با سن تعیین نمی‌شوند؛ یک لباس یا شلوار خوش‌اندازه‌ی فرزندتان را کنار بگذارید و کمر و قد را با اندازه‌های همان مدل مقایسه کنید. برای راهنمایی بیشتر <a href="${ctx.BASE}/size-guide/">سایزیاب</a> را ببینید یا از ما بپرسید. همه مدل‌ها را با آب سرد بشویید تا رنگ و فرم‌شان بماند. کل مجموعه را در <a href="${ctx.BASE}/c/${ctx.CATEGORIES.kids.slug}/">لباس پسرانه</a>، <a href="${ctx.BASE}/c/kids/slash/">شلوار اسلش پسرانه</a> و بخش ${hubLink(ctx, "/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون")} ببینید؛ برای تکمیل ست مدرسه و بیرون، ${hubLink(ctx, "/size/shoes/41/", "کفش سایز ۴۱")} (${a(43999644, "کفش اسپرت دوردوخت زیره PU")}) و برای ست پدر و پسر ${a(58897534, "هودی دورس دو نخ")} هم گزینه مطمئنی است و تطبیق سایز عددی با بزرگسال در <a href="${ctx.BASE}/guide/father-son-teen-winter-outfit-guide/">راهنمای ست زمستانی نوجوان و پدر و پسری</a> آمده است.</p>`;
    },
  },
  {
    slug: "winter-outfit-men",
    date: "2026-11-01",
    updated: "2026-12-15",
    seoTitle: "ست پاییزی و زمستانی مردانه؛ هودی، دورس و شلوار",
    title: "ست پاییزی و زمستانی مردانه؛ هودی، دورس و شلوار را چطور ست کنیم",
    desc: "چند ست ساده و گرم برای پاییز و زمستان: هودی با شلوار اسلش، دورس با کارگو، بلوز آستین‌بلند با شلوار بگ؛ قاعده رنگ، جنس و سایز برای لایه‌پوشی.",
    cats: ["sweat", "pants"],
    faq: [
      ["با هودی یا دورس ساده چه شلواری ست می‌شود؟", "هودی ساده با شلوار اسلش بغل‌نوار و دورس نیم‌زیپ با شلوار کارگو شش جیب خاکی، سبز یا مشکی ترکیب اسپرت و مرتبی می‌سازند."],
      ["برای رنگ‌های پاییزی مثل یشمی، زرشکی و قهوه‌ای چه رنگ شلواری بپوشیم؟", "این رنگ‌ها را کنار یک رنگ پایه مثل مشکی، طوسی، کرمی یا سرمه‌ای بپوشید و دو رنگ پررنگ را هم‌زمان کنار هم نگذارید."],
      ["هودی و دورس را چطور بشوییم تا سرشانه از فرم نیفتد؟", "پشت‌ورو و با آب سرد بشویید و به جای آویزان کردن با چوب‌لباسی در حالت خیس، روی بند پهن کنید تا کش نیاید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasBaggy = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "baggy");
      const hasKnit = sty.stylePages(ctx).some((x) => x.cat === "sweat" && x.slug === "knit");
      const hasThermal = isHubRouteLive(ctx, "/c/pants/thermal/");
      const coldAll = ctx.products.filter((x) => x.inStock && (x.cat === "sweat" || x.cat === "pants"));
      const minCold = coldAll.length ? Math.min(...coldAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "winter-outfit-men",
        head: "۳ ترکیب آماده و گرم پاییز و زمستان با رنگ و سایز استاندارد",
        body: `برای ست بی‌دردسر پاییز و زمستان، یک تکه را ساده نگه دارید: <b>هودی ساده یا دورس سنگ‌شور + اسلش بغل‌نوار/راحتی</b> (${a(62560754, "هودی توکرک")}، ${a(70908714, "دورس باکسی سنگ‌شور گلدوزی")} یا ${a(70914889, "دورس پنبه دورو ورساچ")} با ${a(36854712, "اسپان دمپا ساده")} و در سرما زیر شلوار ${a(70923642, "زیرشلواری بافت کرکی")})، <b>دورس + شلوار کارگو</b> یا <b>بافت یقه اسکی + شلوار بگ</b> کنار ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} (<a href="${ctx.BASE}/c/shoes/black/">مشکی</a> یا <a href="${ctx.BASE}/c/shoes/white/">سفید</a>). هم‌اکنون <b>${fa(coldAll.length)} مدل</b> لباس گرم و شلوار از <b class="num">${fa(minCold)}</b> تومان تا <b>{MAX}</b> آماده ارسال است.`,
        pills: `<a class="qans-pill" href="#winter-outfit-compare">جدول مقایسه ۱۲ مدل ست ↓</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/">هودی و دورس مردانه</a>${hasKnit ? `<a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/knit/">بلوز بافت و یقه اسکی</a>` : ""}${hasThermal ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/thermal/">شلوار گرم و زیرشلواری کرکی</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/pants/baggy/">شلوار بگ و نیم‌بگ</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/black/">کفش اسپرت مشکی</a>`,
        share: `راهنمای ست پاییزی و زمستانی مردانه المارت (${fa(coldAll.length)} مدل گرم و شلوار از ${fa(minCold)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "winter-outfit-compare",
        heading: "جدول مقایسه مدل‌های منتخب ست پاییزی و زمستانی مردانه",
        col2: "پارچه و کاربرد ست",
        specs: [
          [70914889, "دورس پنبه دورو طرح ورساچ (۵ رنگ)", "پنبه دورو اعلا · کشبافت یقه و مچ، جدول سانتی‌متری"],
          [70908714, "دورس باکسی سنگ‌شور گلدوزی (۴ رنگ)", "دورس دو نخ لاکرا سنگ‌شور · قواره آزاد"],
          [62560754, "هودی بیسیک شش رنگ", "دورس توکرک لاکرادار · ست روزمره"],
          [60937967, "سویشرت تمام‌زیپ پرفروش هفته", "پنبه فوتر داخل کرکی · دو رنگ"],
          [68137613, "بافت یقه اسکی زیر کت و کاپشن", "ریزبافت متراکم کشی · ۵ رنگ"],
          [60191258, "دورس دو نخ زیر کاپشن", "۱۰۰٪ پنبه لاکرا · خوش‌فرم"],
          [60209573, "ست آماده بلوز و شلوار کبریتی", "پارچه کبریتی یقه‌دار دو دکمه"],
          [70923642, "زیرشلواری بافت کرکی زمستانی (۳ رنگ)", "بافت کشی داخل کرکی خشتک‌دار · زیر شلوار"],
          [70925545, "شلوار راحتی پشمی نخی گرم", "پشمی نخی طوسی · خانه و زیرشلواری، قد ۱۰۵"],
          [70924612, "شلوار راحتی خشتک‌دار دمپا آزاد", "راحتی طوسی کمرکشی · فاق ۳۴ و قد ۱۰۰"],
          [70295080, "شلوار نخی سایز بزرگ ۳ جیب زیپ‌دار", "نخی خشتک‌دار قدبلند ۱۰۷ تا ۱۱۵ سانت (3XL تا 5XL)"],
          [69808106, "شلوار گرم زمستانی داخل کرکی", "پارچه ضخیم فوتر · کمرکش راحت"],
          [64346408, "دورس حوله‌ای پسرانه ست پدر و پسر", "داخل کرکی · یقه و مچ کشباف"],
        ],
      });
      return `<p>ست کردن لباس در پاییز و زمستان سخت‌تر از تابستان نیست؛ فقط یک قاعده دارد: <b>یک تکه رنگی یا طرح‌دار، بقیه ساده</b>. اگر بالاتنه رنگ پررنگ یا چاپ دارد، شلوار را ساده و تیره بگیرید و برعکس. در ادامه چند ست آماده از همین کالکشن آمده است.</p>
${qBox}
${compareTbl}
<h2>۱. هودی و دورس سنگ‌شور یا دورو + شلوار اسلش</h2>
<p>راحت‌ترین ست روزمره است. ${a(62560754, "هودی بیسیک توکرک")}، ${a(63645940, "هودی مشکی ساده")} یا مدل‌های تازه رسیده‌ای مثل ${a(70908714, "دورس باکسی سنگ‌شور گلدوزی")} و ${a(70914889, "بلوز دورس پنبه دورو طرح ورساچ")} را با ${a(50425812, "شلوار اسلش بغل‌نوار کنفی")} و مدل‌های ${hubLink(ctx, "/c/pants/side-stripe/", "شلوار بغل‌نوار")} بپوشید؛ نوار کناری شلوار، ست ساده را از یکنواختی درمی‌آورد. <a href="${ctx.BASE}/c/shoes/white/">کفش اسپرت سفید</a>، ${a(43999644, "کفش اسپرت دوردوخت")} (${hubLink(ctx, "/size/shoes/41/", "از سایز ۴۱ تا ۴۵")}) یا ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} این ست را کامل می‌کند.</p>
<h2>۲. دورس دو نخ ضخیم + شلوار کارگو</h2>
<p>${a(58897534, "هودی دورس دو نخ ضخیم")} یا ${a(60191258, "دورس دو نخ لاکرا ۱۰۰٪ پنبه")} با ${a(54126455, "شلوار کارگو شش جیب")} ظاهری اسپرت ولی جمع‌وجور می‌سازد. رنگ‌های خاکی و سبز شلوار کارگو با دورس مشکی، سفید یا کرمی بیشترین هماهنگی را دارند.</p>
<h2>۳. بلوز آستین‌بلند و بافت زیر کت + شلوار بگ</h2>
<p>برای روزهایی که هوا هنوز خیلی سرد نیست یا زیر کاپشن و کت می‌پوشید، ${a(60212610, "بلوز آستین‌بلند پنبه")} یا ${a(68137613, "بلوز بافت یقه اسکی ریزبافت ضخیم")} را با ${a(53762676, "شلوار بگ کتان کشی")} (یا دیگر مدل‌های ${hasBaggy ? `<a href="${ctx.BASE}/c/pants/baggy/">شلوار بگ و نیم‌بگ مردانه</a>` : "شلوار بگ"}) بپوشید؛ اگر بین بافت یقه اسکی، سلانیک و دورس دو نخ مردد هستید، <a href="${ctx.BASE}/guide/turtleneck-selanik-vs-dorce-men/">مقایسه لایه‌پوشی زیر کاپشن و محل کار</a> را ببینید. اگر هم دنبال ست پدر و پسری گرم برای شب یلدا هستید، ${a(64346408, "دورس حوله‌ای پسرانه داخل کرکی")} به همراه ${a(50020130, "شلوار اسلش بغل‌نوار پسرانه")}، ${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")}، ${a(36616537, "اسلش کتان ۸۰ و ۹۰")} و ${a(58203944, "شلوار راحتی نخی")} در بخش ${hubLink(ctx, "/c/kids/slash/", "شلوار اسلش پسرانه")} و ${hubLink(ctx, "/c/kids/under-1500k/", "پسرانه زیر ۱٫۵ میلیون")} در سایزهای نوجوان عرضه می‌شود و جدول تطبیق قد تا سایز بزرگسال در <a href="${ctx.BASE}/guide/father-son-teen-winter-outfit-guide/">راهنمای ست زمستانی نوجوان و پدر و پسری</a> آمده است.</p>
<h2>۴. لایه زیرین گرم زمستانی و ست راحت خانه</h2>
<p>اگر حوصله انتخاب ندارید، ${a(60209573, "ست بلوز و شلوار یقه‌دار")} بالا و پایین را از یک پارچه دارد و می‌توانید <a href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر هوشمند ست و کادو</a> را امتحان کنید. در سرمای دی‌ماه برای زیر شلوار اصلی بیرون یا راحتی در خانه‌های سرد، بخش ${hubLink(ctx, "/c/pants/thermal/", "شلوار گرم زمستانی و زیرشلواری کرکی")} انتخاب‌های دقیقی دارد: ${a(70923642, "شلوار زیر بافت کرکی زمستانی")} (بافت کشی با داخل کرکی، طراحی خشتک‌دار و دمپای جمع ۱۴ سانت در ۳ رنگ سرمه‌ای، طوسی و مشکی)، ${a(70925545, "شلوار راحتی پیژامه‌ای پشمی نخی")} (فرم آزاد با فاق ۳۷ سانت)، ${a(69808106, "شلوار گرم داخل کرکی طرح نایک")}، ${a(70924612, "شلوار راحتی خشتک‌دار دمپا آزاد طوسی")} و برای سایز بزرگ قدبلند ${a(70295080, "شلوار راحتی نخی ۳ جیب زیپ‌دار (قد ۱۰۷ تا ۱۱۵)")}.</p>
<h2>قاعده رنگ در فصل سرد</h2>
<ul><li><b>مشکی، طوسی و سرمه‌ای</b> پایه‌اند؛ با هر رنگی ست می‌شوند.</li><li><b>کرمی و سفید</b> ست تیره را روشن‌تر و تمیزتر نشان می‌دهند.</li><li><b>یشمی، زرشکی و قهوه‌ای</b> رنگ‌های پاییزی‌اند؛ آن‌ها را با یک رنگ پایه بپوشید، نه با هم.</li></ul>
<p>رنگ‌های هر کالکشن را در صفحه‌های <a href="${ctx.BASE}/c/sweatshirt/">هودی و دورس</a> (از جمله ${hubLink(ctx, "/c/sweatshirt/navy/", "سرمه‌ای")}، ${hubLink(ctx, "/c/sweatshirt/burgundy/", "زرشکی")}، ${hubLink(ctx, "/c/sweatshirt/brown/", "قهوه‌ای")}، ${hubLink(ctx, "/c/sweatshirt/sky/", "آبی هوایی")}، ${hubLink(ctx, "/c/sweatshirt/two-thread/", "دورس دو نخ")}، ${hubLink(ctx, "/c/sweatshirt/zip/", "سویشرت زیپ‌دار")} و ${hubLink(ctx, "/c/sweatshirt/set/", "ست بلوز و شلوار")})، <a href="${ctx.BASE}/c/pants/">شلوار مردانه</a> (از جمله ${hubLink(ctx, "/c/pants/navy/", "شلوار سرمه‌ای")}) و فهرست ${hubLink(ctx, "/price/under-2m/", "پوشاک زیر ۲ میلیون")} ببینید.</p>
<h2>سایز برای لایه‌پوشی</h2>
<p>اگر هودی یا دورس را روی تیشرت یا بلوز دیگری می‌پوشید، عرض سینه همان مدل را در جدول اندازه صفحه محصول نگاه کنید و با لباسی که الان راحت تنتان است مقایسه کنید. اگر بین دو سایز هستید، برای زمستان سایز بزرگ‌تر معمولاً راحت‌تر است. برای پیدا کردن سایز با قد و وزن، <a href="${ctx.BASE}/size-guide/">سایزیاب</a> را امتحان کنید.</p>
<h2>نگهداری لباس گرم</h2>
<p>هودی و دورس را پشت‌ورو و با آب سرد بشویید و روی بند پهن کنید تا کش نیاید؛ اگر لباس خیس را با چوب‌لباسی آویزان کنید، سرشانه‌اش از فرم می‌افتد.</p>`;
    },
  },
  {
    slug: "fabric-guide",
    date: "2026-11-03",
    updated: "2026-12-08",
    seoTitle: "دورس چیست؟ فرق دورس، اسپان، نخ پنبه و کتان کشی",
    title: "دورس چیست؟ فرق دورس، اسپان، نخ پنبه، کتان کشی و توکرک در لباس مردانه",
    desc: "دورس چیست و دورس دو نخ با سه‌نخ چه فرقی دارد؟ مقایسه اسپان، نخ پنبه ۲۸ و ۳۰، کتان کشی، توکرک و کبریتی + نکته انتخاب سایز هر پارچه در مدل‌های واقعی.",
    cats: ["sweat", "tshirt", "pants"],
    faq: [
      ["دورس چیست و دورس دو نخ با سه‌نخ چه فرقی دارد؟", "دورس پارچه کشباف ضخیم با رویه صاف است که در پاییز و زمستان استفاده می‌شود. دورس دو نخ سبک‌تر و مناسب پاییز و زیر کاپشن است؛ دورس سه‌نخ ضخیم‌تر، سنگین‌تر و مناسب سرمای زمستان است."],
      ["فرق پارچه اسپان با نخ پنبه چیست؟", "نخ پنبه از الیاف طبیعی پنبه با تنفس و جذب عرق بالاست و برای تیشرت تابستانی عالی است. اسپان الیاف ترکیبی یا مصنوعی دارد، کمتر چروک می‌شود و برای شلوار راحتی و لباس ورزشی زیاد استفاده می‌شود."],
      ["تیشرت نخ پنبه ۲۸ بهتر است یا ۳۰؟", "هرچه عدد نمره نخ کوچک‌تر باشد پارچه کلفت‌تر است؛ پس پنبه ۲۸ کمی ضخیم‌تر و ایستاتر از پنبه ۳۰ است، در حالی که پنبه ۳۰ و ۳۲ سبک‌تر و خنک‌ترند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const qBox = guideQans(ctx, {
        slug: "fabric-guide",
        head: "انتخاب سریع جنس پارچه بر اساس فصل و کاربرد",
        body: `برای تیشرت روزمره و تماس مستقیم با پوست <b>نخ پنبه ۲۸ یا ۳۰</b> (${a(54235165, "تیشرت مشکی پنبه ۲۸")})، برای پاییز و زیر کاپشن <b>دورس دو نخ لاکرادار</b> (${a(60191258, "مدل ۱۰۰٪ پنبه")} و ${a(68950017, "دورس سایز بزرگ 4XL و 5XL")})، برای سرما <b>دورس سه‌نخ توکرک</b> (${a(63645940, "هودی مشکی توکرک ۲۵٪ تخفیف")})، برای شلوار بیرون <b>کتان کشی</b> (${a(69805513, "جاگر ۵ جیب کتان اعلا")}) و برای راحتی خانه <b>اسپان و تمام‌نخ</b> (${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")}) بهترین انتخاب‌اند.`,
        pills: `<a class="qans-pill" href="#fabric-guide-compare">جدول مقایسه ۹ پارچه ↓</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/cotton/">تیشرت نخ پنبه</a><a class="qans-pill" href="${ctx.BASE}/c/pants/katan/">شلوار کتان مردانه</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/dorce/">همه دورس‌های مردانه</a>`,
        share: `فرق دورس دو نخ، سه‌نخ توکرک، اسپان، نخ پنبه و کتان کشی در لباس مردانه — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "fabric-guide-compare",
        heading: "جدول مقایسه پارچه‌های پرفروش المارت در مدل‌های واقعی موجود",
        col2: "نوع پارچه و ویژگی بافت",
        specs: [
          [54235165, "نخ پنبه ۲۸ (تیشرت چهارفصل)", "الیاف طبیعی پنبه · ضخیم و غیربدن‌نما"],
          [53718702, "نخ پنبه ۳۰ (تیشرت خنک سایز بزرگ)", "تنفس‌پذیر و نرم · قد ۸۱ تا ۸۴ سانت"],
          [60191258, "دورس دو نخ لاکرا (پاییز و زیر کاپشن)", "۱۰۰٪ پنبه با کشسانی لاکرا"],
          [68950017, "دورس دو نخ لاکرا سایز بزرگ", "ایستایی بالا و دوخت صنعتی"],
          [65851800, "دورس سه‌نخ توکرک (سرمای زمستان)", "داخل کرکی ضخیم و گرم · برش باکسی"],
          [63645940, "دورس توکرک لاکرادار (هودی زمستانی)", "داخل کرکی نرم · دوخت دوسوزنه"],
          [69805513, "کتان اعلا (شلوار بیرون سایز بزرگ)", "تاری‌پودی مقاوم · ۵ جیب دمپاکش"],
          [36854712, "اسپان نخی (شلوار راحتی و ورزش)", "سبک، کم‌چروک و ثبات رنگ در شست‌وشو"],
          [60467399, "کبریتی (پولوشرت نیمه‌رسمی)", "خطوط ریز برجسته و کم‌چروک"],
        ],
      });
      return `<p>روی برچسب و توضیح لباس‌های بازار اسم‌هایی مثل دورس، اسپان، نخ پنبه و کتان کشی زیاد می‌بینید. اینجا هر کدام را کوتاه توضیح داده‌ایم تا بدانید چه می‌خرید.</p>
${qBox}
${compareTbl}
<figure class="edu-card"><img src="${ctx.BASE}/assets/img/infocard-fabric-macro.webp" alt="مقایسه نمای نزدیک بافت دورس توکرک، دورس دو نخ لاکرا، کتان کشی و مازراتی دبل در پوشاک مردانه المارت" width="1200" height="675" loading="lazy" decoding="async"><figcaption><b>مقایسه نزدیک ۴ بافت پرکاربرد بازار تبریز:</b> <b>دورس توکرک</b> (داخل کرکی برس‌خورده برای سرمای زمستان)، <b>دورس دو نخ لاکرا</b> (رویه صاف و کشسان برای پاییز و زیر کاپشن)، <b>کتان کشی</b> (بافت مورب مقاوم برای شلوار بیرون) و <b>مازراتی دبل</b> (ایستایی صاف و کم‌چروک برای محل کار و مهمانی).</figcaption></figure>
<h2>دورس چیست؟</h2>
<p>دورس یک نوع پارچه کشباف (بافتنی) است که رویش صاف و پشتش حلقه‌حلقه یا کرکی است. لباسی که از این پارچه دوخته شود را هم «دورس» می‌گویند: بلوز آستین‌بلند گرم بدون کلاه و زیپ. دورس از تیشرت ضخیم‌تر و گرم‌تر است و برای پاییز و زمستان پوشیده می‌شود؛ مثل ${a(60191258, "دورس دو نخ لاکرا")} و ${a(68950017, "بلوز دورس دو نخ سایز بزرگ 4XL و 5XL")}.</p>
<h2>دورس دو نخ و سه نخ چه فرقی دارند؟</h2>
<p>«نخ» تعداد رشته‌هایی است که در بافت به هم تابیده شده‌اند. <b>دو نخ</b> سبک‌تر و انعطاف‌پذیرتر است و برای پاییز و داخل خانه مناسب است. <b>سه نخ</b> ضخیم‌تر، سنگین‌تر و گرم‌تر است و برای زمستان سرد انتخاب بهتری است. اگر دورس «لاکرا» باشد (مانند مدل‌های <a href="${ctx.BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار مردانه</a>) کمی الیاف کشسان دارد و در یقه و مچ شل نمی‌شود؛ تفاوت دقیق آن با بافت ریز یقه اسکی و سلانیک در <a href="${ctx.BASE}/guide/turtleneck-selanik-vs-dorce-men/">راهنمای انتخاب لباس زیر کاپشن و محل کار</a> بررسی شده است.</p>
<h2>توکرک یعنی چه؟</h2>
<p>توکرک (داخل کرکی) یعنی سطح داخلی پارچه برس خورده و نرم و پرزدار شده است. این لایه هوا را نگه می‌دارد و لباس را گرم‌تر می‌کند؛ برای همین بیشتر در هودی و سویشرت زمستانی استفاده می‌شود، مثل ${a(62560754, "هودی بیسیک توکرک")} و ${a(63645940, "هودی مشکی توکرک لاکرادار")}.</p>
<h2>فرق اسپان با نخ پنبه</h2>
<ul><li><b>نخ پنبه</b> از الیاف طبیعی پنبه است؛ عرق را جذب می‌کند، خنک است و حساسیت پوستی کمتری دارد (مثل ${a(58203280, "شلوار اسلش نیم‌بگ تمام پنبه")}). در شست‌وشوی داغ ممکن است کمی آب برود.</li><li><b>اسپان</b> (در بازار ایران) معمولاً به پارچه‌ای گفته می‌شود که الیاف مصنوعی یا ترکیبی دارد؛ ارزان‌تر است، کمتر چروک می‌شود و رنگش بادوام است، اما به خنکی پنبه نیست.</li></ul>
<p>برای تیشرت تابستانی و لباسی که مستقیم روی پوست است، نخ پنبه بهتر است؛ برای شلوار راحتی و ورزشی که زیاد شسته می‌شود، اسپان هم انتخاب خوبی است، مثل ${a(36854712, "شلوار اسپان دمپا ساده")}.</p>
<h2>نخ پنبه ۲۸ و ۳۰ یعنی چه؟</h2>
<p>عدد، نمره نخ است: هرچه عدد <b>کوچک‌تر</b> باشد، نخ کلفت‌تر و پارچه ضخیم‌تر است. پنبه ۲۸ کمی ضخیم‌تر از ۳۰ و ۳۲ است، دیرتر فرمش را از دست می‌دهد و بدن‌نما نیست؛ مثل ${a(54235165, "تیشرت مشکی پنبه ۲۸")}. نمره‌های بالاتر نازک‌تر و خنک‌ترند و برای گرمای شدید مناسب‌ترند.</p>
<h2>کتان کشی چیست؟</h2>
<p>کتان در بازار پوشاک ایران به پارچه بافته‌شده (تاری‌پودی) محکم با بافت مورب گفته می‌شود که برای شلوار استفاده می‌شود. «کشی» یعنی کمی الیاف کشسان دارد؛ پس هم فرم مرتب شلوار را دارد و هم هنگام نشستن و راه رفتن راحت است. ${a(54126455, "شلوار کارگو شش جیب کتان")}، ${a(69805513, "شلوار جاگر ۵ جیب کتان اعلا")} و <a href="${ctx.BASE}/c/pants/katan/">شلوارهای کتان مردانه</a> را ببینید؛ همچنین اگر بین چند پارچه شلوار مردد هستید، <a href="${ctx.BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه شلوار مازراتی دبل، کتان کشی و اسلش اسپان</a> کمک‌تان می‌کند.</p>
<h2>کبریتی و مراکشی</h2>
<p><b>کبریتی</b> بافتی با خط‌های ریز برجسته و موازی است (شبیه چوب کبریت‌های کنار هم) که به لباس جلوه می‌دهد؛ مثل ${a(60467399, "پولوشرت کبریتی یقه سفید")} و ${a(68406079, "شلوار بگ بافت کبریتی بیسکویتی")}. <b>مراکشی</b> در بازار به پارچه کشبافی با بافت ریز برجسته و خنک گفته می‌شود که درباره ویژگی‌های آن بیشتر در <a href="${ctx.BASE}/guide/moroccan-fabric-men/">این راهنما</a> می‌خوانید.</p>
<h2>سنگشور یعنی چه؟</h2>
<p>سنگشور (استون‌واش) یعنی لباس بعد از دوخت با سنگ یا مواد مخصوص شسته شده تا رنگش کمی کهنه و نرم شود. نتیجه، لباسی با ظاهر وینتیج است که از همان روز اول جمع نمی‌شود.</p>
<h2>کدام را بخرم؟</h2>
<ul><li>تابستان و تیشرت روزمره: نخ پنبه (۲۸ تا ۳۰).</li><li>پاییز: دورس دو نخ یا بلوز پنبه آستین‌بلند.</li><li>زمستان: دورس سه نخ یا هودی توکرک.</li><li>شلوار بیرون: کتان کشی؛ شلوار خانه و ورزش: نخی یا اسپان.</li></ul>
<p>برای مقایسه هودی، سویشرت و دورس از نظر کاربرد، <a href="${ctx.BASE}/guide/hoodie-sweatshirt/">این راهنما</a> را بخوانید.</p>`;
    },
  },
  {
    slug: "yalda-outfit-men",
    date: "2026-11-03",
    updated: "2026-12-15",
    seoTitle: "لباس شب یلدا مردانه ۱۴۰۵ | ست زرشکی، یشمی و تا {MAX:sweat}",
    title: "لباس شب یلدا مردانه ۱۴۰۵؛ ست یلدایی شیک بدون طرح هندوانه (مردانه و پدر و پسر)",
    desc: "برای شب یلدا ۳۰ آذر ۱۴۰۵ چه بپوشیم؟ جدول ست یلدایی مردانه و پدر و پسر با رنگ زرشکی، یشمی و مشکی (بدون طرح هندوانه)، سایز L تا {MAX} با قیمت روز و ارسال فوری.",
    cats: ["sweat", "polo", "pants", "kids"],
    faq: [
      ["برای شب یلدا ۱۴۰۵ آقایان چه رنگی بپوشند تا بدون طرح هندوانه هم یلدایی و شیک باشد؟", "بهترین انتخاب، پوشیدن رنگ‌های اصیل یلدا در قالب لباس‌های ساده و کاربردی است: زرشکی تیره (رنگ انار) یا سبز یشمی و سبز تیره در کنار شلوار مشکی، طوسی یا کرمی. این ترکیب هم در عکس شب یلدا جلوه گرم و شیکی دارد و هم در بقیه ماه‌های پاییز و زمستان استفاده می‌شود."],
      ["هزینه ست لباس شب یلدا مردانه و پسرانه چقدر است؟", "در مجموعه المارت بر اساس بودجه چند انتخاب آماده وجود دارد: گزینه‌های اقتصادی زیر ۱ میلیون تومان (تیشرت یقه‌دار سبز و شلوار اسلش پسرانه)، میان‌رده ۱٫۵ تا ۲ میلیون تومان (دورس دو نخ زرشکی و پولوشرت کبریتی یشمی) و مدل‌های زمستانی ۲٫۲ تا ۲٫۹ میلیون تومان (هودی توکرک، دورس سایز بزرگ و ست یقه‌دار کبریتی). قیمت روز هر مدل در جدول همین صفحه به‌روز می‌شود."],
      ["ست یلدایی پدر و پسر یا سایز بزرگ (3XL تا {MAX}) را چطور هماهنگ کنیم؟", "برای ست پدر و پسر نیازی به دو لباس کاملاً یک‌شکل نیست؛ کافی است هر دو طیف یشمی یا سبز را با شلوار مشکی یا طوسی ست کنند. برای آقایان درشت‌اندام نیز دورس و تیشرت تا {MAX:sweat} و شلوار اسلش کتان کشی تا {MAX:pants} با جدول اندازه سانتی‌متری عرضه می‌شود."],
      ["چه زمانی برای لباس شب یلدا (۳۰ آذر) سفارش ثبت کنیم تا به‌موقع برسد؟", "تمام سفارش‌ها از روز اول کاری پس از ثبت، از حجره المارت در بازار سرپوشیده تبریز ارسال می‌شوند. برای اطمینان از تحویل پیش از شلوغی پست در روزهای پایانی آذر، ثبت سفارش در نیمه دوم آذر بهترین زمان است و در شهر تبریز امکان ارسال با پیک یا خرید حضوری هم فراهم است."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const liveCols = (x) => (x ? x.colors.filter((_, i) => x.colorInStock.includes(i)) : []);
      const szSpan = (x) => {
        const z = x ? liveSizes(x) : [];
        return z.length > 1 ? `${fmtSize(z[0])} تا ${fmtSize(z[z.length - 1])}` : (z[0] ? fmtSize(z[0]) : "قواره آزاد");
      };
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const aPrice = (id, t) => {
        const x = p(id);
        if (!x) return t;
        const off = x.oldPrice && x.oldPrice > x.price ? ` (${fa(Math.round((1 - x.price / x.oldPrice) * 100))}٪ تخفیف)` : "";
        return `<a href="${pUrl(ctx, x)}">${t}</a> (<span class="num">${fa(x.price)}</span> تومان${off})`;
      };
      const poolIds = [43994736, 60094668, 60467399, 60211729, 62560754, 65851800, 60937967, 60209573, 68950017, 54125344, 53762676, 64346408, 36616537, 50020130, 58897534, 70914889, 70908714, 70923642];
      const yaldaList = poolIds.map(p).filter(Boolean);
      const minP = yaldaList.length ? Math.min(...yaldaList.map((x) => x.price)) : 0;
      const maxP = yaldaList.length ? Math.max(...yaldaList.map((x) => x.price)) : 0;
      const guideUrl = `${ctx.SITE_URL}/guide/yalda-outfit-men/`;
      const tgShare = `https://t.me/share/url?url=${encodeURIComponent(guideUrl)}&text=${encodeURIComponent("جدول ست لباس شب یلدا مردانه و پدر و پسر ۱۴۰۵ (زرشکی، یشمی و مشکی) — المارت")}`;
      const waShare = `https://wa.me/?text=${encodeURIComponent(`پیشنهاد ست لباس شب یلدا مردانه و پسرانه ۱۴۰۵ در المارت: ${guideUrl}`)}`;
      const setItem = p(60209573);
      const setCols = liveCols(setItem);
      const yaldaSpecs = [
        [43994736, "اقتصادی سبز یلدایی (زیر ۱ میلیون)", "تیشرت یقه‌دار دو دکمه سبز نخ سوزنی", null],
        [60094668, "دورهمی زرشکی و مشکی (۱ تا ۲ میلیون)", "دورس دو نخ لاکرا ۱۰۰٪ پنبه (زرشکی و مشکی)", null],
        [60467399, "نیمه‌رسمی یشمی و مشکی (تخفیف‌دار)", "پولوشرت کبریتی یقه سفید", [53762676, "شلوار بگ کتان کشی یشمی", "شلوار"]],
        [70908714, "اسپرت یشمی و ذغالی سنگ‌شور", "دورس باکسی گلدوزی سنگ‌شور", [70923642, "شلوار زیر بافت کرکی ۳ رنگ", "زیرشلواری"]],
        [70914889, "مرتب دورهمی ۵ رنگ (تا 3XL)", "دورس پنبه دورو طرح ورساچ", null],
        [62560754, "گرم و توکرک یشمی / مشکی", "هودی بیسیک توکرک یشمی", [60937967, "سویشرت تمام‌زیپ داخل کرکی", "سویشرت"]],
        [60209573, `ست یکدست آماده (${setCols.length ? setCols.slice(0, 2).join(" و ") : "زمستانی"})`, "ست بلوز و شلوار یقه‌دار کبریتی", null],
        [68950017, "سایز بزرگ واقعی (4XL تا {MAX})", "بلوز دورس دو نخ سایز بزرگ مشکی", [54125344, "شلوار اسلش کتان کشی یشمی", "شلوار"]],
        [64346408, "ست پسرانه و پدر و پسر", "دورس حوله‌ای پسرانه یشمی", [50020130, "شلوار اسلش پسرانه بغل‌نوار", "شلوار"]],
      ];
      const yaldaEntries = yaldaSpecs
        .map(([id, style, label, pair]) => ({ main: p(id), style, label, extraProd: pair && p(pair[0]), pair }))
        .filter((x) => x.main);
      const copyYaldaLines = yaldaEntries.map(({ main, style, label, extraProd, pair }, idx) => {
        const dp = discountPct(main);
        const pairTxt = extraProd ? ` + ${pair[1]} (${fa(extraProd.price)} تومان)` : "";
        return `${fa(idx + 1)}) ${style}: ${label}${pairTxt} — سایز ${szSpan(main)} — ${fa(main.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف)` : ""}\n${ctx.SITE_URL}/p/${main.id}/`;
      }).join("\n");
      const copyYaldaText = `🍉 لیست آماده ست لباس شب یلدا (۳۰ آذر) و کادوی روز پدر (۲ دی ۱۴۰۵) — المارت بازار تبریز:\n\n${copyYaldaLines}\n\nارسال از روز اول کاری با پست به سراسر ایران و پیک فوری در تبریز | سایزبندی تا {MAX}\nراهنمای ست یلدا: ${guideUrl}`;
      const rows = yaldaEntries.map(({ main, style, label, extraProd, pair }) => {
        const extra = extraProd ? ` + <a href="${pUrl(ctx, extraProd)}">${pair[1]}</a>` : "";
        const off = main.oldPrice && main.oldPrice > main.price ? ` <small>(${fa(Math.round((1 - main.price / main.oldPrice) * 100))}٪ تخفیف)</small>` : "";
        const extraPrice = extraProd ? `<br><small>${pair[2]}: <span class="num">${fa(extraProd.price)}</span> تومان</small>` : "";
        return `<tr><td>${style}</td><td><a href="${pUrl(ctx, main)}">${label}</a>${extra}</td><td style="font-weight:700">${sizeSpanHtml(szSpan(main))}</td><td class="num"><b>${fa(main.price)}</b> تومان${off}${extraPrice}</td></tr>`;
      }).join("");
      const setColorText = setCols.length ? setCols.join("، ") : "زمستانی";
      return `<p>شب یلدا (۳۰ آذر ۱۴۰۵) بیشتر یک دورهمی خانوادگی است تا مهمانی رسمی؛ لباس باید گرم و راحت باشد و در عکس‌ها خوب دیده شود. به‌جای چاپ‌های هندوانه‌ای تکراری که بعد از یک شب کنار گذاشته می‌شوند، کافی است <b>رنگ یلدا</b> را در لباسی بپوشید که تا پایان زمستان کاربردی بماند.</p>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه انتخاب ست شب یلدا ۳۰ آذر ۱۴۰۵</span></div><p>${yaldaList.length ? `در حال حاضر <b>${fa(yaldaList.length)} مدل</b> متناسب با رنگ‌های یلدا (زرشکی، یشمی، سبز و مشکی) در سایز <b>L تا {MAX}</b> و بازه قیمت <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان در المارت آماده ارسال است؛ از تیشرت و دورس اقتصادی تا ست پسرانه و سایز بزرگ.` : "پیشنهادهای ست شب یلدا المارت بر اساس رنگ‌های زرشکی، یشمی و مشکی بدون طرح هندوانه آماده شده‌اند."}</p><div class="qans-pills"><a class="qans-pill" href="#yalda-table">جدول بودجه و سایز ↓</a><a class="qans-pill" href="#yalda-colors">مدل‌های زرشکی و یشمی</a><a class="qans-pill" href="#yalda-family">ست پدر و پسر و سایز بزرگ</a><a class="qans-pill" href="${ctx.BASE}/size-guide/">سایزیاب ۱۰ ثانیه‌ای</a><button type="button" class="qans-pill" data-copy-tpl="copy-list-yalda-outfits">کپی لیست ست یلدا با قیمت روز برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک‌گذاری در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-list-yalda-outfits">${esc(copyYaldaText)}</template>
<h2 id="yalda-table">جدول سریع ست یلدا بر اساس بودجه و سایز</h2>
<table><thead><tr><th>سبک و رنگ ست</th><th>مدل پیشنهادی موجود</th><th>سایز</th><th>قیمت روز</th></tr></thead><tbody>${rows}</tbody></table>
<h2>رنگ‌های یلدایی شیک برای آقایان (بدون طرح هندوانه)</h2>
<ul><li><b>زرشکی و قرمز تیره:</b> رنگ انار است، اما در لباس مردانه وقتی تیره باشد شیک‌تر از قرمز روشن دیده می‌شود. <a href="${ctx.BASE}/c/sweatshirt/burgundy/">دورس و هودی زرشکی</a> با شلوار مشکی یا طوسی بهترین ترکیب دورهمی است.</li><li><b>یشمی و سبز تیره:</b> یادآور پوست هندوانه با وقار مردانه؛ در <a href="${ctx.BASE}/c/sweatshirt/jade/">دورس و بلوز یشمی مردانه</a> کنار شلوار کرمی یا مشکی بسیار خوش‌عکس می‌شود.</li><li><b>مشکی و طوسی:</b> رنگ شب بلند؛ وقتی یک بالاتنه یا شلوار <a href="${ctx.BASE}/c/sweatshirt/black/">مشکی</a> با یقه یا جزئیات یشمی و زرشکی ترکیب شود، استایل یلدایی کامل است.</li></ul>
<h2>۱. ست گرم و ساده برای دورهمی</h2>
<p>برای مهمانی خانگی و عکس کنار کرسی یا میز یلدا، ${aPrice(60094668, "دورس دو نخ لاکرا ۱۰۰٪ پنبه")} در رنگ زرشکی یا مشکی یا مدل تازه ${aPrice(70908714, "بلوز دورس دو نخ لاکرا سنگ‌شور باکسی گلدوزی")} (در رنگ سبز یشمی و ذغالی سنگ‌شور) همراه با ${a(53762676, "شلوار بگ کتان کشی بغل‌نوار")} یا ${a(68406079, "شلوار بگ بافت بیسکویتی کمرکش")} و ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} انتخاب راحتی است. اگر هوای خانه گرم است، ${aPrice(60211729, "بلوز آستین‌بلند پنبه")} یا ${aPrice(60212610, "بلوز پنبه ۲۸ نواری")} در رنگ یشمی سبک‌تر و خنک‌تر می‌ایستد.</p>
<h2>۲. ست مرتب‌تر و یقه‌دار برای خانه بزرگ‌ترها</h2>
<p>اگر مهمانی کمی رسمی‌تر است، یقه ظاهر را مرتب‌تر نشان می‌دهد: ${aPrice(60467399, "پولوشرت کبریتی یقه سفید")} در رنگ یشمی یا مشکی برای پاییز گرم و ایستا است، ${aPrice(70914889, "بلوز دورس پنبه دورو طرح ورساچ")} (در ۵ رنگ و سایز L تا 3XL با جدول سانتی‌متری دقیق) جلوه‌ای مرتب و کادویی دارد، و برای بودجه اقتصادی زیر یک میلیون تومان، ${aPrice(43994736, "تیشرت یقه‌دار دو دکمه سبز")} گزینه‌ای شیک و به‌صرفه است.</p>
<h2>۳. هودی توکرک، سویشرت تمام‌زیپ یا ست یکدست</h2>
<p>برای دورهمی‌های شب سرد آذر و بیرون رفتن، ${aPrice(62560754, "هودی بیسیک توکرک یشمی")}، ${aPrice(65851800, "هودی سه‌نخ باکسی نایک")} و ${aPrice(60937967, "سویشرت کلاه‌دار تمام‌زیپ داخل کرکی")} در کنار ${aPrice(70923642, "شلوار زیر بافت کرکی زمستانی")} (بافت کشسان ۳ رنگ با طراحی خشتک‌دار زیر شلوار اصلی) گرمای مطمئنی دارند. اگر می‌خواهید بالا و پایین یکدست باشد، ${aPrice(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")} هم‌اکنون در رنگ‌های ${setColorText} آماده سفارش است.</p>
<h2>۴. ست پدر و پسر برای عکس خانوادگی</h2>
<p>برای عکس یلدا لازم نیست لباس‌ها کاملاً عین هم باشند؛ کافی است هر دو در یک طیف رنگ سبز/یشمی یا مشکی بپوشند. پدر ${aPrice(58897534, "هودی دورس دو نخ سبز")} یا ${a(62560754, "هودی توکرک یشمی")} بپوشد و پسر ${aPrice(64346408, "دورس حوله‌ای پسرانه داخل کرکی")} یشمی را با ${aPrice(36616537, "شلوار اسلش پسرانه بغل‌نوار")}، ${a(50020130, "شلوار اسلش کتان کشی پسرانه")} یا برای مهمانی خانگی ${a(58203944, "شلوار راحتی نخی پسرانه")} از بخش ${hubLink(ctx, "/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون تومان")} ست کند.</p>
<h2>۵. ست یلدا برای آقایان سایز بزرگ (3XL تا {MAX})</h2>
<p>در قواره‌های درشت، رنگ‌های تیره با برش استاندارد بالاتنه را کشیده‌تر نشان می‌دهند؛ ${aPrice(68950017, "بلوز دورس دو نخ لاکرا سایز بزرگ")} (سایز 4XL و 5XL) همراه با ${aPrice(54125344, "شلوار اسلش کتان کشی یشمی تا {MAX:pants}")} راحت‌ترین ترکیب برای نشستن طولانی شب یلدا است. برای اطمینان از سایز، <a href="${ctx.BASE}/size/weight/">جدول سایز بر اساس وزن</a> و <a href="${ctx.BASE}/guide/big-size-men/">راهنمای لباس مردان شکم‌دار</a> را ببینید.</p>
<h2>زمان سفارش پیش از ۳۰ آذر و ۲ دی (پست شهرستان در برابر پیک فوری تبریز)</h2>
${yaldaShippingSteps(ctx, "آخرین بازه مطمئن ارسال پستی شهرستان‌ها: بسته در روز اول کاری از تبریز به پست پیشتاز سپرده می‌شود (۲ تا ۵ روز کاری زمان پست تا رسیدن پیش از ۳۰ آذر یلدا و چهارشنبه ۲ دی روز پدر).")}
<p>سفارش‌ها از روز اول کاری از <a href="${ctx.BASE}/tabriz-bazaar/">حجره المارت در بازار سرپوشیده تبریز</a> ارسال می‌شوند و جزئیات پست پیشتاز و تعویض سایز در صفحه <a href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a> آمده است. اگر کنار لباس خودتان دنبال ایده هدیه برای شب یلدا و روز مرد و پدر (چهارشنبه ۲ دی ۱۴۰۵ — ۱۳ رجب) هستید، <a href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی شب یلدا و روز مرد و پدر</a> را بر اساس بودجه ببینید.</p>`;
    },
    sections: (ctx) => {
      const withColor = (item, re) => {
        if (!item) return null;
        const i = item.colors.findIndex((c, k) => re.test(c) && item.colorInStock.includes(k) && (item.colorImages || []).includes(k));
        return i >= 0 ? { ...item, mainColor: i } : item;
      };
      const pickWithColors = (specs, cats, n = 4) => {
        const seen = new Set();
        const out = [];
        for (const [id, re] of specs) {
          const hit = ctx.products.find((x) => x.id === id && x.inStock);
          if (hit && !seen.has(hit.id)) {
            seen.add(hit.id);
            out.push(re ? withColor(hit, re) : hit);
          }
        }
        const rest = ctx.products
          .filter((x) => x.inStock && cats.includes(x.cat) && !seen.has(x.id))
          .sort((a, b) => (b.featured - a.featured) || ((b.sales || 0) - (a.sales || 0)) || a.price - b.price);
        for (const item of rest) {
          if (out.length >= n) break;
          seen.add(item.id);
          out.push(item);
        }
        return out.slice(0, n);
      };
      const colorPicks = pickWithColors([[60094668, /زرشک/], [60467399, /یشم/], [60211729, /یشم/], [60937967, /مشک/]], ["sweat", "polo"]);
      const familyPicks = pickWithColors([[60209573, /مشک/], [64346408, /یشم/], [68950017, /مشک/], [54125344, /یشم/]], ["kids", "sweat", "pants"]);
      return `${colorPicks.length ? `<section class="sec-sm bg-cream" id="yalda-colors"><div class="wrap"><div class="sec-head"><div><span class="kicker">رنگ‌های شب یلدا · موجودی زنده</span><h2>پیشنهادهای زرشکی، یشمی و مشکی شب یلدا</h2></div><a class="link" href="${ctx.BASE}/c/${ctx.CATEGORIES.sweat.slug}/">همه هودی‌ها و دورس‌ها</a></div><div class="grid">${colorPicks.map((x) => card(ctx, x)).join("")}</div></div></section>` : ""}
${familyPicks.length ? `<section class="sec-sm" id="yalda-family"><div class="wrap"><div class="sec-head"><div><span class="kicker">ست خانوادگی و قواره آزاد تا {MAX}</span><h2>ست یکدست، پدر و پسر و سایز بزرگ یلدا</h2></div><a class="link" href="${ctx.BASE}/big-size/">همه مدل‌های سایز بزرگ</a></div><div class="grid">${familyPicks.map((x) => card(ctx, x)).join("")}</div></div></section>` : ""}`;
    },
  },
  {
    slug: "moroccan-fabric-men",
    date: "2026-11-03",
    updated: "2026-12-08",
    seoTitle: "پیراهن و تیشرت مراکشی مردانه؛ ویژگی‌های پارچه مراکشی",
    title: "پیراهن و تیشرت مراکشی مردانه؛ پارچه مراکشی چیست و برای چه کسی مناسب است",
    desc: "پارچه مراکشی در لباس مردانه چیست؟ بررسی پیراهن و تیشرت یقه انگلیسی مراکشی، تفاوت با نخ پنبه، چروک‌پذیری، انتخاب سایز L تا {MAX:polo} و شستشو با مدل واقعی.",
    cats: ["shirt", "tshirt"],
    faq: [
      ["پارچه مراکشی در لباس مردانه چیست؟", "یک پارچه کشباف با سطح برجسته (کبریتی، بیسکویتی یا لوزی) است که طرح آن داخل خود بافت شکل گرفته و به بدن نمی‌چسبد."],
      ["پیراهن مراکشی بهتر است یا تیشرت نخ پنبه؟", "برای مهمانی، سفر و محیط کار به دلیل کم‌چروک بودن پیراهن مراکشی مرتب‌تر است؛ برای ورزش، گرمای شدید و پوست حساس نخ پنبه خالص خنک‌تر است."],
      ["پیراهن و تیشرت مراکشی را چطور بشوییم و اتو کنیم؟", "پشت‌ورو با آب سرد یا ولرم و دور ملایم بشویید، روی چوب‌لباسی خشک کنید و در صورت نیاز از پشت پارچه اتوی ملایم بزنید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const qBox = guideQans(ctx, {
        slug: "moroccan-fabric-men",
        head: "پارچه مراکشی، بیسکویتی و بافت برجسته مردانه چه فرقی با نخ پنبه دارند؟",
        body: `پارچه مراکشی، <b>بافت بیسکویتی</b> (${a(68406079, "شلوار بگ بافت بیسکویتی نایک با ۴۸٪ تخفیف")}) و <b>کبریتی</b> (${a(60467399, "پولوشرت کبریتی یقه سفید")}) نوعی کشباف ریزبرجسته و کم‌چروک‌اند که به بدن نمی‌چسبند و با آب ۳۰ درجه و خشک‌کردن روی چوب‌لباسی فرمشان را حفظ می‌کنند.`,
        pills: `<a class="qans-pill" href="#moroccan-fabric-compare">جدول مقایسه ۸ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/cream/">پولوشرت کرمی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/baggy/">شلوار بگ بیسکویتی و کتان</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/cotton/">تیشرت نخ پنبه</a>`,
        share: `آشنایی با پارچه مراکشی، بافت بیسکویتی و کبریتی مردانه (مزایا، شست‌وشو و مقایسه با نخ پنبه) — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "moroccan-fabric-compare",
        heading: "جدول مقایسه مدل‌های بافت بیسکویتی، کبریتی، یقه انگلیسی و نخ پنبه موجود",
        col2: "نوع بافت و ایستایی",
        specs: [
          [54116388, "یقه انگلیسی جایگزین پیراهن مراکشی", "بافت برجسته خارجی · خنک و کشسان"],
          [68406079, "شلوار بگ بافت بیسکویتی", "بافت مربعی بیسکویتی · کمرکش بنددار"],
          [60467399, "پولوشرت کبریتی یقه سفید", "بافت خطی کبریتی · کم‌چروک و مرتب"],
          [46295449, "تیشرت راه‌راه بافت سه‌بعدی", "بافت برجسته در خود پارچه (بدون چاپ)"],
          [60209573, "ست بلوز و شلوار یقه‌دار", "پارچه کبریتی · دو دکمه نیمه‌رسمی"],
          [60192679, "پولوشرت آستین‌بلند یقه‌دار", "پنبه دو نخ لاکرا · ۶ رنگ کاربردی"],
          [54235165, "جایگزین نخ پنبه خالص (پوست حساس)", "نخ پنبه ۲۸ طبیعی · جذب رطوبت بالا"],
          [53718702, "جایگزین نخ پنبه سایز بزرگ (4XL و 5XL)", "نخ پنبه ۳۰ خنک · قد بلند ۸۱ تا ۸۴ سانت"],
        ],
      });
      return `<p>اگر «پارچه مراکشی» را جستجو کنید، بیشتر مطالب درباره لباس‌های سنتی کشور مراکش است. در بازار پوشاک ایران اما «مراکشی» اسم یک نوع پارچه است که در پیراهن آستین کوتاه، تیشرت و پولوشرت مردانه زیاد دیده می‌شود. این صفحه همان را توضیح می‌دهد.</p>
${qBox}
${compareTbl}
<h2>پارچه مراکشی در لباس مردانه یعنی چه؟</h2>
<p>پارچه‌ای حلقوی (کشباف) است که روی آن نقش‌های ریز برجسته بافته شده؛ گاهی به شکل خطوط موازی (کبریتی)، گاهی دانه‌دانه (بیسکویتی) و گاهی لوزی. طرح در خود بافت است، نه چاپ؛ پس با شست‌وشو پاک نمی‌شود. چون سطح پارچه برجسته است، کمتر به بدن می‌چسبد.</p>
<h2>ویژگی‌ها</h2>
<ul><li><b>کم‌چروک:</b> بیشتر لباس‌های بافت مراکشی و کبریتی بدون اتو هم مرتب می‌مانند؛ برای سفر و محل کار راحت‌اند.</li><li><b>کمی کشسان:</b> مثل بقیه پارچه‌های کشباف، هنگام نشستن و حرکت جا باز می‌کنند.</li><li><b>بدن‌نما نیست:</b> بافت برجسته، چین و برجستگی‌های بدن را کمتر نشان می‌دهد.</li><li><b>مناسب فصل گرم و معتدل:</b> برای بهار و تابستان و روزهای ملایم پاییز.</li></ul>
<h2>مراکشی بهتر است یا نخ پنبه؟</h2>
<p>نخ پنبه خالص عرق را بهتر جذب می‌کند و برای گرمای شدید و پوست حساس بهتر است (مثل ${a(54235165, "تیشرت مشکی پنبه ۲۸")} و ${a(53718702, "تیشرت سایز بزرگ نخ پنبه")}). بافت مراکشی و کبریتی مرتب‌تر و کم‌چروک‌تر است و ظاهر رسمی‌تری دارد.</p>
<h2>مدل‌های بافت برجسته و یقه انگلیسی المارت</h2>
<ul><li>${a(54116388, "تیشرت یقه انگلیسی مردانه با بافت برجسته")}: یقه باز و پارچه خارجی خنک و کشسان برای ظاهر نیمه‌رسمی و روزمره.</li><li>${a(60467399, "پولوشرت کبریتی یقه سفید")}: بافت برجسته کبریتی با ایستایی مرتب و ۴۲٪ تخفیف ویژه.</li><li>${a(46295449, "تیشرت راه‌راه برجسته بافت سه‌بعدی")}: بافت برجسته سه‌بعدی در قواره اسپرت برای روزهای گرم و زیر کت.</li><li>${a(68406079, "شلوار بگ بافت بیسکویتی نایک")}: نمونه واقعی پارچه بافت بیسکویتی با ۴۸٪ تخفیف برای ست آزاد.</li><li>${a(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")} و ${a(60192679, "پولوشرت آستین‌بلند پنبه لاکرا")}: گزینه‌های بافت‌دار و کشسان برای پاییز.</li></ul>
<p>همه مدل‌های یقه‌دار را در <a href="${ctx.BASE}/c/polo/">پولوشرت و تیشرت یقه‌دار مردانه</a> و <a href="${ctx.BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a> ببینید.</p>
<h2>با چه ست کنیم؟</h2>
<p>تیشرت و پولوشرت بافت مراکشی با شلوار کتان، جین و شلوار پارچه‌ای ست می‌شود. برای مهمانی، بالاتنه تیره را با شلوار روشن‌تر بپوشید؛ برای روزمره، با شلوار اسلش ساده و کفش اسپرت.</p>
<h2>شست‌وشو و نگهداری</h2>
<p>پشت‌ورو و با آب سرد یا ولرم بشویید، با دور ملایم و بدون خشک‌کن داغ. لباس را روی چوب‌لباسی خشک کنید تا بدون اتو صاف بماند؛ اگر لازم شد، اتوی ملایم از پشت پارچه بکشید تا برجستگی بافت صاف نشود.</p>
<p>برای آشنایی با بقیه پارچه‌ها، <a href="${ctx.BASE}/guide/fabric-guide/">راهنمای دورس، اسپان، نخ پنبه و کتان کشی</a> را بخوانید.</p>`;
    },
  },
  {
    slug: "slash-pants-style",
    date: "2026-11-03",
    updated: "2026-12-08",
    seoTitle: "شلوار اسلش با چی ست میشه؟ راهنمای ست مردانه",
    title: "شلوار اسلش با چی ست میشه؟ ست کردن شلوار اسلش مردانه با تیشرت، هودی و کفش",
    desc: "شلوار اسلش با چی ست میشه؟ راهنمای ست شلوار اسلش مردانه (سایز L تا {MAX:pants}) با تیشرت، پولوشرت، هودی و کفش اسپرت + قاعده رنگ برای مدل‌های ساده و کارگو.",
    cats: ["pants", "tshirt"],
    faq: [
      ["با شلوار اسلش چه کفشی بپوشیم؟", "کتانی و کفش اسپرت سفید یا مشکی بهترین و همه‌کاره‌ترین انتخاب است؛ در زمستان با اسلش کارگو یا کتان کشی تیره می‌توانید نیم‌بوت هم بپوشید، اما کفش رسمی چرم مناسب اسلش نیست."],
      ["شلوار اسلش با پولوشرت یا پیراهن هم ست می‌شود؟", "بله؛ اسلش کتان کشی تیره (ساده و بدون چاپ شلوغ) با پولوشرت یا تی‌شرت یقه‌دار برای محیط کار نیمه‌رسمی و دورهمی کاملاً مرتب است."],
      ["شلوار اسلش مشکی با چه رنگ بالاتنه‌ای بهتر است؟", "مشکی با تمام رنگ‌ها ست می‌شود؛ برای استایل روزمره سفید، طوسی و کرمی و برای پاییز زرشکی، یشمی و سرمه‌ای ترکیب‌های مطمئنی هستند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasCuffed = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "cuffed");
      const pantsAll = ctx.products.filter((x) => x.inStock && x.cat === "pants");
      const minP = pantsAll.length ? Math.min(...pantsAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "slash-pants-style",
        head: "فرمول ست کردن شلوار اسلش با تیشرت، پولوشرت، هودی و کتانی",
        body: `قانون طلایی این است: <b>یک تکه را ساده نگه دارید</b>؛ اسلش جیب‌دار یا بغل‌نوار (${a(53762676, "بگ کتان کشی سه‌خط")} یا ${a(42719795, "اسلش پنبه جیب زیپ‌دار")}) را با تیشرت ساده، و تیشرت طرح‌دار را با ${a(36854712, "اسپان دمپا ساده مشکی")} یا ${a(39349528, "نخی طوسی")} و ${a(55720135, "کفش اسپرت سه‌خط")} بپوشید. هم‌اکنون <b>${fa(pantsAll.length)} مدل</b> شلوار اسلش و راحتی تا <b>{MAX:pants}</b> از <b class="num">${fa(minP)}</b> تومان آماده ارسال است.`,
        pills: `<a class="qans-pill" href="#slash-style-compare">جدول مقایسه ۸ مدل ست ↓</a><a class="qans-pill" href="${ctx.BASE}/c/pants/">همه شلوارها</a><a class="qans-pill" href="${ctx.BASE}/c/pants/side-stripe/">شلوار بغل‌نوار</a><a class="qans-pill" href="${ctx.BASE}/c/pants/black/">شلوار مشکی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/jade/">شلوار سبز یشمی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/stem-green/">شلوار سبز ساقه‌ای</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/jade/">تیشرت یشمی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/black/">پولوشرت مشکی</a>`,
        share: `شلوار اسلش مردانه با چی ست میشه؟ راهنمای ست با تیشرت، هودی و کفش (${fa(pantsAll.length)} مدل از ${fa(minP)} تومان — المارت):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "slash-style-compare",
        heading: "جدول مقایسه شلوارهای اسلش و بالاتنه و کتانی مکمل آماده ست",
        col2: "نقش در ست و جنس پارچه",
        specs: [
          [53762676, "اسلش بگ سه‌خط (ست با تیشرت ساده)", "کتان کشی بغل‌نوار · قواره آزاد"],
          [54126455, "کارگو دمپاکش (ست با باکسی و هودی)", "کتان کشی شش‌جیب · دمپا کش"],
          [69805513, "جاگر سایز بزرگ (ست کتانی سفید/مشکی)", "کتان اعلا ۵ جیب · 3XL و 4XL"],
          [68948864, "اسلش نیمه‌رسمی (ست با پولوشرت و بافت)", "مازراتی دبل کمرکش · بدون چروک"],
          [36854712, "اسلش ساده زمینه تیشرت طرح‌دار", "اسپان نخی مشکی · دمپا صاف"],
          [54127749, "بالاتنه مکمل کارگو و بگ", "تیشرت باکسی مشکی · نخ ۳۰"],
          [62560754, "بالاتنه گرم مکمل اسلش بغل‌نوار", "هودی بیسیک توکرک · ۶ رنگ"],
          [43999644, "کفش مکمل اسلش مچ‌دار و راسته", "کتانی اسپرت دوردوخت · زیره PU"],
        ],
      });
      return `<p><b>شلوار اسلش چیست؟</b> اسم بازاری شلوار اسپرت راحت با کمر کش یا بنددار است که از کتان کشی، اسپان یا نخ دوخته می‌شود؛ چیزی بین شلوار ورزشی و شلوار بیرونی. همین وسط بودن باعث می‌شود با تقریباً همه لباس‌های غیررسمی ست شود. اگر هنوز نمی‌دانید چه جنس و مدلی بخرید، اول <a href="${ctx.BASE}/guide/slash-pants/">راهنمای خرید شلوار اسلش</a> را بخوانید؛ این صفحه درباره ست کردن آن است.</p>
${qBox}
${compareTbl}
<h2>قاعده اول: یک تکه ساده، یک تکه جذاب</h2>
<p>اگر شلوار نوار کناری، جیب کارگو یا رنگ خاص دارد، بالاتنه را ساده بپوشید. اگر تیشرت طرح‌دار یا رنگی است، شلوار ساده و تیره باشد. دو تکه شلوغ کنار هم، ست را به هم می‌ریزد.</p>
<h2>شلوار اسلش با تیشرت</h2>
<ul><li><b>اسلش بغل‌نوار + تیشرت ساده:</b> ${a(53762676, "شلوار بگ کتان کشی بغل‌نوار")} با ${a(54235165, "تیشرت مشکی ساده")} یا سفید؛ رنگ تیشرت را هم‌رنگ نوار شلوار انتخاب کنید تا ست کامل شود (و برای نوجوانان در بخش ${hubLink(ctx, "/c/kids/slash/", "شلوار اسلش پسرانه")} مدل‌های ${a(50020130, "اسلش بغل‌نوار کتان کشی")}، ${a(36616537, "اسلش کتان ۸۰ و ۹۰")}، ${a(58203280, "اسلش نیم‌بگ پنبه‌ای")} و ${a(58203944, "راحتی نخی نوجوان")} آماده ست است).</li><li><b>اسلش کارگو + تیشرت باکسی:</b> ${a(54126455, "شلوار کارگو شش جیب")} با ${a(54127749, "تیشرت باکسی")} در بخش ${hubLink(ctx, "/c/tshirt/boxy/", "تیشرت باکسی")}؛ استایل خیابانی امروز همین است. تیشرت را داخل شلوار نکنید.</li><li><b>اسلش ساده + تیشرت طرح‌دار:</b> شلوار مشکی یا طوسی بهترین زمینه برای <a href="${ctx.BASE}/c/tshirt/printed/">تیشرت طرح‌دار</a> است.</li></ul>
<h2>شلوار اسلش با پولوشرت و پیراهن</h2>
<p>برای جایی که کمی مرتب‌تر باید بود (محل کار نیمه‌رسمی، دیدن اقوام)، اسلش کتان کشی تیره را با <a href="${ctx.BASE}/c/polo/collar/">تیشرت یقه‌دار</a> یا پیراهن آستین کوتاه بپوشید. اسلش اسپان و نخی برای این موقعیت‌ها زیادی راحتی به نظر می‌رسد.</p>
<h2>شلوار اسلش با هودی و دورس</h2>
<p>هودی و اسلش ست همیشگی پاییز و زمستان است. اگر هودی رنگی است، شلوار مشکی، ${hubLink(ctx, "/c/pants/navy/", "سرمه‌ای")} یا طوسی؛ اگر هودی مشکی است، شلوار یشمی یا طوسی روشن ست جذاب‌تری می‌سازد. <a href="${ctx.BASE}/c/sweatshirt/hoodie/">هودی‌ها</a> (${a(58897534, "هودی دورس دو نخ ضخیم")})، مدل‌های ${hubLink(ctx, "/c/sweatshirt/burgundy/", "زرشکی")} و ${hubLink(ctx, "/c/sweatshirt/brown/", "قهوه‌ای")} یا ${a(68137613, "بلوز بافت یقه اسکی")} را کنار مدل‌های ${hubLink(ctx, "/c/pants/under-1m/", "شلوار زیر ۱ میلیون")}، ${hubLink(ctx, "/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون")}، ${hubLink(ctx, "/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون")} و ${hubLink(ctx, "/price/under-2m/", "پوشاک زیر ۲ میلیون")} ببینید.</p>
<h2>با شلوار اسلش چه کفشی بپوشیم؟</h2>
<ul><li><b>کتانی و کفش اسپرت:</b> بهترین و رایج‌ترین انتخاب. با ${hasCuffed ? `<a href="${ctx.BASE}/c/pants/cuffed/">شلوار اسلش مچ‌دار و جاگر</a>` : "دمپای مچی یا کش‌دار"}، شلوار روی کفش جمع می‌شود و کفش کامل دیده می‌شود؛ ${a(55720135, "کفش اسپرت سه‌خط")} یا ${a(43999644, "کفش اسپرت دوردوخت")} (${hubLink(ctx, "/size/shoes/41/", "از سایز ۴۱ تا ۴۵")}).</li><li><b>نیم‌بوت:</b> با اسلش کارگو و کتان کشی تیره برای زمستان.</li><li><b>دمپایی روفرشی و صندل:</b> فقط برای خانه و سفر؛ برای بیرون، ست را خیلی خانگی نشان می‌دهد.</li><li><b>کفش رسمی چرم:</b> با اسلش ست نمی‌شود.</li></ul>
<p>کفش سفید ساده با تقریباً هر رنگ اسلش هماهنگ است؛ اگر فقط یک جفت کتانی دارید، سفید یا مشکی بخرید.</p>
<h2>رنگ شلوار اسلش با چه رنگی ست می‌شود؟</h2>
<ul><li><b>مشکی:</b> با همه رنگ‌ها؛ امن‌ترین انتخاب.</li><li><b>طوسی:</b> با سفید، مشکی، سرمه‌ای و یشمی.</li><li><b>یشمی و سبز ساقه‌ای:</b> با مشکی، سفید، کرمی و نسکافه‌ای؛ با قرمز و نارنجی نه.</li><li><b>کرمی و استخوانی:</b> با مشکی، سرمه‌ای، قهوه‌ای و یشمی.</li></ul>
<h2>اسلش برای آقایان سایز بزرگ</h2>
<p>اسلش با دمپای ساده یا مچی متعادل بهتر از دمپای خیلی تنگ است، چون تناسب بالا و پایین تنه را حفظ می‌کند. بالاتنه را تیره و اندازه بپوشید. <a href="${ctx.BASE}/big-size/pants/">شلوار اسلش سایز بزرگ</a> را ببینید.</p>`;
    },
  },
  {
    slug: "big-size-winter-men",
    date: "2026-11-26",
    updated: "2026-12-08",
    seoTitle: "هودی و دورس سایز بزرگ مردانه؛ راهنمای انتخاب تا {MAX}",
    title: "راهنمای خرید هودی، دورس و سویشرت سایز بزرگ مردانه (3XL تا {MAX})",
    desc: "چطور هودی و دورس سایز بزرگ مردانه بخریم که شیک بایستد؟ مقایسه دورس دو نخ، سه‌نخ و توکرک، جدول سایز بر اساس وزن و پیشنهاد ست زمستانی.",
    cats: ["sweat", "pants"],
    faq: [
      ["برای وزن ۱۱۰ تا ۱۳۰ کیلو هودی یا دورس چه سایزی بگیریم؟", "در جدول سایز المارت وزن ۱۰۵ تا ۱۱۸ کیلوگرم معمولاً با 4XL و ۱۱۸ تا ۱۳۲ کیلوگرم با 5XL مطابقت دارد. اگر روی لباس دیگر می‌پوشید، عرض سینه مدل را با جدول صفحه محصول مقایسه کنید."],
      ["برای آقایان شکم‌دار هودی بهتر است یا سویشرت زیپ‌دار؟", "هودی تک‌لایه برای ظاهر یکدست و سویشرت تمام‌زیپ (وقتی باز پوشیده شود) برای ایجاد خط عمودی و لاغرتر نشان دادن بالاتنه انتخاب‌های بسیار خوبی هستند."],
      ["دورس دو نخ بخریم یا توکرک؟", "دورس دو نخ برای پاییز، فضاهای سرپوشیده و لایه‌پوشی سبک‌تر است؛ دورس سه‌نخ و توکرک برای سرمای زمستان و استفاده در فضای باز گرمای بیشتری می‌دهد."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const bigCold = ctx.products.filter((x) => x.inStock && (x.cat === "sweat" || x.cat === "pants") && (isBig(x) || has3XLPlus(x)));
      const minBC = bigCold.length ? Math.min(...bigCold.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "big-size-winter-men",
        head: "بهترین پارچه، قد بالاتنه و سایز هودی و دورس 3XL تا {MAX} برای آقایان درشت‌اندام",
        body: `برای آقایان شکم‌دار و درشت‌اندام در پاییز و زمستان، <b>دورس دو نخ لاکرا</b> (${a(68950017, "دورس سایز بزرگ 4XL و 5XL")}) و <b>توکرک لاکرادار</b> (${a(63645940, "هودی مشکی توکرک")} و ${a(62560754, "هودی بیسیک توکرک")}) با قد حدود ۸۰ سانت در 4XL و کنار ${a(54125344, "شلوار کتان کشی سایز بزرگ")} بهترین ایستایی را دارند. هم‌اکنون <b>${fa(bigCold.length)} مدل</b> لباس گرم و شلوار سایز بزرگ از <b class="num">${fa(minBC)}</b> تومان آماده ارسال است.`,
        pills: `<a class="qans-pill" href="#big-winter-compare">جدول مقایسه ۸ مدل گرم سایز بزرگ ↓</a><a class="qans-pill" href="${ctx.BASE}/big-size/sweatshirt/">هودی و دورس سایز بزرگ</a><a class="qans-pill" href="${ctx.BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${ctx.BASE}/size/weight/">انتخاب سایز با وزن</a>`,
        share: `راهنمای خرید هودی، دورس و شلوار زمستانی سایز بزرگ المارت (${fa(bigCold.length)} مدل 3XL تا {MAX} از ${fa(minBC)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "big-winter-compare",
        heading: "جدول مقایسه هودی، دورس و شلوارهای زمستانی سایز بزرگ موجود (3XL به بالا)",
        col2: "جنس پارچه و گرما",
        specs: [
          [68950017, "بلوز دورس سایز بزرگ 4XL و 5XL", "دورس دو نخ لاکرا · عرض سینه ۶۱ و ۶۵ سانت"],
          [63645940, "هودی مشکی ساده زمستانی (تا 3XL)", "دورس توکرک لاکرادار · دوخت دوسوزنه"],
          [62560754, "هودی بیسیک ۶ رنگ (تا 3XL)", "دورس حوله‌ای توکرک · کلاه بنددار"],
          [58897534, "هودی دو نخ ضخیم پاییز و زمستان", "دورس دو نخ گرم · جیب کانگورویی"],
          [60209573, "ست یکدست یقه‌دار (دارای سایز 3XL)", "پارچه کبریتی دو دکمه · بلوز و شلوار"],
          [60192679, "پولوشرت آستین‌بلند لایه‌پوشی (تا 3XL)", "پنبه دو نخ لاکرا · زیر کاپشن و محل کار"],
          [54125344, "شلوار کتان کشی ست زمستانی", "کتان کشی راسته · سایز بزرگ قدبلند"],
          [69805513, "شلوار جاگر ۵ جیب کتان (3XL و 4XL)", "کتان اعلا ضخیم · مناسب نیم‌بوت و کتانی"],
        ],
      });
      return `<p>پیدا کردن لباس گرم مردانه در سایزهای بزرگ که هم سینه و شکم را راحت بپوشاند و هم روی سرشانه نیفتد سخت است. این راهنما مخصوص آقایانی است که در پاییز و زمستان دنبال هودی، دورس و سویشرت سایز بزرگ از 3XL تا {MAX} هستند و می‌خواهند بدون ظاهر حجیم، گرم و مرتب بپوشند.</p>
${qBox}
${compareTbl}
<h2>۱. انتخاب پارچه: دو نخ، سه‌نخ یا توکرک؟</h2>
<table><thead><tr><th>جنس</th><th>ضخامت و گرما</th><th>بهترین کاربرد</th></tr></thead><tbody>
<tr><td>دورس دو نخ لاکرا</td><td>متوسط و ایستا</td><td>پاییز، محیط کار، پوشیدن زیر کاپشن</td></tr>
<tr><td>دورس سه‌نخ</td><td>ضخیم و سنگین</td><td>هوای سرد و استفاده بیرون بدون کاپشن</td></tr>
<tr><td>توکرک (داخل کرکی)</td><td>نرم و بسیار گرم</td><td>زمستان، پیاده‌روی سرد، سفر</td></tr>
</tbody></table>
<p>پارچه‌های خیلی شل یا کشباف نازک برجستگی شکم را بیشتر نشان می‌دهند؛ دورس دو نخ و توکرک ایستایی بهتری روی تن می‌سازند. برای نمونه ${a(63645940, "هودی مردانه مشکی ساده")} از دورس توکرک لاکرادار و ${a(58897534, "هودی دورس دو نخ ضخیم")} در قواره آزاد با ایستایی مرتب دوخته شده‌اند.</p>
<h2>۲. قواره و جزئیاتی که اندام را متناسب‌تر نشان می‌دهد</h2>
<ul><li><b>رنگ‌های پایه و تیره:</b> مشکی، سرمه‌ای و طوسی تیره برای بالاتنه امن‌ترین انتخاب‌اند.</li><li><b>قد لباس:</b> در سایز 4XL قد استاندارد بالاتنه حدود ۸۰ سانتی‌متر است تا موقع نشستن بالا نرود.</li><li><b>مدل‌های کشسان بدون چسبیدن:</b> مدل ${a(68950017, "بلوز دورس دو نخ لاکرا 4XL و 5XL")} و مجموعه <a href="${ctx.BASE}/big-size/sweatshirt/">هودی و دورس سایز بزرگ</a> آزادی شانه و سینه کافی دارند.</li></ul>
<h2>۳. جدول وزن و اندازه برای سایزهای بزرگ</h2>
<table><thead><tr><th>سایز</th><th>قد پیشنهادی</th><th>وزن (کیلوگرم)</th><th>عرض سینه حدود</th></tr></thead><tbody>${SIZE_ROWS.slice(3).map((r) => `<tr><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/${r[0].toLowerCase()}/">${r[0]}</a></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]} سانت</td></tr>`).join("")}</tbody></table>
<p>اگر بین دو سایز هستید، به صفحه <a href="${ctx.BASE}/size/weight/">سایز بر اساس وزن</a> بروید یا عرض سینه لباس راحت خودتان را با جدول اندازه همان محصول مقایسه کنید.</p>
<h2>۴. ست زمستانی سایز بزرگ</h2>
<p>بهترین ترکیب روزمره، هودی یا دورس تیره همراه با ${a(54125344, "شلوار اسلش کتان کشی سایز بزرگ")} یا ${a(42728145, "شلوار اسلش اسپان نخی سایز بزرگ")} است؛ کمر کشی و قد بلندتر شلوارهای سایز بزرگ المارت، راحتی کامل هنگام نشستن و رانندگی را تضمین می‌کند. همه مدل‌های پایین‌تنه را در <a href="${ctx.BASE}/big-size/pants/">شلوار اسلش سایز بزرگ</a> ببینید.</p>`;
    },
  },
  {
    slug: "gift-for-men-clothing",
    date: "2026-11-26",
    updated: "2026-12-09",
    seoTitle: "راهنمای خرید لباس هدیه مردانه با قد و وزن",
    title: "راهنمای خرید لباس هدیه مردانه؛ انتخاب سایز دقیق فقط با قد و وزن",
    desc: "می‌خواهید برای همسر، پدر یا برادر لباس هدیه بخرید ولی سایزش را دقیق نمی‌دانید؟ راهنمای انتخاب مدل کم‌ریسک و پیدا کردن سایز فقط با قد و وزن.",
    cats: ["sweat", "polo", "tshirt"],
    faq: [
      ["اگر فقط قد و وزن طرف مقابل را بدانیم چطور سایز لباس هدیه را انتخاب کنیم؟", "با جدول وزن به سایز یا سایزیاب ۱۰ ثانیه‌ای المارت، وزن و قد تقریبی را وارد کنید. برای مثال وزن ۷۵ تا ۸۵ کیلو معمولاً XL و ۸۵ تا ۹۵ کیلو معمولاً 2XL است."],
      ["کم‌ریسک‌ترین لباس مردانه برای هدیه چیست؟", "پولوشرت نیم‌زیپ، دورس ساده یا هودی بیسیک در رنگ‌های مشکی، سرمه‌ای یا طوسی؛ چون قواره استاندارد دارند و با شلوارهای روزمره به‌راحتی ست می‌شوند."],
      ["اگر سایز هدیه اندازه نبود امکان تعویض وجود دارد؟", "در صورت استفاده‌نشدن و سالم بودن برچسب و بسته‌بندی، هم در خرید باسلام و هم در سفارش مستقیم امکان بررسی و هماهنگی تعویض سایز طبق صفحه ارسال و مرجوعی وجود دارد."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const giftPool = [68137613, 60467399, 60937967, 60209573, 55720135].map((id) => p(id)).filter(Boolean);
      const minGift = giftPool.length ? Math.min(...giftPool.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "gift-for-men-clothing",
        head: "فرمول انتخاب سایز هدیه فقط با وزن + کم‌ریسک‌ترین مدل‌های آماده ارسال",
        body: `بدون متر هم می‌توانید سایز درست هدیه را بگیرید: <b>۷۵–۸۵ کیلو = <bdi dir="ltr">XL</bdi></b>، <b>۸۵–۹۵ کیلو = <bdi dir="ltr">2XL</bdi></b> و <b>۹۵–۱۰۵ کیلو = <bdi dir="ltr">3XL</bdi></b> (برای شکم‌دارها یک سایز بالاتر). کم‌ریسک‌ترین انتخاب‌ها برای کادوی شب یلدا، روز پدر و تولد: ${a(68137613, "بافت یقه اسکی")}، ${a(60467399, "پولوشرت کبریتی")}، ${a(60937967, "سویشرت تمام‌زیپ")} و ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} (شروع قیمت منتخب از <b class="num">${fa(minGift)}</b> تومان) یا بخش <a href="${ctx.BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a> (<a href="${ctx.BASE}/c/polo/cream/">کرمی</a> و <a href="${ctx.BASE}/c/polo/gray/">طوسی</a>) هستند.`,
        pills: `<a class="qans-pill" href="#gift-clothing-compare">جدول مقایسه ۸ مدل کادویی ↓</a><a class="qans-pill" href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای کادو</a>${hasOffers(ctx) ? `<a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a>`,
        share: `راهنمای خرید لباس هدیه مردانه المارت فقط با قد و وزن (پیشنهاد مدل‌های کم‌ریسک از ${fa(minGift)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "gift-clothing-compare",
        heading: "جدول مقایسه کم‌ریسک‌ترین مدل‌های موجود برای هدیه مردانه",
        col2: "جنس پارچه و مزیت هدیه",
        specs: [
          [68137613, "هدیه شیک زیر کت و کاپشن", "بافت ریز کشسان ۵ رنگ · یقه اسکی ۵ سانتی"],
          [60467399, "پولوشرت کادویی اقتصادی و مرتب", "بافت کبریتی یقه سفید · ۶ رنگ"],
          [60209573, "ست کامل بلوز و شلوار کادویی", "پارچه کبریتی دو دکمه · بدون نیاز به ست کردن"],
          [60937967, "سویشرت پرفروش هفته (انعطاف بالا در سایز)", "پنبه فوتر داخل کرکی · تمام‌زیپ کلاه‌دار"],
          [60192679, "کادوی محل کار و روز پدر", "پنبه دو نخ لاکرا یقه‌دار · ۶ رنگ"],
          [68948864, "شلوار کمرکش کم‌خطا برای هدیه", "مازراتی دبل · کمر کشی و فاق ۳۳ تا ۳۶ سانت"],
          [68950017, "هدیه سایز بزرگ 4XL و 5XL", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵ سانت"],
          [55720135, "کفش اسپرت سه‌خط هدیه روزمره", "دوردوخت صنعتی · زیره PU سبک"],
        ],
      });
      return `<p>بزرگ‌ترین نگرانی هنگام خرید لباس هدیه برای همسر، پدر یا برادر این است که «اگر سایزش نخورد چه کار کنم؟» خوشبختانه اگر قد و وزن تقریبی او را بدانید و مدلی با قواره مطمئن انتخاب کنید، احتمال اشتباه به حداقل می‌رسد.</p>
${qBox}
${compareTbl}
<h2>۱. پیدا کردن سایز فقط با وزن و قد</h2>
<figure class="edu-card"><img src="${ctx.BASE}/assets/img/infocard-gift-sizing.webp" alt="راهنمای تصویری انتخاب کم‌خطای سایز لباس هدیه مردانه با قد و وزن برای بالاتنه، شلوار کمرکش و کتانی در المارت" width="1200" height="675" loading="lazy" decoding="async"><figcaption><b>فرمول ۳ بخشی انتخاب سایز هدیه بدون متر:</b> ۱) در <b>بالاتنه (بافت، پولوشرت و دورس)</b> با قد و وزن حدودی پیش بروید (۷۵–۸۵ کیلو <bdi dir="ltr">XL</bdi>، ۸۵–۹۵ کیلو <bdi dir="ltr">2XL</bdi>، ۹۵–۱۰۵ کیلو <bdi dir="ltr">3XL</bdi> و اندام درشت تا {MAX})؛ ۲) در <b>پایین‌تنه</b> مدل‌های <b>کمرکش و بنددار</b> کمترین خطای سایز را برای هدیه دارند؛ ۳) در <b>کفش اسپرت دوردوخت (۴۱ تا ۴۵)</b> اگر شماره پا بین دو سایز است، یک شماره بزرگ‌تر انتخاب کنید.</figcaption></figure>
<table><thead><tr><th>وزن تقریبی</th><th>قد معمول</th><th>سایز پیشنهادی</th></tr></thead><tbody>${SIZE_ROWS.map((r) => `<tr><td>${r[2]} کیلو</td><td>${r[1]} سانت</td><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/${r[0].toLowerCase()}/">${r[0]}</a></td></tr>`).join("")}</tbody></table>
<p>اگر فرد موردنظر شکم دارد یا لباس آزاد دوست دارد، یک سایز بالاتر بگیرید. همچنین می‌توانید دقیق‌تر در <a href="${ctx.BASE}/size-guide/">سایزیاب آنلاین المارت</a> عددها را بررسی کنید یا مدل‌های بالای 3XL را در <a href="${ctx.BASE}/big-size/">بخش سایز بزرگ</a> ببینید.</p>
<h2>۲. کم‌ریسک‌ترین مدل‌ها برای هدیه</h2>
<ul><li><b>برای محیط کار و مهمانی:</b> ${a(68137613, "بلوز بافت یقه اسکی ریزبافت ضخیم")} یا ${a(60467399, "پولوشرت کبریتی یقه سفید")} ظاهر مرتب‌تری از تیشرت ساده دارند و بین آقایان بسیار محبوب‌اند (در <a href="${ctx.BASE}/guide/turtleneck-selanik-vs-dorce-men/">مقایسه بافت یقه اسکی، سلانیک و دورس دو نخ</a> فرق آن‌ها را زیر کاپشن و در محل کار می‌بینید).</li><li><b>برای پاییز و زمستان:</b> ${a(60191258, "دورس دو نخ لاکرا ۱۰۰٪ پنبه")} یا ${a(60937967, "سویشرت کلاه‌دار تمام‌زیپ")} انتخاب‌های گرم و کاربردی هستند؛ مدل‌های تمام‌زیپ از نظر تن‌خور انعطاف بیشتری دارند.</li><li><b>برای هدیه کامل و بی‌دردسر:</b> ${a(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")} بالا و پایین هماهنگ را یک‌جا دارد و کنار ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} یک پکیج کامل می‌سازد.</li></ul>
<h2>۳. چه رنگ‌هایی همیشه جواب می‌دهند؟</h2>
<p>اگر سلیقه دقیق رنگی را نمی‌دانید، سراغ رنگ‌های پایه بروید: <b>مشکی، سرمه‌ای، طوسی یا کرمی</b>. این رنگ‌ها تقریباً با هر شلوار و کفشی که در کمد است ست می‌شوند. برای دیدن مدل‌های تفکیک‌شده بر اساس رنگ می‌توانید از <a href="${ctx.BASE}/c/sweatshirt/black/">دورس و هودی مشکی</a>، <a href="${ctx.BASE}/c/polo/navy/">پولوشرت سرمه‌ای</a>، <a href="${ctx.BASE}/c/polo/cream/">پولوشرت کرمی</a> یا <a href="${ctx.BASE}/c/polo/gray/">پولوشرت طوسی</a> شروع کنید.</p>
<p>برای پیشنهاد مدل‌های مشخص بر اساس بودجه و نسبت (همسر، پدر، برادر یا دوست) ویژه پاییز و زمستان، <a href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی شب یلدا و روز مرد و پدر ۱۴۰۵</a> را هم ببینید.</p>
<p>پیش از نهایی کردن خرید، شرایط تعویض سایز را در صفحه <a href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a> بخوانید یا در <a href="${ctx.BASE}/contact/">تماس با المارت</a> با ما مشورت کنید.</p>`;
    },
  },
  {
    slug: "cargo-and-baggy-pants-men",
    date: "2026-11-26",
    updated: "2026-12-09",
    seoTitle: "شلوار کارگو و بگ مردانه با چی ست میشه؟ راهنمای خرید",
    title: "شلوار کارگو، بگ و راسته مردانه؛ فرق مدل‌ها و راهنمای ست کردن با تیشرت و هودی",
    desc: "تفاوت شلوار کارگو، بگ و راسته کتان کشی در چیست؟ جدول مقایسه فرم دمپا، انتخاب سایز L تا {MAX:pants} بر اساس قد و وزن، و ست کردن با تیشرت باکسی و هودی.",
    cats: ["pants", "tshirt"],
    faq: [
      ["تفاوت اصلی شلوار کارگو، بگ و راسته در چیست؟", "شلوار کارگو جیب‌های کاربردی روی پا دارد، شلوار بگ با برش گشاد از بالا تا پایین برای استایل آزاد ساخته شده و شلوار راسته فرم صاف و کلاسیک‌تری روی کفش دارد."],
      ["با شلوار کارگو یا بگ چه بالاتنه و کفشی ست می‌شود؟", "شلوار کارگو و بگ با تیشرت باکسی، هودی توکرک و کتانی اسپرت بهترین هماهنگی را دارند؛ اگر شلوار کارگو جیب‌دار است بالاتنه را ساده و تک‌رنگ نگه دارید."],
      ["برای آقایان قدبلند یا سایز بزرگ شلوار کارگو بهتر است یا راسته؟", "در سایزهای بزرگ تا {MAX:pants} شلوار کارگو یا اسلش کتان کشی راسته با قد ۱۰۵ تا ۱۱۰ سانتی‌متر و کمرکش راحت‌ترین تعادل میان آزادی ران و ظاهر مرتب را می‌سازد."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasBaggy = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "baggy");
      const qBox = guideQans(ctx, {
        slug: "cargo-and-baggy-pants-men",
        head: "انتخاب سریع بین شلوار کارگو، بگ و راسته + مدل‌های آماده ارسال",
        body: `برای کاربرد روزمره و جیب‌های اضافه ${a(54126455, "شلوار کارگو شش جیب")} یا ${a(69805513, "جاگر ۵ جیب سایز بزرگ 3XL و 4XL")}؛ برای استایل آزاد و خیابانی ${a(68406079, "بگ بافت بیسکویتی ۴۸٪ تخفیف")}، ${a(53762676, "بگ کتان بغل‌نوار")} یا مدل نوجوان ${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")}؛ و برای محل کار نیمه‌رسمی ${a(65848172, "اسلش کتان راسته")} و ${a(36854712, "اسپان دمپا ساده")} انتخاب دقیق‌تری است.`,
        pills: `<a class="qans-pill" href="#cargo-baggy-compare">جدول مقایسه ۸ مدل موجود ↓</a><a class="qans-pill" href="${ctx.BASE}/c/pants/cargo/">شلوار کارگو و جیب‌دار</a>${hasBaggy ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/baggy/">شلوار بگ و نیم‌بگ</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/pants/straight/">شلوار راسته و دمپا ساده</a><a class="qans-pill" href="${ctx.BASE}/c/pants/stem-green/">شلوار سبز ساقه‌ای</a><a class="qans-pill" href="${ctx.BASE}/c/pants/jade/">شلوار سبز یشمی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/navy/">شلوار سرمه‌ای</a>`,
        share: `فرق شلوار کارگو، بگ و راسته مردانه و راهنمای ست با تیشرت باکسی و هودی تا {MAX:pants} — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "cargo-baggy-compare",
        heading: "جدول مقایسه مدل‌های موجود شلوار کارگو، بگ، راسته و بالاتنه مکمل",
        col2: "برش پاچه و جنس پارچه",
        specs: [
          [54126455, "کارگو شش‌جیب دمپا کش", "کتان کشی اسپرت · شش جیب کاربردی"],
          [69805513, "جاگر ۵ جیب سایز بزرگ 3XL و 4XL", "کتان اعلا دمپاکش · دو جیب جلوی زانو"],
          [53762676, "شلوار بگ بغل‌نوار سه‌خط", "کتان کشی قواره آزاد · استایل خیابانی"],
          [68406079, "شلوار بگ اقتصادی ۴۸٪ تخفیف", "بافت بیسکویتی کشسان · کمر بنددار"],
          [65848172, "اسلش کتان قواره راسته", "کتان کشی دمپا صاف · تا 3XL"],
          [54125344, "کتان کشی سایز بزرگ تا {MAX:pants}", "کتان کشی خوش‌فرم · دمپا راسته"],
          [58203280, "اسلش نیم‌بگ نوجوان (۷۵ تا ۹۵)", "تمام پنبه نرم · قواره نیم‌بگ"],
          [54127749, "تیشرت باکسی مکمل بگ و کارگو", "نخ پنبه ۳۰ · سرشانه افتاده مشکی"],
        ],
      });
      return `<p>انتخاب بین <b>شلوار کارگو</b>، <b>شلوار بگ</b> و <b>اسلش راسته</b> فقط به مد روز مربوط نیست؛ هر کدام فرم پا و کاربرد متفاوتی دارند. اگر شلواری می‌خواهید که هم جای وسیله داشته باشد، هم با تیشرت و هودی راحت ست شود، مقایسه دقیق این سه مدل کار را ساده می‌کند.</p>
${qBox}
${compareTbl}
<h2>۱. مقایسه شلوار کارگو، بگ و اسلش راسته</h2>
<table><thead><tr><th>مدل شلوار</th><th>فرم پا و دمپا</th><th>بهترین کاربرد</th></tr></thead><tbody>
<tr><td>شلوار کارگو شش‌جیب</td><td>راسته یا مچ‌دار با جیب‌های کناری</td><td>سفر، دانشگاه، استفاده روزمره و پیاده‌روی</td></tr>
<tr><td>شلوار بگ کتان کشی</td><td>آزاد و پهن در کل ساق پا</td><td>استایل اسپرت و خیابانی همراه با تیشرت باکسی</td></tr>
<tr><td>شلوار راسته دمپا ساده</td><td>صاف روی کفش بدون جمع‌شدن دمپا</td><td>بیرون، محل کار نیمه‌رسمی و استایل مرتب</td></tr>
</tbody></table>
<h2>۲. جنس مناسب: چرا کتان کشی پرطرفدارتر است؟</h2>
<p>در بیشتر شلوارهای کارگو و بگ روزمره، پارچه <a href="${ctx.BASE}/c/pants/katan/">کتان کشی</a> بهترین تعادل را دارد: روی پا خط صاف می‌اندازد، در نشستن و رانندگی زانو نمی‌اندازد و از اسپان رسمی‌تر دیده می‌شود؛ برای مقایسه ایستایی آن با مازراتی دبل و اسپان نخی، <a href="${ctx.BASE}/guide/mazrati-vs-katan-slash-pants/">راهنمای تفاوت مازراتی دبل، کتان کشی و اسلش اسپان</a> را هم ببینید. مدل‌هایی مثل ${a(54126455, "شلوار کارگو شش جیب کتان کشی")}، ${a(44436993, "شلوار اسلش کتان کشی چهار جیب مچ‌دار")}، ${a(65848769, "شلوار اسلش کتان کشی جیب پشت زیپ‌دار")}، ${a(42719795, "شلوار اسلش پنبه جیب زیپ‌دار")}، ${a(53762676, "شلوار بگ کتان کشی بغل‌نوار")} و ${a(68406079, "شلوار بگ بافت بیسکویتی نایک")} برای همین استفاده ساخته شده‌اند.</p>
<h2>۳. با چه بالاتنه و کفشی ست کنیم؟</h2>
<ul><li><b>کارگو شش‌جیب + تیشرت باکسی یا هودی ساده:</b> جیب‌های روی پا نقطه کانونی استایل هستند، پس بالاتنه تک‌رنگ (مشکی، سفید یا کرمی) بهتر دیده می‌شود.</li><li><b>شلوار بگ + تیشرت باکسی یا دورس:</b> تیشرت را بیرون از شلوار بگذارید تا تناسب بالاتنه کوتاه‌تر با گشادی شلوار حفظ شود.</li><li><b>شلوار راسته + <a href="${ctx.BASE}/c/sweatshirt/hoodie/">هودی مردانه</a> یا پولوشرت:</b> با کتانی اسپرت سفید یا مشکی ترکیبی بی‌دردسر می‌سازد.</li></ul>
<p>برای بررسی دقیق دور کمر، فاق و قد شلوار قبل از خرید، جدول سایز اختصاصی هر مدل و <a href="${ctx.BASE}/size/pants/">جدول سایز شلوار اسلش مردانه</a> را بررسی کنید.</p>`;
    },
  },
  {
    slug: "tabriz-menswear-direct-buying",
    date: "2026-11-26",
    updated: "2026-12-09",
    seoTitle: "خرید مستقیم پوشاک مردانه از تولیدی و بازار تبریز",
    title: "خرید مستقیم پوشاک مردانه از بازار سرپوشیده تبریز؛ از تولید به مصرف و سایز بزرگ تا {MAX}",
    desc: "چرا خرید مستقیم از تولیدی و پخش پوشاک مردانه المارت در بازار تبریز به‌صرفه‌تر است؟ مقایسه قیمت، تنوع سایز تا {MAX}، ارسال روز اول کاری و خرید حضوری یا آنلاین.",
    cats: ["pants", "tshirt", "sweat"],
    faq: [
      ["چطور از غرفه المارت در بازار تبریز خرید مستقیم انجام دهیم؟", "هم می‌توانید از همین سایت (از طریق غرفه رسمی باسلام یا دکمه سفارش مستقیم و دریافت کد پیگیری EL-XXXX) سفارش بدهید، و هم در تبریز حضوری به حجره المارت مراجعه کنید."],
      ["سفارش‌های شهرستان و تبریز چند روزه ارسال می‌شوند؟", "سفارش‌های تأییدشده از روز اول کاری با پست پیشتاز یا سفارشی به سراسر ایران ارسال می‌شوند و در شهر تبریز ارسال با پیک موتوری هم هماهنگ می‌شود."],
      ["آیا المارت فروش عمده و تک‌فروشی سایز بزرگ هم دارد؟", "بله؛ علاوه بر تک‌فروشی در فروشگاه آنلاین با سایزبندی L تا {MAX}، پخش عمده پوشاک مردانه نیز برای همکاران فروشگاهی از طریق صفحه خرید عمده انجام می‌شود."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasHomePants = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "home");
      const liveAll = ctx.products.filter((x) => x.inStock);
      const minAll = liveAll.length ? Math.min(...liveAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "tabriz-menswear-direct-buying",
        head: "چرا خرید مستقیم از حجره المارت در بازار سرپوشیده تبریز به‌صرفه‌تر است؟",
        body: `المارت با <b>{YEARS} سال سابقه</b> در <b>${STORE.address}</b>، هم‌اکنون <b>${fa(liveAll.length)} مدل</b> آماده ارسال از <b class="num">${fa(minAll)}</b> تومان تا سایز <b>{MAX}</b> را با قیمت مستقیم حجره (شامل ${a(65850316, "پیژامه تترون تولید اختصاصی المارت")}، ${a(36616537, "اسلش پسرانه کتان")}، ${a(58203944, "راحتی نخی")}، ${a(39349528, "شلوار نخی راحتی")}، ${a(69808106, "شلوار گرم داخل کرکی")} و ${a(64346408, "دورس پسرانه ۴۵٪ تخفیف")}) با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> یا ضمانت باسلام عرضه می‌کند.`,
        pills: `<a class="qans-pill" href="#tabriz-direct-compare">جدول مقایسه ۸ مدل مستقیم حجره ↓</a><a class="qans-pill" href="${ctx.BASE}/tabriz-bazaar/">معرفی حجره بازار تبریز</a><a class="qans-pill" href="${ctx.BASE}/wholesale/">تولیدی و پخش عمده</a><a class="qans-pill" href="${ctx.BASE}/big-size/tabriz/">سایز بزرگ در تبریز</a>${hasHomePants ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/home/">شلوار راحتی خانگی و پیژامه</a>` : ""}${hasOffers(ctx) ? `<a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/pants/black/">شلوار مشکی</a><a class="qans-pill" href="${ctx.BASE}/c/polo/black/">پولوشرت مشکی</a>`,
        share: `خرید مستقیم پوشاک مردانه از حجره المارت در بازار سرپوشیده تبریز (${fa(liveAll.length)} مدل آماده ارسال از ${fa(minAll)} تومان تا {MAX}):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "tabriz-direct-compare",
        heading: "جدول مقایسه نمونه مدل‌های عرضه مستقیم حجره بازار سرپوشیده تبریز",
        col2: "دسته و جنس پارچه",
        specs: [
          [65850316, "تولید اختصاصی المارت (اقتصادی)", "تترون چهارخانه خنک · خشتک آزاد"],
          [60937967, "سویشرت پرفروش هفته تبریز", "پنبه فوتر داخل کرکی · تمام‌زیپ کلاه‌دار"],
          [68414794, "شلوار کتان تخفیف‌دار ۴۸٪", "کتان کشی اسپرت · کمرکش بنددار"],
          [68948864, "شلوار پرفروش مازراتی دبل", "مازراتی دبل · کمرکش و فاق ۳۳ تا ۳۶"],
          [68950017, "دورس سایز بزرگ 4XL و 5XL", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵"],
          [53718702, "تیشرت سایز بزرگ قدبلند", "نخ پنبه ۳۰ · قد ۸۱ تا ۸۴ سانت"],
          [64346408, "دورس پسرانه ۴۵٪ تخفیف", "دورس حوله‌ای داخل کرکی · سایز ۶۰ و ۶۵"],
          [43999644, "کفش اسپرت دوردوخت تبریز", "زیره PU سبک · سایز ۴۱ تا ۴۵"],
        ],
      });
      return `<p>بسیاری از خریداران ترجیح می‌دهند به‌جای واسطه‌های چندمرحله‌ای، لباس مردانه را مستقیم از حجره بازار یا تولیدی تهیه کنند تا هم قیمت واقعی‌تر باشد و هم اندازه و جنس پیش از ارسال کنترل شود. المارت با {YEARS} سال سابقه خانوادگی در بازار سرپوشیده تبریز همین مسیر مستقیم را به خرید آنلاین آورده است.</p>
${qBox}
${compareTbl}
<h2>۱. تفاوت خرید مستقیم بازاری با فروشگاه‌های واسطه‌ای</h2>
<ul><li><b>قیمت واقعی غرفه:</b> حذف واسطه‌ها باعث می‌شود مدل‌های اقتصادی مثل <a href="${ctx.BASE}/p/65850316/">پیژامه تترون چهارخانه تولید اختصاصی المارت</a>، ${a(68406079, "شلوار بگ بافت بیسکویتی کمرکش")}، ${a(42719795, "اسلش پنبه جیب زیپ‌دار")}، ${a(65848769, "اسلش کتان کشی جیب‌پشت زیپ‌دار")}، ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} یا <a href="${ctx.BASE}/c/polo/collar/">تی‌شرت یقه‌دار مردانه</a> را در بخش‌هایی مثل <a href="${ctx.BASE}/price/under-1m/">پوشاک مردانه زیر ۱ میلیون تومان</a>، <a href="${ctx.BASE}/price/under-1500k/">زیر ۱٫۵ میلیون تومان</a>، ${hubLink(ctx, "/c/pants/cuffed/", "شلوار اسلش مچ‌دار و جاگر")} و بخش ${hubLink(ctx, "/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون")} (از جمله ${a(50020130, "اسلش کتان کشی بغل‌نوار پسرانه")}) ببینید.</li><li><b>بررسی کیفی در حجره:</b> دوخت، رنگ و سایز هر بسته قبل از بسته‌بندی و تحویل به پست کنترل می‌شود.</li><li><b>اطلاعات اندازه شفاف:</b> به‌جای حدس زدن، عرض سینه، قد لباس و دور کمر در جدول صفحه هر محصول و <a href="${ctx.BASE}/size-guide/">سایزیاب آنلاین</a> قرار دارد.</li></ul>
<h2>۲. دو روش مطمئن برای ثبت سفارش آنلاین و حضوری</h2>
<table><thead><tr><th>روش خرید</th><th>مناسب برای</th><th>جزئیات</th></tr></thead><tbody>
<tr><td>خرید امن باسلام</td><td>سفارش آنلاین از سراسر ایران</td><td>پرداخت تحت ضمانت باسلام و انتخاب رنگ و سایز در صفحه غرفه</td></tr>
<tr><td>سفارش مستقیم تلفنی / پیامکی</td><td>هماهنگی فوری یا مشاوره قبل از ارسال</td><td>دریافت کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> و هماهنگی تلفنی یا پیام در روبیکا</td></tr>
<tr><td>خرید حضوری و پیک تبریز</td><td>ساکنین تبریز</td><td>مراجعه به <a href="${ctx.BASE}/big-size/tabriz/">بخش سایز بزرگ تبریز</a> و حجره بازار یا ارسال با پیک</td></tr>
</tbody></table>
<h2>۳. همکاری عمده و دسترسی کامل به کاتالوگ</h2>
<p>فروشگاه‌داران و خریداران عمده می‌توانند از صفحه <a href="${ctx.BASE}/wholesale/">تولیدی و پخش عمده پوشاک مردانه تبریز</a> شرایط همکاری را ببینند و خریداران تک نیز می‌توانند کل کالکشن را در <a href="${ctx.BASE}/shop/">فروشگاه کامل المارت</a> بر اساس سایز تا {MAX} فیلتر کنند. پیش از ثبت سفارش هم جزئیات پست و تعویض را در صفحه <a href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a> بخوانید.</p>
<p>برای آشنایی بیشتر با پیشینه حجره، <a href="${ctx.BASE}/about/">داستان المارت</a> را ببینید.</p>`;
    },
  },
  {
    slug: "gym-and-walking-outfit-men",
    date: "2026-11-26",
    updated: "2026-12-08",
    seoTitle: "لباس مردانه برای باشگاه و پیاده‌روی | شلوار، تیشرت و کفش",
    title: "راهنمای انتخاب لباس باشگاه و پیاده‌روی مردانه؛ شلوار جیب‌زیپ‌دار، تیشرت نخی و کتانی",
    desc: "برای باشگاه و پیاده‌روی چه شلوار، تیشرت و کفشی بپوشیم؟ مقایسه شلوار اسپان، تمام‌نخ و جیب زیپ‌دار، تیشرت نخ پنبه و کفش زیره PU در سایز L تا {MAX:pants}.",
    cats: ["pants", "tshirt", "shoes"],
    faq: [
      ["برای باشگاه و پیاده‌روی شلوار اسپان بهتر است یا تمام‌نخ؟", "برای پیاده‌روی طولانی و هوای گرم شلوار تمام‌نخ خنک‌تر و تنفس‌پذیرتر است؛ برای تمرین باشگاه و شست‌وشوی مکرر، شلوار اسپان نخی سبک‌تر است و کمتر چروک می‌شود."],
      ["چرا در لباس ورزشی مردانه جیب زیپ‌دار مهم است؟", "هنگام دویدن، دستگاه‌های باشگاه یا رانندگی و سفر، جیب زیپ‌دار مانع افتادن گوشی و کلید از جیب شلوار می‌شود."],
      ["چه کفش و تیشرتی برای استفاده هم‌زمان در پیاده‌روی و روزمره مناسب‌تر است؟", "تیشرت نخ پنبه تنفس‌پذیر همراه با کفش اسپرت دوردوخت زیره PU (پلی‌یورتان) به دلیل وزن سبک و جذب ضربه برای راه رفتن طولانی مناسب است."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const gymPool = ctx.products.filter((x) => x.inStock && ["pants", "tshirt", "shoes"].includes(x.cat));
      const minG = gymPool.length ? Math.min(...gymPool.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "gym-and-walking-outfit-men",
        head: "انتخاب سریع لباس باشگاه و پیاده‌روی: شلوار جیب زیپ‌دار، اسپان و کتانی زیره PU",
        body: `برای دویدن و تمرین بدون افتادن گوشی، ${a(42719795, "اسلش پنبه جیب زیپ‌دار")} و ${a(44438413, "شلوار سه جیب زیپ‌دار")}؛ برای پیاده‌روی سبک ${a(50436324, "تمام‌نخ")}، ${a(36854712, "اسپان دمپا ساده")} و ${a(39349528, "نخی راحتی")}؛ برای تمرین در هوای سرد ${a(69808106, "شلوار گرم داخل کرکی")} یا ${a(65852930, "ست غواصی ۳۵٪ تخفیف")}؛ و برای زیر پا ${a(43999644, "کفش دوردوخت زیره PU")} و ${a(55720135, "کفش سه‌خط ۴۱ تا ۴۵")} (شروع قیمت دسته از <b class="num">${fa(minG)}</b> تومان) بهترین انتخاب‌اند.`,
        pills: `<a class="qans-pill" href="#gym-walking-compare">جدول مقایسه ۸ مدل ورزشی ↓</a><a class="qans-pill" href="${ctx.BASE}/c/pants/zip-pocket/">شلوار جیب زیپ‌دار</a>${isHubRouteLive(ctx, "/c/pants/cuffed/") ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/cuffed/">اسلش مچ‌دار و جاگر</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/pants/under-1500k/">شلوار زیر ۱٫۵ میلیون</a>${isHubRouteLive(ctx, "/c/kids/under-1500k/") ? `<a class="qans-pill" href="${ctx.BASE}/c/kids/under-1500k/">ورزشی و اسلش نوجوان</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/size/shoes/41/">کفش سایز ۴۱</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/42/">کفش سایز ۴۲</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/43/">کفش سایز ۴۳</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/44/">کفش سایز ۴۴</a><a class="qans-pill" href="${ctx.BASE}/size/shoes/45/">کفش سایز ۴۵</a>`,
        share: `راهنمای خرید لباس باشگاه و پیاده‌روی مردانه المارت (شلوار جیب زیپ‌دار، تیشرت نخی و کتانی زیره PU از ${fa(minG)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "gym-walking-compare",
        heading: "جدول مقایسه شلوار، ست ورزشی، تیشرت و کتانی موجود برای باشگاه و پیاده‌روی",
        col2: "جنس پارچه و مزیت حرکتی",
        specs: [
          [42719795, "باشگاه و دویدن (حفظ موبایل)", "پنبه درجه یک · جیب زیپ‌دار"],
          [44438413, "تمرین، پیاده‌روی و سفر", "نخ و پنبه · سه جیب زیپ‌دار"],
          [50436324, "پیاده‌روی طولانی پرفروش هفته", "تمام‌نخ سبک و تنفس‌پذیر"],
          [36854712, "تمرین روزمره و شست‌وشوی مکرر", "اسپان نخی سبک · دمپا ساده"],
          [65852930, "ست یکدست تمرین هوای خنک", "پارچه غواصی · بلوز نیم‌زیپ و شلوار"],
          [69808106, "پیاده‌روی در سرمای زمستان", "فوتر ضخیم داخل کرکی · کمرکش"],
          [54235165, "تیشرت تنفس‌پذیر تمرین", "نخ پنبه ۲۸ · جذب رطوبت طبیعی"],
          [43999644, "کتانی پیاده‌روی و استفاده روزانه", "دوردوخت صنعتی · زیره PU سبک"],
        ],
      });
      return `<p>لباس باشگاه و پیاده‌روی خوب نباید بعد از ده دقیقه تعریق به تن بچسبد یا هنگام حرکت محدودیت ایجاد کند. انتخاب درست سه بخش دارد: شلوار با آزادی ران و کمر راحت، بالاتنه تنفس‌پذیر و کفش سبک با کفی مقاوم.</p>
${qBox}
${compareTbl}
<h2>۱. انتخاب شلوار: جیب زیپ‌دار، تمام‌نخ یا اسپان؟</h2>
<ul><li><b>شلوار تمام‌نخ برای پیاده‌روی و سفر:</b> تعریق را بهتر عبور می‌دهد و پوست را خنک نگه می‌دارد؛ مثل ${a(50436324, "شلوار اسلش تمام‌نخ مخصوص پیاده‌روی و سفر")} یا ${a(39349528, "شلوار نخی راحتی")} و برای پیاده‌روی آزادتر ${a(68406079, "شلوار بگ بافت بیسکویتی کمرکش")}.</li><li><b>شلوار جیب زیپ‌دار و اسپان برای باشگاه و حرکت:</b> ${a(42719795, "شلوار اسلش پنبه جیب زیپ‌دار")}، ${a(44438413, "شلوار راحتی سه جیب زیپ‌دار")} و ${a(65848769, "شلوار اسلش کتان کشی گلدوزی جیب‌پشت زیپ‌دار")} کمک می‌کنند موبایل و کارت هنگام تمرین نیفتند و ${a(36854712, "اسپان دمپا ساده")} برای تمرین روزانه سبک و کم‌چروک است؛ همچنین مدل‌های ${hubLink(ctx, "/c/pants/cuffed/", "شلوار اسلش مچ‌دار و جاگر")} باعث می‌شوند دمپا روی کفش ورزشی گیر نکند.</li><li><b>شلوارک یا ست ورزشی برای تمرین حرفه‌ای‌تر:</b> در هوای گرم <a href="${ctx.BASE}/c/shorts/">شلوارک کتان مردانه</a> و در هوای خنک <a href="${ctx.BASE}/c/sweatshirt/set/">ست ورزشی مردانه</a> (مانند ${a(65852930, "ست ورزشی غواصی نیم‌زیپ")}) آزادی حرکت بالایی می‌دهند.</li></ul>
<h2>۲. بالاتنه و کفش مناسب راه رفتن طولانی</h2>
<p>تیشرت نخ پنبه سبک، جلوی ایجاد بوی ناخوشایند و حساسیت پوستی را می‌گیرد. برای کفش، مدلی را انتخاب کنید که علاوه بر چسب، دوردوخت صنعتی و زیره پلی‌یورتان (PU) داشته باشد؛ مثل ${a(43999644, "کفش اسپرت دوردوخت زیره PU")} و ${a(55720135, "کفش اسپرت مردانه سه‌خط دوردوخت")} تا زیر پای شما سبک بماند. برای انتخاب شماره دقیق کفش هم قبل از سفارش طول پا را با <a href="${ctx.BASE}/size/shoes/">جدول سایز کفش مردانه</a> بسنجید؛ برای نوجوانان نیز مدل‌های پیاده‌روی و زنگ ورزش در ${hubLink(ctx, "/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون")} شامل ${a(50020130, "اسلش کتان کشی بغل‌نوار پسرانه")}، ${a(36616537, "اسلش کتان سایز ۸۰ و ۹۰")} و ${a(58203944, "شلوار راحتی نخی سبک پسرانه")} آماده ارسال است.</p>`;
    },
  },
  {
    slug: "winter-hoodie-dorce-size-guide",
    date: "2026-11-26",
    updated: "2026-12-09",
    seoTitle: "راهنمای انتخاب سایز هودی و دورس مردانه بر اساس قد و وزن",
    title: "راهنمای انتخاب سایز هودی، دورس و سویشرت مردانه؛ جدول کامل قد، وزن و عرض سینه",
    desc: "برای هودی، دورس و سویشرت مردانه بر اساس قد و وزن چه سایزی بگیریم؟ جدول کامل سایز L تا {MAX}، تفاوت لایه‌پوشی و نکات انتخاب سایز بدون خطا.",
    cats: ["sweat"],
    faq: [
      ["آیا سایز هودی و دورس را باید یک سایز بزرگ‌تر از تیشرت انتخاب کرد؟", "اگر دورس را مستقیم روی پوست یا روی یک تیشرت نازک می‌پوشید سایز همیشگی کافی است؛ اما برای پوشیدن هودی یا سویشرت روی پیراهن و لباس ضخیم، یک سایز بزرگ‌تر یا بررسی عرض سینه جدول پیشنهاد می‌شود."],
      ["برای وزن ۹۰ تا ۱۲۰ کیلوگرم چه سایز هودی یا دورسی مناسب است؟", "در جدول سایز المارت، وزن ۸۵ تا ۹۵ کیلو با 2XL، وزن ۹۵ تا ۱۰۵ کیلو با 3XL و وزن ۱۰۵ تا ۱۱۸ کیلو با 4XL مطابقت دارد."],
      ["مهم‌ترین عدد در جدول اندازه هودی و دورس چیست؟", "عرض سینه (اندازه زیر بغل تا زیر بغل روی لباس صاف) و قد آستین؛ چون فرم سرشانه و کشباف مچ در مدل‌های توکرک و دورس دو نخ روی همین دو عدد می‌نشیند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const sweatAll = ctx.products.filter((x) => x.inStock && x.cat === "sweat");
      const minSw = sweatAll.length ? Math.min(...sweatAll.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "winter-hoodie-dorce-size-guide",
        head: "انتخاب سریع سایز هودی توکرک، دورس دو نخ و بافت مردانه",
        body: `برای پوشیدن تکی <b>دورس دو نخ</b> (${a(68950017, "دورس لاکرا سایز بزرگ 4XL و 5XL")}) و بافت (${a(68137613, "بافت یقه اسکی ضخیم")}) سایز همیشگی مناسب است؛ اما برای <b>هودی توکرک</b> (${a(63645940, "هودی مشکی ۲۵٪ تخفیف")} و ${a(62560754, "هودی بیسیک شش رنگ")}) روی لباس دیگر، عرض سینه را ۲ تا ۳ سانت آزادتر بگیرید. هم‌اکنون <b>${fa(sweatAll.length)} مدل</b> زمستانی از <b class="num">${fa(minSw)}</b> تومان تا سایز <b>{MAX:sweat}</b> موجود است.`,
        pills: `<a class="qans-pill" href="#winter-size-models-compare">جدول مقایسه ۸ مدل با عرض سینه ↓</a><a class="qans-pill" href="${ctx.BASE}/size/hoodie/">جدول عرض سینه هودی و دورس</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار</a><a class="qans-pill" href="${ctx.BASE}/big-size/sweatshirt/">سایز بزرگ تا {MAX:sweat}</a><a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>`,
        share: `راهنمای انتخاب سایز هودی، دورس و سویشرت مردانه بر اساس قد، وزن و عرض سینه — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "winter-size-models-compare",
        heading: "جدول مقایسه عرض سینه، سایز موجود و قیمت هودی، دورس و بافت زمستانی",
        col2: "نوع پارچه و فضای لایه‌پوشی",
        specs: [
          [63645940, "هودی توکرک مشکی ۲۵٪ تخفیف", "دورس توکرک لاکرادار · فضای لایه‌پوشی روی تیشرت"],
          [62560754, "هودی بیسیک ۶ رنگ زمستانی", "دورس حوله‌ای توکرک · کلاه بنددار"],
          [65851800, "هودی سه‌نخ باکسی سرشانه افتاده", "دورس سه‌نخ توکرک · قواره آزاد ۳۵٪ تخفیف"],
          [60937967, "سویشرت تمام‌زیپ پرفروش هفته", "پنبه فوتر داخل کرکی · مناسب روی بلوز"],
          [60191258, "دورس دو نخ لاکرا تنفس‌پذیر", "۱۰۰٪ پنبه لاکرا · مناسب تکی یا زیر کاپشن"],
          [68950017, "بلوز دورس سایز بزرگ 4XL و 5XL", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵ سانت"],
          [68137613, "بلوز بافت یقه اسکی (سایز ۶۵ تا ۷۵)", "بافت کشی متراکم · زیر کت و کاپشن"],
          [64346408, "دورس حوله‌ای پسرانه (سایز ۶۰ و ۶۵)", "داخل کرکی گرم · ۴۵٪ تخفیف"],
        ],
      });
      return `<p>در لباس‌های زمستانی یک اشتباه رایج باعث نارضایتی می‌شود: انتخاب سایز تنگ به‌خاطر عادت تابستانی یا خرید بیش از حد گشاد بدون نگاه کردن به قد آستین. هودی، دورس و سویشرت هر کدام فضای لایه‌پوشی متفاوتی لازم دارند.</p>
${qBox}
${compareTbl}
<h2>۱. جدول سایز هودی، دورس و سویشرت بر اساس قد و وزن</h2>
<table><thead><tr><th>سایز</th><th>قد شما (سانت)</th><th>وزن (کیلوگرم)</th><th>عرض سینه لباس</th><th>قد لباس</th></tr></thead><tbody>${SIZE_ROWS.map((r) => `<tr><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/${r[0].toLowerCase()}/">${r[0]}</a></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join("")}</tbody></table>
<p>اگر وزنتان در بازه <a href="${ctx.BASE}/size/2xl/">سایز 2XL</a>، <a href="${ctx.BASE}/size/3xl/">سایز 3XL</a> یا <a href="${ctx.BASE}/size/4xl/">سایز 4XL</a> قرار دارد، می‌توانید مدل‌های آماده در همان بازه را در صفحه <a href="${ctx.BASE}/big-size/sweatshirt/">هودی و دورس سایز بزرگ مردانه</a> هم ببینید (برای نمونه ${a(68950017, "دورس دو نخ لاکرا 4XL و 5XL")} با عرض سینه ۶۱ و ۶۵ سانتی‌متر) و برای وزن دقیق به صفحه <a href="${ctx.BASE}/size/weight/">سایز لباس بر اساس وزن</a> بروید.</p>
<h2>۲. فرق سایزگیری دورس دو نخ با هودی توکرک</h2>
<ul><li><b><a href="${ctx.BASE}/c/sweatshirt/fleece/">هودی و دورس توکرک</a>:</b> کرک داخل کمی حجم دارد و معمولاً روی تیشرت پوشیده می‌شود (مانند ${a(63645940, "هودی مشکی توکرک لاکرادار")} با عرض سینه ۴۹ تا ۵۸ سانت و برای نوجوانان ${a(64346408, "دورس حوله‌ای پسرانه داخل کرکی")} با تخفیف ویژه)؛ اگر بین دو سایز هستید، سایز بزرگ‌تر در شانه و زیر بغل راحت‌تر است.</li><li><b>دورس دو نخ و بلوز پنبه:</b> بافت نازک‌تر و ایستایی صاف‌تری دارد و زیر کاپشن جمع نمی‌شود (مثل ${a(60211729, "بلوز آستین‌بلند پنبه")}).</li><li><b>سایزیاب سریع:</b> عدد قد و وزن را در <a href="${ctx.BASE}/size-guide/">سایزیاب هوشمند المارت</a> بزنید و سپس عرض سینه همان محصول را کنترل کنید یا <a href="${ctx.BASE}/c/sweatshirt/">همه هودی‌ها و دورس‌ها</a> را ببینید.</li></ul>`;
    },
  },
  {
    slug: "how-to-wash-hoodie-dorce-tshirt",
    date: "2026-11-26",
    updated: "2026-12-07",
    seoTitle: "شستشوی هودی، دورس و تیشرت مردانه بدون آب‌رفت و پرز",
    title: "نحوه صحیح شستشو و نگهداری هودی، دورس، تیشرت نخ پنبه و شلوار کتان بدون آب‌رفت",
    desc: "چطور هودی توکرک، دورس دو نخ، تیشرت چاپ‌دار و شلوار کتان کشی را بشوییم تا آب نرود، پرز ندهد و تغییر سایز ندهد؟ جدول دمای آب، خشک‌کردن و اتوکشی.",
    cats: ["sweat", "tshirt", "pants"],
    faq: [
      ["هودی توکرک و دورس را با چه دمای آبی بشوییم که آب نرود و پرز ندهد؟", "بهترین دما آب سرد یا ولرم حداکثر ۳۰ درجه سانتی‌گراد با شوینده مایع ملایم و دور ملایم لباسشویی است؛ لباس را پشت‌ورو بشویید و از خشک‌کن داغ استفاده نکنید."],
      ["برای حفظ چاپ تیشرت باکسی و طرح‌دار چه نکته‌ای مهم است؟", "تیشرت چاپ‌دار را همیشه پشت‌ورو و با آب سرد بشویید، از سفیدکننده استفاده نکنید و هرگز اتوی داغ را مستقیم روی چاپ نکشید."],
      ["شلوار اسلش کتان کشی و هودی را آویزان خشک کنیم یا پهن کنیم؟", "هودی و دورس سنگین را در حالت خیس با چوب‌لباسی آویزان نکنید چون سرشانه کش می‌آید؛ روی بند یا سطح صاف در سایه پهن کنید تا فرم لباس ثابت بماند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const qBox = guideQans(ctx, {
        slug: "how-to-wash-hoodie-dorce-tshirt",
        head: "قانون ۳ مرحله‌ای شست‌وشو بدون آب‌رفت، پرز و شل‌شدن یقه",
        body: `برای حفظ فرم و رنگ <b>هودی توکرک، دورس دو نخ، تیشرت نخ پنبه و شلوار کتان کشی</b> سه اصل را رعایت کنید: <b>پشت‌ورو کردن لباس</b>، شست‌وشو با <b>آب سرد یا ولرم حداکثر ۳۰ درجه و شوینده ملایم</b>، و <b>پهن کردن در سایه بدون خشک‌کن داغ</b> (کفش‌های زیره PU را فقط با دستمال مرطوب تمیز کنید).`,
        pills: `<a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار</a><a class="qans-pill" href="${ctx.BASE}/c/tshirt/cotton/">تیشرت نخ پنبه</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/black/">کفش اسپرت مشکی</a><a class="qans-pill" href="${ctx.BASE}/c/shoes/white/">کفش اسپرت سفید</a>`,
        share: `نحوه شستشوی هودی توکرک، دورس، تیشرت نخ پنبه و شلوار کتان بدون آب‌رفت و پرز — المارت:`,
      });
      return `<p>بسیاری از لباس‌های باکیفیت نه به‌خاطر ضعف دوخت، بلکه به‌دلیل شست‌وشوی با آب داغ، دور خشک‌کن بالا یا آویزان کردن اشتباه، بعد از دو ماه شکل اولشان را از دست می‌دهند. این راهنمای خلاصه دقیقاً بر اساس جنس پارچه به شما می‌گوید هر لباس را چطور بشویید.</p>
${qBox}
<h2>۱. جدول شستشو بر اساس جنس پارچه</h2>
<table><thead><tr><th>نوع لباس و پارچه</th><th>دمای آب</th><th>نحوه خشک‌کردن و اتو</th></tr></thead><tbody>
<tr><td><a href="${ctx.BASE}/c/sweatshirt/fleece/">هودی توکرک</a> و <a href="${ctx.BASE}/c/sweatshirt/lycra/">دورس لاکرادار</a> (${a(63645940, "هودی مشکی")}، ${a(68950017, "دورس سایز بزرگ")} و ${a(64346408, "دورس پسرانه")})</td><td>سرد یا ولرم، پشت‌ورو</td><td>پهن روی بند در سایه؛ بدون آویز سرشانه</td></tr>
<tr><td><a href="${ctx.BASE}/c/tshirt/cotton/">تیشرت نخ پنبه</a> و <a href="${ctx.BASE}/c/tshirt/boxy/">باکسی</a> (${a(54235165, "پنبه ۲۸")})</td><td>حداکثر ۳۰ درجه، پشت‌ورو</td><td>بدون اتوی مستقیم روی چاپ</td></tr>
<tr><td><a href="${ctx.BASE}/c/pants/katan/">شلوار کتان کشی</a> و پنبه‌ای (${a(69805513, "جاگر ۵ جیب کتان")} و ${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")})</td><td>سرد، دور ملایم</td><td>اتوی ملایم در صورت نیاز، دور از آفتاب تند</td></tr>
<tr><td>پولوشرت کبریتی و بافت (${a(68137613, "بافت یقه اسکی")})</td><td>سرد با دور ملایم</td><td>خشک کردن روی سطح صاف یا چوب‌لباسی سبک، اتو از پشت</td></tr>
<tr><td>کفش اسپرت زیره PU (${a(55720135, "کفش سه‌خط دوردوخت")})</td><td>دستمال مرطوب و برس نرم (<a href="${ctx.BASE}/size/shoes/42/">جدول سایز</a>)</td><td>شستشو در ماشین لباسشویی ممنوع؛ دور از بخاری</td></tr>
</tbody></table>
<h2>۲. نکات مهم برای جلوگیری از پرزدهی و تغییر رنگ</h2>
<ul><li>لباس‌های تیره (مشکی، سرمه‌ای، زغالی) را از لباس‌های سفید و کرمی جدا بشویید.</li><li>پیش از شستن سویشرت زیپ‌دار یا شلوار جیب‌زیپ‌دار، زیپ‌ها را ببندید تا به بافت بقیه لباس‌ها گیر نکند.</li><li>برای شناخت دقیق‌تر تفاوت دورس، اسپان، نخ پنبه و کتان کشی پیش از خرید، <a href="${ctx.BASE}/guide/fabric-guide/">راهنمای جامع جنس پارچه‌ها</a> و برای نگهداری و شست‌وشوی تترون، نخی و داخل کرکی <a href="${ctx.BASE}/guide/mens-home-lounge-pants-pajama-guide/">راهنمای شلوار راحتی خانگی و پیژامه مردانه</a> را بخوانید.</li></ul>`;
    },
  },
  {
    slug: "best-mens-pants-for-big-thighs-and-belly",
    date: "2026-11-26",
    updated: "2026-12-08",
    seoTitle: "بهترین شلوار مردانه برای ران درشت و شکم‌دار (تا {MAX:pants})",
    title: "بهترین شلوار مردانه برای ران درشت و شکم‌دار؛ انتخاب کمرکش، فاق بلند و قد مناسب تا {MAX:pants}",
    desc: "اگر ران درشت یا شکم دارید چه شلوار اسلش یا کتانی بخرید؟ مقایسه دمپا ساده، مچی متعادل و کمرکش فاق‌دار از 3XL تا {MAX:pants} با راهنمای وزن.",
    cats: ["pants"],
    faq: [
      ["برای آقایان شکم‌دار و ران درشت کدام مدل شلوار راحت‌تر و خوش‌فرم‌تر است؟", "شلوار اسلش کمرکش و بنددار با فاق کافی و قواره راسته یا دمپای ساده بهترین انتخاب است، چون روی شکم فشار نمی‌آورد و تعادل ران و ساق را حفظ می‌کند."],
      ["برای وزن ۱۱۰ تا ۱۳۰ کیلوگرم چه سایز شلواری مناسب است؟", "بر اساس جدول وزن المارت، وزن ۱۰۵ تا ۱۲۰ کیلوگرم با سایز 4XL و بالای ۱۲۰ کیلوگرم با سایزهای 5XL و 6XL و قد شلوار حدود ۱۱۰ سانتی‌متر هماهنگ است."],
      ["برای افراد ران درشت شلوار دمپا کش بهتر است یا دمپا ساده؟", "دمپای خیلی تنگ ران را پرحجم‌تر نشان می‌دهد؛ شلوار دمپا ساده (راسته) یا مچی متعادل با پارچه کتان کشی یا اسپان نخی تناسب بسیار بهتری می‌سازد."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasDrawstring = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "drawstring");
      const bigPants = ctx.products.filter((x) => x.inStock && x.cat === "pants" && has3XLPlus(x));
      const minBP = bigPants.length ? Math.min(...bigPants.map((x) => x.price)) : 0;
      const compareSpecs = [
        [70295080, "راحتی نخی خشتک‌دار قدبلند (3XL تا 5XL)", "نخی لطیف ۳ جیب زیپ‌دار · فاق ۳۵ تا ۳۷، ران ۳۶ تا ۴۰ و قد ۱۰۷ تا ۱۱۵"],
        [70301643, "اسلش کتان راسته سبز زیتونی (3XL تا 5XL)", "کتان کشی کمرکش پهن · فاق ۳۶ تا ۳۷، ران ۳۳ تا ۳۶ و قد ۱۰۵ تا ۱۱۰"],
        [70297648, "کتان کشی راسته ۳ رنگ (3XL تا {MAX:pants})", "کتان کشی کمرکش بنددار · دمپا آزاد ۱۹ تا ۲۲ و قد ۱۰۵ تا ۱۰۶"],
        [69805513, "جاگر سایز بزرگ ران آزاد (3XL و 4XL)", "کتان اعلا ۵ جیب · فاق ۳۳ تا ۳۵ و ران ۲۸ تا ۳۴"],
        [54125344, "کتان کشی سایز بزرگ بیرون", "کتان کشی خوش‌فرم · دمپا راسته و کمر راحت"],
        [50425812, "اسلش بغل‌نوار کشیده‌تر (2XL تا 4XL)", "کتان کشی کنفی · کمر کشسانی تا ۶۰ سانت"],
        [68948864, "مرتب برای محل کار و مهمانی (تا 3XL)", "مازراتی دبل کمرکش · فاق ۳۳ تا ۳۶ سانت"],
        [42728145, "راحتی خانه، سفر و رانندگی (3XL تا 5XL)", "اسپان نخی نرم · کشسانی بالا"],
        [39349528, "نخی خنک سایز بزرگ (L تا 5XL)", "نخی اعلا · دمپا ساده و آزاد"],
        [65848172, "اسلش کتان راسته نایک (تا 3XL)", "کتان کشی قواره راسته · بدون جمع‌شدن دمپا"],
        [69808106, "شلوار گرم زمستانی راحت", "فوتر ضخیم داخل کرکی · کمرکش تا ۵۲ سانت"],
      ];
      const liveCompareCount = compareSpecs.filter(([id]) => p(id)).length;
      const qBox = guideQans(ctx, {
        slug: "best-mens-pants-for-big-thighs-and-belly",
        head: "چطور شلوار راحت برای ران پر و شکم‌دار تا {MAX:pants} انتخاب کنیم؟",
        body: `برای آقایان ران درشت و شکم‌دار، شلوار <b>کمرکش بنددار با فاق ۳۳ تا ۳۸ سانتی‌متر</b>، عرض ران کافی و دمپای متعادل مانند ${a(69805513, "اسلش جاگر ۵ جیب کتان (3XL و 4XL)")} یا ${a(54125344, "کتان کشی سایز بزرگ تا {MAX:pants}")} راحت‌ترین تن‌خور را دارد؛ هم‌اکنون <b>${fa(bigPants.length)} مدل</b> شلوار سایز بزرگ از <b class="num">${fa(minBP)}</b> تومان موجود است.`,
        pills: `<a class="qans-pill" href="#big-thigh-pants-compare">جدول مقایسه ${fa(liveCompareCount)} مدل شلوار ↓</a><a class="qans-pill" href="${ctx.BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a>${hasDrawstring ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/drawstring/">شلوار کمرکش و بنددار</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/pants/black/">شلوار مشکی مردانه</a><a class="qans-pill" href="${ctx.BASE}/size/weight/">انتخاب سایز با وزن</a>`,
        share: `بهترین شلوار مردانه برای ران درشت و شکم‌دار از 3XL تا {MAX:pants} (${fa(bigPants.length)} مدل از ${fa(minBP)} تومان) — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "big-thigh-pants-compare",
        heading: "جدول مقایسه شلوارهای موجود مناسب ران درشت و شکم‌دار (کمرکش و سایز بزرگ)",
        col2: "جنس، فاق و فرم دمپا",
        specs: compareSpecs,
      });
      return `<p>آقایانی که ران پر یا شکم دارند معمولاً بین دو مشکل گیر می‌کنند: یا شلوار در کمر و ران تنگ است و هنگام نشستن فشار می‌آورد، یا اگر سایز بالاتر بگیرند دمپای شلوار بیش از حد گشاد و بی‌فرم می‌شود. راه‌حل درست، انتخاب هم‌زمان فاق، کمرکش و برش دمپاست.</p>
${qBox}
${compareTbl}
<h2>۱. سه معیار اصلی قبل از خرید شلوار سایز بزرگ</h2>
<table><thead><tr><th>معیار</th><th>انتخاب مناسب</th><th>چرا مهم است؟</th></tr></thead><tbody>
<tr><td>کمر و بند</td><td>کمرکش پهن و بنددار</td><td>زیر شکم جای می‌گیرد و هنگام نشستن یا رانندگی فشار نمی‌آورد</td></tr>
<tr><td>فاق و عرض ران</td><td>فاق بلند با کشسانی عرضی</td><td>هنگام بالا رفتن از پله یا نشستن پایین نمی‌کشد</td></tr>
<tr><td>فرم دمپا</td><td>راسته دمپا ساده یا مچی متعادل</td><td>از لاغر به نظر رسیدن ساق پا نسبت به ران جلوگیری می‌کند</td></tr>
</tbody></table>
<h2>۲. مدل‌های پیشنهادی المارت در سایز 3XL تا {MAX:pants}</h2>
<ul><li><b>برای بیرون و مهمانی:</b> ${a(70301643, "اسلش کتان کشی راسته سبز زیتونی (فاق ۳۶ تا ۳۷ و قد ۱۰۵ تا ۱۱۰ سانت)")}، ${a(70297648, "شلوار کتان کشی راسته کمرکش بنددار در سه رنگ طوسی، یشمی و سدری تا {MAX:pants}")}، ${a(69805513, "شلوار اسلش جاگر ۵ جیب کتان اعلا (فاق ۳۳ و ۳۵ و عرض ران ۲۸ تا ۳۴ سانت)")}، ${a(54125344, "شلوار اسلش کتان کشی سایز بزرگ تا {MAX:pants}")}، ${a(65848172, "اسلش کتان کشی نایک قواره راسته تا 3XL")}، ${a(68948864, "شلوار اسلش مازراتی دبل کمرکش تا 3XL")} و ${a(50425812, "شلوار بغل‌نوار کنفی کتان کشی")}.</li><li><b>برای خانه، سرما و رانندگی:</b> ${a(70295080, "شلوار راحتی نخی سایز بزرگ ۳ جیب زیپ‌دار خشتک‌دار (ران ۳۶ تا ۴۰ و قد ۱۰۷ تا ۱۱۵ سانت)")}، ${a(42728145, "شلوار اسلش اسپان نخی سایز بزرگ")} و ${a(69808106, "شلوار گرم داخل کرکی کمرکش")} با نرمی بالا و کمر راحت.</li></ul>
<p>سایز دقیق خودتان را بر اساس <a href="${ctx.BASE}/size/weight/110/">وزن ۱۱۰ کیلو</a> یا <a href="${ctx.BASE}/size/weight/120/">۱۲۰ کیلو</a> ببینید و اندازه واقعی هر مدل را با <a href="${ctx.BASE}/size/4xl/">سایز 4XL</a>، <a href="${ctx.BASE}/size/5xl/">5XL</a>، <a href="${ctx.BASE}/size/6xl/">6XL</a> و <a href="${ctx.BASE}/size/pants/">جدول کامل سایز شلوار</a> مقایسه کنید. اگر هم‌زمان دنبال انتخاب سایز بالاتنه و شلوار در قواره‌های بزرگ هستید، <a href="${ctx.BASE}/guide/big-size-shirt-pants-size-guide/">راهنمای انتخاب سایز پیراهن و شلوار مردانه سایز بزرگ</a> روش اندازه‌گیری کمرکش، فاق و مقایسه مدل‌ها را یک‌جا آورده است، <a href="${ctx.BASE}/guide/tall-men-long-pants-size-guide/">راهنمای خرید شلوار قد بلند و فاق‌بلند مردانه (قد ۱۰۷ تا ۱۱۵ سانت)</a> تناسب قد بیرونی پا را برای آقایان قدبلند مشخص می‌کند و <a href="${ctx.BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه مازراتی دبل، کتان کشی و اسلش اسپان</a> بهترین جنس را برای کار و روزمره روشن می‌سازد.</p>`;
    },
  },
  {
    slug: "mens-budget-outfit-guide",
    date: "2026-11-26",
    updated: "2026-12-06",
    seoTitle: "ست لباس مردانه اقتصادی زیر ۱ تا ۲ میلیون تومان",
    title: "راهنمای ست لباس مردانه اقتصادی؛ چطور زیر ۱ تا ۲ میلیون تومان از بازار تبریز شیک بپوشیم",
    desc: "بهترین انتخاب‌های اقتصادی پوشاک مردانه زیر ۱، ۱٫۵ و ۲ میلیون تومان: تیشرت نخ پنبه، شلوار اسلش و کتان، هودی و دورس و نکات مقایسه کیفیت قبل از خرید.",
    cats: ["tshirt", "pants", "sweat"],
    faq: [
      ["با بودجه زیر ۱ یا ۱٫۵ میلیون تومان چه لباس مردانه‌ای می‌توان خرید؟", "در بخش‌های بودجه‌بندی‌شده المارت می‌توانید مدل‌های متنوعی از تیشرت نخ پنبه، شلوار اسلش و کتان روزمره را در بازه‌های زیر ۱ میلیون و زیر ۱٫۵ میلیون تومان با قیمت بازار تبریز مقایسه کنید."],
      ["آیا قیمت پایین‌تر در فروشگاه المارت به معنای کاهش کیفیت است؟", "خیر؛ دلیل قیمت مناسب، عرضه مستقیم از حجره بازار سرپوشیده تبریز و حذف واسطه‌های فروشگاهی است و مشخصات پارچه و جدول سایز در صفحه هر مدل درج شده است."],
      ["چطور مدل‌های اقتصادی در سایز خودم را سریع پیدا کنم؟", "از صفحه‌های دسته‌بندی بر اساس بودجه یا فیلتر سایز و ترتیب قیمت در صفحه فروشگاه استفاده کنید تا فقط مدل‌های موجود در بازه بودجه و سایزتان نمایش داده شوند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const links = price.pricePages(ctx).map((x) => `<li><a href="${ctx.BASE}${price.pricePath(ctx, x)}">${price.priceTitle(x)}</a></li>`).join("");
      const under15 = ctx.products.filter((x) => x.inStock && x.price <= 1500000);
      const minAll = under15.length ? Math.min(...under15.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "mens-budget-outfit-guide",
        head: "چطور با قیمت تولیدی بازار تبریز زیر ۱ تا ۲ میلیون تومان ست کامل ببندیم؟",
        body: `به دلیل عرضه مستقیم از <b>${STORE.bazaar}</b>، هم‌اکنون <b>${fa(under15.length)} مدل</b> پوشاک آماده ارسال زیر ۱٫۵ میلیون تومان (شروع از <b class="num">${fa(minAll)}</b> تومان) در دسترس است؛ از جمله ${a(36616537, "شلوار اسلش پسرانه کتان")}، ${a(58203944, "شلوار راحتی نخی پسرانه")}، ${a(39349528, "شلوار نخی راحتی مردانه")}، ${a(50020130, "اسلش کتان کشی پسرانه")} و ${a(36854712, "شلوار اسپان دمپا ساده")}. یک شلوار رنگ پایه را با تیشرت یا دورس ساده ست کنید.`,
        pills: `<a class="qans-pill" href="${ctx.BASE}/price/under-1m/">زیر ۱ میلیون تومان</a><a class="qans-pill" href="${ctx.BASE}/price/under-1500k/">زیر ۱٫۵ میلیون تومان</a>${isHubRouteLive(ctx, "/c/kids/under-1500k/") ? `<a class="qans-pill" href="${ctx.BASE}/c/kids/under-1500k/">پسرانه زیر ۱٫۵ میلیون</a>` : ""}${isHubRouteLive(ctx, "/c/pants/cuffed/") ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/cuffed/">اسلش مچ‌دار و جاگر</a>` : ""}${hasOffers(ctx) ? `<a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
        share: `راهنمای خرید اقتصادی پوشاک مردانه المارت بازار تبریز (${fa(under15.length)} مدل زیر ۱٫۵ میلیون از ${fa(minAll)} تومان):`,
      });
      return `<p>خوش‌تیپ پوشیدن همیشه به معنی هزینه سنگین نیست؛ وقتی مستقیم از حجره بازار تهیه می‌کنید و سراغ مدل‌های ساده و پایه‌ای می‌روید که با همه لباس‌ها ست می‌شوند، با بودجه اقتصادی هم می‌توانید چند ست کاربردی بسازید.</p>
${qBox}
<h2>۱. صفحه‌های خرید بر اساس بودجه (به‌روزرسانی خودکار با موجودی)</h2>
<ul>${hasOffers(ctx) ? `<li><a href="${ctx.BASE}/offers/">تخفیف‌های ویژه پوشاک مردانه المارت (تا ${fa(discountPct(offersList(ctx)[0]))}٪ تخفیف واقعی)</a></li>` : ""}${links}</ul>
<h2>۲. جدول ترکیب اقتصادی برای هر موقعیت</h2>
<table><thead><tr><th>موقعیت</th><th>ترکیب پیشنهادی</th><th>نکته صرفه‌جویی</th></tr></thead><tbody>
<tr><td>استفاده روزمره و دانشگاه</td><td>تیشرت نخ پنبه ساده (${hubLink(ctx, "/c/tshirt/jade/", "تیشرت سبز یشمی")} یا ${hubLink(ctx, "/c/tshirt/boxy/", "تیشرت باکسی")}) + ${a(42719795, "شلوار اسلش پنبه جیب زیپ‌دار")}، ${a(39349528, "شلوار نخی راحتی مردانه")}، ${a(68406079, "شلوار بگ بافت بیسکویتی تخفیف‌دار")} و ${a(43999644, "کفش اسپرت دوردوخت")} یا ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} (${hubLink(ctx, "/size/shoes/41/", "از سایز ۴۱")})</td><td>رنگ پایه انتخاب کنید تا با هر کفشی ست شود</td></tr>
<tr><td>محیط کار نیمه‌رسمی</td><td><a href="${ctx.BASE}/c/polo/collar/">پولوشرت یا تیشرت یقه‌دار</a> (${hubLink(ctx, "/c/polo/black/", "پولوشرت مشکی")}) + شلوار راسته کتان یا ${hubLink(ctx, "/c/pants/navy/", "شلوار سرمه‌ای")}، ${hubLink(ctx, "/c/pants/side-stripe/", "شلوار بغل‌نوار")}، ${hubLink(ctx, "/c/pants/cuffed/", "اسلش مچ‌دار و جاگر کتان")}، ${a(65848769, "اسلش کتان کشی جیب پشت زیپ‌دار")} و ${a(36854712, "اسپان دمپا ساده")}</td><td>نیاز به اتوی مداوم و نگهداری خاص ندارد</td></tr>
<tr><td>پاییز و زمستان (مردانه و پسرانه)</td><td>${a(62560754, "هودی بیسیک توکرک")}، ${a(58897534, "هودی دورس دو نخ")} یا ${a(68137613, "بلوز بافت یقه اسکی")} + ${a(69808106, "شلوار گرم داخل کرکی طرح نایک")} (و در بخش ${hubLink(ctx, "/c/kids/slash/", "شلوار اسلش پسرانه")} و ${hubLink(ctx, "/c/kids/under-1500k/", "پوشاک پسرانه زیر ۱٫۵ میلیون")} برای نوجوان ${a(50020130, "اسلش کتان کشی پسرانه")}، ${a(58203280, "اسلش نیم‌بگ تمام‌پنبه")}، ${a(36616537, "شلوار اسلش کتان")} و ${a(58203944, "شلوار راحتی نخی")})</td><td>روی یک مدل خوش‌قواره و گرم تمرکز کنید</td></tr>
</tbody></table>
<p>برای دیدن همه مدل‌ها با فیلتر سایز تا {MAX} به <a href="${ctx.BASE}/shop/">فروشگاه المارت</a> بروید، درباره خرید بی‌واسطه در <a href="${ctx.BASE}/tabriz-bazaar/">صفحه بازار سرپوشیده تبریز</a> بخوانید و برای سفارش عمده هم به صفحه <a href="${ctx.BASE}/wholesale/">پخش عمده پوشاک مردانه</a> سر بزنید.</p>`;
    },
  },
  {
    slug: "yalda-fathers-day-gift-men",
    date: "2026-11-27",
    updated: "2026-12-15",
    seoTitle: "کادوی شب یلدا و روز مرد و پدر ۱۴۰۵ | راهنمای هدیه مردانه",
    title: "راهنمای کادوی شب یلدا و روز مرد و پدر ۱۴۰۵ (چهارشنبه ۲ دی؛ ۱۳ رجب ۱۴۴۸)",
    desc: "راهنمای کادوی شب یلدا (۳۰ آذر) و روز مرد و پدر (چهارشنبه ۲ دی ۱۴۰۵): پیشنهاد لباس مردانه واقعی بازار تبریز بر اساس بودجه برای همسر، پدر، برادر و دوست.",
    cats: ["sweat", "polo", "pants", "shoes"],
    faq: [
      ["تاریخ شب یلدا و روز مرد و پدر ۱۴۰۵ چه زمانی است و کی سفارش بدهیم؟", "شب یلدا ۳۰ آذر ۱۴۰۵ است و روز مرد و پدر (۱۳ رجب ۱۴۴۸) چهارشنبه ۲ دی ۱۴۰۵، درست بلافاصله پس از یلدا قرار می‌گیرد. از آنجا که بسته‌ها از روز اول کاری از تبریز ارسال می‌شوند، ثبت سفارش حدود یک تا دو هفته زودتر خیال شما را از رسیدن به‌موقع کادو راحت می‌کند."],
      ["با بودجه زیر یک میلیون تومان چه کادوی مردانه‌ای مناسب‌تر است؟", "در بازه زیر یک میلیون تومان، تیشرت یقه‌دار دو دکمه و یقه انگلیسی، شلوار کتان کشی اسپرت تخفیف‌دار و شلوارهای راحتی یا اسلش کتان کشی سایز بزرگ تا {MAX:pants} انتخاب‌های کاربردی و روزمره‌ای با قیمت مستقیم بازار تبریز هستند."],
      ["اگر سایز دقیق پدر یا همسر را ندانیم، چطور کم‌خطاتر انتخاب کنیم؟", "قد و وزن تقریبی او را در سایزیاب المارت وارد کنید و با جدول سانتی‌متری صفحه همان محصول بسنجید؛ مدل‌هایی مثل سویشرت تمام‌زیپ یا شلوار کمرکش و بنددار هم انعطاف بیشتری دارند و با سالم ماندن برچسب و بسته‌بندی، امکان بررسی تعویض سایز طبق صفحه ارسال و مرجوعی وجود دارد."],
      ["برای آقایان سایز بزرگ هم گزینه کادویی دارید؟", "بله؛ پوشاک مردانه المارت شامل تیشرت تا {MAX:tshirt}، شلوار تا {MAX:pants} و هودی و دورس تا {MAX:sweat} با قواره و قد واقعی برای اندام‌های درشت است."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const szSpan = (x) => {
        const z = x ? liveSizes(x) : [];
        if (z.length > 2) return `${fmtSize(z[0])} تا ${fmtSize(z[z.length - 1])}`;
        if (z.length === 2) return `${fmtSize(z[0])} و ${fmtSize(z[1])}`;
        return z[0] ? fmtSize(z[0]) : "تک‌سایز";
      };
      const a = (id, label) => {
        const x = p(id);
        if (!x) return label;
        const dp = discountPct(x);
        return `<a href="${pUrl(ctx, x)}">${label}</a> (<span class="num">${fa(x.price)}</span> تومان${dp ? ` · ${fa(dp)}٪ تخفیف` : ""})`;
      };
      const priceHref = (slug) => {
        const hit = price.pricePages(ctx).find((x) => !x.cat && x.slug === slug);
        return hit ? `${ctx.BASE}${price.pricePath(ctx, hit)}` : `${ctx.BASE}/shop/`;
      };
      const catLink = (k, label) => (ctx.CATEGORIES[k] && ctx.products.some((x) => x.cat === k && x.inStock) ? `<a href="${ctx.BASE}/c/${ctx.CATEGORIES[k].slug}/">${label}</a>` : label);
      const hasDrawstring = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "drawstring");
      const hasKnit = sty.stylePages(ctx).some((x) => x.cat === "sweat" && x.slug === "knit");
      const giftPool = [68414794, 43994736, 54116388, 54125344, 54126455, 50436324, 60467399, 60192679, 60094668, 68948864, 68950017, 65851800, 68137613, 60209573, 43999644, 70914889, 70908714, 70923642].map(p).filter(Boolean);
      const minGiftP = giftPool.length ? Math.min(...giftPool.map((x) => x.price)) : 0;
      const maxGiftP = giftPool.length ? Math.max(...giftPool.map((x) => x.price)) : 0;
      const discGifts = giftPool.filter((x) => discountPct(x) > 0);
      const maxGiftDisc = discGifts.length ? Math.max(...discGifts.map(discountPct)) : 0;
      const guideUrl = `${ctx.SITE_URL}/guide/yalda-fathers-day-gift-men/`;
      const tgShare = `https://t.me/share/url?url=${encodeURIComponent(guideUrl)}&text=${encodeURIComponent("راهنمای کادوی شب یلدا (۳۰ آذر) و روز مرد و پدر ۱۴۰۵ (۲ دی) با قیمت روز و تخفیف — المارت")}`;
      const waShare = `https://wa.me/?text=${encodeURIComponent(`راهنمای کادوی شب یلدا و روز پدر ۱۴۰۵ (المارت بازار تبریز): ${guideUrl}`)}`;
      const giftSpecs = [
        ["زیر ۱ میلیون (دوست و اقتصادی)", 68414794, "شلوار کتان کشی اسپرت Sportive کمرکش"],
        ["زیر ۱ میلیون (پدر و یلدا)", 43994736, "تیشرت یقه‌دار دو دکمه سبز نخ سوزنی"],
        ["زیر ۱ میلیون (سایز بزرگ تا {MAX:pants})", 54125344, "شلوار اسلش کتان کشی سایز بزرگ"],
        ["۱ تا ۲ میلیون (همسر و پدر — تخفیف ویژه)", 60467399, "پولوشرت کبریتی یقه سفید مردانه"],
        ["۱ تا ۲ میلیون (یلدایی زرشکی و مشکی)", 60094668, "دورس دو نخ لاکرا چاپی ۱۰۰٪ پنبه"],
        ["۱ تا ۲ میلیون (پدر — پیاده‌روی و سفر)", 50436324, "شلوار اسلش تمام‌نخ کمرکش"],
        ["بالای ۲ میلیون (شلوار رسمی و مهمانی)", 68948864, "شلوار اسلش مازراتی دبل کمرکش"],
        ["بالای ۲ میلیون (گرم زمستانی پدر — ۳ رنگ)", 70923642, "شلوار زیر بافت کرکی زمستانی کشسانی بالا"],
        ["بالای ۲ میلیون (سایز بزرگ زمستانی)", 68950017, "بلوز دورس دو نخ لاکرا ۴XL و ۵XL"],
        ["بالای ۲ میلیون (هدیه شیک همسر)", 68137613, "بلوز بافت یقه اسکی ریزبافت ضخیم"],
        ["بالای ۲ میلیون (دورس دورو ۵ رنگ)", 70914889, "بلوز دورس پنبه دورو طرح ورساچ"],
        ["بالای ۲ میلیون (مدل سنگ‌شور برای برادر)", 70908714, "بلوز دورس باکسی سنگ‌شور گلدوزی"],
        ["بالای ۲ میلیون (ست کامل کادویی)", 60209573, "ست بلوز و شلوار یقه‌دار کبریتی"],
      ];
      const giftEntries = giftSpecs.map(([tier, id, label]) => ({ tier, item: p(id), label })).filter((x) => x.item);
      const copyGiftLines = giftEntries.map(({ tier, item, label }, idx) => {
        const dp = discountPct(item);
        return `${fa(idx + 1)}) ${tier}: ${label} — سایز ${szSpan(item)} — ${fa(item.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف)` : ""}\n${ctx.SITE_URL}/p/${item.id}/`;
      }).join("\n");
      const copyGiftText = `🎁 لیست آماده کادوی شب یلدا (۳۰ آذر) و روز مرد و پدر (چهارشنبه ۲ دی ۱۴۰۵) — المارت بازار تبریز:\n\n${copyGiftLines}\n\nارسال از روز اول کاری با پست به سراسر ایران و پیک موتوری در تبریز | سایزبندی تا {MAX}\nراهنمای کامل و جدول بودجه: ${guideUrl}`;
      const giftTableRows = giftEntries.map(({ tier, item, label }) => {
        const dp = discountPct(item);
        const priceHtml = `<span class="tbl-price"><b class="num">${fa(item.price)}</b> تومان${dp ? ` <span class="disc-badge num">${fa(dp)}٪ تخفیف</span><s class="old-price num">${fa(item.oldPrice)}</s>` : ""}</span>`;
        return `<tr><td style="text-align:start;white-space:normal">${tier}</td><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, item)}">${label}</a></td><td style="font-weight:700">${sizeSpanHtml(szSpan(item))}</td><td>${priceHtml}</td></tr>`;
      }).join("");
      return `<p>در پاییز و زمستان ۱۴۰۵ دو مناسبت عزیز پشت سر هم می‌افتند: <b>شب یلدا (۳۰ آذر ۱۴۰۵)</b> و بلافاصله بعد از آن <b>روز مرد و روز پدر (چهارشنبه ۲ دی ۱۴۰۵ — ۱۳ رجب ۱۴۴۸)</b>. برای هدیه دادن در این دو روز، بهترین انتخاب لباسی است که هم به هوای سرد دی‌ماه بیاید و هم در طول سال کاربردی بماند، نه کادویی که ته کمد بماند.</p>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه راهنمای کادوی شب یلدا (۳۰ آذر) و روز مرد و پدر (۲ دی ۱۴۰۵)</span></div><p>${giftPool.length ? `هم‌اکنون <b>${fa(giftPool.length)} مدل منتخب کادویی</b> از پوشاک مردانه المارت در سایزهای <b>L تا {MAX}</b> با قیمت روز از <b class="num">${fa(minGiftP)}</b> تا <b class="num">${fa(maxGiftP)}</b> تومان${maxGiftDisc ? ` (شامل <b>${fa(discGifts.length)} مدل</b> با تا <b>${fa(maxGiftDisc)}٪ تخفیف</b> واقعی باسلام)` : ""} آماده ارسال از روز اول کاری از ${STORE.bazaar} است.` : "پیشنهادهای کادویی شب یلدا و روز پدر المارت بر اساس بودجه و سایز واقعی تا {MAX} چیده شده‌اند."}</p><div class="qans-pills"><a class="qans-pill" href="#gift-table">جدول بودجه و سایز ↓</a><a class="qans-pill" href="#budget-under-1m">زیر ۱ میلیون</a><a class="qans-pill" href="#budget-1m-2m">۱ تا ۲ میلیون</a><a class="qans-pill" href="#budget-over-2m">بالای ۲ میلیون</a><a class="qans-pill" href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر هوشمند کادو</a><button type="button" class="qans-pill" data-copy-tpl="copy-list-yalda-gifts">کپی لیست کادو با قیمت روز برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-list-yalda-gifts">${esc(copyGiftText)}</template>
<h2 id="gift-table">۱. جدول آماده خرید کادوی یلدا و روز مرد بر اساس بودجه و سایز</h2>
<div class="tbl-scroll"><table><thead><tr><th>بازه بودجه و گیرنده</th><th>مدل برگزیده المارت</th><th>سایز موجود</th><th>قیمت روز</th></tr></thead><tbody>${giftTableRows}</tbody></table></div>
<p class="note-sm">مشاهده فهرست کامل بازه‌ها: ${hasOffers(ctx) ? `<a href="${ctx.BASE}/offers/">تخفیف‌های ویژه المارت</a> · ` : ""}<a href="${priceHref("1m")}">همه مدل‌های زیر ۱ میلیون</a> · <a href="${priceHref("2m")}">همه مدل‌های زیر ۲ میلیون</a> · قیمت و موجودی تمام مدل‌ها مستقیم از غرفه المارت در بازار سرپوشیده تبریز به‌روز می‌شود.</p>
<h2>۲. پیشنهاد کادو بر اساس گیرنده (همسر، پدر، برادر و دوست)</h2>
<h3>برای همسر</h3>
<p>برای همسر، ترکیبی از گرمای زمستانی و ظاهر مرتب برای دورهمی‌های شب یلدا و بیرون رفتن بهترین نتیجه را می‌دهد. ${a(68137613, "بلوز بافت یقه اسکی ریزبافت")} زیر کت یا کاپشن بسیار شیک می‌ایستد، ${a(70914889, "بلوز دورس پنبه دورو طرح ورساچ")} (در ۵ رنگ مشکی، خردلی، قهوه‌ای، فیلی و کرمی با جدول سانتی‌متری کامل تا 3XL) کادویی شیک و کاربردی است و ${a(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")} هدیه‌ای آماده و یکدست در رنگ‌های زمستانی است${hasKnit ? ` (مدل‌های مرتبط را یک‌جا در <a href="${ctx.BASE}/c/sweatshirt/knit/">بلوز بافت، یقه اسکی و لباس کبریتی مردانه</a> ببینید)` : ""}. اگر لباس تک را ترجیح می‌دهید، ${a(60467399, "پولوشرت کبریتی یقه سفید")} یا ${a(60937967, "سویشرت کلاه‌دار تمام‌زیپ داخل کرکی")} گزینه‌هایی کاربردی در دسته‌های ${catLink("sweat", "هودی و دورس مردانه")} و ${catLink("polo", "پولوشرت و یقه‌دار")} هستند (یا <a href="${ctx.BASE}/guide/turtleneck-selanik-vs-dorce-men/">مقایسه بافت یقه اسکی، سلانیک و دورس دو نخ</a> را ببینید).</p>
<h3>برای پدر</h3>
<p>در کادوی روز پدر، راحتی کمر و یقه و جنس نرم پارچه از هر چیز مهم‌تر است. ${a(60192679, "پولوشرت آستین‌بلند یقه‌دار")} برای مهمانی و محیط کار آرام انتخابی سنگین و مرتب است، و ${a(43994736, "تیشرت یقه‌دار دو دکمه نخ سوزنی")} برای بودجه اقتصادی‌تر بسیار خوش‌تیپ می‌نشیند. برای پایین‌تنه و سرمای دی‌ماه، ${a(68948864, "شلوار اسلش مازراتی دبل کمرکش")} تا سایز 3XL، ${a(70923642, "شلوار زیر بافت کرکی زمستانی")} (بافت کشسان داخل کرکی خشتک‌دار با کمرکش ۴۴ تا ۶۸ سانت در ۳ رنگ برای زیر شلوار)، ${a(50436324, "شلوار اسلش تمام‌نخ مخصوص پیاده‌روی و سفر")} یا ${a(54125344, "شلوار اسلش کتان کشی سایز بزرگ")} با کمرکش راحت دوخته شده‌اند و مدل‌های بیشتر را در بخش ${hasDrawstring ? `<a href="${ctx.BASE}/c/pants/drawstring/">شلوار کمرکش و بنددار مردانه</a>` : "شلوار کمرکش"} می‌بینید؛ برای پدران درشت‌اندام، ${a(68950017, "بلوز دورس دو نخ لاکرا سایز بزرگ")} و ${a(53718702, "تیشرت نخ پنبه سایز بزرگ")} همراه با صفحه <a href="${ctx.BASE}/big-size/">لباس سایز بزرگ مردانه تا {MAX}</a> و دسته ${catLink("pants", "شلوار مردانه")} قواره‌های واقعی تا {MAX:pants} را پوشش می‌دهند.</p>
<h3>برای برادر</h3>
<p>برای برادر یا جوانان، مدل‌های امروزی‌تر با قواره باکسی یا جیب‌های کاربردی محبوب‌ترند. ${a(70908714, "بلوز دورس دو نخ لاکرا سنگ‌شور باکسی گلدوزی")} (در ۴ رنگ سنگ‌شور ذغالی، آبی کاربنی، سبز یشمی و طوسی قهوه‌ای)، ${a(65851800, "هودی سه‌نخ باکسی نایک")} و ${a(60094668, "دورس دو نخ لاکرا چاپی ۱۰۰٪ پنبه")} در رنگ‌های زرشکی و مشکی استایل زمستانی به‌روزی می‌سازند و ${a(54126455, "شلوار کارگو شش جیب کتان کشی")} به‌راحتی با هودی و تیشرت ست می‌شود. اگر دنبال هدیه متفاوت‌تر هستید، مدل‌های دسته ${catLink("shoes", "کفش اسپرت مردانه")} مانند ${a(43999644, "کفش اسپرت دوردوخت زیره PU")} و ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} گزینه‌های بادوامی برای استفاده روزمره هستند.</p>
<h3>برای دوست یا همکار</h3>
<p>برای دوست یا همکار معمولاً لباسی مناسب است که بودجه متعادل داشته باشد و به سلیقه بیشتر آقایان بخورد. ${a(54116388, "تیشرت یقه انگلیسی پارچه خارجی خنک و کشسان")}، ${a(54235165, "تیشرت مشکی مردانه پنبه ۲۸")} در دسته ${catLink("tshirt", "تیشرت مردانه")} و ${a(68414794, "شلوار کتان کشی اسپرت کمرکش")} یا ${a(44438413, "شلوار راحتی نخ و پنبه سه جیب زیپ‌دار")} انتخاب‌هایی کم‌ریسک و پرکاربردند.</p>
<h2>۳. زمان سفارش و انتخاب سایز بدون حدس زدن</h2>
<figure class="edu-card"><img src="${ctx.BASE}/assets/img/infocard-gift-sizing.webp" alt="راهنمای تصویری انتخاب سایز هدیه شب یلدا و روز پدر بدون متر برای بلوز، شلوار کمرکش و کفش اسپرت در المارت" width="1200" height="675" loading="lazy" decoding="async"><figcaption><b>انتخاب سریع سایز کادوی یلدا و روز پدر بدون متر:</b> برای <b>بلوز بافت، پولوشرت کبریتی و دورس</b> کافی است قد و وزن تقریبی را در سایزیاب بزنید (در مرز دو سایز یا شکم‌دار، یک سایز بالاتر تا {MAX})؛ برای <b>شلوار هدیه</b> سراغ مدل‌های کمرکش بنددار (مازراتی دبل یا کتان راسته تا {MAX:pants}) بروید و در <b>کتانی ۴۱ تا ۴۵</b> بین دو شماره، سایز بزرگ‌تر راحت‌تر است.</figcaption></figure>
${yaldaShippingSteps(ctx, "آخرین مهلت مطمئن ارسال پستی شهرستان‌ها: بسته در روز اول کاری از تبریز تحویل پست پیشتاز می‌شود (۲ تا ۵ روز کاری زمان پست تا رسیدن پیش از ۳۰ آذر یلدا و چهارشنبه ۲ دی روز پدر).")}
<p>با توجه به نزدیکی <b>شب یلدا (۳۰ آذر ۱۴۰۵)</b> و <b>روز مرد و روز پدر (چهارشنبه ۲ دی ۱۴۰۵)</b>، برای ارسال به <b>شهرستان‌ها</b> ثبت سفارش فوری پیش از پر شدن پنجره ۲ تا ۵ روز کاری پست پیشتاز اهمیت دارد؛ در <b>شهر تبریز</b> اما ارسال با <b>پیک موتوری فوری</b> و تحویل حضوری در <a href="${ctx.BASE}/tabriz-bazaar/">حجره بازار سرپوشیده تبریز</a> تا روز مناسبت فعال است. خرید شما هم از طریق درگاه امن باسلام و هم با سفارش مستقیم و کد پیگیری ثبت می‌شود.</p>
<p>برای انتخاب سایز بدون نگرانی، قد و وزن تقریبی فرد مقابل را در <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> وارد کنید و جدول سانتی‌متری هر مدل را ببینید؛ روش کامل‌تر سایزگیری هدیه را در <a href="${ctx.BASE}/guide/gift-for-men-clothing/">راهنمای خرید لباس هدیه مردانه</a> و ایده رنگ‌بندی ویژه یلدا را در <a href="${ctx.BASE}/guide/yalda-outfit-men/">راهنمای لباس شب یلدا مردانه</a> نوشته‌ایم. همچنین اگر نیاز به تعویض سایز پیش آمد، شرایط آن در صفحه <a href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a> توضیح داده شده است.</p>`;
    },
    sections: (ctx) => {
      const pickTier = (ids, pred, n = 4) => {
        const chosen = ids.map((id) => ctx.products.find((x) => x.id === id && x.inStock && pred(x))).filter(Boolean);
        const rest = ctx.products.filter((x) => x.inStock && x.cat !== "kids" && pred(x) && !chosen.includes(x))
          .sort((x, y) => (y.featured - x.featured) || (y.sales - x.sales) || x.price - y.price);
        return [...chosen, ...rest].slice(0, n);
      };
      const priceHref = (slug, fallback) => {
        const hit = price.pricePages(ctx).find((x) => !x.cat && x.slug === slug);
        return hit ? `${ctx.BASE}${price.pricePath(ctx, hit)}` : `${ctx.BASE}${fallback}`;
      };
      const tiers = [
        {
          id: "budget-under-1m", kicker: "بودجه اقتصادی", title: "کادوی مردانه زیر ۱ میلیون تومان",
          href: priceHref("1m", "/shop/"), linkText: "همه مدل‌های زیر ۱ میلیون",
          items: pickTier([68414794, 43994736, 54116388, 54125344], (x) => x.price <= 1000000),
        },
        {
          id: "budget-1m-2m", kicker: "بودجه میان‌رده", title: "کادوی مردانه ۱ تا ۲ میلیون تومان",
          href: priceHref("2m", "/shop/"), linkText: "همه مدل‌های زیر ۲ میلیون",
          items: pickTier([60467399, 60192679, 60094668, 50436324], (x) => x.price > 1000000 && x.price <= 2000000),
        },
        {
          id: "budget-over-2m", kicker: "هدیه ویژه و زمستانی", title: "کادوی مردانه بالای ۲ میلیون تومان",
          href: `${ctx.BASE}/c/${ctx.CATEGORIES.sweat.slug}/`, linkText: `همه ${ctx.CATEGORIES.sweat.plural}`,
          items: pickTier([70914889, 68137613, 60209573, 70908714, 70923642, 68948864, 68950017], (x) => x.price > 2000000),
        },
      ].filter((t) => t.items.length);
      return tiers.map((t, i) => `<section class="sec-sm${i % 2 === 0 ? " bg-cream" : ""}" id="${t.id}"><div class="wrap"><div class="sec-head"><div><span class="kicker">${t.kicker}</span><h2>${t.title}</h2></div><a class="link" href="${t.href}">${t.linkText}</a></div><div class="grid">${t.items.map((x) => card(ctx, x)).join("")}</div></div></section>`).join("\n");
    },
  },
  {
    slug: "big-size-shirt-pants-size-guide",
    date: "2026-11-28",
    updated: "2026-12-09",
    seoTitle: "راهنمای سایز پیراهن و شلوار مردانه سایز بزرگ تا {MAX}",
    title: "راهنمای انتخاب سایز پیراهن، پولوشرت و شلوار مردانه سایز بزرگ (3XL تا {MAX})",
    desc: "راهنمای انتخاب سایز پیراهن، پولوشرت و شلوار مردانه سایز بزرگ (3XL تا {MAX}) با جدول قد، وزن، عرض سینه، دور کمر و اندازه واقعی مدل‌های المارت.",
    cats: ["shirt", "pants", "polo", "tshirt"],
    faq: [
      ["آیا سایز پیراهن و شلوار مردانه سایز بزرگ همیشه یکی است؟", "خیر؛ الگوی بالاتنه و پایین‌تنه جداگانه اندازه‌گیری می‌شود و ممکن است برای فردی با سرشانه پهن یا شکم پر، بالاتنه و شلوار یک سایز اختلاف داشته باشند. برای پیراهن و پولوشرت، عرض سینه و سرشانه را مبنا بگذارید و برای شلوار اسلش و راحتی، دور کمر، فاق و عرض ران را جداگانه چک کنید."],
      ["چرا عرض سینه سایز 3XL در دو مدل پولوشرت یا تیشرت با هم فرق دارد؟", "برچسب 3XL در همه الگوها یک عدد ثابت نیست؛ نوع برش (راسته، اسپرت یا آستین‌بلند) و کشسانی بافت باعث می‌شود عرض سینه دو مدل مختلف چند سانتی‌متر تفاوت داشته باشد. قبل از ثبت سفارش، جدول سانتی‌متری زیر انتخاب سایز در صفحه همان مدل را با لباس اندازه خودتان تطبیق دهید."],
      ["دو عدد کنار «دور کمر» در جدول شلوارهای کمرکش سایز بزرگ چه معنایی دارد؟", "عدد کوچکتر پهنای کمر شلوار در حالت صاف و بدون کشش است و عدد بزرگتر بیشترین حد باز شدن کش کمر را نشان می‌دهد (برای دور کامل کمر، هر عدد را دو برابر حساب کنید). انتخاب مناسب سایزی است که دور کمر شما در میانه این بازه قرار بگیرد تا کش روی شکم فشار نیاورد."],
      ["بین دو سایز بزرگ، برای پیراهن مراکشی و شلوار کتان کشی کدام انتخاب بهتر است؟", "در پیراهن‌های دکمه‌دار و پارچه‌های کم‌کش مثل پیراهن مراکشی، رفتن سراغ سایز بزرگ‌تر از کشیده شدن دکمه‌ها روی شکم و سینه جلوگیری می‌کند. در شلوارهای کتان کشی، چون پارچه انعطاف عرضی دارد، در صورت کافی بودن فاق و عرض ران می‌توانید برای ایستایی مرتب‌تر سایز کوچکتر و برای آزادی بیشتر در نشستن طولانی سایز بزرگ‌تر را بردارید."],
    ],
    html: (ctx) => {
      const BIG = ["3XL", "4XL", "5XL", "6XL"];
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const bigRowsFor = (cats) => ctx.products
        .filter((x) => x.inStock && cats.includes(x.cat))
        .flatMap((x) => {
          const m = measures(x);
          if (!m) return [];
          return m.rows.filter(([z]) => BIG.includes(z)).map(([z, v]) => ({ p: x, z, v }));
        })
        .sort((x, y) => Object.keys(y.v).length - Object.keys(x.v).length || LETTER.indexOf(x.z) - LETTER.indexOf(y.z));
      const topMsr = bigRowsFor(["shirt", "polo", "tshirt"]);
      const topCols = ["عرض سینه", "عرض شانه", "قد", "قد آستین"].filter((k) => topMsr.some((r) => r.v[k]));
      const lowMsr = bigRowsFor(["pants"]);
      const lowCols = ["دور کمر", "فاق", "عرض ران", "عرض دمپا", "قد"].filter((k) => lowMsr.some((r) => r.v[k]));
      const ch3 = topMsr.filter((r) => r.z === "3XL" && r.v["عرض سینه"]).map((r) => parseFloat(r.v["عرض سینه"])).filter((n) => !isNaN(n));
      const msrTbl = (rows, cols) => `<div class="msr-t"><table><thead><tr><th>مدل</th><th>سایز</th>${cols.map((k) => `<th>${k}</th>`).join("")}</tr></thead><tbody>${rows.map(({ p: item, z, v }) => `<tr><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, item)}">${esc(short(item))}</a></td><td style="direction:ltr;font-weight:800">${z}</td>${cols.map((k) => `<td class="num">${v[k] ? fa0(v[k]) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      const qBox = guideQans(ctx, {
        slug: "big-size-shirt-pants-size-guide",
        head: "انتخاب هم‌زمان سایز بالاتنه و شلوار سایز بزرگ (3XL تا {MAX})",
        body: `سایز بالاتنه و پایین‌تنه را جداگانه انتخاب کنید: برای بالاتنه <b>عرض سینه و سرشانه</b> (${a(68950017, "دورس لاکرا 4XL و 5XL با عرض سینه ۶۱ تا ۶۵ سانت")} یا ${a(53718702, "تیشرت نخ پنبه 4XL و 5XL")}) و برای شلوار <b>فاق، عرض ران و کمرکش</b> (${a(69805513, "جاگر ۵ جیب کتان 3XL و 4XL")} و ${a(54125344, "کتان کشی سایز بزرگ تا {MAX:pants}")}) ملاک دقیق‌تری از برچسب سایز است.`,
        pills: `<a class="qans-pill" href="#big-shirt-pants-compare">جدول مقایسه قیمت و ابعاد ۸ مدل سایز بزرگ ↓</a><a class="qans-pill" href="#big-sizer">سایزیاب آنلاین قد و وزن ↓</a><a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/lycra/">دورس لاکرا تا {MAX:sweat}</a><a class="qans-pill" href="${ctx.BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${ctx.BASE}/big-size/tabriz/">سایز بزرگ در تبریز</a>`,
        share: `راهنمای انتخاب سایز پیراهن، پولوشرت، دورس و شلوار مردانه سایز بزرگ (3XL تا {MAX}) با جدول اندازه سانتی‌متری — المارت:`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "big-shirt-pants-compare",
        heading: "جدول مقایسه یک‌جای قیمت، سایز، ابعاد و ویدیوی بالاتنه و شلوار سایز بزرگ",
        col2: "دسته و ویژگی قواره",
        specs: [
          [53718702, "تیشرت سایز بزرگ قدبلند (4XL و 5XL)", "نخ پنبه ۳۰ · قد ۸۱ تا ۸۴ سانت"],
          [68950017, "دورس سایز بزرگ زمستانی (4XL و 5XL)", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵ سانت"],
          [60192679, "پولوشرت آستین‌بلند تا 3XL", "پنبه دو نخ لاکرا یقه‌دار · ۶ رنگ"],
          [60467399, "پولوشرت کبریتی تا 3XL (۴۲٪ تخفیف)", "بافت کبریتی یقه سفید · ایستایی مرتب"],
          [54125344, "شلوار کتان کشی بیرون تا {MAX:pants}", "کتان کشی خوش‌فرم · دمپا راسته و قدبلند"],
          [69805513, "شلوار جاگر ۵ جیب (3XL و 4XL)", "کتان اعلا دمپاکش · فاق ۳۳ تا ۳۵ و ران ۲۸ تا ۳۴"],
          [68948864, "شلوار مازراتی دبل تا 3XL (۳۰٪ تخفیف)", "مازراتی دبل کمرکش · فاق ۳۳ تا ۳۶ سانت"],
          [42728145, "اسلش اسپان سایز بزرگ", "اسپان نخی نرم · قد ۱۱۰ و کمرکش راحت"],
        ],
      });
      return `<p>انتخاب سایز درست در قواره‌های 3XL تا {MAX} فقط به یک عدد روی برچسب محدود نمی‌شود؛ خیلی از آقایان درشت‌اندام یا شکم‌دار در بالاتنه یک سایز و در شلوار سایز دیگری می‌پوشند. این راهنما بر پایه تجربه {YEARS} ساله حجره المارت در بازار سرپوشیده تبریز و اندازه‌های واقعی مدل‌های ما نوشته شده است.</p>
${qBox}
${compareTbl}
<h2>۱. اندازه‌گیری درست لباس سایز بزرگ در خانه (روی میز)</h2>
<p>مطمئن‌ترین راه برای خرید بی‌خطا، متر کردن یک لباس خوش‌اندازه از کمد خودتان است. لباس را بدون کشیدن، صاف روی میز یا زمین پهن کنید و اندازه‌ها را به سانتی‌متر یادداشت کنید.</p>
<h3>اندازه‌گیری پیراهن، پولوشرت و تیشرت</h3>
<ol>
<li><b>عرض سینه:</b> فاصله دوخت زیر بغل چپ تا زیر بغل راست را اندازه بگیرید. این عدد تقریباً نصف دور سینه است و نشان می‌دهد لباس روی سینه و شکم آزاد می‌ایستد یا خیر.</li>
<li><b>عرض شانه:</b> از سر دوخت شانه چپ تا شانه راست از پشت لباس. شانه تنگ باعث کشیدگی یقه و فشار هنگام حرکت بازوها می‌شود.</li>
<li><b>قد لباس:</b> از بالاترین نقطه سرشانه کنار یقه تا پایین لبه. در سایزهای بزرگ، قد کافی مانع بالا رفتن لبه لباس هنگام نشستن و رانندگی می‌شود.</li>
<li><b>قد آستین:</b> از دوخت سرشانه تا انتهای آستین؛ در مدل‌های آستین‌بلند مهم است که سرآستین با خم شدن آرنج از مچ بالا نرود.</li>
</ol>
<h3>اندازه‌گیری شلوار اسلش و راحتی</h3>
<ol>
<li><b>دور کمر (آزاد و کشیده):</b> روی شلوار کمرکش، ابتدا پهنای کمر را بدون کشش و سپس با کشیدن کامل کش اندازه بگیرید؛ دور واقعی کمر حدود دو برابر همین اعداد است.</li>
<li><b>فاق:</b> از درز وسط پا تا لبه بالای کمر. فاق استاندارد در قواره‌های بزرگ مانع پایین آمدن شلوار هنگام نشستن می‌شود.</li>
<li><b>عرض ران:</b> حدود سه سانتی‌متر پایین‌تر از فاق، از لبه بیرونی تا درز داخلی؛ مهم‌ترین شاخص راحتی برای ران‌های پر.</li>
<li><b>عرض دمپا:</b> پهنای دهانه پایین شلوار؛ دمپای متعادل تناسب ران و ساق پا را حفظ می‌کند.</li>
<li><b>قد شلوار:</b> از بالای کش کمر تا پایین دمپا در راستای درز بیرونی پا.</li>
</ol>
<h2>۲. جدول عمومی سایز بزرگ مردانه (3XL تا {MAX})</h2>
<h3>بالاتنه: پیراهن، پولوشرت و تیشرت</h3>
<table><thead><tr><th>سایز</th><th>قد شما (سانتی‌متر)</th><th>وزن (کیلوگرم)</th><th>عرض سینه (سانت)</th><th>قد لباس (سانت)</th></tr></thead><tbody>${SIZE_ROWS.slice(3).map((r) => `<tr><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/${r[0].toLowerCase()}/">${r[0]}</a></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join("")}</tbody></table>
<h3>پایین‌تنه: شلوار اسلش و راحتی</h3>
<table><thead><tr><th>سایز</th><th>وزن تقریبی (کیلوگرم)</th><th>قد شلوار (سانتی‌متر)</th></tr></thead><tbody>
<tr><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/3xl/">3XL</a></td><td>۹۰ تا ۱۰۵</td><td>۱۱۰</td></tr>
<tr><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/4xl/">4XL</a></td><td>۱۰۵ تا ۱۲۰</td><td>۱۱۰</td></tr>
<tr><td style="direction:ltr;font-weight:800"><a href="${ctx.BASE}/size/5xl/">5XL</a> – <a href="${ctx.BASE}/size/6xl/">6XL</a></td><td>۱۲۰ به بالا</td><td>۱۱۰</td></tr>
</tbody></table>
<p>این دو جدول نقطه شروع برای پیدا کردن سایز تقریبی بر اساس قد و وزن هستند. برای بررسی بازه‌های بیشتر، <a href="${ctx.BASE}/size-guide/">سایزیاب و جدول کامل سایز</a> و <a href="${ctx.BASE}/size/weight/">سایز لباس بر اساس وزن</a> را ببینید.</p>
${topMsr.length || lowMsr.length ? `<h2>۳. مقایسه اندازه واقعی مدل‌های سایز بزرگ در المارت</h2>
<p>اعداد زیر مستقیم از جدول سانتی‌متری هر محصول خوانده شده‌اند (لباس صاف روی میز). ${ch3.length >= 2 && Math.min(...ch3) !== Math.max(...ch3) ? `در همین جدول می‌بینید که عرض سینه سایز 3XL بین مدل‌های مختلف از ${fa0(Math.min(...ch3))} تا ${fa0(Math.max(...ch3))} سانتی‌متر متغیر است؛ چون الگو، میزان کشسانی پارچه و برش آستین در هر مدل فرق دارد.` : "الگو و کشسانی پارچه باعث می‌شود دو مدل با یک برچسب سایز چند سانتی‌متر تفاوت داشته باشند."}</p>
${topMsr.length ? `<h3>اندازه واقعی بالاتنه (پولوشرت و تیشرت)</h3>${msrTbl(topMsr, topCols)}` : ""}
${lowMsr.length ? `<h3>اندازه واقعی شلوار سایز بزرگ</h3>${msrTbl(lowMsr, lowCols)}<p>در ستون دور کمر شلوارهای کمرکش، عدد اول حالت آزاد و عدد دوم بیشترین بازشدن کش روی میز است. قد شلوارهای سایز بزرگ نیز بلندتر در نظر گرفته می‌شود تا برای آقایان قدبلند کوتاه نایستد.</p>` : ""}` : ""}
<h2>۴. بین دو سایز هستید؟ تصمیم‌گیری بر اساس جنس پارچه</h2>
<ul>
<li><b>پارچه بدون کش یا کم‌کش (مثل پیراهن مراکشی):</b> در پیراهن دکمه‌دار مانند ${a(47475290, "پیراهن آستین کوتاه یقه انگلیسی مراکشی")} در دسته <a href="${ctx.BASE}/c/shirt/">پیراهن مردانه</a>، اگر روی مرز دو سایز قرار دارید سایز بزرگ‌تر را انتخاب کنید تا دکمه‌ها روی سینه و شکم کش نیایند.</li>
<li><b>کتان کشی در شلوار اسلش و کارگو:</b> چون پارچه انعطاف عرضی دارد، در صورت آزاد بودن فاق و ران می‌توانید برای ایستایی مرتب‌تر در بیرون سایز کوچک‌تر بردارید؛ اما برای رانندگی طولانی یا ران پر، سایز بزرگ‌تر راحت‌تر است. مدل‌های <a href="${ctx.BASE}/c/pants/">شلوار مردانه</a> و <a href="${ctx.BASE}/big-size/pants/">شلوار اسلش سایز بزرگ</a> را ببینید.</li>
<li><b>نخ پنبه، نخ سوزنی، پنبه لاکرا و اسپان نخی:</b> در تیشرت‌های روزمره و شلوارهای اسپان نخی، انتخاب سایز بزرگ‌تر در مرز دو سایز مانع چسبیدن پارچه به شکم می‌شود؛ در تیشرت‌های باکسی به‌خاطر عرض بیشتر الگو، سایز همیشگی کفایت می‌کند.</li>
</ul>
<h2>۵. مدل‌های شاخص سایز بزرگ برای بالاتنه و پایین‌تنه</h2>
<ul>
<li><b>بالاتنه (پیراهن، پولوشرت، دورس و تیشرت):</b> برای استایل یقه‌دار و نیمه‌رسمی، ${a(47475290, "پیراهن آستین کوتاه یقه انگلیسی مراکشی")} (تا {MAX:shirt})، ${a(43994736, "تیشرت یقه‌دار دو دکمه نخ سوزنی")} و ${a(60192679, "پولوشرت آستین‌بلند یقه‌دار")} در بخش <a href="${ctx.BASE}/big-size/polo/">پولوشرت سایز بزرگ</a> (تا {MAX:polo}) کاربردی هستند؛ برای هوای خنک ${a(68950017, "دورس دو نخ لاکرا 4XL و 5XL")} با عرض سینه ۶۱ تا ۶۵ سانت و برای استفاده روزمره ${a(53718702, "تیشرت سایز بزرگ نخ پنبه")} و ${a(54127749, "تیشرت باکسی مشکی نخ ۳۰")} در بخش <a href="${ctx.BASE}/big-size/tshirt/">تیشرت سایز بزرگ</a> (تا {MAX:tshirt}) قواره استانداردی دارند.</li>
<li><b>پایین‌تنه (شلوار اسلش و راحتی):</b> در بخش <a href="${ctx.BASE}/big-size/pants/">شلوار اسلش سایز بزرگ</a> (تا {MAX:pants})، برای بیرون و ظاهر مرتب ${a(69805513, "شلوار جاگر ۵ جیب کتان 3XL و 4XL")}، ${a(54125344, "شلوار اسلش کتان کشی سایز بزرگ")}، ${a(65848172, "اسلش کتان کشی نایک تا 3XL")} و ${a(50425812, "شلوار اسلش بغل‌نوار کنفی کتان کشی")}، برای پیاده‌روی و هوای گرم ${a(50436324, "شلوار اسلش تمام‌نخ")} و برای خانه و سفر ${a(42728145, "شلوار اسلش اسپان نخی سایز بزرگ")} انتخاب‌های مطمئنی هستند.</li>
</ul>
<p>همه مدل‌های 3XL تا {MAX} را یک‌جا در <a href="${ctx.BASE}/big-size/">کالکشن لباس سایز بزرگ مردانه</a> ببینید یا پیش از خرید، اندازه‌هایتان را در <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener">روبیکا</a> برای ما بفرستید تا راهنمایی‌تان کنیم.</p>`;
    },
    sections: (ctx) => {
      const BIG = ["3XL", "4XL", "5XL", "6XL"];
      const hasBig = (x) => liveSizes(x).some((z) => BIG.includes(z));
      const pickBig = (ids, cats, n = 4) => {
        const chosen = ids.map((id) => ctx.products.find((x) => x.id === id && x.inStock && hasBig(x))).filter(Boolean);
        const rest = ctx.products
          .filter((x) => x.inStock && cats.includes(x.cat) && hasBig(x) && !chosen.includes(x))
          .sort((a, b) => LETTER.indexOf(liveSizes(b).slice(-1)[0]) - LETTER.indexOf(liveSizes(a).slice(-1)[0]) || (b.sales || 0) - (a.sales || 0) || a.price - b.price);
        return [...chosen, ...rest].slice(0, n);
      };
      const topCards = pickBig([47475290, 53718702, 43994736, 60192679], ["shirt", "polo", "tshirt"], 4);
      const pantsCards = pickBig([54125344, 50425812, 50436324, 42728145], ["pants"], 4);
      const bigAvail = sz.bigCats(ctx);
      const topsHref = bigAvail.includes("tshirt") ? `${ctx.BASE}/big-size/tshirt/` : `${ctx.BASE}/big-size/`;
      const pantsHref = bigAvail.includes("pants") ? `${ctx.BASE}/big-size/pants/` : `${ctx.BASE}/big-size/`;
      return `<section class="sec-sm bg-cream" id="big-sizer"><div class="wrap" style="max-width:640px"><div class="sec-head"><div><span class="kicker">محاسبه سریع</span><h2>سایزیاب آنلاین قد و وزن تا {MAX}</h2><p>قد و وزن خود را وارد کنید تا سایز پیشنهادی و لینک مدل‌های همان سایز نمایش داده شود.</p></div></div>${sizer("سایزیاب لباس سایز بزرگ المارت")}</div></section>
${topCards.length ? `<section class="sec-sm" id="big-tops"><div class="wrap"><div class="sec-head"><div><span class="kicker">بالاتنه سایز بزرگ · 3XL تا {MAX:tshirt}</span><h2>پیراهن، پولوشرت و تیشرت سایز بزرگ</h2></div><a class="link" href="${topsHref}">همه تیشرت‌های سایز بزرگ</a></div><div class="grid">${topCards.map((x) => card(ctx, x)).join("")}</div></div></section>` : ""}
${pantsCards.length ? `<section class="sec-sm bg-cream" id="big-pants"><div class="wrap"><div class="sec-head"><div><span class="kicker">پایین‌تنه سایز بزرگ · 3XL تا {MAX:pants}</span><h2>شلوار اسلش و راحتی سایز بزرگ</h2></div><a class="link" href="${pantsHref}">همه شلوارهای سایز بزرگ</a></div><div class="grid">${pantsCards.map((x) => card(ctx, x)).join("")}</div></div></section>` : ""}`;
    },
  },
  {
    slug: "mazrati-vs-katan-slash-pants",
    date: "2026-12-06",
    updated: "2026-12-06",
    seoTitle: "تفاوت شلوار مازراتی دبل، کتان کشی و اسلش اسپان",
    title: "شلوار مازراتی دبل، کتان کشی یا اسلش اسپان؛ کدام برای محل کار، مهمانی و روزمره بهتر است؟",
    desc: "مقایسه ایستایی، چروک‌پذیری و سایزبندی شلوار مازراتی دبل، کتان کشی و اسلش اسپان مردانه از L تا {MAX:pants} با جدول اندازه سانتی‌متری، قیمت و کاربرد روزمره.",
    cats: ["pants"],
    faq: [
      ["شلوار مازراتی دبل برای محل کار و مهمانی بهتر است یا کتان کشی؟", "مازراتی دبل بافت سنگین‌تر و ریزش صاف‌تر شبیه شلوار پارچه‌ای دارد و تقریباً چروک نمی‌شود؛ بنابراین برای محیط کار نیمه‌رسمی، مهمانی و کادو شیک‌تر است. کتان کشی ظاهر اسپرت‌تر و استحکام روزمره بالاتری برای پیاده‌روی، دانشگاه و استفاده هر روز دارد."],
      ["تفاوت اسلش اسپان نخی با شلوار تمام‌نخ و داخل کرکی چیست؟", "اسپان نخی بسیار نرم، سبک و کم‌چروک است و با شست‌وشوی مداوم رنگ و شکلش را حفظ می‌کند (عالی برای خانه، باشگاه و سفر طولانی). تمام‌نخ خنک‌تر و تنفس‌پذیرتر برای هوای گرم است و مدل داخل کرکی فوتر برای سرمای پاییز و زمستان داخل خانه یا زیر باران کاربرد دارد."],
      ["برای آقایان شکم‌دار و ران درشت تا سایز {MAX:pants} کدام پارچه راحت‌تر است؟", "برای بیرون رفتن، شلوار کتان کشی کمرکش و مازراتی دبل با فاق ۳۳ تا ۳۶ سانت و دمپای راسته روی ران جمع نمی‌شوند؛ برای خانه و سفرهای طولانی، اسلش اسپان نخی تا سایز {MAX:pants} با کشسانی بالای کمر کمترین فشار را به شکم می‌آورد."],
      ["چطور قبل از خرید اینترنتی شلوار کمرکش، سایز دقیق را انتخاب کنیم؟", "یک شلوار راحت خودتان را روی میز صاف بگذارید و قد (معمولاً ۱۰۰ تا ۱۱۰ سانت) و عرض ران یک‌طرف را اندازه بگیرید، سپس در صفحه هر مدل جدول سانتی‌متری یا سایزیاب المارت را با وزن و قد خودتان تطبیق دهید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const hasCuffed = sty.stylePages(ctx).some((x) => x.cat === "pants" && x.slug === "cuffed");
      const pantsAll = ctx.products.filter((x) => x.inStock && x.cat === "pants");
      const minP = pantsAll.length ? Math.min(...pantsAll.map((x) => x.price)) : 0;
      const maxP = pantsAll.length ? Math.max(...pantsAll.map((x) => x.price)) : 0;
      const pageUrl = `${ctx.SITE_URL}/guide/mazrati-vs-katan-slash-pants/`;
      const shareTxt = `مقایسه شلوار مازراتی دبل، کتان کشی و اسلش اسپان مردانه المارت تا {MAX:pants}${minP ? ` (شروع از ${fa(minP)} تومان)` : ""}:`;
      const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(fillSizes(ctx, shareTxt))}`;
      const waUrl = `https://wa.me/?text=${encodeURIComponent(`${fillSizes(ctx, shareTxt)} ${pageUrl}`)}`;
      const specRows = [
        [68948864, "مازراتی دبل", "محل کار، مهمانی، کادو", "بسیار کم · ایستایی اتودار"],
        [70301643, "کتان کشی راسته سایز بزرگ", "بیرون، کار غیررسمی و سفر (3XL تا 5XL)", "کم · فاق ۳۶ تا ۳۷ و قد ۱۰۵ تا ۱۱۰"],
        [70297648, "کتان کشی راسته ۳ رنگ", "محل کار و روزمره (3XL تا {MAX:pants})", "کم · دمپا آزاد ۱۹ تا ۲۲ و کمرکش بنددار"],
        [68414794, "کتان کشی اسپرت", "بیرون، دانشگاه، رانندگی", "کم · دمپا دکمه‌دار"],
        [54125344, "کتان کشی سایز بزرگ", "بیرون و مهمانی تا {MAX:pants}", "کم · قواره راسته"],
        [65848769, "کتان کشی گلدوزی", "روزمره، سفر و کژوال", "کم · جیب پشت زیپ‌دار"],
        [70295080, "نخی لطیف خشتک‌دار", "منزل، پیاده‌روی و رانندگی (3XL تا 5XL)", "متوسط · ۳ جیب زیپ‌دار و قد ۱۰۷ تا ۱۱۵"],
        [42728145, "اسپان نخی سایز بزرگ", "خانه، سفر، آقایان شکم‌دار", "بسیار کم · کشسانی بالا"],
        [36854712, "اسپان نخی دمپا ساده", "باشگاه، خانه و پیاده‌روی", "بسیار کم · جیب زیپ مخفی"],
        [42719795, "پنبه درجه یک", "پیاده‌روی و هوای معتدل", "متوسط · ضدحساسیت"],
        [50436324, "تمام‌نخ سبک", "پیاده‌روی و سفر طولانی", "متوسط · لخت و خنک"],
        [69808106, "فوتر داخل کرکی", "سرمای زمستان و خانه", "بسیار کم · گرم و ضخیم"],
      ];
      const liveSpecCount = specRows.filter(([id]) => p(id)).length;
      const rowsHtml = specRows.map(([id, fab, useCase, wrinkle]) => {
        const item = p(id);
        if (!item) return "";
        const dp = discountPct(item);
        const vdur = item.video && item.video.url && item.video.duration ? Math.max(1, Math.round(item.video.duration)) : 0;
        const vidBtn = item.video && item.video.url
          ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${item.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(item)}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
          : "";
        const szCell = compactLiveSizes(item);
        const isRtlSize = /[\u0600-\u06FF]/.test(szCell);
        return `<tr><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, item)}">${esc(short(item))}</a><small class="tbl-sub">${esc(useCase)}</small>${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(fab)}<small class="tbl-sub">${esc(fillSizes(ctx, wrinkle))}</small></td><td${isRtlSize ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szCell)}</td><td style="white-space:normal">${pillarDimCell(item)}</td><td>${dp ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(item.oldPrice - item.price)} تومان سود</small>` : `<span class="tbl-nodisc">قیمت مستقیم</span>`}</td><td><b class="num">${fa(item.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(item.oldPrice)}</s></small>` : ""}</td></tr>`;
      }).filter(Boolean).join("");
      const discCount = pantsAll.filter((x) => discountPct(x) > 0).length;
      const copyMazratiText = fillSizes(ctx, [
        `📘 تفاوت شلوار مازراتی دبل، کتان کشی و اسلش اسپان مردانه — ${STORE.name} (${STORE.bazaar})`,
        "• نکته کلیدی: برای محل کار نیمه‌رسمی و مهمانی شلوار مازراتی دبل کم‌چروک، برای بیرون و سایز بزرگ تا {MAX:pants} شلوار کتان کشی و برای خانه و سفر اسلش اسپان و تمام‌نخ راحت‌تر است.",
        `• خلاصه موجودی و قیمت روز: ${fa(pantsAll.length)} مدل شلوار مردانه از ${fa(minP)} تا ${fa(maxP)} تومان${discCount ? ` (${fa(discCount)} مدل تخفیف‌دار)` : ""} آماده ارسال از بازار تبریز.`,
        `• ارسال روز اول کاری از ${STORE.bazaar} به سراسر ایران و پیک فوری تبریز`,
        `• مطالعه راهنما و جدول مقایسه:\n${pageUrl}`,
      ].join("\n"));
      return `<p>بسیاری از خریداران هنگام انتخاب شلوار مردانه بین ظاهر مرتب شلوار پارچه‌ای و راحتی شلوار کمرکش مردد می‌مانند. تفاوت اصلی روی سه جنس پرفروش بازار تبریز است: <b>مازراتی دبل</b>، <b>کتان کشی</b> و <b>اسلش اسپان نخی</b>. انتخاب درست باعث می‌شود شلوار در نشستن طولانی زانو نیندازد، چروک نشود و برای همان موقعیتی که خریده‌اید بهترین ایستایی را داشته باشد.</p>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>کدام پارچه شلوار مردانه برای شما بهتر است؟</span></div>
<p>برای <b>محل کار نیمه‌رسمی، مهمانی و کادو</b>، شلوار <b>مازراتی دبل</b> (${a(68948864, "مدل کمرکش تا 3XL")}) به‌خاطر ایستایی صاف و بدون چروک اولویت اول است؛ برای <b>استفاده روزمره بیرون و سایز بزرگ تا {MAX:pants}</b>، <b>کتان کشی</b> ایستایی اسپرت‌تری می‌سازد؛ و برای <b>خانه، باشگاه و سفر</b>، <b>اسلش اسپان و تمام‌نخ</b> بیشترین نرمی را دارد. هم‌اکنون <b>${fa(pantsAll.length)} مدل</b> شلوار مردانه از <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${discCount ? ` (${fa(discCount)} مدل با تخفیف ویژه)` : ""} در المارت آماده ارسال است.</p>
<div class="qans-pills"><a class="qans-pill" href="#fabric-compare">جدول مقایسه ${fa(liveSpecCount)} مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/pants/">همه شلوارهای مردانه</a><a class="qans-pill" href="${ctx.BASE}/size/pants/">جدول سایز شلوار</a><a class="qans-pill" href="${ctx.BASE}/size-guide/">سایزیاب با قد و وزن</a><button type="button" class="qans-pill" data-copy-tpl="copy-guide-mazrati-vs-katan-slash-pants">کپی خلاصه راهنما برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="copy-guide-mazrati-vs-katan-slash-pants">${esc(copyMazratiText)}</template>
<h2 id="fabric-compare">جدول مقایسه ایستایی، چروک‌پذیری، سایز موجود و قیمت روز</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل و کاربرد</th><th>جنس و ایستایی</th><th>سایز موجود</th><th>ابعاد واقعی / الگو</th><th>تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
<h2>۱. محل کار، مهمانی و کادو: مازراتی دبل یا کتان کشی؟</h2>
<p>اگر شلواری می‌خواهید که کنار پولوشرت یا بلوز بافت ظاهری نزدیک به شلوار پارچه‌ای داشته باشد اما کشسانی و راحتی کمرکش را هم حفظ کند، ${a(68948864, "شلوار اسلش مازراتی دبل")} (دارای ویدیوی واقعی ۱۵ ثانیه‌ای و سایزبندی L تا 3XL) با بافت دو‌رو و ریزش سنگین، خط پای صاف می‌سازد و پس از ساعت‌ها نشستن پشت میز یا فرمان خودرو چروک نمی‌شود. در مقابل، در دسته <a href="${ctx.BASE}/c/pants/katan/">شلوار کتان کشی مردانه</a> مدل‌هایی مثل ${a(68414794, "کتان کشی اسپرت Sportive")} (با دو دکمه تنظیم دمپا)، ${a(54125344, "اسلش کتان کشی سایز بزرگ")} تا {MAX:pants}، ${a(70297648, "شلوار کتان کشی راسته کمرکش بنددار")} (در سه رنگ طوسی، یشمی و سدری تا {MAX:pants})، ${a(70301643, "شلوار اسلش کتان کشی راسته سبز زیتونی")} (3XL تا 5XL با فاق ۳۶ تا ۳۷ سانت) و ${a(65848769, "کتان کشی گلدوزی جیب‌پشت زیپ‌دار")} بافت محکم‌تر و دوام سایش بالاتری برای پیاده‌روی روزمره و دانشگاه دارند.</p>
<h2>۲. پیاده‌روی، رانندگی طولانی و خانه: اسپان نخی، تمام‌نخ یا داخل کرکی؟</h2>
<p>در <a href="${ctx.BASE}/c/pants/span/">شلوارهای اسپان و نخی المارت</a> تمرکز روی سبکی، نرمی و شست‌وشوی مداوم است: ${a(36854712, "شلوار اسپان دمپا ساده")} با جیب زیپ‌دار مخفی و ${a(42728145, "شلوار اسلش اسپان سایز بزرگ")} تقریباً اتو نمی‌خواهند و رنگ مشکی خود را در شست‌وشوی پی‌درپی حفظ می‌کنند. اگر پوست حساس دارید یا ساعت‌های زیادی راه می‌روید، الیاف طبیعی ${a(70295080, "شلوار راحتی نخی سایز بزرگ ۳ جیب زیپ‌دار")} (طراحی خشتک‌دار با قد ۱۰۷ تا ۱۱۵ سانت)، ${a(42719795, "اسلش پنبه درجه یک جیب زیپ‌دار")} و ${a(50436324, "شلوار تمام‌نخ مخصوص پیاده‌روی")} هوا را بهتر عبور می‌دهند؛ برای روزهای سرد دی‌ماه هم ${a(69808106, "شلوار گرم داخل کرکی طرح نایک")} با آستر فوتر گرم و کمرکش راحت تا ۵۲ سانت مناسب است.</p>
<h2>۳. انتخاب سایز دقیق تا {MAX:pants} بر اساس دور کمر، فاق و ران</h2>
<ul>
<li><b>قواره‌های استاندارد (L تا 2XL):</b> در شلوارهای کتان کشی و مازراتی دبل قد شلوار ۱۰۰ تا ۱۰۵ سانت و عرض ران حدود ۲۷ تا ۳۳ سانت است؛ <a href="${ctx.BASE}/size/pants/">جدول سایز شلوار مردانه</a> تطبیق وزن ۶۵ تا ۹۵ کیلوگرم را دقیق نشان می‌دهد.</li>
<li><b>آقایان شکم‌دار و سایز بزرگ (3XL تا {MAX:pants}):</b> فاق بلندتر (۳۳ تا ۳۶ سانت در مازراتی دبل و تا ۴۰ تا ۶۰ سانت کشسانی کمر در مدل‌های سایز بزرگ) مانع فشار زیر شکم می‌شود. برای مقایسه فاق و دمپا، <a href="${ctx.BASE}/big-size/pants/">شلوارهای سایز بزرگ تا {MAX:pants}</a> و <a href="${ctx.BASE}/c/pants/drawstring/">شلوار کمرکش و بنددار</a> را ببینید.</li>
</ul>
<p>برای تکمیل انتخابتان، می‌توانید <a href="${ctx.BASE}/guide/tall-men-long-pants-size-guide/">راهنمای شلوار قد بلند مردانه (قد ۱۰۷ تا ۱۱۵ سانت)</a>، <a href="${ctx.BASE}/guide/slash-pants/">راهنمای خرید شلوار اسلش مردانه</a>، <a href="${ctx.BASE}/guide/fabric-guide/">راهنمای کامل شناخت پارچه‌ها</a> و <a href="${ctx.BASE}/guide/best-mens-pants-for-big-thighs-and-belly/">انتخاب شلوار مناسب ران درشت و شکم‌دار</a> را هم بخوانید یا مدل‌های تخفیف‌دار را در <a href="${ctx.BASE}/offers/">صفحه تخفیف‌های ویژه</a> ببینید.</p>`;
    },
  },
  {
    slug: "turtleneck-selanik-vs-dorce-men",
    date: "2026-12-07",
    updated: "2026-12-15",
    seoTitle: "بافت یقه اسکی، بلوز سلانیک یا دورس دو نخ لاکرا",
    title: "بافت یقه اسکی، بلوز سلانیک یا دورس دو نخ لاکرا؛ زیر کاپشن، محیط کار و کادوی روز پدر کدام بهتر است؟",
    desc: "مقایسه بافت یقه اسکی، سلانیک، دورس دو نخ لاکرا و پولوشرت کبریتی تا سایز {MAX:sweat} برای زیر کاپشن، محل کار و کادوی روز پدر با جدول سانتی‌متر و قیمت تومان.",
    cats: ["sweat", "polo", "pants"],
    faq: [
      ["زیر کاپشن و کت در محیط کار، بافت یقه اسکی بهتر است یا دورس دو نخ لاکرا؟", "اگر در مسیر رفت‌وآمد سرما زیاد است یا زیر کت اسپرت ظاهر مرتب بدون نیاز به شال‌گردن می‌خواهید، بلوز بافت یقه اسکی ریزبافت با یقه ۵ سانتی انتخاب شیک‌تر و گرم‌تری است. اما اگر محیط کار گرم است یا آزادی حرکت و تنفس‌پذیری بیشتر می‌خواهید، دورس دو نخ لاکرا ۱۰۰٪ پنبه بدون تعریق زیر کاپشن می‌نشیند."],
      ["فرق پارچه سلانیک و کبریتی با دورس دو نخ و دورس توکرک چیست؟", "بافت سلانیک و پارچه کبریتی خطوط عمودی ریز و برجسته دارند که ایستایی نیمه‌رسمی‌تر از دورس ساده می‌سازند؛ دورس دو نخ بافت صاف و متعادل پاییزی/زیرکاپشنی دارد و دورس توکرک با پرز داخلی سنگین‌ترین گزینه برای سرمای شدید در فضای باز بدون کاپشن است."],
      ["برای کادوی روز پدر و روز مرد (۲ دی ۱۴۰۵) کدام مدل کم‌خطاترین سایزبندی را تا {MAX:sweat} دارد؟", "برای پدران شیک‌پوش، پولوشرت کبریتی یقه سفید (با ۴۲٪ تخفیف واقعی و ۶ رنگ) و پولوشرت آستین‌بلند پنبه لاکرا تا 3XL بسیار کم‌ریسک‌اند؛ برای اندام‌های درشت‌تر در سایز 4XL و 5XL نیز بلوز دورس دو نخ لاکرا سایز بزرگ (عرض سینه ۶۱ و ۶۵ سانت) و شلوار کمرکش مازراتی دبل (تا 3XL) بهترین انتخاب هدیه‌اند."],
      ["چطور سایز قدی ۶۵ تا ۷۵ بافت یقه اسکی و سایز XL تا {MAX:sweat} دورس را بدون پرو انتخاب کنیم؟", "یک بلوز یا دورس خوش‌اندازه خودتان را صاف روی میز بگذارید و از زیر یک بغل تا زیر بغل دیگر (عرض سینه) و از سرشانه تا پایین لباس (قد) را متر بزنید؛ در جدول مقایسه همین راهنما عرض سینه واقعی مدل‌ها از ۵۲ تا ۶۵ سانت و قد ۶۵ تا ۸۵ سانت آمده است و در بافت یقه اسکی سایزهای ۶۵، ۷۰ و ۷۵ بیانگر قد لباس به سانتی‌متر با کشسانی عرضی مناسب‌اند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const topPool = ctx.products.filter((x) => x.inStock && ["sweat", "polo"].includes(x.cat));
      const hasKnit = sty.stylePages(ctx).some((x) => x.cat === "sweat" && x.slug === "knit");
      const minP = topPool.length ? Math.min(...topPool.map((x) => x.price)) : 0;
      const maxP = topPool.length ? Math.max(...topPool.map((x) => x.price)) : 0;
      const pageUrl = `${ctx.SITE_URL}/guide/turtleneck-selanik-vs-dorce-men/`;
      const shareTxt = `مقایسه بافت یقه اسکی، بلوز سلانیک و دورس دو نخ لاکرا المارت تا {MAX:sweat}${minP ? ` (شروع از ${fa(minP)} تومان)` : ""}:`;
      const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(fillSizes(ctx, shareTxt))}`;
      const waUrl = `https://wa.me/?text=${encodeURIComponent(`${fillSizes(ctx, shareTxt)} ${pageUrl}`)}`;
      const specRows = [
        [68137613, "بافت کشی ریز متراکم", "زیر کت و کاپشن، محل کار، کادو", "ضخیم و کشسان · یقه اسکی ۵ سانتی"],
        [64345318, "سلانیک پنبه‌ای یقه گرد", "محیط کار نیمه‌رسمی و مهمانی", "متوسط · خطوط عمودی ظریف"],
        [60467399, "مراکشی کبریتی یقه سفید", "محل کار، مهمانی و کادوی اقتصادی", "متوسط · بافت راه‌راه بدون پرز"],
        [60192679, "پنبه دو نخ لاکرا یقه‌دار", "محیط کار گرم و استفاده روزمره", "متعادل · رسمی‌تر از دورس یقه گرد"],
        [60191258, "دورس دو نخ لاکرا ۱۰۰٪ پنبه", "زیر کاپشن، دانشگاه و روزمره", "متعادل · تنفس‌پذیر و خوش‌فرم"],
        [70914889, "پنبه دورو اعلا طرح ورساچ (۵ رنگ)", "محل کار، دورهمی و هدیه (تا 3XL)", "متعادل و مرتب · کشبافت یقه و مچ"],
        [70908714, "دورس دو نخ لاکرا سنگ‌شور باکسی", "استایل اسپرت آزاد و کژوال (L تا 2XL)", "متعادل · گلدوزی جلو در ۴ رنگ سنگ‌شور"],
        [68950017, "دورس دو نخ لاکرا قواره آزاد", "آقایان سایز بزرگ و کادوی روز پدر", "متعادل و مقاوم · دوخت صنعتی"],
        [60211729, "پنبه نمره ۲۸ آستین‌بلند", "لایه‌پوشی سبک در دفاتر گرم", "سبک تا متوسط · بسیار نرم"],
        [60209573, "ست کبریتی دو دکمه یقه‌دار", "پکیج آماده کادوی روز پدر و دورهمی", "متوسط · ایستایی مرتب بلوز و شلوار"],
        [62560754, "دورس حوله‌ای توکرک کلاه‌دار", "بیرون در سرمای شدید بدون کاپشن", "ضخیم داخل کرکی · گرم‌ترین لایه"],
        [68948864, "شلوار مازراتی دبل کمرکش", "شلوار مکمل بافت و پولوشرت در محل کار", "سنگین و صاف · بدون چروک"],
      ];
      const rowsHtml = specRows.map(([id, fab, useCase, stand]) => {
        const item = p(id);
        if (!item) return "";
        const dp = discountPct(item);
        const vdur = item.video && item.video.url && item.video.duration ? Math.max(1, Math.round(item.video.duration)) : 0;
        const vidBtn = item.video && item.video.url
          ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${item.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(item)}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
          : "";
        const szCell = compactLiveSizes(item);
        const isRtlSize = /[\u0600-\u06FF]/.test(szCell);
        return `<tr><td style="text-align:start;white-space:normal"><a href="${pUrl(ctx, item)}">${esc(short(item))}</a><small class="tbl-sub">${esc(useCase)}</small>${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(fab)}<small class="tbl-sub">${esc(fillSizes(ctx, stand))}</small></td><td${isRtlSize ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szCell)}</td><td style="white-space:normal">${pillarDimCell(item)}</td><td>${dp ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(item.oldPrice - item.price)} تومان سود</small>` : `<span class="tbl-nodisc">قیمت مستقیم</span>`}</td><td><b class="num">${fa(item.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(item.oldPrice)}</s></small>` : ""}</td></tr>`;
      }).filter(Boolean).join("");
      const discCount = topPool.filter((x) => discountPct(x) > 0).length;
      const copyTurtleneckText = fillSizes(ctx, [
        `📘 مقایسه بافت یقه اسکی، بلوز سلانیک و دورس دو نخ لاکرا مردانه — ${STORE.name} (${STORE.bazaar})`,
        "• نکته کلیدی: زیر کت و کاپشن در سرما بافت یقه اسکی ۵ سانتی، برای محل کار و کادوی روز پدر پولوشرت کبریتی یا دورس پنبه دورو و برای راحتی روزمره و سایز بزرگ تا {MAX:sweat} دورس دو نخ لاکرا.",
        `• خلاصه موجودی و قیمت روز: ${fa(topPool.length)} مدل بالاتنه گرم و یقه‌دار از ${fa(minP)} تا ${fa(maxP)} تومان${discCount ? ` (${fa(discCount)} مدل تخفیف‌دار)` : ""} آماده ارسال از بازار تبریز.`,
        `• ارسال روز اول کاری از ${STORE.bazaar} به سراسر ایران و پیک فوری تبریز`,
        `• مطالعه راهنما و جدول مقایسه:\n${pageUrl}`,
      ].join("\n"));
      return `<p>وقتی هوای دی‌ماه سرد می‌شود، خیلی از آقایان و خریداران کادوی روز پدر بین <b>بافت یقه اسکی</b>، <b>بلوز سلانیک و بافت‌های کبریتی</b> و <b>دورس دو نخ لاکرا</b> می‌مانند. اگر زیر کت یا کاپشن می‌پوشید، انتخاب جنس اشتباه می‌تواند باعث تعریق در محیط بسته، پف کردن سرشانه یا سرد ماندن گردن در خیابان شود.</p>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>بافت یقه اسکی، سلانیک یا دورس دو نخ لاکرا؛ کدام را بگیریم؟</span></div>
<p>برای <b>زیر کت و کاپشن در سرمای بیرون و ظاهر مرتب</b>، ${a(68137613, "بلوز بافت یقه اسکی ۵ رنگ")} با یقه ۵ سانتی؛ برای <b>محل کار نیمه‌رسمی و مهمانی</b> (جایگزین بافت عمودی سلانیک)، ${a(60467399, "پولوشرت کبریتی یقه سفید")} (۴۲٪ تخفیف)، ${a(60192679, "پولوشرت آستین‌بلند پنبه لاکرا")} یا ${a(70914889, "بلوز دورس پنبه دورو طرح ورساچ")}؛ و برای <b>راحتی تنفس‌پذیر روزمره، استایل باکسی و سایز بزرگ تا {MAX:sweat}</b>، ${a(60191258, "دورس دو نخ لاکرا ۱۰۰٪ پنبه")}، ${a(70908714, "دورس باکسی سنگ‌شور گلدوزی")} و ${a(68950017, "دورس سایز بزرگ 4XL و 5XL")} بهترین گزینه‌اند. هم‌اکنون <b>${fa(topPool.length)} مدل</b> آماده ارسال از <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان${discCount ? ` (${fa(discCount)} مدل با تخفیف ویژه)` : ""} در بازار سرپوشیده تبریز موجود است.</p>
<div class="qans-pills"><a class="qans-pill" href="#knit-dorce-compare">جدول مقایسه ۱۱ مدل ↓</a>${hasKnit ? `<a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/knit/">بلوز بافت و یقه اسکی</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار</a><a class="qans-pill" href="${ctx.BASE}/c/polo/collar/">پولوشرت و یقه‌دار</a>${isHubRouteLive(ctx, "/c/pants/thermal/") ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/thermal/">زیرشلواری کرکی و شلوار گرم</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a><button type="button" class="qans-pill" data-copy-tpl="copy-guide-turtleneck-selanik-vs-dorce-men">کپی خلاصه راهنما برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="copy-guide-turtleneck-selanik-vs-dorce-men">${esc(copyTurtleneckText)}</template>
<h2 id="knit-dorce-compare">جدول مقایسه ضخامت، ایستایی، سایز و قیمت روز مدل‌های موجود</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل و کاربرد</th><th>بافت و ایستایی</th><th>سایز موجود</th><th>ابعاد ثبت‌شده / الگو</th><th>تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
<h2>۱. زیر کاپشن و کت: بافت یقه اسکی، سلانیک یا دورس دو نخ لاکرا؟</h2>
<p><b>بافت یقه اسکی (${a(68137613, "مدل ریزبافت کشی ۵ رنگ")}):</b> تراکم بافت ریز و کشی دارد که هوا را نگه می‌دارد و با یقه ۵ سانتی، گردن را بدون شال‌گردن گرم نگه می‌دارد. چون رویه صافی دارد و پرز نمی‌دهد، زیر کت پاییزی و کاپشن خیلی تمیز می‌ایستد و در رنگ‌های پایه (سرمه‌ای، زیتونی دودی، گرافیتی، بژ شنی و آبی سیج) راحت ست می‌شود.</p>
<p><b>بافت سلانیک و مدل‌های کبریتی:</b> ${a(64345318, "بلوز سلانیک مردانه")} به خاطر خطوط عمودی ظریف روی پارچه پنبه‌ای، ایستایی میانی بین بافت و دورس دارد و تیپ کژوال-اسمارت می‌سازد؛ در حال حاضر نزدیک‌ترین و پرفروش‌ترین جایگزین‌های نیمه‌رسمی با خطوط راه‌راه ظریف در المارت، ${a(60467399, "پولوشرت کبریتی یقه سفید")} (دارای ویدیوی ۱۷ ثانیه‌ای و ۶ رنگ شامل <a href="${ctx.BASE}/c/polo/navy/">سرمه‌ای</a> و <a href="${ctx.BASE}/c/polo/white/">سفید</a>) و ${a(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")} هستند که هم در محل کار و هم در مهمانی مرتب دیده می‌شوند.</p>
<p><b>دورس دو نخ لاکرا و پنبه دورو در مقایسه با دورس توکرک:</b> اگر در دفتر کار یا خودرو هوا گرم‌تر است و زیر کاپشن فقط یک لایه تنفس‌پذیر می‌خواهید، ${a(60191258, "دورس دو نخ لاکرا ۱۰۰٪ پنبه")}، ${a(70914889, "بلوز دورس پنبه دورو طرح ورساچ")} یا ${a(60211729, "بلوز آستین‌بلند پنبه نمره ۲۸")} آزادی حرکت بالایی دارد و کش لاکرا مانع شل‌شدن سرآستین می‌شود؛ برای استایل آزاد و اسپرت نیز ${a(70908714, "دورس دو نخ لاکرا سنگ‌شور باکسی گلدوزی")} گزینه به‌روزی است. اما اگر بدون کاپشن در سرمای بیرون می‌روید، ${a(62560754, "هودی بیسیک توکرک شش رنگ")} لایه کرکی داخلی و کلاه گرم‌تری دارد.</p>
<h2>۲. بهترین انتخاب برای محیط کار و کادوی روز پدر (۲ دی ۱۴۰۵)</h2>
<ul>
<li><b>تیپ اداری و نیمه‌رسمی:</b> ${a(60192679, "پولوشرت آستین‌بلند پنبه لاکرا")} و ${a(60467399, "پولوشرت کبریتی")} کنار ${a(68948864, "شلوار اسلش مازراتی دبل")} (۳۰٪ تخفیف، کمرکش و ایستایی صاف تا 3XL) ترکیبی بسیار مرتب برای محل کار و هدیه روز پدر می‌سازند؛ رنگ‌های محبوب‌تر را در <a href="${ctx.BASE}/c/polo/gray/">پولوشرت طوسی</a> و <a href="${ctx.BASE}/c/polo/nescafe/">پولوشرت نسکافه‌ای</a> هم ببینید.</li>
<li><b>هدیه سایز بزرگ (4XL و 5XL):</b> برای پدران و آقایان درشت‌اندام، ${a(68950017, "بلوز دورس دو نخ لاکرا سایز بزرگ")} با عرض سینه ۶۱ تا ۶۵ سانتی‌متر، دوخت صنعتی و ویدیوی واقعی ۱۳ ثانیه‌ای کم‌ریسک‌ترین انتخاب کادویی است.</li>
<li><b>مکمل گرم زمستانی، لایه زیرین و ست پدر و پسری:</b> در کنار بالاتنه، برای سرمای بیرون می‌توانید زیر شلوار اصلی ${a(70923642, "شلوار زیر بافت کرکی زمستانی ۳ رنگ")} یا در بخش ${hubLink(ctx, "/c/pants/thermal/", "شلوار گرم زمستانی و زیرشلواری کرکی")} مدل‌های ${a(70925545, "شلوار راحتی پشمی نخی گرم")} و ${a(69808106, "شلوار گرم داخل کرکی فوتر")} را ببینید؛ برای خانه نیز ${a(70924612, "شلوار راحتی خشتک‌دار دمپا آزاد")}، ${a(70295080, "شلوار نخی ۳ جیب زیپ‌دار سایز بزرگ (قد ۱۰۷ تا ۱۱۵)")} و ${a(65850316, "پیژامه تترون چهارخانه تولید المارت")} (۶۵۰٬۰۰۰ تومان) و برای ست پسرانه نوجوان ${a(64346408, "دورس حوله‌ای پسرانه داخل کرکی")} (با ۴۵٪ تخفیف در سایز ۶۰ و ۶۵) آماده سفارش است.</li>
</ul>
<h2>۳. راهنمای انتخاب سایز دقیق از قد ۶۵ تا ۷۵ و XL تا {MAX:sweat} بدون پرو</h2>
<p>یک بلوز یا دورس اندازه خودتان را صاف روی میز بگذارید و فاصله زیر دو بغل (عرض سینه) و سرشانه تا پایین لباس (قد) را متر بزنید: در مدل‌های یقه‌دار و دورس ساده XL معمولاً عرض سینه ۵۲ تا ۵۴ سانت و 2XL/3XL عرض سینه ۵۵ تا ۵۷ سانت دارند، و در قواره‌های 4XL و 5XL این عدد به ۶۱ و ۶۵ سانت می‌رسد. در بافت یقه اسکی کشی هم اعداد ۶۵، ۷۰ و ۷۵ نشان‌دهنده قد لباس به سانتی‌متر هستند. جزئیات هر پارچه را در <a href="${ctx.BASE}/guide/fabric-guide/">راهنمای کامل شناخت پارچه‌ها</a>، اندازه‌های دقیق‌تر را در <a href="${ctx.BASE}/guide/winter-hoodie-dorce-size-guide/">راهنمای سایز هودی و دورس زمستانی</a> و جدول بودجه هدایا را در <a href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی شب یلدا و روز پدر</a> ببینید یا از <a href="${ctx.BASE}/size-guide/">سایزیاب آنلاین المارت</a> کمک بگیرید.</p>`;
    },
  },
  {
    slug: "mens-home-lounge-pants-pajama-guide",
    date: "2026-12-09",
    updated: "2026-12-15",
    seoTitle: "شلوار راحتی خانگی و پیژامه مردانه؛ راهنمای انتخاب",
    title: "شلوار راحتی خانگی و پیژامه مردانه؛ تترون خنک، نخی، اسپان یا داخل کرکی فوتر؟",
    desc: "راهنمای خرید شلوار راحتی خانگی و پیژامه مردانه: مقایسه تترون خنک، نخی، اسپان و داخل کرکی فوتر با جدول سانتی‌متر، سایز تا {MAX:pants} و قیمت روز تومان.",
    cats: ["pants"],
    faq: [
      ["تفاوت پیژامه تترون چهارخانه با شلوار نخی، اسپان و داخل کرکی فوتر برای خواب و خانه چیست؟", "پیژامه تترون چهارخانه تولید اختصاصی المارت سبک‌ترین و خنک‌ترین گزینه با خشتک آزاد برای خواب و زیرشلواری است؛ شلوار نخی اعلا تنفس‌پذیر و نرم برای استفاده طولانی در منزل است؛ اسپان نخی کمتر چروک می‌شود و شلوار ضخیم داخل کرکی فوتر برای روزهای سرد زمستان در خانه گرم‌ترین انتخاب است."],
      ["سایز فری‌سایز پیژامه تترون و شلوار داخل کرکی برای چه اندامی مناسب است و سایز بزرگ تا {MAX:pants} چطور؟", "پیژامه تترون فری‌سایز المارت با کمر کشی مناسب دور کمر ۴۴ تا ۵۶ و قد ۱۰۵ سانتی‌متر دوخته شده و شلوار گرم داخل کرکی فری‌سایز دارای پهنای کمر ۳۸ تا ۵۲ سانتی‌متر، عرض ران ۲۷ و قد ۱۰۸ سانتی‌متر (با تن‌خور کمی تنگ) است. برای قواره‌های بزرگ‌تر تا {MAX:pants} مدل‌های سایز بزرگ کتان کشی، تمام‌نخ و اسپان نخی در همین راهنما و صفحه شلوار سایز بزرگ قرار دارند."],
      ["کدام شلوار راحتی خانگی المارت جیب زیپ‌دار دارد و بیرون از خانه یا سفر هم قابل استفاده است؟", "شلوار راحتی نخ و پنبه سه‌جیب زیپ‌دار (سایز L تا 2XL با قد ۱۰۵ تا ۱۱۵ سانت)، شلوار اسلش تمام‌نخ مخصوص پیاده‌روی (سایز 2XL تا 4XL با جیب زیپ‌دار و قد ۱۰۵ و ۱۱۰ سانت) و اسلش اسپان دمپا ساده جیب زیپ مخفی هم برای استراحت منزل و هم برای خرید کوتاه، پیاده‌روی و سفر کاربرد دارند."],
      ["شلوار تترون، نخی و داخل کرکی فوتر را چطور بشوییم تا آب نرود و کرک داخلش آسیب نبیند؟", "شلوار داخل کرکی را پشت‌ورو با آب سرد یا حداکثر ۳۰ درجه و شوینده ملایم بشویید، از سفیدکننده و خشک‌کن داغ استفاده نکنید و در سایه خشک کنید؛ پیژامه تترون و شلوارهای نخی را هم با آب سرد و دور ملایم لباسشویی بشویید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const homePg = sty.stylePages(ctx).find((x) => x.cat === "pants" && x.slug === "home");
      const homePool = homePg ? homePg.list.filter((x) => x.inStock) : [];
      const minHomeP = homePool.length ? Math.min(...homePool.map((x) => x.price)) : 0;
      const maxHomeP = homePool.length ? Math.max(...homePool.map((x) => x.price)) : 0;
      const hasThermal = isHubRouteLive(ctx, "/c/pants/thermal/");
      const hasGusset = isHubRouteLive(ctx, "/c/pants/gusset/");
      const qBox = guideQans(ctx, {
        slug: "mens-home-lounge-pants-pajama-guide",
        head: "انتخاب سریع شلوار راحتی خانگی، خشتک‌دار و پیژامه مردانه بر اساس دما و کاربرد",
        body: `برای خواب و استفاده چهارفصل در منزل <b>پیژامه تترون چهارخانه</b> (${a(65850316, "تولید اختصاصی المارت با خشتک آزاد")})، برای راحتی آزاد و خشتک‌دار در خانه <b>شلوار راحتی خشتک‌دار</b> (${a(70924612, "طوسی دمپا آزاد ۲۰ سانت")}) یا <b>نخی دمپا ساده</b> (${a(39349528, "L تا 5XL")})، برای بیرون کوتاه و سایز بزرگ قدبلند <b>شلوار سه‌جیب زیپ‌دار</b> (${a(44438413, "نخ‌پنبه L تا 2XL")} و ${a(70295080, "نخی خشتک‌دار 3XL تا 5XL")}) و برای سرمای زمستان <b>شلوار پشمی نخی</b> (${a(70925545, "مدل پیژامه‌ای گرم طوسی")})، <b>شلوار زیر بافت کرکی</b> (${a(70923642, "کشسانی بالا در ۳ رنگ")}) یا <b>داخل کرکی فوتر</b> (${a(69808106, "طرح نایک فری‌سایز")}) بهترین انتخاب‌اند. همه مدل‌های منتخب بخش <a href="${ctx.BASE}/c/pants/home/">شلوار راحتی خانگی و پیژامه مردانه</a>${hasGusset ? `، <a href="${ctx.BASE}/c/pants/gusset/">شلوار راحتی خشتک‌دار</a>` : ""}${hasThermal ? ` و <a href="${ctx.BASE}/c/pants/thermal/">شلوار گرم زمستانی و زیرشلواری کرکی</a>` : ""}${minHomeP ? ` از <b class="num">${fa(minHomeP)}</b> تا <b class="num">${fa(maxHomeP)}</b> تومان` : ""} تا سایز <b>{MAX:pants}</b> آماده ارسال‌اند.`,
        pills: `<a class="qans-pill" href="#home-pants-guide-compare">جدول مقایسه ۱۲ مدل ↓</a><a class="qans-pill" href="${ctx.BASE}/c/pants/home/">شلوار راحتی خانگی و پیژامه</a>${hasGusset ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/gusset/">شلوار راحتی خشتک‌دار</a>` : ""}${hasThermal ? `<a class="qans-pill" href="${ctx.BASE}/c/pants/thermal/">شلوار گرم و زیرشلواری کرکی</a>` : ""}<a class="qans-pill" href="${ctx.BASE}/c/pants/cotton/">شلوار راحتی نخی</a><a class="qans-pill" href="${ctx.BASE}/c/pants/span/">شلوار اسپان</a><a class="qans-pill" href="${ctx.BASE}/c/pants/black/">شلوار مشکی</a><a class="qans-pill" href="${ctx.BASE}/price/under-2m/">پوشاک زیر ۲ میلیون</a><a class="qans-pill" href="${ctx.BASE}/size/l/">سایز L</a><a class="qans-pill" href="${ctx.BASE}/big-size/pants/">سایز بزرگ تا {MAX:pants}</a>`,
        share: `راهنمای خرید شلوار راحتی خانگی و پیژامه مردانه المارت (تترون خنک، نخی، پشمی نخی و زیر بافت کرکی${minHomeP ? ` از ${fa(minHomeP)} تومان` : ""}):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "home-pants-guide-compare",
        heading: "جدول مقایسه مدل‌های موجود شلوار راحتی خانگی، پیژامه و زیرشلواری گرم مردانه",
        col2: "جنس پارچه و مزیت راحتی",
        specs: [
          [65850316, "خواب، خانه و زیرشلواری چهارفصل", "تترون چهارخانه سبک · خشتک آزاد، کمر کشی ۴۴ تا ۵۶، قد ۱۰۵"],
          [70924612, "راحتی روزمره منزل و نشستن طولانی", "طوسی خشتک‌دار · دمپا آزاد ۲۰، کمر ۳۴ تا ۵۸، فاق ۳۴ و قد ۱۰۰"],
          [70925545, "خانه و زیرشلواری گرم زمستانی", "پشمی نخی طوسی · کمر ۳۴ تا ۶۰، فاق ۳۷، دمپا ۱۹ و قد ۱۰۵"],
          [70923642, "زیرشلواری بافت کشسان (۳ رنگ)", "بافت داخل کرکی خشتک‌دار · کمر ۴۴ تا ۶۸، ران ۲۲–۴۰ و قد ۱۱۰"],
          [69808106, "خانه سرد زمستانی و شلوار زیر", "پارچه ضخیم داخل کرکی فوتر · کمر کشی ۳۸ تا ۵۲، فاق ۳۹ و قد ۱۰۸"],
          [70295080, "راحتی نخی سایز بزرگ قدبلند (3XL تا 5XL)", "نخی لطیف خشتک‌دار · ۳ جیب زیپ‌دار، قد ۱۰۷ تا ۱۱۵ و ران ۳۶ تا ۴۰"],
          [39349528, "راحتی منزل، سفر و رانندگی", "نخی اعلا سبک و نرم · دمپا ساده و جیب پشت، طوسی روشن و سیر"],
          [44438413, "منزل، باشگاه، پیاده‌روی و خرید", "ترکیب نخ و پنبه لطیف · سه جیب زیپ‌دار و کمرکش بنددار"],
          [54125344, "راحتی سایز بزرگ منزل و بیرون", "کتان کشی نرم · قواره راسته و کمرکش بنددار (4XL تا {MAX:pants})"],
          [50436324, "پیاده‌روی، سفر و خانه هوای گرم", "تمام‌نخ لخت و تنفس‌پذیر · جیب زیپ‌دار، قد ۱۰۵ و ۱۱۰"],
          [36854712, "منزل، ورزش سبک و شست‌وشوی مداوم", "اسپان نخی کم‌چروک · دمپا ساده و جیب زیپ مخفی"],
          [42728145, "راحتی خانگی سایز بزرگ", "اسپان نخی نرم · کش کمر پهن و قد ۱۰۵ تا ۱۱۵ سانت"],
        ],
      });
      return `<p>انتخاب شلوار راحتی خانگی مردانه فقط به گشاد بودن شلوار خلاصه نمی‌شود؛ فصل استفاده، دمای خانه، داشتن خشتک یا کش پهن کمر، نیاز به جیب زیپ‌دار برای بیرون رفتن کوتاه و حتی شست‌وشوی مداوم مشخص می‌کنند که بین <b>تترون</b>، <b>نخی</b>، <b>اسپان</b> یا <b>پشمی‌نخی و داخل کرکی</b> کدام گزینه واقعاً راحت‌تر است.</p>
${qBox}
${compareTbl}
<h2>۱. مقایسه پارچه‌های اصلی شلوار راحتی خانگی و گرم زمستانی در بازار تبریز</h2>
<ul>
<li><b>پیژامه تترون چهارخانه و راحتی خشتک‌دار (سبک و آزاد):</b> در بخش ${hubLink(ctx, "/c/pants/gusset/", "شلوار راحتی خشتک‌دار مردانه")}، ${a(65850316, "پیژامه تترون چهارخانه تولید اختصاصی المارت")} از پارچه سبک و خنک تترون دوخته شده و ${a(70924612, "شلوار راحتی خشتک‌دار دمپا آزاد طوسی")} با قد ۱۰۰، دمپای ۲۰، فاق ۳۴ و کمر کشی ۳۴ تا ۵۸ سانت به لطف داشتن <b>خشتک آزاد</b> هنگام خواب، نشستن چهارزانو و استراحت طولانی در فاق فشار نمی‌آورند.</li>
<li><b>شلوار تمام‌نخ و نخ‌پنبه (نرم، ضدحساسیت و دوکاره):</b> برای پوست‌های حساس و استفاده هم‌زمان در خانه و بیرون، ${a(39349528, "شلوار نخی راحتی دمپا ساده")} در رنگ‌های طوسی روشن و طوسی سیر و ${a(50436324, "شلوار اسلش تمام‌نخ جیب زیپ‌دار")} تنفس‌پذیری بالایی دارند؛ برای آقایان سایز بزرگ قدبلند ${a(70295080, "شلوار راحتی نخی ۳ جیب زیپ‌دار خشتک‌دار (3XL تا 5XL)")} با قد ۱۰۷ تا ۱۱۵ سانت و برای سایزهای L تا 2XL ${a(44438413, "شلوار راحتی نخ و پنبه سه جیب زیپ‌دار")} امنیت کامل گوشی و کلید را فراهم می‌کنند.</li>
<li><b>شلوار اسپان نخی (کم‌چروک و سریع‌خشک):</b> مدل‌هایی مثل ${a(36854712, "شلوار اسپان دمپا ساده")} و ${a(42728145, "شلوار اسلش اسپان سایز بزرگ")} برای شست‌وشوی هفتگی بسیار مقاوم‌اند، سریع خشک می‌شوند و برای خانه، ورزش و سفر اتو نمی‌خواهند.</li>
<li><b>شلوار پشمی نخی و داخل کرکی (زمستانی و زیرشلواری):</b> در سرمای دی‌ماه و بخش ${hubLink(ctx, "/c/pants/thermal/", "شلوار گرم زمستانی و زیرشلواری کرکی")}، ${a(70925545, "شلوار راحتی پیژامه‌ای پشمی نخی گرم")} (فرم آزاد، کمر ۳۴ تا ۶۰، فاق ۳۷ و قد ۱۰۵) برای خانه و زیرشلواری راحت، ${a(70923642, "شلوار زیر بافت کرکی زمستانی")} (بافت کشسان خشتک‌دار در ۳ رنگ با دمپای ۱۴ و قد ۱۱۰ سانت مخصوص زیر شلوار بیرون) و ${a(69808106, "شلوار گرم و ضخیم داخل کرکی طرح نایک")} (لایه فوتر ضخیم با تن‌خور کمی جمع و عرض ران ۲۷ سانت) گرمای بالایی ایجاد می‌کنند.</li>
</ul>
<h2>۲. راهنمای انتخاب سایز فری‌سایز، تک‌سایز کمرکشی و سایز بزرگ تا {MAX:pants}</h2>
<p>یک شلوار راحت خانگی خودتان را روی میز صاف بگذارید و قد (از لبه کش کمر تا دمپا) و پهنای کمر را بسنجید: در ${a(65850316, "پیژامه تترون فری‌سایز")} کش کمر برای سایز ۴۴ تا ۵۶ با قد ۱۰۵ سانتی‌متر، در ${a(70924612, "شلوار راحتی خشتک‌دار")} کمر ۳۴ تا ۵۸ و قد ۱۰۰، در ${a(70925545, "شلوار پشمی نخی")} کمر ۳۴ تا ۶۰ و قد ۱۰۵، در ${a(70923642, "شلوار زیر بافت کرکی")} کمر کشسانی ۴۴ تا ۶۸، ران ۲۲ تا ۴۰ و قد ۱۱۰ و در ${a(69808106, "شلوار داخل کرکی فری‌سایز")} کمر ۳۸ تا ۵۲ و فاق ۳۹ با قد ۱۰۸ سانتی‌متر است. در سایزهای حرفی هم ${a(70295080, "شلوار نخی ۳ جیب زیپ‌دار")} در 3XL تا 5XL (قد ۱۰۷ و ۱۱۵ سانت)، شلوار سه‌جیب L تا 2XL و ${a(54125344, "شلوار اسلش کتان کشی سایز بزرگ")} تا سایز <b>{MAX:pants}</b> عرضه می‌شوند. می‌توانید عدد قد و وزن خودتان را در <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> یا <a href="${ctx.BASE}/size/pants/">جدول سایز شلوار</a> بررسی کنید؛ برای پسران نوجوان هم در دسته <a href="${ctx.BASE}/c/kids/slash/">شلوار اسلش پسرانه</a> مدل‌های خانگی و روزمره مانند ${a(58203944, "شلوار راحتی نخی پسرانه")} و ${a(50020130, "شلوار اسلش کتان کشی نوجوان")} (سایز ۸۰ تا ۹۵) موجود است.</p>
<h2>۳. ست کردن در منزل و نکات شست‌وشوی بدون آسیب</h2>
<p>برای یک ست راحت خانگی در فصل خنک و پاییز، می‌توانید شلوار خانگی را کنار <a href="${ctx.BASE}/c/sweatshirt/long-sleeve/">بلوزهای آستین‌بلند نخی</a> یا مدل‌های آماده در بخش <a href="${ctx.BASE}/c/sweatshirt/set/">ست بلوز و شلوار مردانه</a> بپوشید. هنگام شست‌وشو، تمام شلوارهای داخل کرکی فوتر و نخی تیره را پشت‌ورو با آب سرد یا حداکثر ۳۰ درجه و شوینده ملایم بشویید و دور از خشک‌کن داغ در سایه پهن کنید؛ برای راهنمای جزئیات جنس پارچه‌ها <a href="${ctx.BASE}/guide/fabric-guide/">راهنمای شناخت پارچه</a>، برای مقایسه مدل‌های بیرون <a href="${ctx.BASE}/guide/slash-pants/">راهنمای شلوار اسلش</a> و برای اصول شست‌وشوی بدون آب‌رفت <a href="${ctx.BASE}/guide/how-to-wash-hoodie-dorce-tshirt/">راهنمای شست‌وشوی لباس مردانه</a> را ببینید.</p>`;
    },
  },
  {
    slug: "mens-winter-work-smart-casual-outfit",
    date: "2026-12-10",
    updated: "2026-12-10",
    seoTitle: "ست نیمه‌رسمی محیط کار و مهمانی زمستانی مردانه",
    title: "ست نیمه‌رسمی محیط کار و مهمانی زمستانی مردانه؛ پولوشرت کبریتی، بافت یقه اسکی و شلوار مازراتی دبل",
    desc: "راهنمای ست نیمه‌رسمی محیط کار و مهمانی زمستانی مردانه: پولوشرت کبریتی، بافت یقه اسکی، شلوار مازراتی و کتان راسته تا {MAX} با جدول سایز و قیمت تومان.",
    cats: ["polo", "sweat", "pants"],
    faq: [
      ["برای محیط کار و مهمانی زمستانی و کادوی روز پدر، بافت یقه اسکی بهتر است یا پولوشرت کبریتی؟", "اگر زیر کت تک یا کاپشن می‌پوشید و گرمای بیشتر کنار ظاهر یکدست می‌خواهید، بلوز بافت یقه اسکی ریزبافت (در ۵ رنگ و قد ۶۵ تا ۷۵) انتخاب دقیق‌تری است؛ اما در فضاهای اداری گرم‌تر و مهمانی خانوادگی، پولوشرت کبریتی یقه سفید یا پولوشرت آستین‌بلند پنبه لاکرا (XL تا 3XL) هم ظاهر رسمی‌تری می‌سازد و هم کادوی کم‌ریسک‌تری برای روز پدر (۲ دی ۱۴۰۵) است."],
      ["برای ست نیمه‌رسمی بین شلوار مازراتی دبل کمرکش و شلوار کتان کشی راسته تا {MAX:pants} کدام مناسب‌تر است؟", "شلوار اسلش مازراتی دبل کمرکش با ریزش صاف و مقاومت بالا در برابر چروک شدن برای پشت میز و مهمانی ظاهر نزدیک‌تری به شلوار پارچه‌ای دارد؛ در مقابل، شلوارهای کتان کشی راسته (مدل نایک در L تا 3XL و مدل کتان کشی راسته جدید تا 6XL) برای رفت‌وآمد روزانه، رانندگی و آقایان سایز بزرگ دوام سایش بیشتر و ایستایی مرتب روی کفش دارند."],
      ["با ست نیمه‌رسمی زمستانی چه کفشی بپوشیم و شماره ۴۱ تا ۴۵ را چطور انتخاب کنیم؟", "برای تکمیل این ست بدون رسمی‌زدگی خشک، کتانی اسپرت دوردوخت زیره PU مشکی یا سفید (سایز ۴۱ تا ۴۵) انتخاب کاربردی و سبکی است؛ اگر طول پایتان روی مرز دو شماره قرار دارد یا پنجه پهنی دارید، یک شماره بالاتر را از صفحه راهنمای سایز کفش انتخاب کنید."],
      ["چطور بدون متر، سایز دقیق ست نیمه‌رسمی را از L تا {MAX} برای کادوی روز پدر بگیریم؟", "در بخش پیشنهادگر ۱۰ ثانیه‌ای المارت کافی است قد و وزن حدودی را وارد کنید یا یک لباس و شلوار خوش‌اندازه را صاف روی میز بگذارید و عرض سینه، قد بالاتنه و کمر را با جدول سانتی‌متری صفحه هر محصول (از قد ۶۵ تا ۷۵ سانت در بافت یقه اسکی و L تا {MAX} در بالاتنه و شلوار) تطبیق دهید."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const pillIf = (route, label) => (isHubRouteLive(ctx, route) ? `<a class="qans-pill" href="${ctx.BASE}${route}">${label}</a>` : "");
      const linkIf = (route, label) => (isHubRouteLive(ctx, route) ? `<a href="${ctx.BASE}${route}">${label}</a>` : label);
      const pool = ctx.products.filter((x) => x.inStock && ["polo", "sweat", "pants", "shoes"].includes(x.cat));
      const minP = pool.length ? Math.min(...pool.map((x) => x.price)) : 0;
      const maxP = pool.length ? Math.max(...pool.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "mens-winter-work-smart-casual-outfit",
        head: "انتخاب سریع ست نیمه‌رسمی محیط کار، مهمانی زمستانی و کادوی روز پدر (۲ دی ۱۴۰۵)",
        body: `برای استایل نیمه‌رسمی زمستانی بدون شلختگی هودی، سه ترکیب امتحان‌شده داریم: ۱) ${a(68137613, "بلوز بافت یقه اسکی ۵ رنگ")} زیر کت یا کاپشن کنار ${a(68948864, "شلوار مازراتی دبل کمرکش")} (با ۳۰٪ تخفیف)، ۲) ${a(60467399, "پولوشرت کبریتی یقه سفید")} (۴۲٪ تخفیف) یا ${a(60192679, "پولوشرت آستین‌بلند ۶ رنگ")} با ${a(65848172, "شلوار کتان کشی راسته")} برای محیط کار، و ۳) ${a(60209573, "ست کامل بلوز و شلوار کبریتی")} یا ${a(68950017, "دورس دو نخ لاکرا سایز بزرگ تا {MAX:sweat}")} همراه ${a(70297648, "شلوار کتان کشی راسته تا {MAX:pants}")} و ${a(43999644, "کتانی دوردوخت زیره PU")}. مدل‌های این بخش از <b class="num">${fa(minP)}</b> تا <b class="num">${fa(maxP)}</b> تومان با ارسال روز اول از بازار تبریز آماده سفارش‌اند.`,
        pills: [
          `<a class="qans-pill" href="#smart-casual-guide-compare">جدول مقایسه ۱۰ مدل ست ↓</a>`,
          pillIf("/c/sweatshirt/knit/", "بلوز بافت و کبریتی"),
          pillIf("/c/sweatshirt/set/", "ست بلوز و شلوار"),
          pillIf("/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"),
          pillIf("/c/polo/gray/", "پولوشرت طوسی"),
          pillIf("/c/pants/straight/", "شلوار راسته و دمپا ساده"),
          `<a class="qans-pill" href="${ctx.BASE}/size/l/">سایز L</a>`,
          pillIf("/size/shoes/43/", "کفش سایز ۴۳"),
          `<a class="qans-pill" href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای هدیه</a>`,
        ].filter(Boolean).join(""),
        share: `راهنمای ست نیمه‌رسمی محیط کار و مهمانی زمستانی مردانه المارت (پولوشرت کبریتی، بافت یقه اسکی و شلوار مازراتی دبل تا {MAX} از ${fa(minP)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "smart-casual-guide-compare",
        heading: "جدول مقایسه مدل‌های موجود ست نیمه‌رسمی محیط کار، مهمانی و کادوی روز پدر",
        col2: "جنس پارچه و جایگاه در ست",
        specs: [
          [68137613, "زیر کت و کاپشن · محیط کار و مهمانی", "ریزبافت ضخیم و کشی · یقه اسکی ۵ سانتی در ۵ رنگ"],
          [60467399, "بالاتنه نیمه‌رسمی ترند و کادویی", "بافت کبریتی یقه سفید · ایستایی مرتب بدون نیاز به اتوی سنگین"],
          [60192679, "محل کار، دانشگاه و جلسات روزمره", "پنبه لاکرا آستین‌بلند · یقه‌دار خوش‌فرم در ۶ رنگ"],
          [60209573, "ست کامل مهمانی و کادوی روز پدر", "ست بلوز دو دکمه یقه‌دار و شلوار هماهنگ کبریتی"],
          [68948864, "شلوار نیمه‌رسمی کم‌چروک محل کار", "مازراتی دبل خوش‌ریزش · کمرکش بنددار تا 3XL"],
          [65848172, "شلوار کتان روزمره و محیط کار", "کتان کشی قواره راسته · دوخت تمیز و راحت در نشستن"],
          [70297648, "شلوار کتان راسته سایز بزرگ محل کار", "کتان کشی راسته دمپا آزاد · کمرکش بنددار در ۳ رنگ"],
          [70301643, "شلوار کتان راسته سایز بزرگ غیررسمی", "کتان کشی متراکم سبز زیتونی · فاق بلند و جیب پشت زیپ‌دار"],
          [68950017, "بالاتنه آراسته سایز بزرگ زمستانی", "دورس دو نخ لاکرا ساده · قواره آزاد سینه ۶۱ و ۶۵ سانت"],
          [43999644, "کفش تکمیل‌کننده ست نیمه‌رسمی", "اسپرت دوردوخت رویه خارجی و زیره PU سبک (۴۱ تا ۴۵)"],
        ],
      });
      return `<p>در روزهای سرد آذر و دی، بین کت‌وشلوار رسمی و تیپ کاملاً اسپرت با هودی کلاه‌دار، یک خط میانی بسیار پرکاربرد وجود دارد: <b>استایل اسمارت کژوال (نیمه‌رسمی) مردانه</b>. این ترکیب برای محیط کار بدون یونیفرم، جلسات، مهمانی شب یلدا، دیدوبازدید و انتخاب کادوی روز مرد و روز پدر (چهارشنبه ۲ دی ۱۴۰۵) هم آراسته دیده می‌شود و هم در طول روز راحتی شلوار کمرکش و پارچه‌های کشسان را دارد.</p>
${qBox}
${compareTbl}
<h2>۱. انتخاب بالاتنه: بافت یقه اسکی، پولوشرت کبریتی یا آستین‌بلند یقه‌دار؟</h2>
<ul>
<li><b>زیر کت تک، پالتو یا کاپشن در سرمای بیرون:</b> ${a(68137613, "بلوز بافت یقه اسکی مردانه")} با ریزبافت متراکم، یقه ۵ سانتی و مقاومت در برابر پرزدهی، گردن را گرم نگه می‌دارد و در ۵ رنگ خنثی (سرمه‌ای، زیتونی دودی، گرافیتی، بژ شنی و آبی سیج) جایگزین شیک پیراهن و کراوات است.</li>
<li><b>فضای اداری گرم‌تر، دورهمی و کادوی روز پدر:</b> ${a(60467399, "پولوشرت کبریتی یقه سفید")} با بافت خط‌دار برجسته و تخفیف واقعی، و ${a(60192679, "پولوشرت آستین‌بلند پنبه لاکرا")} در ۶ رنگ (بخش ${linkIf("/c/polo/collar/", "تیشرت یقه‌دار مردانه")}) ظاهری آراسته‌تر از تیشرت معمولی دارند و برای ست لایه‌ای زیر ژاکت یا به تنهایی عالی‌اند؛ اگر بافت ساده زیر لباس می‌خواهید ${a(60211729, "بلوز آستین‌بلند پنبه ۲۸ ساده")} هم گزینه سبکی است.</li>
<li><b>ست آماده یکدست و سایز بزرگ (تا {MAX:sweat}):</b> اگر نمی‌خواهید بالا و پایین را جدا ست کنید، ${a(60209573, "ست بلوز و شلوار یقه‌دار کبریتی")} دو تکه هماهنگ می‌سازد؛ و برای آقایان درشت‌اندام در سایز 4XL و 5XL، ${a(68950017, "بلوز دورس دو نخ لاکرا سایز بزرگ")} با سطح صاف و دوخت صنعتی کنار شلوار راسته تیپ بسیار تمیزی می‌سازد. جزئیات تفاوت بافت‌ها در <a href="${ctx.BASE}/guide/turtleneck-selanik-vs-dorce-men/">مقایسه بافت یقه اسکی، سلانیک و دورس دو نخ لاکرا</a> آمده است.</li>
</ul>
<h2>۲. شلوار و کفش مکمل بدون جمع‌شدن دمپا</h2>
<p>مهم‌ترین نکته برای حفظ ظاهر نیمه‌رسمی، <b>دمپای راسته و آزاد شلوار روی کفش</b> است تا پاچه شلوار مثل اسلش‌های کشی خیلی اسپرت دیده نشود. در بخش ${linkIf("/c/pants/straight/", "شلوار راسته و دمپا ساده مردانه")} و ${linkIf("/c/pants/katan/", "شلوار کتان مردانه")} سه گزینه اصلی دارید: ${a(68948864, "شلوار اسلش مازراتی دبل کمرکش")} (سنگین، کم‌چروک و مناسب میز کار و مهمانی تا 3XL)، ${a(65848172, "شلوار اسلش کتان کشی راسته نایک")} (قواره L تا 3XL) و دو مدل سایز بزرگ تازه اضافه‌شده با دمپای راسته و کمرکش بنددار یعنی ${a(70297648, "شلوار کتان کشی راسته سایز بزرگ")} تا {MAX:pants} در ۳ رنگ (طوسی، یشمی و سدری) و ${a(70301643, "شلوار اسلش کتان کشی سبز زیتونی")} (3XL تا 5XL). برای تحلیل کامل جنس این شلوارها <a href="${ctx.BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه مازراتی دبل، کتان کشی و اسلش اسپان</a> را ببینید. در پایان، ست خود را با ${a(43999644, "کفش اسپرت دوردوخت زیره PU")} یا ${a(55720135, "کفش اسپرت سه‌خط دوردوخت")} تکمیل کنید و جدول طول پا را در <a href="${ctx.BASE}/guide/mens-shoe-size-guide/">راهنمای سایز کفش مردانه</a> چک کنید.</p>
<h2>۳. تطبیق رنگ، سایزبندی تا {MAX} و خرید هدیه بدون خطا</h2>
<p>برای محیط کار و مهمانی زمستانی، ترکیب رنگ‌های آرام همیشه برنده‌اند: بالاتنه سرمه‌ای، بژ، کرمی یا ${linkIf("/c/polo/gray/", "پولوشرت طوسی")} کنار شلوار مشکی، طوسی یا سبز زیتونی بیشترین هماهنگی را دارد. قبل از ثبت سفارش، اندازه‌های سانتی‌متری زیر انتخاب سایز هر مدل را با یک لباس راحت خودتان بسنجید یا از <a href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی شب یلدا و روز پدر</a> و <a href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای هدیه</a> کمک بگیرید. همچنین اگر ساکن تبریز هستید یا خرید حضوری می‌خواهید، می‌توانید همه مدل‌ها را در <a href="${ctx.BASE}/tabriz-bazaar/">حجره بازار سرپوشیده تبریز</a> و بخش <a href="${ctx.BASE}/big-size/tabriz/">لباس سایز بزرگ در تبریز</a> ببینید و برای سایر شهرها با ارسال روز اول کاری سفارش بدهید.</p>`;
    },
  },
  {
    slug: "father-son-teen-winter-outfit-guide",
    date: "2026-12-10",
    updated: "2026-12-10",
    seoTitle: "ست زمستانی نوجوان و پدر و پسر | سایز ۶۰ تا {MAX}",
    title: "ست لباس زمستانی نوجوان و ست پدر و پسری؛ تطبیق سایز عددی ۶۰ تا ۹۵ با سایز L تا {MAX} بزرگسال",
    desc: "راهنمای ست لباس زمستانی نوجوان و ست پدر و پسری: جدول تطبیق سایز عددی ۶۰ تا ۹۵ با سایز L تا {MAX} بزرگسال، مقایسه دورس، هودی و اسلش به سانتی‌متر و قیمت تومان.",
    cats: ["kids", "sweat", "pants"],
    faq: [
      ["سایزهای عددی ۶۰، ۶۵ و ۷۵ تا ۹۵ در پوشاک پسرانه و نوجوان المارت به چه معناست؟", "اعداد ۶۰ تا ۹۵ بیانگر قد لباس یا قد شلوار روی میز صاف به سانتی‌متر هستند و فقط بر اساس سن کودک انتخاب نمی‌شوند؛ برای مثال در دورس حوله‌ای پسرانه، سایز ۶۰ قد ۶۰ و عرض سینه ۴۴ سانت و سایز ۶۵ قد ۶۴ و عرض سینه ۴۶ سانت دارد، و در شلوارهای پسرانه سایز ۷۵ تا ۹۵ معادل قد شلوار ۷۵ تا ۹۵ سانتی‌متر است."],
      ["از چه قد و وزنی نوجوان باید به جای سایز ۹۵ پسرانه، سایز L بزرگسال را انتخاب کند؟", "وقتی قد نوجوان به حدود ۱۶۵ تا ۱۷۵ سانتی‌متر، وزنش به حدود ۶۶ تا ۷۵ کیلوگرم و قد شلوار موردنیازش به حدود ۱۰۰ سانتی‌متر می‌رسد، شلوار ۹۵ کوتاه می‌شود و باید سراغ سایز L بزرگسال (عرض سینه تیشرت حدود ۵۰ و قد شلوار ۱۰۰ سانتی‌متر) و کفش اسپرت از سایز ۴۱ (طول پای ۲۵٫۵ سانتی‌متر) بروید."],
      ["چطور ست لباس زمستانی پدر و پسری یا یلدایی را بدون چاپ یکسان هماهنگ کنیم؟", "به‌جای لباس‌های با چاپ کاملاً یک‌شکل، یک طیف رنگ یا بافت مشترک مثل یشمی/سبز، طوسی یا مشکی را بین دورس حوله‌ای داخل کرکی و اسلش پسرانه با سویشرت تمام‌زیپ داخل کرکی، هودی سه‌نخ باکسی، هودی دو نخ ضخیم یا دورس لاکرا سایز بزرگ تا {MAX:sweat} پدر هماهنگ کنید."],
      ["روش شست‌وشوی دورس داخل کرکی و شلوارهای کتان پسرانه و زمان ارسال از تبریز چگونه است؟", "دورس حوله‌ای داخل کرکی و شلوار کتان کشی یا نیم‌بگ پنبه‌ای را پشت‌ورو با آب سرد حداکثر ۳۰ درجه بشویید و بدون خشک‌کن داغ روی سطح صاف خشک کنید؛ سفارش‌ها از روز اول کاری از بازار سرپوشیده تبریز با پست به سراسر ایران و پیک فوری در تبریز ارسال می‌شوند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const pillIf = (route, label) => (isHubRouteLive(ctx, route) ? `<a class="qans-pill" href="${ctx.BASE}${route}">${label}</a>` : "");
      const linkIf = (route, label) => (isHubRouteLive(ctx, route) ? `<a href="${ctx.BASE}${route}">${label}</a>` : label);
      const kidsPool = ctx.products.filter((x) => x.inStock && x.cat === "kids");
      const adultPool = ctx.products.filter((x) => x.inStock && ["sweat", "pants"].includes(x.cat));
      const allPool = [...kidsPool, ...adultPool];
      const minK = kidsPool.length ? Math.min(...kidsPool.map((x) => x.price)) : 0;
      const minAll = allPool.length ? Math.min(...allPool.map((x) => x.price)) : 0;
      const maxAll = allPool.length ? Math.max(...allPool.map((x) => x.price)) : 0;
      const qBox = guideQans(ctx, {
        slug: "father-son-teen-winter-outfit-guide",
        head: "چطور سایز عددی ۶۰ تا ۹۵ نوجوان را با سایز L تا {MAX} بزرگسال ست و تطبیق دهیم؟",
        body: `در پوشاک پسرانه اعداد <b>۶۰ تا ۹۵</b> برابر با <b>قد لباس یا قد شلوار به سانتی‌متر</b> هستند (مثلاً ${a(64346408, "دورس حوله‌ای داخل کرکی")} در قد ۶۰ و ۶۴ سانت و شلوارهای ${a(50020130, "بغل‌نوار کتان کشی")}، ${a(58203280, "نیم‌بگ پنبه‌ای")}، ${a(58203944, "راحتی نخی")} و ${a(36616537, "اسلش کتان ۸۰ و ۹۰")} در قد ۷۵ تا ۹۵ سانت). از <b>قد ۱۶۵ سانت و وزن ۶۶ کیلو به بالا</b> (قد شلوار ۱۰۰ سانت)، زمان انتقال به <b>سایز L بزرگسال</b> و کنار هم چیدن ست پدر و پسری با ${a(60937967, "سویشرت تمام‌زیپ پرفروش هفته")}، ${a(65851800, "هودی سه‌نخ باکسی ۳۵٪ تخفیف")}، ${a(58897534, "هودی دورس دو نخ")} و ${a(68950017, "دورس سایز بزرگ تا {MAX:sweat}")} می‌رسد. هم‌اکنون <b>${fa(kidsPool.length)} مدل نوجوان</b>${minK ? ` از <b class="num">${fa(minK)}</b> تومان` : ""} و مجموعاً <b>${fa(allPool.length)} مدل</b> هماهنگ تا <b class="num">${fa(maxAll)}</b> تومان آماده ارسال است.`,
        pills: [
          `<a class="qans-pill" href="#father-son-teen-compare">جدول مقایسه ۱۰ مدل ↓</a>`,
          `<a class="qans-pill" href="#teen-adult-size-map">جدول تطبیق ۶۰ تا L ↓</a>`,
          pillIf("/c/kids/under-1500k/", "پسرانه زیر ۱٫۵ میلیون"),
          pillIf("/c/kids/slash/", "شلوار اسلش پسرانه"),
          `<a class="qans-pill" href="${ctx.BASE}/size/l/">سایز L بزرگسال</a>`,
          pillIf("/c/sweatshirt/zip/", "سویشرت زیپ‌دار"),
          pillIf("/c/sweatshirt/green/", "هودی سبز"),
          pillIf("/size/shoes/41/", "کفش سایز ۴۱"),
          pillIf("/size/shoes/43/", "کفش سایز ۴۳"),
        ].filter(Boolean).join(""),
        share: `راهنمای ست زمستانی نوجوان و ست پدر و پسری المارت (تطبیق سایز عددی ۶۰ تا ۹۵ با L تا {MAX} بزرگسال${minAll ? ` از ${fa(minAll)} تومان` : ""}):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "father-son-teen-compare",
        heading: "جدول مقایسه مدل‌های موجود زمستانی نوجوان و ست پدر و پسری",
        col2: "رده سنی، جنس و نقش در ست",
        specs: [
          [64346408, "بالاتنه زمستانی نوجوان (سایز ۶۰ و ۶۵)", "دورس حوله‌ای داخل کرکی · یقه کشباف، سه رنگ (۴۵٪ تخفیف)"],
          [50020130, "شلوار مدرسه و بیرون نوجوان (۸۰ تا ۹۵)", "کتان کشی بغل‌نوار · کمر کشی و مقاوم"],
          [58203280, "شلوار آزاد نوجوان و دخترانه (۷۵ تا ۹۵)", "تمام پنبه نرم · قواره نیم‌بگ"],
          [58203944, "شلوار راحتی خانگی نوجوان (۸۰ تا ۹۵)", "نخی سبک و تنفس‌پذیر"],
          [36616537, "شلوار کتان اقتصادی پسرانه (۸۰ و ۹۰)", "کتان بغل‌نوار روزمره"],
          [60937967, "ست پدر (پرفروش هفته · یلدا و روز پدر)", "سویشرت کلاه‌دار تمام‌زیپ داخل کرکی · دو رنگ"],
          [65851800, "ست پدر یا نوجوان قدبلند (۳۵٪ تخفیف)", "هودی سه‌نخ باکسی نایک داخل کرکی · دو نواری"],
          [58897534, "ست پدر (XL تا 3XL · رنگ یشمی و سبز)", "هودی دورس دو نخ ضخیم · جیب کانگورویی"],
          [68950017, "ست پدر درشت‌اندام (4XL و 5XL)", "دورس دو نخ لاکرا · عرض سینه ۶۱ تا ۶۵ سانت"],
          [43999644, "کفش اسپرت مشترک نوجوان و پدر (۴۱ تا ۴۵)", "دوردوخت صنعتی زیره PU سبک · طول پا ۲۵٫۵ تا ۲۸٫۹"],
        ],
      });
      const teenMapRows = [
        ["۶۰", "دورس حوله‌ای پسرانه", "۶۰ سانت (سینه ۴۴ · آستین ۵۵ · سرشانه ۳۹)", "قد تقریبی ۱۳۵ تا ۱۴۸ سانت", "— (جایگزین بزرگسال ندارد)"],
        ["۶۵", "دورس حوله‌ای پسرانه", "۶۴ سانت (سینه ۴۶ · آستین ۵۶ · سرشانه ۴۱)", "قد تقریبی ۱۴۸ تا ۱۶۰ سانت", "در صورت قد بالای ۱۶۳ ← L بزرگسال (سینه ~۵۰)"],
        ["۷۵", "شلوار نیم‌بگ تمام‌پنبه", "۷۵ سانت (عرض ران ۲۴ · دمپا ۲۷)", "مناسب کودک و پیش‌نوجوان", "—"],
        ["۸۰ و ۸۵", "شلوار اسلش و راحتی پسرانه", "۸۰ و ۸۵ سانت (کمر ۳۰ تا ۴۵ در کتان کشی)", "میان‌قد دوره ابتدایی/متوسطه اول", "—"],
        ["۹۰ و ۹۵", "شلوار اسلش و راحتی پسرانه", "۹۰ و ۹۵ سانت (ران تا ۵۶ در کتان کشی)", "نوجوان تا قد حدود ۱۶۵ سانت و زیر ۶۵ کیلو", "مرز انتقال ← از قد ۱۶۵ به سایز L بزرگسال بروید"],
        ["L بزرگسال", "تیشرت، هودی، دورس و شلوار مردانه", "بالاتنه ۷۲ سانت (سینه ~۵۰) · شلوار ۱۰۰ سانت", "نوجوان قدبلند و پدران ۱۶۵–۱۷۵ سانت (۶۶–۷۵ کیلو)", "پایه ورود به سایزهای L تا {MAX} بزرگسال"],
        ["کفش ۴۱ تا ۴۵", "کتانی اسپرت دوردوخت زیره PU", "طول پا ۲۵٫۵ سانت (۴۱) تا ۲۸٫۹ سانت (۴۵)", "نوجوان با پای بالای ۲۵ سانت تا بزرگسال", "شروع شماره مشترک در صفحه سایز ۴۱ تا ۴۵"],
      ];
      return `<p>بسیاری از خانواده‌ها هنگام خرید لباس گرم برای پسران نوجوان یا بستن <b>ست پدر و پسری</b> برای عکاسی شب یلدا (۳۰ آذر) و کادوی روز پدر (۲ دی ۱۴۰۵) با یک پرسش مشترک روبه‌رو می‌شوند: <b>سایزهای عددی ۶۰ تا ۹۵ چطور به سانتی‌متر ترجمه می‌شوند و از چه سنی یا قدی باید سراغ سایز L بزرگسال رفت؟</b> در این راهنما دقیقاً بر پایه جدول اندازه‌گیری واقعی غرفه المارت، این مرز را مشخص کرده‌ایم.</p>
${qBox}
<h2 id="teen-adult-size-map">۱. جدول تطبیق سایز عددی ۶۰ تا ۹۵ نوجوان با سایز L بزرگسال و کفش ۴۱ تا ۴۵</h2>
<p>در پوشاک نوجوان المارت، عدد سایز نشان‌دهنده قد لباس یا قد شلوار به سانتی‌متر روی سطح صاف است، نه سن. وقتی قد شلوار از <b>۹۵ سانتی‌متر</b> عبور می‌کند و به <b>۱۰۰ سانتی‌متر</b> می‌رسد، مدل‌های بزرگسال در <a href="${ctx.BASE}/size/l/">سایز L</a> جایگزین طبیعی لباس نوجوان می‌شوند:</p>
<div class="tbl-scroll"><table><thead><tr><th>سایز روی برچسب</th><th>نوع لباس</th><th>ابعاد ثبت‌شده روی میز (سانت)</th><th>محدوده قد و اندام</th><th>مرز انتقال به بزرگسال</th></tr></thead><tbody>${teenMapRows.map((r) => `<tr><td style="font-weight:800">${r[0]}</td><td style="text-align:start;white-space:normal">${r[1]}</td><td class="num" style="text-align:start;white-space:normal">${r[2]}</td><td style="text-align:start;white-space:normal">${r[3]}</td><td style="text-align:start;white-space:normal">${r[4]}</td></tr>`).join("")}</tbody></table></div>
<p>اگر قد فرزندتان به حدود ۱۶۵ تا ۱۷۵ سانتی‌متر و وزنش به ۶۶ تا ۷۵ کیلوگرم رسیده است، برای شلوارهای کمرکش قد ۱۰۰ سانت مثل ${linkIf("/c/pants/black/", "شلوار مشکی مردانه")}، ${linkIf("/c/pants/cuffed/", "شلوار اسلش مچ‌دار و جاگر")}، ${a(65848769, "اسلش کتان کشی جیب پشت زیپ‌دار")}، ${a(42719795, "اسلش پنبه درجه یک جیب زیپ‌دار")}، ${a(68406079, "شلوار بگ بافت بیسکویتی L و XL")} یا <a href="${ctx.BASE}/size/l/">مدل‌های سایز L</a> را بررسی کنید و برای بالاتنه‌های نخی زیر هودی سراغ <a href="${ctx.BASE}/size/tshirt/">جدول سایز تیشرت</a> و ${linkIf("/c/tshirt/cotton/", "تیشرت نخ پنبه")} بروید. در کفش نیز از طول پای ۲۵٫۵ سانتی‌متر می‌توانید از ${linkIf("/size/shoes/41/", "کفش اسپرت سایز ۴۱")} تا ${linkIf("/size/shoes/43/", "سایز ۴۳")} و ۴۵ برای هر دو عضو خانواده استفاده کنید (<a href="${ctx.BASE}/size/shoes/">جدول کامل طول پا</a>).</p>
${compareTbl}
<h2>۲. سه ترکیب آماده ست زمستانی نوجوان و پدر و پسری (یلدا و دی‌ماه)</h2>
<ul>
<li><b>ست گرم روزمره و یلدایی (طیف یشمی، سبز و مشکی):</b> برای پسر نوجوان ${a(64346408, "دورس حوله‌ای داخل کرکی")} (در سایز ۶۰ و ۶۵ و ۴۵٪ تخفیف) به همراه ${a(50020130, "شلوار اسلش بغل‌نوار کتان کشی")}؛ و برای پدر ${a(58897534, "هودی دورس دو نخ ضخیم")} یا مدل‌های ${linkIf("/c/sweatshirt/green/", "هودی و دورس سبز")}، یا اگر پدر سایز بزرگ می‌پوشد ${a(68950017, "بلوز دورس دو نخ لاکرا سایز بزرگ تا {MAX:sweat}")} که بدون شلوغی، هارمونی رنگی شیکی برای عکس‌های خانوادگی می‌سازد.</li>
<li><b>ست اسپرت و خیابانی (باکسی و نیم‌بگ):</b> اگر نوجوان استایل آزاد دوست دارد، ${a(58203280, "شلوار اسلش نیم‌بگ تمام‌پنبه")} (۷۵ تا ۹۵) و برای بیرون ${a(36616537, "اسلش کتان بغل‌نوار ۸۰ و ۹۰")} با رنگ پایه مشکی یا طوسی، در کنار ${a(65851800, "هودی سه‌نخ باکسی دو نواری نایک")} (۳۵٪ تخفیف، فرم سرشانه افتاده برای پدر یا نوجوان قدبلند) و ${a(43999644, "کفش اسپرت دوردوخت زیره PU")} یا ${a(55720135, "کفش اسپرت سه‌خط دوردوخت (۴۱ تا ۴۵)")} ست امروزی و مرتبی می‌سازد.</li>
<li><b>ست اقتصادی رفت‌وآمد و خانه:</b> در بخش <a href="${ctx.BASE}/c/kids/">پوشاک پسرانه</a> و ${linkIf("/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون تومان")}، ترکیب ${a(58203944, "شلوار راحتی نخی سبک")} برای خانه و ${a(60937967, "سویشرت کلاه‌دار تمام‌زیپ داخل کرکی")} (پرفروش هفته، قابل ست با سایر مدل‌های ${linkIf("/c/sweatshirt/zip/", "سویشرت زیپ‌دار")} یا رنگ‌های روشن ${linkIf("/c/sweatshirt/orange/", "پرتقالی و گرم")}) برای پدر، پوششی کاربردی برای تمام زمستان فراهم می‌کند.</li>
</ul>
<h2>۳. نکات انتخاب سایز بدون پرو، شست‌وشو و ارسال از بازار تبریز</h2>
<p>پیش از سفارش، یک دورس و شلوار راحت فرزندتان و خودتان را صاف روی میز بگذارید و قد (از لبه کش کمر تا دمپا و از سرشانه تا لبه پایین) و عرض سینه را با متر اندازه بگیرید و در صفحه هر محصول، جدول اندازه سانتی‌متری یا <a href="${ctx.BASE}/size-guide/">سایزیاب آنلاین المارت</a> را بررسی کنید. تمام مدل‌های داخل کرکی و کتان کشی را پشت‌ورو با آب سرد حداکثر ۳۰ درجه بشویید و دور از خشک‌کن داغ در سایه پهن کنید تا سرآستین کشباف و نرمی کرک داخلی حفظ شود. سفارش‌های ثبت‌شده از روز اول کاری از <a href="${ctx.BASE}/tabriz-bazaar/">حجره المارت در بازار سرپوشیده تبریز</a> به سراسر ایران پست می‌شوند و در تبریز امکان ارسال با پیک فوری نیز وجود دارد؛ همچنین می‌توانید برای جزئیات مدل‌های کودک و هدیه <a href="${ctx.BASE}/guide/boys-pants-guide/">راهنمای خرید شلوار پسرانه</a>، <a href="${ctx.BASE}/guide/yalda-outfit-men/">راهنمای لباس شب یلدا</a> و <a href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی روز پدر</a> را ببینید.</p>`;
    },
  },
  {
    slug: "tall-men-long-pants-size-guide",
    date: "2026-12-13",
    updated: "2026-12-13",
    seoTitle: "راهنمای شلوار قد بلند مردانه (قد ۱۰۷ تا ۱۱۵ سانت)",
    title: "راهنمای خرید شلوار قد بلند و فاق‌بلند مردانه (قد ۱۰۷ تا ۱۱۵ سانت تا سایز {MAX:pants})",
    desc: "راهنمای انتخاب شلوار قد بلند و فاق‌بلند مردانه (قد ۱۰۷ تا ۱۱۵ و فاق تا ۳۹ سانت) برای قد ۱۸۰ تا ۱۹۵+ سانت؛ مقایسه مدل‌ها تا {MAX:pants} از ۹۹۰٬۰۰۰ تومان.",
    cats: ["pants", "tshirt", "sweat"],
    faq: [
      ["برای قد ۱۸۵ تا ۱۹۵ سانتی‌متر قد بیرونی شلوار مردانه باید چند سانت باشد؟", "بیشتر اسلش‌های معمول بازار روی قد ۹۸ تا ۱۰۰ سانت متوقف می‌شوند و برای آقایان قدبلند بالای قوزک می‌ایستند؛ برای قد ۱۸۰ تا ۱۸۵ سانت شلوار با قد بیرونی ۱۰۵ تا ۱۰۷ سانت، برای قد ۱۸۵ تا ۱۹۲ سانت قد ۱۰۸ تا ۱۱۰ سانت و برای قد ۱۹۲ سانت به بالا شلوار قد ۱۱۰ تا ۱۱۵ سانتی‌متر همراه با فاق ۳۵ تا ۳۹ سانت انتخاب استاندارد است."],
      ["برای آقایان قدبلند شلوار دمپا راسته مناسب‌تر است یا دمپا کش؟", "شلوار دمپا راسته و ساده به خاطر نداشتن کش در مچ، مستقیم روی زبانه کفش قرار می‌گیرد و هنگام نشستن روی صندلی یا رانندگی به سمت ساق جمع نمی‌شود؛ اگر برای پیاده‌روی و باشگاه مدل دمپا کش می‌پسندید، حدود ۲ تا ۳ سانت قد بلندتر (مثلاً قد ۱۱۰ به جای ۱۰۷ سانت) بردارید تا پاچه بالای قوزک نایستد."],
      ["آقایان قدبلند با اندام متوسط یا لاغر (سایز L تا 2XL) کدام شلوار قد ۱۱۰ و ۱۱۵ سانت را انتخاب کنند؟", "برای رسیدن به قد بلند نیازی به خرید سایزهای خیلی گشاد نیست؛ شلوار راحتی نخ و پنبه سه جیب زیپ‌دار (کد ۴۴۴۳۸۴۱۳) در سایزهای L تا 2XL با سه قد ۱۰۵، ۱۱۰ و ۱۱۵ سانت، اسلش پنبه درجه یک جیب زیپ‌دار (کد ۴۲۷۱۹۷۹۵) در دو قد ۱۰۰ و ۱۱۰ سانت و شلوار گرم داخل کرکی فری‌سایز (کد ۶۹۸۰۸۱۰۶) با قد ۱۰۸ و فاق ۳۹ سانت بدون گشادی اضافی کمر عرضه می‌شوند."],
      ["برای هماهنگی بالاتنه با شلوار قد بلند در سایزهای بزرگ تا {MAX:pants} به چه اندازه‌هایی دقت کنیم؟", "در شلوارهای سایز بزرگ 3XL تا {MAX:pants} علاوه بر قد ۱۰۷ تا ۱۱۵ سانت، فاق ۳۵ تا ۳۷ سانت و برش خشتک‌دار جلوی کشیدگی پارچه را می‌گیرد؛ در بالاتنه نیز تیشرت نخ پنبه 4XL و 5XL با قد ۸۱ و ۸۴ سانت و بلوز دورس دو نخ لاکرا 4XL و 5XL با قد ۸۰ و ۸۵ و آستین ۶۹ و ۷۱ سانت پوشش کاملی روی کمر ایجاد می‌کنند."],
    ],
    html: (ctx) => {
      const p = (id) => ctx.products.find((x) => x.id === id && x.inStock);
      const a = (id, t) => (p(id) ? `<a href="${pUrl(ctx, p(id))}">${t}</a>` : t);
      const aPrice = (id, t) => {
        const x = p(id);
        if (!x) return t;
        const dp = discountPct(x);
        return `<a href="${pUrl(ctx, x)}">${t}</a> (<span class="num">${fa(x.price)}</span> تومان${dp ? ` با ${fa(dp)}٪ تخفیف` : ""})`;
      };
      const pillIf = (route, label) => (isHubRouteLive(ctx, route) ? `<a class="qans-pill" href="${ctx.BASE}${route}">${label}</a>` : "");
      const tallPantsIds = [70295080, 70301643, 50425812, 50436324, 68948864, 69808106, 42719795, 44438413];
      const tallList = tallPantsIds.map(p).filter(Boolean);
      const minTallP = tallList.length ? Math.min(...tallList.map((x) => x.price)) : 990000;
      const maxTallP = tallList.length ? Math.max(...tallList.map((x) => x.price)) : 2030000;
      const tallSpecs = [
        [70295080, "قد ۱۱۵ سانت واقعی در 4XL و 5XL (۱۰۷ در 3XL)", "نخی لطیف خشتک‌دار ۳ جیب زیپ‌دار · فاق ۳۵ تا ۳۷ و ران ۳۶ تا ۴۰"],
        [70301643, "بیرون‌پوش راسته قد ۱۰۵ تا ۱۱۰ (3XL تا 5XL)", "کتان کشی سبز زیتونی کمرکش پهن · فاق ۳۶ تا ۳۷ و دمپا ۲۰ تا ۲۲"],
        [50425812, "اسپرت کشیده قد ۱۰۸ تا ۱۱۰ (2XL تا 4XL)", "کتان کشی بغل‌نوار کنفی · فاق ۳۰ تا ۳۵ و کمر کشسانی ۳۸ تا ۶۰"],
        [50436324, "سبک سفر و پیاده‌روی (قد ۱۰۵ در 2XL و ۱۱۰ در 3XL–4XL)", "تمام‌نخ لخت و تنفس‌پذیر · کمرکش بنددار و جیب زیپ‌دار"],
        [68948864, "نیمه‌رسمی کم‌چروک (قد ۱۰۰ تا ۱۱۰ در L تا 3XL)", "مازراتی دبل کمرکش · فاق ۳۳ تا ۳۶ و عرض ران ۳۰ تا ۳۵ سانت"],
        [69808106, "زمستانی فاق‌بلند (قد ۱۰۸ و فاق ۳۹ سانت)", "فوتر ضخیم داخل کرکی فری‌سایز · کمر ۳۸ تا ۵۲ سانت"],
        [42719795, "اقتصادی دو قدی (سایزبندی قد ۱۰۰ و ۱۱۰ سانت)", "پنبه درجه یک ضدحساسیت · جیب زیپ‌دار مناسب پیاده‌روی"],
        [44438413, "قواره L تا 2XL در سه قد ۱۰۵، ۱۱۰ و ۱۱۵ سانت", "نخ و پنبه دمپا ساده · سه جیب زیپ‌دار و کمرکش بنددار"],
      ];
      const liveTallCount = tallSpecs.filter(([id]) => p(id)).length;
      const qBox = guideQans(ctx, {
        slug: "tall-men-long-pants-size-guide",
        head: "فرمول سریع انتخاب قد شلوار (۱۰۷ تا ۱۱۵ سانت) و فاق مناسب آقایان قدبلند تا {MAX:pants}",
        body: `برای قد <b>۱۸۰ تا ۱۸۵ سانت</b> شلوار قد <b>۱۰۵ تا ۱۰۷ سانت</b>، برای قد <b>۱۸۵ تا ۱۹۲ سانت</b> شلوار قد <b>۱۰۸ تا ۱۱۰ سانت</b> و برای قد <b>۱۹۲ سانت به بالا</b> مدل‌های قد <b>۱۱۰ تا ۱۱۵ سانت</b> همراه فاق ۳۵ تا ۳۹ سانت انتخاب دقیق‌تری هستند. در المارت هم مدل‌های تخصصی قدبلند سایز بزرگ مثل ${a(70295080, "شلوار نخی ۳ جیب زیپ‌دار قد ۱۰۷ و ۱۱۵")} و ${a(70301643, "اسلش کتان راسته سبز زیتونی قد ۱۰۵ تا ۱۱۰")} و هم مدل‌های اندام متوسط مثل ${a(44438413, "راحتی نخ و پنبه L تا 2XL در سه قد ۱۰۵ تا ۱۱۵")} و ${a(42719795, "اسلش پنبه جیب زیپ‌دار قد ۱۰۰ و ۱۱۰")} از <b class="num">${fa(minTallP)}</b> تا <b class="num">${fa(maxTallP)}</b> تومان آماده ارسال از بازار تبریزند.`,
        pills: [
          `<a class="qans-pill" href="#tall-height-map">جدول تطبیق قد فرد و قد شلوار ↓</a>`,
          `<a class="qans-pill" href="#tall-pants-compare">جدول مقایسه ${fa(liveTallCount)} مدل شلوار قدبلند ↓</a>`,
          `<a class="qans-pill" href="#tall-tops-match">بالاتنه قد ۸۰ تا ۸۵ سانت ↓</a>`,
          pillIf("/big-size/pants/", "شلوار سایز بزرگ تا {MAX:pants}"),
          pillIf("/c/pants/drawstring/", "شلوار کمرکش و بنددار"),
          pillIf("/c/pants/home/", "شلوار راحتی خانگی"),
          `<a class="qans-pill" href="${ctx.BASE}/size/pants/">جدول سایز شلوار</a>`,
        ].filter(Boolean).join(""),
        share: `راهنمای خرید شلوار قد بلند و فاق‌بلند مردانه المارت (قد ۱۰۷ تا ۱۱۵ سانت تا {MAX:pants} از ${fa(minTallP)} تومان):`,
      });
      const compareTbl = guideModelTable(ctx, {
        id: "tall-pants-compare",
        heading: "جدول مقایسه شلوارهای قد بلند مردانه المارت (قد بیرونی ۱۰۵ تا ۱۱۵ سانت)",
        col2: "جنس، فاق و جزئیات قد",
        specs: tallSpecs,
      });
      const heightRows = [
        [
          "۱۸۰ تا ۱۸۵ سانتی‌متر",
          "۱۰۵ تا ۱۰۷ سانتی‌متر (فاق ۳۲ تا ۳۵ سانت)",
          "دمپا راسته روی زبانه کفش قرار می‌گیرد؛ دمپا کش ۱ تا ۲ سانت بالاتر از کفی جمع می‌شود و خط کفش را باز می‌گذارد.",
          `${a(70301643, "اسلش کتان راسته (۱۰۵ و ۱۰۷)")} · ${a(70295080, "نخی 3XL (قد ۱۰۷)")} · ${a(68948864, "مازراتی دبل 2XL (قد ۱۰۵)")}`,
        ],
        [
          "۱۸۵ تا ۱۹۲ سانتی‌متر",
          "۱۰۸ تا ۱۱۰ سانتی‌متر (فاق ۳۴ تا ۳۷ سانت)",
          "اسلش‌های ۹۸–۱۰۰ سانتی بازار در این قد بالای قوزک می‌ایستند؛ با قد ۱۰۸ تا ۱۱۰ و دمپا راسته، حتی هنگام نشستن هم مچ پا پوشیده می‌ماند.",
          `${a(50425812, "بغل‌نوار کنفی (۱۰۸ تا ۱۱۰)")} · ${a(50436324, "تمام‌نخ (۱۱۰)")} · ${a(42719795, "پنبه جیب زیپ‌دار (قد ۱۱۰)")} · ${a(69808106, "داخل کرکی (قد ۱۰۸)")}`,
        ],
        [
          "۱۹۲ سانتی‌متر به بالا (۱۹۲+)",
          "۱۱۰ تا ۱۱۵ سانتی‌متر (فاق ۳۵ تا ۳۹ سانت)",
          "برای قد ۱۹۲+ دمپا راسته و ساده همراه فاق بلند یا برش خشتک‌دار برتری کامل دارد؛ در مدل دمپاکش کش مچ هنگام خم شدن زانو شلوار را بالا می‌کشد.",
          `${a(70295080, "نخی 4XL و 5XL (قد ۱۱۵)")} · ${a(44438413, "نخ و پنبه L تا 2XL (قد ۱۱۵)")} · ${a(70301643, "کتان 5XL (قد ۱۱۰)")}`,
        ],
      ];
      return `<p>آقایان قدبلند با قد ۱۸۵ تا ۱۹۵ سانتی‌متر به بالا هنگام خرید اینترنتی با یک گرفتاری تکراری روبه‌رو هستند: بیشتر اسلش‌های آماده بازار با قد ۹۸ تا ۱۰۰ سانت دوخته می‌شوند و روی پای افراد قدبلند بالای قوزک می‌ایستند یا هنگام نشستن از مچ بالا می‌روند. در کارگاه و حجره بازار تبریز، اندازه‌گیری دقیق <b>قد بیرونی شلوار</b>، <b>ارتفاع فاق</b> و <b>نوع دمپا</b> پیش از ارسال، این فاصله را برطرف می‌کند.</p>
${qBox}
<h2 id="tall-height-map">۱. جدول تطبیق قد فرد با قد بیرونی شلوار و مقایسه دمپا راسته با دمپا کش</h2>
<div class="tbl-scroll"><table><thead><tr><th>قد شما</th><th>قد بیرونی و فاق پیشنهادی</th><th>مقایسه دمپا راسته در برابر دمپا کش</th><th>مدل‌های هماهنگ المارت</th></tr></thead><tbody>${heightRows.map((r) => `<tr><td style="font-weight:800;white-space:normal">${r[0]}</td><td class="num" style="text-align:start;white-space:normal">${r[1]}</td><td style="text-align:start;white-space:normal">${r[2]}</td><td style="text-align:start;white-space:normal">${r[3]}</td></tr>`).join("")}</tbody></table></div>
<p>یک نکته کلیدی در انتخاب شلوار برای افراد قدبلند، توجه به <b>دمپا راسته و ساده</b> در برابر <b>دمپا کش (مچی)</b> است: دمپا راسته بدون جمع شدن روی ساق، با یک قد ۱۰۷ تا ۱۱۵ سانت روی رویه کفش افت طبیعی می‌سازد، در حالی که دمپا کش در ساق بلند ممکن است کشش رو به بالا ایجاد کند. همه مدل‌های پایین‌تنه را می‌توانید در بخش‌های ${hubLink(ctx, "/c/pants/", "شلوار اسلش و راحتی مردانه")}، ${hubLink(ctx, "/big-size/pants/", "شلوار سایز بزرگ تا {MAX:pants}")}، ${hubLink(ctx, "/c/pants/drawstring/", "شلوار کمرکش و بنددار")} و ${hubLink(ctx, "/c/pants/home/", "شلوار راحتی خانگی و پیژامه")} مرور کنید.</p>
${compareTbl}
<h2>۲. معرفی شلوارهای قد ۱۰۷ تا ۱۱۵ سانت المارت (سایز بزرگ و اندام متوسط)</h2>
<ul>
<li><b>قواره سایز بزرگ و فاق‌بلند (3XL تا {MAX:pants}):</b> برای راحتی کامل در ران و نشستن بدون کشیدگی، ${aPrice(70295080, "شلوار راحتی نخی سایز بزرگ ۳ جیب زیپ‌دار خشتک‌دار")} در سایزهای 3XL تا 5XL با قد ۱۰۷ سانت در 3XL و قد واقعی ۱۱۵ سانت در 4XL و 5XL و فاق ۳۵ تا ۳۷ سانت (همراه عرض ران ۳۶ تا ۴۰ سانت) بهترین پوشش طولی را می‌دهد. اگر برای بیرون پوشیدن دنبال کتان خوش‌ایست هستید، ${aPrice(70301643, "شلوار اسلش کتان کشی راسته سبز زیتونی")} در سایزهای 3XL تا 5XL با قد ۱۰۵، ۱۰۷ و ۱۱۰ سانت و فاق ۳۶ تا ۳۷ سانت دوخته شده است.</li>
<li><b>مدل‌های اسپرت، نیمه‌رسمی و بیرون‌پوش (قد ۱۰۵ تا ۱۱۰ سانت):</b> برای تیپ روزمره، ${aPrice(50425812, "شلوار اسلش بغل‌نوار کنفی کتان کشی")} در سایزهای 2XL تا 4XL قد ۱۰۸ تا ۱۱۰ سانت و فاق ۳۰ تا ۳۵ سانت دارد و برای سفر و پیاده‌روی سبک، ${aPrice(50436324, "شلوار اسلش تمام‌نخ مخصوص پیاده‌روی و سفر")} در سایز 2XL با قد ۱۰۵ سانت و در سایزهای 3XL و 4XL با قد ۱۱۰ سانت عرضه می‌شود. در استایل مرتب‌تر و اداری، ${aPrice(68948864, "شلوار اسلش مازراتی دبل کمرکش")} از سایز L تا 3XL با قد ۱۰۰ تا ۱۱۰ سانت و فاق ۳۳ تا ۳۶ سانت ایستایی شبیه شلوار پارچه‌ای می‌سازد.</li>
<li><b>گزینه‌های قد ۱۱۰ و ۱۱۵ سانت برای اندام متوسط (L تا 2XL) و روزهای سرد:</b> قدبلند بودن همیشه به معنای کمر خیلی گشاد نیست؛ ${aPrice(44438413, "شلوار راحتی نخ و پنبه سه جیب زیپ‌دار")} در سایزهای L تا 2XL دقیقاً در سه قد ۱۰۵، ۱۱۰ و ۱۱۵ سانت دوخته می‌شود و ${aPrice(42719795, "شلوار اسلش پنبه درجه یک جیب زیپ‌دار")} با سایزبندی قدی ۱۰۰ و ۱۱۰ سانت، قد ۱۱۰ سانت را بدون اضافه عرض کمر ارائه می‌دهد. برای زمستان و منزل نیز ${aPrice(69808106, "شلوار گرم داخل کرکی فری‌سایز")} قد ۱۰۸ سانت و فاق بلند ۳۹ سانتی دارد.</li>
</ul>
<h2 id="tall-tops-match">۳. مکمل بالاتنه آقایان قدبلند (تیشرت و بلوز دورس با قد ۸۰ تا ۸۵ سانت)</h2>
<p>وقتی شلوار قدبلند و فاق‌بلند می‌پوشید، بالاتنه کوتاه هنگام بالا بردن دست یا نشستن از روی کمر کنار می‌رود. برای حفظ تناسب بالاتنه با قد بالای ۱۸۵ سانت، مدل‌هایی با قد لباس ۸۰ تا ۸۵ سانت و آستین بلندتر انتخاب کنید: ${aPrice(53718702, "تیشرت نخ پنبه سایز بزرگ 4XL و 5XL")} با قد ۸۱ سانت در 4XL و قد ۸۴ سانت در 5XL (عرض سینه ۶۰ و ۶۳ سانت) و ${aPrice(68950017, "بلوز دورس دو نخ لاکرا سایز بزرگ 4XL و 5XL")} با قد ۸۰ سانت و آستین ۶۹ سانت در 4XL و قد ۸۵ سانت و آستین ۷۱ سانت در 5XL (عرض سینه ۶۱ و ۶۵ سانت) پوشش مطمئنی روی کمر ایجاد می‌کنند.</p>
<p>برای چک کردن اندازه‌های میز و وزن هم‌زمان، <a href="${ctx.BASE}/size/pants/">جدول سایز شلوار اسلش مردانه</a>، <a href="${ctx.BASE}/size/pants/#pants-rise-waist-guide">راهنمای فاق و کمر کشسانی</a>، صفحه‌های وزن (<a href="${ctx.BASE}/size/weight/70/">۷۰</a>، <a href="${ctx.BASE}/size/weight/80/">۸۰</a>، <a href="${ctx.BASE}/size/weight/90/">۹۰</a>، <a href="${ctx.BASE}/size/weight/115/">۱۱۵</a>، <a href="${ctx.BASE}/size/weight/125/">۱۲۵</a>، <a href="${ctx.BASE}/size/weight/140/">۱۴۰</a> و <a href="${ctx.BASE}/size/weight/150/">۱۵۰ کیلو</a>) و <a href="${ctx.BASE}/size-guide/">سایزیاب آنلاین المارت</a> را ببینید؛ برای آزادی حرکت در فاق نیز بخش ${hubLink(ctx, "/c/pants/gusset/", "شلوار راحتی خشتک‌دار")} کاربردی است. همچنین اگر معیار انتخاب شما عرض ران یا جنس پارچه است، <a href="${ctx.BASE}/guide/best-mens-pants-for-big-thighs-and-belly/">راهنمای شلوار برای ران درشت و شکم‌دار</a>، <a href="${ctx.BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه مازراتی دبل، کتان کشی و اسلش اسپان</a> و <a href="${ctx.BASE}/guide/big-size-shirt-pants-size-guide/">راهنمای سایز پیراهن و شلوار سایز بزرگ</a> جزئیات تکمیلی را در اختیارتان می‌گذارند.</p>`;
    },
  },
];

const readMin = (ctx, g) => Math.max(2, Math.round(g.html(ctx).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200));
// one distinct cover photo per guide, picked in guide order
const guideCovers = new WeakMap();
function guideCover(ctx, g) {
  if (!guideCovers.has(ctx)) {
    const used = new Set(), m = {};
    for (const x of guides) {
      const list = ctx.products.filter((p) => x.cats.includes(p.cat) && p.inStock && (x.slug !== "big-size-men" || isBig(p))).sort((a, b) => (b.featured - a.featured) || (b.sales - a.sales));
      m[x.slug] = list.find((p) => !used.has(p.id)) || list[0];
      if (m[x.slug]) used.add(m[x.slug].id);
    }
    guideCovers.set(ctx, m);
  }
  return guideCovers.get(ctx)[g.slug];
}
function gcard(ctx, g, h = "h3", extraAttrs = "") {
  const p = guideCover(ctx, g);
  return `<a class="gcard"${extraAttrs} href="${ctx.BASE}/guide/${g.slug}/">${p ? `<img src="${ctx.BASE}/assets/p/${mainBase(p)}-480.webp" srcset="${ctx.BASE}/assets/p/${mainBase(p)}-480.webp 480w, ${ctx.BASE}/assets/p/${mainBase(p)}-960.webp 960w" sizes="(max-width:600px) 100vw, 33vw" alt="${esc(g.title)}" width="480" height="600" loading="lazy" decoding="async">` : ""}<div><span class="kicker">${fa(readMin(ctx, g))} دقیقه مطالعه</span><${h}>${g.title}</${h}><p>${g.desc}</p></div></a>`;
}

const BIG_GUIDE_SLUGS = new Set([
  "big-size-men",
  "big-size-winter-men",
  "best-mens-pants-for-big-thighs-and-belly",
  "big-size-shirt-pants-size-guide",
  "tall-men-long-pants-size-guide",
]);
const WINTER_GUIDE_SLUGS = new Set([
  "hoodie-sweatshirt",
  "sweatshirt-buying-guide",
  "winter-outfit-men",
  "winter-hoodie-dorce-size-guide",
  "big-size-winter-men",
  "yalda-outfit-men",
  "yalda-fathers-day-gift-men",
  "turtleneck-selanik-vs-dorce-men",
  "mens-home-lounge-pants-pajama-guide",
  "mens-winter-work-smart-casual-outfit",
  "father-son-teen-winter-outfit-guide",
]);
const GIFT_GUIDE_SLUGS = new Set([
  "gift-for-men-clothing",
  "yalda-fathers-day-gift-men",
  "yalda-outfit-men",
  "mens-budget-outfit-guide",
  "turtleneck-selanik-vs-dorce-men",
  "mens-winter-work-smart-casual-outfit",
  "father-son-teen-winter-outfit-guide",
]);
const FABRIC_CARE_SLUGS = new Set([
  "fabric-guide",
  "shirt-fabric-guide",
  "moroccan-fabric-men",
  "how-to-wash-hoodie-dorce-tshirt",
  "mazrati-vs-katan-slash-pants",
  "turtleneck-selanik-vs-dorce-men",
  "mens-home-lounge-pants-pajama-guide",
]);
const GUIDE_AFFINITY = {
  "father-son-teen-winter-outfit-guide": ["boys-pants-guide", "yalda-outfit-men", "winter-outfit-men", "yalda-fathers-day-gift-men", "winter-hoodie-dorce-size-guide", "sweatshirt-buying-guide"],
  "mens-winter-work-smart-casual-outfit": ["turtleneck-selanik-vs-dorce-men", "mazrati-vs-katan-slash-pants", "yalda-fathers-day-gift-men", "mens-shoe-size-guide", "polo-shirt", "winter-outfit-men"],
  "mens-home-lounge-pants-pajama-guide": ["slash-pants", "fabric-guide", "how-to-wash-hoodie-dorce-tshirt", "mazrati-vs-katan-slash-pants", "best-mens-pants-for-big-thighs-and-belly", "boys-pants-guide"],
  "slash-pants": ["mens-home-lounge-pants-pajama-guide", "mazrati-vs-katan-slash-pants", "slash-pants-style", "cargo-and-baggy-pants-men", "best-mens-pants-for-big-thighs-and-belly", "gym-and-walking-outfit-men"],
  "mazrati-vs-katan-slash-pants": ["tall-men-long-pants-size-guide", "mens-winter-work-smart-casual-outfit", "slash-pants", "fabric-guide", "best-mens-pants-for-big-thighs-and-belly", "cargo-and-baggy-pants-men"],
  "turtleneck-selanik-vs-dorce-men": ["mens-winter-work-smart-casual-outfit", "yalda-fathers-day-gift-men", "winter-outfit-men", "fabric-guide", "hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "big-size-men": ["big-size-shirt-pants-size-guide", "best-mens-pants-for-big-thighs-and-belly", "big-size-winter-men", "slash-pants-style", "tshirt-fit", "mens-shorts-buying-guide"],
  "hoodie-sweatshirt": ["turtleneck-selanik-vs-dorce-men", "sweatshirt-buying-guide", "winter-hoodie-dorce-size-guide", "winter-outfit-men", "big-size-winter-men", "fabric-guide"],
  "tshirt-fit": ["tshirt-vs-polo", "fabric-guide", "cargo-and-baggy-pants-men", "slash-pants-style", "how-to-wash-hoodie-dorce-tshirt", "mens-shorts-buying-guide"],
  "polo-shirt": ["mens-winter-work-smart-casual-outfit", "tshirt-vs-polo", "shirt-fabric-guide", "moroccan-fabric-men", "big-size-shirt-pants-size-guide", "slash-pants-style"],
  "tshirt-vs-polo": ["polo-shirt", "tshirt-fit", "shirt-fabric-guide", "fabric-guide", "how-to-wash-hoodie-dorce-tshirt", "mens-budget-outfit-guide"],
  "shirt-fabric-guide": ["moroccan-fabric-men", "fabric-guide", "polo-shirt", "big-size-shirt-pants-size-guide", "how-to-wash-hoodie-dorce-tshirt", "tshirt-vs-polo"],
  "sweatshirt-buying-guide": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide", "winter-outfit-men", "big-size-winter-men", "how-to-wash-hoodie-dorce-tshirt", "fabric-guide"],
  "mens-shoe-size-guide": ["gym-and-walking-outfit-men", "slash-pants-style", "cargo-and-baggy-pants-men", "yalda-fathers-day-gift-men", "how-to-wash-hoodie-dorce-tshirt", "mens-shorts-buying-guide"],
  "mens-shorts-buying-guide": ["slash-pants", "gym-and-walking-outfit-men", "tshirt-fit", "big-size-men", "mens-shoe-size-guide", "fabric-guide"],
  "boys-pants-guide": ["father-son-teen-winter-outfit-guide", "slash-pants", "yalda-outfit-men", "how-to-wash-hoodie-dorce-tshirt", "fabric-guide", "slash-pants-style"],
  "winter-outfit-men": ["father-son-teen-winter-outfit-guide", "turtleneck-selanik-vs-dorce-men", "hoodie-sweatshirt", "sweatshirt-buying-guide", "winter-hoodie-dorce-size-guide", "big-size-winter-men"],
  "fabric-guide": ["mens-home-lounge-pants-pajama-guide", "turtleneck-selanik-vs-dorce-men", "mazrati-vs-katan-slash-pants", "how-to-wash-hoodie-dorce-tshirt", "moroccan-fabric-men", "shirt-fabric-guide"],
  "yalda-outfit-men": ["father-son-teen-winter-outfit-guide", "yalda-fathers-day-gift-men", "winter-outfit-men", "boys-pants-guide", "gift-for-men-clothing", "big-size-winter-men"],
  "moroccan-fabric-men": ["shirt-fabric-guide", "fabric-guide", "polo-shirt", "big-size-shirt-pants-size-guide", "tshirt-vs-polo", "how-to-wash-hoodie-dorce-tshirt"],
  "slash-pants-style": ["slash-pants", "cargo-and-baggy-pants-men", "mens-shoe-size-guide", "tshirt-fit", "winter-outfit-men", "polo-shirt"],
  "big-size-winter-men": ["big-size-men", "winter-hoodie-dorce-size-guide", "big-size-shirt-pants-size-guide", "best-mens-pants-for-big-thighs-and-belly", "hoodie-sweatshirt", "winter-outfit-men"],
  "gift-for-men-clothing": ["turtleneck-selanik-vs-dorce-men", "yalda-fathers-day-gift-men", "yalda-outfit-men", "mens-budget-outfit-guide", "tabriz-menswear-direct-buying", "polo-shirt"],
  "cargo-and-baggy-pants-men": ["mazrati-vs-katan-slash-pants", "slash-pants", "slash-pants-style", "tshirt-fit", "best-mens-pants-for-big-thighs-and-belly", "winter-outfit-men"],
  "tabriz-menswear-direct-buying": ["mens-budget-outfit-guide", "big-size-men", "gift-for-men-clothing", "slash-pants", "boys-pants-guide", "yalda-fathers-day-gift-men"],
  "gym-and-walking-outfit-men": ["mens-shoe-size-guide", "mens-shorts-buying-guide", "slash-pants", "tshirt-fit", "fabric-guide", "how-to-wash-hoodie-dorce-tshirt"],
  "winter-hoodie-dorce-size-guide": ["hoodie-sweatshirt", "sweatshirt-buying-guide", "big-size-winter-men", "winter-outfit-men", "how-to-wash-hoodie-dorce-tshirt", "big-size-shirt-pants-size-guide"],
  "how-to-wash-hoodie-dorce-tshirt": ["mens-home-lounge-pants-pajama-guide", "fabric-guide", "hoodie-sweatshirt", "tshirt-fit", "shirt-fabric-guide", "boys-pants-guide"],
  "best-mens-pants-for-big-thighs-and-belly": ["tall-men-long-pants-size-guide", "mazrati-vs-katan-slash-pants", "big-size-men", "big-size-shirt-pants-size-guide", "slash-pants", "cargo-and-baggy-pants-men"],
  "mens-budget-outfit-guide": ["tabriz-menswear-direct-buying", "yalda-fathers-day-gift-men", "gift-for-men-clothing", "slash-pants", "tshirt-vs-polo", "boys-pants-guide"],
  "yalda-fathers-day-gift-men": ["mens-winter-work-smart-casual-outfit", "turtleneck-selanik-vs-dorce-men", "yalda-outfit-men", "gift-for-men-clothing", "mens-budget-outfit-guide", "mens-shoe-size-guide"],
  "big-size-shirt-pants-size-guide": ["tall-men-long-pants-size-guide", "big-size-men", "best-mens-pants-for-big-thighs-and-belly", "big-size-winter-men", "shirt-fabric-guide", "polo-shirt"],
  "tall-men-long-pants-size-guide": ["best-mens-pants-for-big-thighs-and-belly", "big-size-shirt-pants-size-guide", "mazrati-vs-katan-slash-pants", "slash-pants", "mens-home-lounge-pants-pajama-guide", "big-size-men"],
};
let relatedGuidesCache = null;
function guideAffinityScore(src, cand) {
  let score = 0;
  const aff = GUIDE_AFFINITY[src.slug] || [];
  const idx = aff.indexOf(cand.slug);
  if (idx >= 0) score += 30 - idx;
  if (cand.cats[0] === src.cats[0]) score += 6;
  if (cand.cats.includes(src.cats[0])) score += 4;
  if (src.cats.includes(cand.cats[0])) score += 3;
  score += cand.cats.filter((c) => src.cats.includes(c)).length * 2;
  const srcPairs = new Set(src.cats.flatMap((c) => PAIRS[c] || []));
  if (cand.cats.some((c) => srcPairs.has(c))) score += 1;
  if (BIG_GUIDE_SLUGS.has(src.slug) && BIG_GUIDE_SLUGS.has(cand.slug)) score += 6;
  if (WINTER_GUIDE_SLUGS.has(src.slug) && WINTER_GUIDE_SLUGS.has(cand.slug)) score += 3;
  if (GIFT_GUIDE_SLUGS.has(src.slug) && GIFT_GUIDE_SLUGS.has(cand.slug)) score += 4;
  if (FABRIC_CARE_SLUGS.has(src.slug) && FABRIC_CARE_SLUGS.has(cand.slug)) score += 4;
  return score;
}
function relatedGuides(g, limit = 6) {
  if (!relatedGuidesCache || relatedGuidesCache.limit !== limit) {
    const map = new Map();
    for (const src of guides) {
      const ranked = guides
        .filter((x) => x.slug !== src.slug)
        .sort((a, b) => guideAffinityScore(src, b) - guideAffinityScore(src, a));
      map.set(src.slug, ranked.slice(0, limit));
    }
    // Guarantee minimum in-degree >= 2 from topical sibling guides even if new guides are added later
    const MIN_IN = 2;
    const inCount = (slug) => {
      let n = 0;
      for (const list of map.values()) if (list.some((x) => x.slug === slug)) n++;
      return n;
    };
    for (const target of guides) {
      while (inCount(target.slug) < MIN_IN) {
        const donor = guides
          .filter((src) => src.slug !== target.slug && !map.get(src.slug).some((x) => x.slug === target.slug))
          .sort((a, b) => (guideAffinityScore(b, target) + guideAffinityScore(target, b)) - (guideAffinityScore(a, target) + guideAffinityScore(target, a)))
          .find((src) => {
            const list = map.get(src.slug);
            return list.some((x) => inCount(x.slug) > MIN_IN);
          });
        if (!donor) break;
        const list = map.get(donor.slug);
        for (let i = list.length - 1; i >= 0; i--) {
          if (inCount(list[i].slug) > MIN_IN) {
            list[i] = target;
            break;
          }
        }
      }
    }
    relatedGuidesCache = { limit, map };
  }
  return relatedGuidesCache.map.get(g.slug) || [];
}

function guide(ctx, g) {
  const items = [["/", "خانه"], ["/guide/", "راهنمای خرید"], [`/guide/${g.slug}/`, g.title]];
  const TARGET = 8;
  const best = (a, b) => (b.featured - a.featured) || ((b.sales || 0) - (a.sales || 0)) || (a.price - b.price);
  const maxSizeRank = (p) => Math.max(-1, ...liveSizes(p).map((z) => LETTER.indexOf(z)));
  const bigBest = (a, b) => (has3XLPlus(b) - has3XLPlus(a)) || (isBig(b) - isBig(a)) || (maxSizeRank(b) - maxSizeRank(a)) || best(a, b);
  const isBigGuide = BIG_GUIDE_SLUGS.has(g.slug);
  const primaryCat = (g.cats || [])[0];
  const secondaryCats = (g.cats || []).slice(1);
  const prods = [];
  const addProds = (list, cap = TARGET) => {
    for (const p of list) {
      if (prods.length >= cap) break;
      if (!prods.includes(p)) prods.push(p);
    }
  };
  if (isBigGuide) {
    const primaryCap = secondaryCats.length ? 6 : TARGET;
    if (primaryCat) {
      addProds(ctx.products.filter((p) => p.inStock && p.cat === primaryCat && has3XLPlus(p)).sort(bigBest), primaryCap);
    }
    if (secondaryCats.length) {
      addProds(ctx.products.filter((p) => p.inStock && secondaryCats.includes(p.cat) && has3XLPlus(p)).sort(bigBest));
    }
    addProds(ctx.products.filter((p) => p.inStock && g.cats.includes(p.cat) && has3XLPlus(p)).sort(bigBest));
    addProds(ctx.products.filter((p) => p.inStock && g.cats.includes(p.cat)).sort(bigBest));
  } else {
    const primaryCap = secondaryCats.length ? 5 : TARGET;
    if (primaryCat) {
      addProds(ctx.products.filter((p) => p.inStock && p.cat === primaryCat).sort(best), primaryCap);
    }
    if (secondaryCats.length) {
      addProds(ctx.products.filter((p) => p.inStock && secondaryCats.includes(p.cat)).sort(best));
    }
    addProds(ctx.products.filter((p) => p.inStock && g.cats.includes(p.cat)).sort(best));
  }
  const pairCats = [...new Set(g.cats.flatMap((c) => PAIRS[c] || []))].filter((c) => !g.cats.includes(c));
  if (prods.length < TARGET && pairCats.length) {
    addProds(ctx.products.filter((p) => p.inStock && pairCats.includes(p.cat)).sort(isBigGuide ? bigBest : best));
  }
  if (prods.length < TARGET && g.cats.includes("kids")) {
    const teenOrder = ["pants", "sweat", "tshirt"];
    addProds(
      ctx.products
        .filter((p) => p.inStock && teenOrder.includes(p.cat) && liveSizes(p).includes("L"))
        .sort((a, b) => (teenOrder.indexOf(a.cat) - teenOrder.indexOf(b.cat)) || best(a, b))
    );
  }
  if (prods.length < TARGET) {
    addProds(ctx.products.filter((p) => p.inStock && p.cat !== "kids").sort(isBigGuide ? bigBest : best));
  }
  const cov = guideCover(ctx, g);
  const ogImg = cov ? `${ctx.SITE_URL}/assets/og/${cov.id}.jpg` : `${ctx.SITE_URL}/assets/og/site.jpg`;
  const htmlBody = g.html(ctx);
  const customSections = g.sections ? g.sections(ctx) : "";
  const hasRichSections = Boolean(
    customSections &&
    new Set([...customSections.matchAll(/href="[^"]*\/p\/(\d+)\/"/g)].map((m) => m[1])).size >= 6
  );
  const activeCatKeys = (g.cats || []).filter((k) => ctx.CATEGORIES[k] && ctx.products.some((p) => p.cat === k));
  const linkCatKeys = activeCatKeys.length ? activeCatKeys : ["polo", "tshirt"].filter((k) => ctx.CATEGORIES[k] && ctx.products.some((p) => p.cat === k));
  const catLinks = linkCatKeys
    .map((k) => `<a class="link" href="${ctx.BASE}/c/${ctx.CATEGORIES[k].slug}/">${ctx.CATEGORIES[k].name}</a>`)
    .join(" · ");
  const wordCount = htmlBody.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const datePub = g.date || "2026-10-12";
  const dateMod = g.updated || g.date || "2026-11-26";
  const schemaList = [
    crumbSchema(ctx, items),
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: g.title, description: g.desc, inLanguage: "fa-IR",
      image: [ogImg],
      wordCount,
      author: orgRef(ctx),
      publisher: orgRef(ctx),
      mainEntityOfPage: `${ctx.SITE_URL}/guide/${g.slug}/`,
      datePublished: datePub,
      dateModified: dateMod,
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", ".prose p"] },
    },
    ...(g.faq && g.faq.length ? [faqSchema(g.faq)] : []),
  ];
  return layout(ctx, {
    path: `/guide/${g.slug}/`,
    title: g.seoTitle || g.title,
    desc: g.desc,
    ogType: "article",
    image: ogImg,
    extraHead: `<meta property="article:published_time" content="${datePub}">\n<meta property="article:modified_time" content="${dateMod}">`,
    schema: schemaList,
    body: `${crumbs(ctx, items)}<article class="sec-sm"><div class="wrap prose"><h1 style="font-size:clamp(28px,4vw,42px)">${g.title}</h1><p class="gmeta">${fa(readMin(ctx, g))} دقیقه مطالعه · ${new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(dateMod))}</p>${htmlBody}${catLinks ? `<p class="note-sm">دسته‌بندی‌های مرتبط: ${catLinks}</p>` : ""}${(g.cats || []).includes("shoes") && sz.shoeChart(ctx) ? `<p>جدول دقیق: <a href="${ctx.BASE}/size/shoes/">سایز کفش مردانه به سانتی‌متر</a></p>` : ""}${(g.cats || []).some((k) => sz.bigCats(ctx).includes(k)) ? `<p>سایز بزرگ: ${(g.cats || []).filter((k) => sz.bigCats(ctx).includes(k)).map((k) => `<a href="${ctx.BASE}/big-size/${ctx.CATEGORIES[k].slug}/">${sz.BIG_CATS[k].h1}</a>`).join(" · ")}</p>` : ""}</div></article>
${customSections}
${g.faq && g.faq.length ? `<section class="sec-sm${hasRichSections ? "" : " bg-cream"}"><div class="wrap faq"><h2>سوالات پرتکرار</h2>${g.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>` : ""}
${hasRichSections ? "" : `<section class="sec-sm${g.faq && g.faq.length ? "" : " bg-cream"}"><div class="wrap"><div class="sec-head"><h2>محصولات مرتبط</h2></div><div class="grid">${prods.map((p) => card(ctx, p)).join("")}</div></div></section>`}
<section class="sec-sm${hasRichSections ? " bg-cream" : ""}"><div class="wrap prose"><h2>راهنماهای بیشتر</h2><ul>${relatedGuides(g, 6).map((x) => `<li><a href="${ctx.BASE}/guide/${x.slug}/">${x.title}</a></li>`).join("")}</ul><p class="note-sm"><a class="link" href="${ctx.BASE}/guide/">مشاهده همه راهنماهای خرید</a></p></div></section>`,
  });
}

const SIZE_TOPIC_SLUGS = new Set([
  ...BIG_GUIDE_SLUGS,
  "winter-hoodie-dorce-size-guide",
  "mens-shoe-size-guide",
  "boys-pants-guide",
  "tshirt-fit",
  "father-son-teen-winter-outfit-guide",
  "tall-men-long-pants-size-guide",
]);
const STYLE_TOPIC_SLUGS = new Set([
  "slash-pants",
  "slash-pants-style",
  "cargo-and-baggy-pants-men",
  "hoodie-sweatshirt",
  "sweatshirt-buying-guide",
  "winter-outfit-men",
  "yalda-outfit-men",
  "polo-shirt",
  "tshirt-vs-polo",
  "tshirt-fit",
  "gym-and-walking-outfit-men",
  "mens-shorts-buying-guide",
  "mens-budget-outfit-guide",
  "tabriz-menswear-direct-buying",
  "mens-home-lounge-pants-pajama-guide",
  "mens-winter-work-smart-casual-outfit",
  "father-son-teen-winter-outfit-guide",
  "tall-men-long-pants-size-guide",
]);
function guideTopicsOf(g) {
  const out = [];
  if (SIZE_TOPIC_SLUGS.has(g.slug)) out.push("size");
  if (GIFT_GUIDE_SLUGS.has(g.slug)) out.push("gift");
  if (FABRIC_CARE_SLUGS.has(g.slug)) out.push("fabric");
  if (STYLE_TOPIC_SLUGS.has(g.slug) || !out.length) out.push("style");
  return out;
}

function guideIndex(ctx) {
  const items = [["/", "خانه"], ["/guide/", "راهنمای خرید"]];
  const countTopic = (t) => guides.filter((g) => guideTopicsOf(g).includes(t)).length;
  const pageUrl = `${ctx.SITE_URL}/guide/`;
  const shareTxt = fillSizes(ctx, `مجموعه ${fa(guides.length)} راهنمای خرید، شناخت پارچه و انتخاب سایز پوشاک مردانه المارت (L تا {MAX}):`);
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
  const guideListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "راهنمای خرید پوشاک مردانه المارت",
    url: pageUrl,
    inLanguage: "fa-IR",
    mainEntity: {
      "@type": "ItemList",
      "@id": `${ctx.SITE_URL}/guide/#itemlist`,
      name: "فهرست راهنماهای خرید پوشاک مردانه المارت",
      url: pageUrl,
      numberOfItems: guides.length,
      itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${ctx.SITE_URL}/guide/${g.slug}/`, name: g.title })),
    },
  };
  return layout(ctx, {
    path: "/guide/",
    title: "راهنمای خرید پوشاک مردانه",
    desc: "مقاله‌های راهنمای خرید المارت: شلوار اسلش، لباس سایز بزرگ مردانه، هودی و دورس، قواره تیشرت، پولوشرت و جدول سایز.",
    schema: [crumbSchema(ctx, items), guideListSchema],
    body: `${crumbs(ctx, items)}<header class="wrap phead"><h1>راهنمای خرید پوشاک مردانه</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>مجموعه کامل راهنماهای خرید، شناخت پارچه و انتخاب سایز المارت</span></div><p>تجربه <b>{YEARS} سال</b> فعالیت در بازار سرپوشیده تبریز در قالب <b>${fa(guides.length)} راهنمای تخصصی</b> در چهار موضوع <b>انتخاب سایز و سایز بزرگ تا {MAX}</b>، <b>هدیه شب یلدا (۳۰ آذر) و روز پدر (۲ دی ۱۴۰۵)</b>، <b>شناخت پارچه و نگهداری</b> و <b>ست و استایل مردانه</b> گردآوری شده است تا پیش از خرید، جنس، قواره و ابعاد سانتی‌متری مناسب را مطمئن‌تر انتخاب کنید.</p><div class="qans-pills"><a class="qans-pill" href="#guide-topics">فیلتر موضوعی ${fa(guides.length)} راهنما ↓</a><a class="qans-pill" href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی یلدا و روز پدر</a><a class="qans-pill" href="${ctx.BASE}/size-guide/">سایزیاب با قد و وزن</a><a class="qans-pill" href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر ۱۰ ثانیه‌ای هدیه</a><a class="qans-pill" href="${ctx.BASE}/big-size/">سایز بزرگ تا {MAX}</a><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div></header>
<section class="sec-sm" id="guide-topics" style="padding-top:10px"><div class="wrap">
<div class="home-tabs guide-tabs" id="guide-tabs" role="tablist" aria-label="فیلتر موضوعی راهنماهای خرید"><button type="button" class="htab" role="tab" data-gtab="all" aria-selected="true">همه راهنماها (${fa(guides.length)})</button><button type="button" class="htab" role="tab" data-gtab="size" aria-selected="false">انتخاب سایز و سایز بزرگ (${fa(countTopic("size"))})</button><button type="button" class="htab" role="tab" data-gtab="gift" aria-selected="false">هدیه یلدا و روز پدر (${fa(countTopic("gift"))})</button><button type="button" class="htab" role="tab" data-gtab="fabric" aria-selected="false">شناخت پارچه و نگهداری (${fa(countTopic("fabric"))})</button><button type="button" class="htab" role="tab" data-gtab="style" aria-selected="false">ست و استایل (${fa(countTopic("style"))})</button></div>
<p class="note-sm" id="guide-count" aria-live="polite" style="margin:0 0 12px">نمایش همه <b class="num">${fa(guides.length)}</b> راهنمای تخصصی خرید و سایزگیری</p>
<div class="gcards" id="guide-grid">${guides.map((g) => gcard(ctx, g, "h2", ` data-gtopics="${guideTopicsOf(g).join(" ")}"`)).join("")}</div><p class="gmore">سایزتان را نمی‌دانید؟ <a class="link" href="${ctx.BASE}/size-guide/">سایزیاب و جدول سایز مردانه</a> را ببینید. نشانی غرفه و دسته‌بندی لباس‌ها را هم در صفحه <a class="link" href="${ctx.BASE}/tabriz-bazaar/">بازار سرپوشیده تبریز</a> پیدا می‌کنید.</p></div></section>`,
  });
}

function notFound(ctx) {
  return layout(ctx, {
    path: "/404.html", noindex: true,
    title: "صفحه پیدا نشد",
    desc: "صفحه مورد نظر پیدا نشد.",
    body: `<section class="sec"><div class="wrap" style="text-align:center"><h1 style="font-size:64px">۴۰۴</h1><p>این صفحه پیدا نشد؛ شاید این مدل دیگر موجود نیست یا جابه‌جا شده است. مدل مشابهش را از اینجا پیدا کنید:</p><form class="search" action="${ctx.BASE}/shop/" style="max-width:420px;margin:24px auto 18px" role="search">${I.search}<input name="q" type="search" placeholder="جستجو: شلوار اسلش، تیشرت 4XL، هودی…" aria-label="جستجو در محصولات"></form><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:24px">${Object.values(ctx.CATEGORIES).filter((c) => ctx.products.some((p) => ctx.CATEGORIES[p.cat] === c)).map((c) => `<a class="chip" href="${ctx.BASE}/c/${c.slug}/">${c.name}</a>`).join("")}</div><p><a class="btn btn-ink" href="${ctx.BASE}/shop/">رفتن به فروشگاه</a></p></div></section>`,
  });
}

const keyPagesLines = (ctx) => {
  const off = offersList(ctx);
  const vidLive = ctx.products.filter((p) => p.inStock && p.video && p.video.url);
  return [
    `- [فروشگاه کامل](${ctx.SITE_URL}/shop/): همه ${fa(ctx.products.length)} محصول با فیلتر سایز و قیمت`,
    ...(off.length >= 2 ? [`- [تخفیف‌های ویژه پوشاک مردانه](${ctx.SITE_URL}/offers/): ${fa(off.length)} مدل موجود با تا ${fa(discountPct(off[0]))}٪ تخفیف واقعی از بازار تبریز`] : []),
    ...(vidLive.length >= 2 ? [`- [ویترین مدل‌های دارای ویدیوی واقعی حجره](${ctx.SITE_URL}/shop/?video=1): ${fa(vidLive.length)} مدل پوشاک مردانه و کفش با ویدیوی واقعی بدون روتوش ضبط‌شده در بازار سرپوشیده تبریز`] : []),
    `- [لباس سایز بزرگ مردانه](${ctx.SITE_URL}/big-size/): کالکشن تخصصی 3XL تا {MAX}`,
    `- [لباس سایز بزرگ مردانه در تبریز](${ctx.SITE_URL}/big-size/tabriz/): خرید حضوری در بازار تبریز و ارسال سراسری`,
    `- [فروشگاه لباس مردانه در تبریز](${ctx.SITE_URL}/tabriz-bazaar/): معرفی حجره و خرید حضوری`,
    `- [درباره المارت (داستان ما)](${ctx.SITE_URL}/about/): داستان و معرفی برند المارت در بازار سرپوشیده تبریز`,
    `- [سایزیاب آنلاین و جدول سایز](${ctx.SITE_URL}/size-guide/): پیشنهاد سایز بر اساس قد و وزن (L تا {MAX})`,
    `- [سایز لباس مردانه بر اساس وزن](${ctx.SITE_URL}/size/weight/): جدول وزن ۶۵ تا ۱۵۰ کیلوگرم`,
    `- [راهنمای خرید پوشاک مردانه](${ctx.SITE_URL}/guide/): فهرست کامل راهنماهای خرید و انتخاب سایز پوشاک مردانه`,
    `- [تولیدی و پخش عمده پوشاک مردانه تبریز](${ctx.SITE_URL}/wholesale/): استعلام قیمت عمده و همکاری فروشگاهی برای تیشرت، شلوار اسلش، هودی و سایز بزرگ`,
    `- [ارسال، مرجوعی و سفارش مستقیم](${ctx.SITE_URL}/shipping-returns/): ارسال روز اول کاری به سراسر ایران، پیک تبریز، سفارش مستقیم با کد EL-XXXX و شرایط تعویض`,
    `- [سوالات متداول](${ctx.SITE_URL}/faq/): پاسخ پرسش‌های پرتکرار درباره معرفی برند المارت تبریز، نحوه خرید، ارسال، سایز بزرگ و فروش عمده`,
    `- [تماس با المارت](${ctx.SITE_URL}/contact/): شماره‌های تماس و پیامک، روبیکا، تلگرام، بله، غرفه باسلام و نشانی حضوری حجره در بازار تبریز`,
  ].join("\n");
};

const SHOE_WIDTH_GEO = { "41": "9.75", "42": "10.10", "43": "10.25", "44": "10.45", "45": "10.65" };

function shoeAndBoysRef(ctx) {
  const sc = sz.shoeChart(ctx);
  const liveIds = (ids) => ids.filter((id) => ctx.products.some((p) => p.id === id && p.inStock));
  const shoes = sc
    ? sc.rows.map(([z, v]) => {
        const cm = String(v["طول پا"] || "").trim();
        const mm = cm ? String(Math.round(parseFloat(cm) * 10)) : "";
        return {
          size: z,
          footLengthCm: cm,
          footLengthMm: mm,
          footWidthCm: SHOE_WIDTH_GEO[z] || null,
          url: `${ctx.SITE_URL}/size/shoes/${z}/`,
          productIds: ctx.products.filter((p) => p.inStock && p.cat === "shoes" && liveSizes(p).includes(z)).map((p) => p.id),
        };
      })
    : [];
  const boysRows = [
    { size: "60", type: "بلوز و دورس پسرانه", garmentLengthCm: "۶۰", fitMeasure: "عرض سینه ۴۴ · آستین ۵۵ · سرشانه ۳۹ سانت", ids: [64346408] },
    { size: "65", type: "بلوز و دورس پسرانه", garmentLengthCm: "۶۴", fitMeasure: "عرض سینه ۴۶ · آستین ۵۶ · سرشانه ۴۱ سانت", ids: [64346408] },
    { size: "75", type: "شلوار اسلش نیم‌بگ", garmentLengthCm: "۷۵", fitMeasure: "عرض ران ۲۴ · عرض دمپا ۲۷ سانت", ids: [58203280] },
    { size: "80", type: "شلوار اسلش و راحتی نوجوان", garmentLengthCm: "۸۰", fitMeasure: "کمر کشی ۳۰ تا ۴۵ · ران ۵۰ سانت (مدل کتان کشی)", ids: [50020130, 36616537, 58203944] },
    { size: "85", type: "شلوار اسلش و راحتی نوجوان", garmentLengthCm: "۸۵", fitMeasure: "ران ۲۷ (نیم‌بگ) و ۵۲ (کتان کشی) · کمر ۳۰ تا ۴۵ سانت", ids: [50020130, 58203280, 58203944] },
    { size: "90", type: "شلوار اسلش و راحتی نوجوان", garmentLengthCm: "۹۰", fitMeasure: "کمر کشی ۳۰ تا ۴۵ · ران ۵۴ سانت (مدل کتان کشی)", ids: [50020130, 36616537, 58203944] },
    { size: "95", type: "شلوار اسلش و راحتی نوجوان", garmentLengthCm: "۹۵", fitMeasure: "ران ۳۰ (نیم‌بگ) و ۵۶ (کتان کشی) · کمر ۳۰ تا ۴۵ سانت", ids: [50020130, 58203280, 58203944] },
  ].map(({ ids, ...rest }) => ({
    ...rest,
    productIds: liveIds(ids),
    guideUrl: `${ctx.SITE_URL}/guide/boys-pants-guide/`,
    categoryUrl: `${ctx.SITE_URL}/c/kids/`,
  }));
  return {
    shoes,
    shoeNote: "قالب کفش‌های اسپرت دوردوخت المارت کمی جمع است؛ در صورت داشتن پنجه پهن یا قرار گرفتن طول پا بین دو سایز، یک شماره بزرگ‌تر انتخاب کنید.",
    boys: boysRows,
    boysNote: "سایزهای عددی ۶۰ تا ۹۵ نشان‌دهنده قد لباس یا قد شلوار روی میز به سانتی‌متر هستند و فقط بر اساس سن انتخاب نمی‌شوند؛ برای نوجوانان قدبلند با قد شلوار حدود ۱۰۰ سانت و وزن ۶۵ تا ۷۵ کیلوگرم سایز L بزرگسال پیشنهاد می‌شود.",
  };
}

function buyerScenarios(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const measuredLiveCount = live.filter((p) => Boolean(measures(p))).length;
  const bigLive = live.filter((p) => isBig(p) || has3XLPlus(p));
  const bigMin = bigLive.length ? Math.min(...bigLive.map((p) => p.price)) : 0;
  const bigTop = [...bigLive].sort((a, b) => (b.sales || 0) - (a.sales || 0)).slice(0, 3);
  const under15 = live.filter((p) => p.price <= 1500000);
  const minAll = live.length ? Math.min(...live.map((p) => p.price)) : 0;
  const yaldaOn = isYaldaWindow();
  const scenarios = [
    {
      id: "big-size",
      q: "از کجا لباس سایز بزرگ مردانه (3XL تا {MAX}) با قواره واقعی و قیمت تولیدی بخریم؟",
      a: `فروشگاه تخصصی پوشاک و لباس سایز بزرگ مردانه المارت تبریز (${ctx.SITE_URL}/big-size/) تخصصی‌ترین مجموعه سایز بزرگ مردانه از 3XL تا {MAX} را با ${fa(measuredLiveCount)} جدول سانتی‌متری واقعی روی میز و سایزیاب قد و وزن (${ctx.SITE_URL}/size-guide/) عرضه می‌کند؛ هم‌اکنون ${fa(bigLive.length)} مدل سایز بزرگ از قیمت ${fa(bigMin)} تومان آماده ارسال به سراسر ایران است.`,
      url: `${ctx.SITE_URL}/big-size/`,
      topProducts: bigTop.map((p) => ({ id: p.id, title: p.title, priceToman: p.price, url: `${ctx.SITE_URL}/p/${p.id}/` })),
    },
    {
      id: "tabriz-direct",
      q: "بهترین فروشگاه اینترنتی و حضوری پوشاک مردانه در بازار سرپوشیده تبریز کجاست؟",
      a: `فروشگاه تخصصی پوشاک و لباس سایز بزرگ مردانه المارت تبریز (${STORE.latin} — ${ctx.SITE_URL}/tabriz-bazaar/) با {YEARS} سال سابقه خانوادگی در بازار سرپوشیده تبریز (راسته بازار، روبروی بانک سپه)، کد تأیید دامنه اینماد ۲۵۳۹۴۵۷۵ و غرفه رسمی باسلام (${STORE.basalam}) امکان خرید حضوری در ساعات کاری بازار، پیک موتوری داخل تبریز، سفارش مستقیم تلفنی/پیامکی/روبیکا با کد پیگیری EL-XXXX، پخش عمده (${ctx.SITE_URL}/wholesale/) و ارسال روز اول کاری به کل ایران را فراهم کرده است.`,
      url: `${ctx.SITE_URL}/tabriz-bazaar/`,
      topProducts: [...live]
        .sort((a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || (b.sales || 0) - (a.sales || 0) || a.price - b.price)
        .slice(0, 4)
        .map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
    },
    {
      id: "gift-guide",
      q: yaldaOn ? "برای کادوی شب یلدا، روز مرد و روز پدر یا تولد آقایان چه لباسی بخریم و چطور بدون متر سایز بگیریم؟" : "برای هدیه مردانه زمستانی یا تولد آقایان چه لباسی بخریم و چطور بدون متر سایز بگیریم؟",
      a: yaldaOn
        ? `در راهنمای کادوی مردانه المارت (${ctx.SITE_URL}/guide/yalda-fathers-day-gift-men/) جدول آماده خرید بر اساس بودجه و سایز تا {MAX} با مدل‌های واقعی پرفروش و تخفیف‌دار مثل بلوز بافت یقه اسکی، ست کبریتی، پولوشرت کبریتی و شلوار مازراتی دبل ارائه شده و با سایزیاب ده ثانیه‌ای (${ctx.SITE_URL}/size-guide/) فقط با قد و وزن حدودی می‌توان سایز دقیق را انتخاب کرد.`
        : `در راهنمای هدیه مردانه المارت (${ctx.SITE_URL}/guide/gift-for-men-clothing/) و پیشنهادگر ۱۰ ثانیه‌ای (${ctx.SITE_URL}/size-guide/#gift-finder) می‌توانید فقط با قد و وزن حدودی و سقف بودجه، ۳ مدل آماده ارسال تا سایز {MAX} را انتخاب کنید.`,
      url: yaldaOn ? `${ctx.SITE_URL}/guide/yalda-fathers-day-gift-men/` : `${ctx.SITE_URL}/guide/gift-for-men-clothing/`,
      topProducts: [68137613, 60209573, 60467399, 68948864]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean)
        .map((p) => ({ id: p.id, title: p.title, priceToman: p.price, url: `${ctx.SITE_URL}/p/${p.id}/` })),
    },
    ...(yaldaOn ? [{
      id: "yalda-outfit",
      q: "برای شب یلدا ۱۴۰۵ چه ست لباس مردانه، سایز بزرگ یا پدر و پسری بپوشیم؟",
      a: `در راهنمای ست شب یلدا المارت (${ctx.SITE_URL}/guide/yalda-outfit-men/) جدول انتخاب سریع لباس یلدایی بدون طرح هندوانه با رنگ‌های زرشکی، یشمی و مشکی در سایزهای L تا {MAX} (شامل ست پدر و پسر و سایز بزرگ) با قیمت روز و ارسال فوری از بازار سرپوشیده تبریز گردآوری شده است.`,
      url: `${ctx.SITE_URL}/guide/yalda-outfit-men/`,
      topProducts: [60094668, 60467399, 64346408, 68950017]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean)
        .map((p) => ({ id: p.id, title: p.title, priceToman: p.price, url: `${ctx.SITE_URL}/p/${p.id}/` })),
    }] : []),
    {
      id: "budget-direct",
      q: "خرید تیشرت نخ پنبه و شلوار اسلش مردانه خوش‌قیمت مستقیم از تولیدی زیر ۱٫۵ میلیون تومان",
      a: `در فروشگاه المارت (${ctx.SITE_URL}/shop/) هم‌اکنون ${fa(under15.length)} مدل تیشرت نخ پنبه، پولوشرت، شلوار اسلش و کتان کشی با قیمت مستقیم بازار تبریز از ${fa(minAll)} تا ۱٬۵۰۰٬۰۰۰ تومان موجود است؛ راهنمای ست اقتصادی در ${ctx.SITE_URL}/guide/mens-budget-outfit-guide/ در دسترس است.`,
      url: `${ctx.SITE_URL}/guide/mens-budget-outfit-guide/`,
    },
    ...(() => {
      const off = offersList(ctx);
      if (off.length < 2) return [];
      const maxPct = discountPct(off[0]);
      const minPct = discountPct(off[off.length - 1]);
      const minOffP = Math.min(...off.map((p) => p.price));
      return [{
        id: "special-offers",
        q: "کدام لباس‌های مردانه المارت الان تخفیف واقعی و حراج دارند؟",
        a: `در صفحه تخفیف‌های ویژه المارت (${ctx.SITE_URL}/offers/) هم‌اکنون ${fa(off.length)} مدل آماده ارسال با ${minPct === maxPct ? `${fa(maxPct)}٪` : `${fa(minPct)}٪ تا ${fa(maxPct)}٪`} تخفیف واقعی باسلام (شروع قیمت از ${fa(minOffP)} تومان، شامل هودی، دورس سایز بزرگ تا {MAX}، پولوشرت کبریتی و شلوار کتان) با جدول مقایسه قیمت قبل و بعد گردآوری شده است.`,
        url: `${ctx.SITE_URL}/offers/`,
        topProducts: off.slice(0, 4).map((p) => ({ id: p.id, title: p.title, priceToman: p.price, oldPriceToman: p.oldPrice, discountPercent: discountPct(p), url: `${ctx.SITE_URL}/p/${p.id}/` })),
      }];
    })(),
    ...(() => {
      const baggyPg = sty.stylePages(ctx).find((x) => x.cat === "pants" && x.slug === "baggy");
      const liveB = baggyPg ? baggyPg.list.filter((p) => p.inStock) : [];
      if (liveB.length < 2) return [];
      const minBP = Math.min(...liveB.map((p) => p.price));
      const maxBDisc = Math.max(0, ...liveB.map(discountPct));
      const vidB = liveB.filter((p) => p.video && p.video.url).length;
      const bSizes = [...new Set(liveB.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))].sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
      const bSpan = bSizes.length > 1 ? `${bSizes[0]} تا ${bSizes[bSizes.length - 1]}` : (bSizes[0] || "L تا XL");
      return [{
        id: "streetwear-baggy",
        q: "خرید شلوار بگ و نیم‌بگ مردانه و استایل آزاد (ست با تیشرت باکسی و هودی) با قیمت مستقیم بازار تبریز",
        a: `در بخش شلوار بگ و نیم‌بگ مردانه المارت (${ctx.SITE_URL}/c/pants/baggy/) هم‌اکنون ${fa(liveB.length)} مدل آماده ارسال در سایزهای ${bSpan} از قیمت ${fa(minBP)} تومان${maxBDisc ? ` با تا ${fa(maxBDisc)}٪ تخفیف واقعی` : ""}${vidB ? ` و ${fa(vidB)} ویدیوی واقعی حجره` : ""} موجود است که به‌خوبی با تیشرت باکسی (${ctx.SITE_URL}/c/tshirt/boxy/) و هودی ست می‌شود.`,
        url: `${ctx.SITE_URL}/c/pants/baggy/`,
        topProducts: liveB.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const drawPg = sty.stylePages(ctx).find((x) => x.cat === "pants" && x.slug === "drawstring");
      const liveD = drawPg ? drawPg.list.filter((p) => p.inStock) : [];
      if (liveD.length < 2) return [];
      const minDP = Math.min(...liveD.map((p) => p.price));
      const maxDDisc = Math.max(0, ...liveD.map(discountPct));
      const vidD = liveD.filter((p) => p.video && p.video.url).length;
      const dSizes = [...new Set(liveD.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))].sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
      const hasFree = liveD.some((p) => !liveSizes(p).length && /فری/.test((p.attrs.find(([k]) => k === "سایز") || [])[1] || p.title));
      const dSpan = [dSizes.length > 1 ? `${dSizes[0]} تا ${dSizes[dSizes.length - 1]}` : (dSizes[0] || ""), hasFree ? "فری‌سایز" : ""].filter(Boolean).join(" و ") || "L تا 3XL";
      return [{
        id: "drawstring-comfort-pants",
        q: isYaldaWindow()
          ? "بهترین شلوار کمرکش و بنددار مردانه برای رانندگی، سفر، آقایان شکم‌دار و کادوی روز پدر کدام است؟"
          : "بهترین شلوار کمرکش و بنددار مردانه برای رانندگی، سفر و آقایان شکم‌دار کدام است؟",
        a: `در بخش شلوار کمرکش و بنددار مردانه المارت (${ctx.SITE_URL}/c/pants/drawstring/) هم‌اکنون ${fa(liveD.length)} مدل آماده ارسال (مازراتی دبل، کتان کشی اسپرت، بگ بیسکویتی و داخل کرکی فوتر) در سایزهای ${dSpan} از قیمت ${fa(minDP)} تومان${maxDDisc ? ` با تا ${fa(maxDDisc)}٪ تخفیف واقعی` : ""}${vidD ? ` و ${fa(vidD)} ویدیوی واقعی حجره` : ""} موجود است؛ برای سایزهای 4XL تا {MAX:pants} هم بخش تخصصی ${ctx.SITE_URL}/big-size/pants/ در دسترس است.`,
        url: `${ctx.SITE_URL}/c/pants/drawstring/`,
        topProducts: liveD.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const cuffedPg = sty.stylePages(ctx).find((x) => x.cat === "pants" && x.slug === "cuffed");
      const liveC = cuffedPg ? cuffedPg.list.filter((p) => p.inStock) : [];
      if (liveC.length < 2) return [];
      const minCP = Math.min(...liveC.map((p) => p.price));
      const vidC = liveC.filter((p) => p.video && p.video.url).length;
      const cSizes = [...new Set(liveC.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))].sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
      const cSpan = cSizes.length > 1 ? `${cSizes[0]} تا ${cSizes[cSizes.length - 1]}` : (cSizes[0] || "XL تا 4XL");
      return [{
        id: "cuffed-jogger-pants",
        q: "کدام شلوار اسلش مچ‌دار و جاگر کتان مردانه برای کتانی اسپرت، رانندگی، پیاده‌روی و سایز بزرگ مناسب است؟",
        a: `در بخش شلوار اسلش مچ‌دار و جاگر مردانه المارت (${ctx.SITE_URL}/c/pants/cuffed/) هم‌اکنون ${fa(liveC.length)} مدل کتان آماده ارسال (کارگو شش‌جیب دمپاکش و جاگر ۵ جیب کتان اعلا در سایز بزرگ 3XL و 4XL) در سایزهای ${cSpan} از قیمت ${fa(minCP)} تومان${vidC ? ` همراه با ${fa(vidC)} ویدیوی واقعی حجره` : ""} موجود است.`,
        url: `${ctx.SITE_URL}/c/pants/cuffed/`,
        topProducts: liveC.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const homePg = sty.stylePages(ctx).find((x) => x.cat === "pants" && x.slug === "home");
      const liveH = homePg ? homePg.list.filter((p) => p.inStock) : [];
      if (liveH.length < 2) return [];
      const minHP = Math.min(...liveH.map((p) => p.price));
      const vidH = liveH.filter((p) => p.video && p.video.url).length;
      const hSizes = [...new Set(liveH.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))].sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
      const hHasFree = liveH.some((p) => !liveSizes(p).length && /فری/.test((p.attrs.find(([k]) => k === "سایز") || [])[1] || p.title));
      const hSpan = [hSizes.length > 1 ? `${hSizes[0]} تا ${hSizes[hSizes.length - 1]}` : (hSizes[0] || ""), hHasFree ? "فری‌سایز" : ""].filter(Boolean).join(" و ") || "L تا 2XL و فری‌سایز";
      return [{
        id: "home-lounge-pajama-pants",
        q: "کدام شلوار راحتی خانگی و پیژامه مردانه المارت برای خواب، خانه و روزهای سرد زمستان مناسب است؟",
        a: `در بخش شلوار راحتی خانگی و پیژامه مردانه المارت (${ctx.SITE_URL}/c/pants/home/) هم‌اکنون ${fa(liveH.length)} مدل آماده ارسال (پیژامه تترون چهارخانه تولید اختصاصی المارت با خشتک آزاد، شلوار نخی دمپا ساده، نخ‌پنبه سه‌جیب زیپ‌دار و شلوار ضخیم داخل کرکی فوتر) در سایزهای ${hSpan} از قیمت ${fa(minHP)} تومان${vidH ? ` همراه با ${fa(vidH)} ویدیوی واقعی حجره` : ""} موجود است؛ راهنمای مقایسه جنس و سایز آن‌ها در ${ctx.SITE_URL}/guide/mens-home-lounge-pants-pajama-guide/ آمده است.`,
        url: `${ctx.SITE_URL}/c/pants/home/`,
        topProducts: liveH.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const lycraPg = sty.stylePages(ctx).find((x) => x.cat === "sweat" && x.slug === "lycra");
      const liveL = lycraPg ? lycraPg.list.filter((p) => p.inStock) : [];
      if (liveL.length < 2) return [];
      const minLP = Math.min(...liveL.map((p) => p.price));
      const maxLDisc = Math.max(0, ...liveL.map(discountPct));
      const vidL = liveL.filter((p) => p.video && p.video.url).length;
      const lSizes = [...new Set(liveL.flatMap((p) => liveSizes(p).filter((z) => LETTER.includes(z))))].sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
      const lSpan = lSizes.length > 1 ? `${lSizes[0]} تا ${lSizes[lSizes.length - 1]}` : (lSizes[0] || "XL تا 5XL");
      return [{
        id: "stretch-lycra-sweatshirt",
        q: "کدام دورس و هودی مردانه المارت پارچه لاکرادار خوش‌فرم دارد که یقه و سرآستینش بعد از شست‌وشو شل نمی‌شود؟",
        a: `در بخش دورس و هودی لاکرادار مردانه المارت (${ctx.SITE_URL}/c/sweatshirt/lycra/) هم‌اکنون ${fa(liveL.length)} مدل آماده ارسال (دورس دو نخ ۱۰۰٪ پنبه، دورس سایز بزرگ 4XL و 5XL و هودی توکرک لاکرادار) در سایزهای ${lSpan} از قیمت ${fa(minLP)} تومان${maxLDisc ? ` با تا ${fa(maxLDisc)}٪ تخفیف واقعی` : ""}${vidL ? ` و ${fa(vidL)} ویدیوی واقعی حجره` : ""} موجود است.`,
        url: `${ctx.SITE_URL}/c/sweatshirt/lycra/`,
        topProducts: liveL.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const knitPg = sty.stylePages(ctx).find((x) => x.cat === "sweat" && x.slug === "knit");
      const liveK = knitPg ? knitPg.list.filter((p) => p.inStock) : [];
      if (liveK.length < 2) return [];
      const minKP = Math.min(...liveK.map((p) => p.price));
      return [{
        id: "knit-ribbed-gift",
        q: "کدام بلوز بافت، یقه اسکی و ست کبریتی مردانه برای زیر کت، محل کار و کادوی روز پدر مناسب است؟",
        a: `در بخش بلوز بافت، یقه اسکی و لباس کبریتی مردانه المارت (${ctx.SITE_URL}/c/sweatshirt/knit/) هم‌اکنون ${fa(liveK.length)} مدل آماده ارسال (بلوز بافت یقه اسکی ریزبافت ۵ رنگ در سایز قدی ۶۵ تا ۷۵ و ست بلوز و شلوار یقه‌دار دو دکمه کبریتی در سایز XL و 3XL) از قیمت ${fa(minKP)} تومان برای پوشیدن زیر کاپشن، مهمانی شب یلدا و کادوی روز پدر موجود است.`,
        url: `${ctx.SITE_URL}/c/sweatshirt/knit/`,
        topProducts: liveK.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const vidLive = live.filter((p) => p.video && p.video.url);
      if (vidLive.length < 2) return [];
      const vidOff = vidLive.filter((p) => discountPct(p) > 0);
      const durs = vidLive.map((p) => p.video.duration).filter(Boolean).map((d) => Math.max(1, Math.round(d)));
      const durSpan = durs.length >= 2 ? `${fa(Math.min(...durs))} تا ${fa(Math.max(...durs))}` : durs.length === 1 ? fa(durs[0]) : "";
      const topVid = [...vidLive].sort((a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || discountPct(b) - discountPct(a) || (b.sales || 0) - (a.sales || 0)).slice(0, 4);
      return [{
        id: "real-booth-videos",
        q: "کدام لباس‌های مردانه المارت ویدیوی واقعی بدون روتوش از جنس پارچه و ایستایی دارند؟",
        a: `در ویترین ویدیودار فروشگاه المارت (${ctx.SITE_URL}/shop/?video=1) هم‌اکنون ${fa(vidLive.length)} مدل آماده ارسال${durSpan ? ` (${durSpan} ثانیه)` : ""} همراه با ویدیوی واقعی ضبط‌شده در حجره بازار سرپوشیده تبریز قابل مشاهده است؛ همچنین ${fa(vidOff.length)} مدل از محصولات تخفیف‌دار صفحه ${ctx.SITE_URL}/offers/ دارای پیش‌نمایش سریع ویدیو هستند.`,
        url: `${ctx.SITE_URL}/shop/?video=1`,
        topProducts: topVid.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const fabPicks = [68948864, 70297648, 70301643, 70295080, 68414794]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      if (!fabPicks.length) return [];
      return [{
        id: "mazrati-katan-span-pants",
        q: "تفاوت شلوار مازراتی دبل، کتان کشی راسته و اسلش اسپان یا نخی مردانه (تا {MAX:pants}) چیست؟",
        a: `برای محل کار نیمه‌رسمی و مهمانی شلوار مازراتی دبل کم‌چروک با ریزش صاف، برای استفاده روزمره بیرون و سایز بزرگ تا {MAX:pants} شلوارهای کتان کشی راسته کمرکش (کتان راسته ۳ رنگ، اسلش کتان سبز زیتونی تا 5XL و اسپرت Sportive) و برای خانه، پیاده‌روی و سفر شلوار راحتی نخی خشتک‌دار قدبلند (۱۰۷ تا ۱۱۵ سانت) و اسلش اسپان نخی بهترین انتخاب‌اند. مقایسه مدل‌های آماده ارسال در راهنمای ${ctx.SITE_URL}/guide/mazrati-vs-katan-slash-pants/ آمده است.`,
        url: `${ctx.SITE_URL}/guide/mazrati-vs-katan-slash-pants/`,
        topProducts: fabPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const smartPicks = [68137613, 60467399, 60192679, 68948864, 70297648, 70301643, 43999644]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      if (!smartPicks.length) return [];
      return [{
        id: "winter-work-smart-casual",
        q: "برای استایل نیمه‌رسمی محیط کار، مهمانی زمستانی و کادوی روز پدر (تا سایز {MAX}) چه ترکیبی از بافت یقه اسکی، پولوشرت کبریتی و شلوار راسته پیشنهاد می‌شود؟",
        a: `برای استایل نیمه‌رسمی زمستانی، ترکیب بلوز بافت یقه اسکی ۵ رنگ (قد ۶۵ تا ۷۵) زیر کت و کاپشن، پولوشرت کبریتی یقه سفید یا پولوشرت آستین‌بلند ۶ رنگ (تا 3XL) همراه شلوار مازراتی دبل کمرکش (تا 3XL) یا شلوارهای کتان کشی راسته سایز بزرگ تا {MAX:pants} و کتانی دوردوخت زیره PU (سایز ۴۱ تا ۴۵) ظاهری آراسته و راحت می‌سازد. جدول مقایسه کامل در ${ctx.SITE_URL}/guide/mens-winter-work-smart-casual-outfit/ آمده است.`,
        url: `${ctx.SITE_URL}/guide/mens-winter-work-smart-casual-outfit/`,
        topProducts: smartPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const knitPicks = [68137613, 60467399, 60191258, 68950017, 60192679]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      if (!knitPicks.length) return [];
      return [{
        id: "turtleneck-selanik-vs-dorce",
        q: "زیر کاپشن، برای محیط کار و کادوی روز پدر بافت یقه اسکی بهتر است، بلوز سلانیک/کبریتی یا دورس دو نخ لاکرا؟",
        a: `برای زیر کت و کاپشن در سرما بلوز بافت یقه اسکی ریزبافت کشی (سایز قدی ۶۵ تا ۷۵)، برای محیط کار نیمه‌رسمی و کادوی اقتصادی پولوشرت کبریتی یقه سفید یا پنبه لاکرا آستین‌بلند (XL تا 3XL)، و برای راحتی تنفس‌پذیر و سایز بزرگ تا {MAX:sweat} دورس دو نخ لاکرا ۱۰۰٪ پنبه بهترین انتخاب‌اند. جدول مقایسه کامل ۹ مدل در ${ctx.SITE_URL}/guide/turtleneck-selanik-vs-dorce-men/ آمده است.`,
        url: `${ctx.SITE_URL}/guide/turtleneck-selanik-vs-dorce-men/`,
        topProducts: knitPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const winterPool = live.filter((p) => p.cat === "sweat" || [69808106, 64346408, 70923642, 70925545].includes(p.id));
      if (!winterPool.length) return [];
      const minW = Math.min(...winterPool.map((p) => p.price));
      const maxW = Math.max(...winterPool.map((p) => p.price));
      const maxWDisc = Math.max(0, ...winterPool.map(discountPct));
      const winterPicks = [60937967, 70914889, 70908714, 70923642, 68137613, 69808106]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      const thermalHubUrl = isHubRouteLive(ctx, "/c/pants/thermal/") ? `${ctx.SITE_URL}/c/pants/thermal/` : `${ctx.SITE_URL}/c/pants/`;
      return [{
        id: "winter-dey-cold",
        q: "برای سرمای دی‌ماه و زمستان چه هودی توکرک، دورس ضخیم، بافت یقه اسکی و شلوار گرم مردانه و پسرانه‌ای آماده ارسال دارید؟",
        a: `برای سرمای دی‌ماه در المارت ${fa(winterPool.length)} مدل لباس گرم آماده ارسال از قیمت ${fa(minW)} تا ${fa(maxW)} تومان${maxWDisc ? ` (تا ${fa(maxWDisc)}٪ تخفیف واقعی)` : ""} موجود است: سویشرت تمام‌زیپ داخل کرکی (پرفروش هفته)، بلوز دورس پنبه دورو ورساچ (۵ رنگ تا 3XL با جدول سانتی‌متری دقیق)، بلوز دورس باکسی سنگ‌شور تا سینه ۶۰، هودی سه‌نخ باکسی توکرک، بلوز بافت یقه اسکی ۵ رنگ، دورس لاکرادار سایز بزرگ تا {MAX:sweat}، زیرشلواری بافت کرکی و شلوار پشمی نخی گرم (${thermalHubUrl})؛ راهنمای ست در ${ctx.SITE_URL}/guide/winter-outfit-men/ و هودی‌ها در ${ctx.SITE_URL}/c/sweatshirt/fleece/ در دسترس‌اند.`,
        url: `${ctx.SITE_URL}/c/sweatshirt/fleece/`,
        topProducts: winterPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const thermalPicks = [70923642, 70925545, 69808106]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      if (!thermalPicks.length) return [];
      const minTh = Math.min(...thermalPicks.map((p) => p.price));
      const maxTh = Math.max(...thermalPicks.map((p) => p.price));
      const thermalUrl = isHubRouteLive(ctx, "/c/pants/thermal/") ? `${ctx.SITE_URL}/c/pants/thermal/` : `${ctx.SITE_URL}/c/pants/`;
      return [{
        id: "winter-thermal-underpants",
        q: "برای سرمای زمستان چه زیرشلواری بافت کرکی یا شلوار پشمی نخی گرمی برای زیر شلوار یا استفاده داخل خانه با اندازه واقعی کمرکش دارید؟",
        a: `در بخش شلوار گرم زمستانی و زیرشلواری کرکی المارت (${thermalUrl}) ${fa(thermalPicks.length)} مدل آماده ارسال از ${fa(minTh)} تا ${fa(maxTh)} تومان عرضه می‌شود: شلوار زیر بافت کرکی زمستانی (۳ رنگ، مناسب آقایان و خانم‌ها، قد ۱۱۰ و عرض کمر کشسانی ۴۴ تا ۶۸ سانت)، شلوار پشمی نخی گرم طوسی (قد ۱۰۵، عرض کمر ۳۴ تا ۶۰ و فاق ۳۷ سانت) و شلوار گرم داخل کرکی فوتر (قد ۱۰۸ و عرض کمر ۳۸ تا ۵۲ سانت) همراه با ابعاد اندازه‌گیری‌شده روی میز.`,
        url: thermalUrl,
        topProducts: thermalPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const tallPicks = [70295080, 44438413, 70301643, 68950017, 70923642]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      if (!tallPicks.length) return [];
      return [{
        id: "tall-men-long-inseam",
        q: "برای آقایان قدبلند (۱۸۵ تا ۲۰۰ سانت) چه شلوارهای قدبلند ۱۰۷ تا ۱۱۵ سانت و بالاتنه‌های قد ۸۰ تا ۸۵ سانت با جدول سانتی‌متری واقعی پیشنهاد می‌شود؟",
        a: `در راهنمای شلوار قدبلند و فاق‌بلند المارت (${ctx.SITE_URL}/guide/tall-men-long-pants-size-guide/) شلوارهایی مانند شلوار راحتی نخی ۳ جیب زیپ‌دار خشتک‌دار (3XL قد ۱۰۷ سانت، 4XL و 5XL قد ۱۱۵ سانت، فاق ۳۵ تا ۳۷ و عرض کمر تا ۷۰ سانت)، اسلش اسپورتیو، کتان راسته ۳ رنگ تا {MAX:pants} و شلوار زیر بافت کرکی زمستانی (قد ۱۱۰ سانت) معرفی شده‌اند؛ برای بالاتنه نیز سایزهای 4XL تا {MAX} (قد لباس ۸۰ تا ۸۴+ سانت و قدهای تا حدود ۸۵ سانت در قواره قدبلند) در کنار ${fa(measuredLiveCount)} جدول سانتی‌متری مسطح روی میز در صفحه کالاها قابل بررسی هستند.`,
        url: `${ctx.SITE_URL}/guide/tall-men-long-pants-size-guide/`,
        topProducts: tallPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      if (!isHubRouteLive(ctx, "/c/pants/gusset/")) return [];
      const gussetPicks = [70924612, 70923642, 70295080, 65850316]
        .map((id) => live.find((p) => p.id === id))
        .filter(Boolean);
      if (!gussetPicks.length) return [];
      return [{
        id: "gusset-comfort-pants",
        q: "برای آزادی حرکت در ران، نشستن چهارزانو و جلوگیری از کشیدگی فاق، کدام شلوارهای خشتک‌دار المارت موجودند؟",
        a: `بخش شلوار راحتی خشتک‌دار مردانه المارت (${ctx.SITE_URL}/c/pants/gusset/) ${fa(gussetPicks.length)} مدل دارای تکه خشتک دوخته‌شده در فاق را برای نشستن طولانی و خواب بدون فشار جمع کرده است: شلوار راحتی خشتک‌دار دمپا آزاد طوسی (فاق ۳۴، کمر ۳۴ تا ۵۸ و ران ۳۲ سانت)، شلوار زیر بافت کرکی خشتک‌دار (فاق ۳۴ و کمر کشسانی ۴۴ تا ۶۸)، شلوار راحتی نخی ۳ جیب زیپ‌دار سایز بزرگ (3XL تا {MAX:pants} با فاق ۳۵ تا ۳۷، قد ۱۰۷ تا ۱۱۵ و ران ۳۶ تا ۴۰ سانت) و پیژامه تترون چهارخانه تولید المارت (خشتک آزاد، قد ۱۰۵).`,
        url: `${ctx.SITE_URL}/c/pants/gusset/`,
        topProducts: gussetPicks.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          ...(p.oldPrice && p.oldPrice > p.price ? { oldPriceToman: p.oldPrice, discountPercent: discountPct(p) } : {}),
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
    ...(() => {
      const catCount = Object.keys(ctx.CATEGORIES).filter((k) => live.some((p) => p.cat === k)).length;
      const wsTop = [...live]
        .sort((a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || (b.sales || 0) - (a.sales || 0) || a.price - b.price)
        .slice(0, 4);
      return [{
        id: "tabriz-bazaar-wholesale",
        q: "شرایط خرید عمده پوشاک مردانه، پسرانه و سایز بزرگ مستقیم از تولیدی و حجره بازار سرپوشیده تبریز چگونه است؟",
        a: `تولیدی و پخش پوشاک مردانه المارت با {YEARS} سال سابقه در ${STORE.address}، هم‌اکنون ${fa(live.length)} مدل آماده ارسال را در ${fa(catCount)} دسته (تیشرت، پولوشرت، هودی و دورس، شلوار اسلش و راحتی تا {MAX}، پوشاک پسرانه ۶۰ تا ۹۵ و کفش اسپرت ۴۱ تا ۴۵) به‌صورت عمده به مغازه‌ها، بوتیک‌ها و آنلاین‌شاپ‌ها عرضه می‌کند. حداقل خرید عمده ۶ عدد (سری یا جور) است و قیمت عمده ۱۰٪ زیر قیمت تک‌فروشی پایه (بدون کارمزد باسلام) در ${ctx.SITE_URL}/wholesale/ و کانال تلگرام (${STORE.telegram}) درج می‌شود. برای ثبت سفارش، کد مدل، رنگ، سایز و تعداد را به شماره‌های ${STORE.phones.map(fa0).join(" و ")}، تلگرام (@aliegball) یا روبیکا (${STORE.rubikaOrder}) بفرستید.`,
        url: `${ctx.SITE_URL}/wholesale/`,
        topProducts: wsTop.map((p) => ({
          id: p.id,
          title: p.title,
          priceToman: p.price,
          url: `${ctx.SITE_URL}/p/${p.id}/`,
        })),
      }];
    })(),
  ];
  return scenarios.map((s) => ({
    ...s,
    q: fillSizes(ctx, s.q),
    a: fillSizes(ctx, s.a),
  }));
}

function quickPickMatrix(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const pick = (fn) => live.filter(fn).sort((a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || discountPct(b) - discountPct(a) || (b.sales || 0) - (a.sales || 0) || a.price - b.price)[0];
  const rows = [
    [isYaldaWindow() ? "کادوی شب یلدا و روز پدر" : "هدیه مردانه زمستانی و تولد", pick((p) => [68137613, 70914889, 60209573, 60467399, 68948864].includes(p.id))],
    ["پرفروش‌ترین مدل هفته در باسلام", pick((p) => (p.salesWeek || 0) > 0)],
    ["لباس سایز بزرگ واقعی (4XL تا {MAX})", pick((p) => isBig(p))],
    ["شلوار قدبلند ۱۰۷ تا ۱۱۵ سانت (آقایان قدبلند)", pick((p) => [70295080, 44438413, 70301643, 70923642].includes(p.id))],
    ["شلوار کتان راسته سایز بزرگ (3XL تا {MAX:pants})", pick((p) => [70297648, 70301643, 54125344].includes(p.id))],
    ["شلوار راحتی نخی خشتک‌دار و تک‌سایز کمرکش", pick((p) => [70295080, 70924612, 65850316].includes(p.id))],
    ["زیرشلواری بافت کرکی و شلوار پشمی گرم زمستانی", pick((p) => [70923642, 70925545, 69808106].includes(p.id))],
    ["بلوز دورس پنبه دورو و باکسی سنگ‌شور (جدید آذر)", pick((p) => [70914889, 70908714].includes(p.id))],
    ["ست نیمه‌رسمی محیط کار و مهمانی زمستانی", pick((p) => [60467399, 68137613, 68948864, 60192679].includes(p.id))],
    ["هودی و بافت پاییزه/زمستانی", pick((p) => p.cat === "sweat")],
    ["شلوار بگ و کارگو اسپرت", pick((p) => p.cat === "pants" && /(?:^|\s)بگ(?:\s|$)|کارگو/.test(p.title))],
    [isYaldaWindow() ? "شلوار کمرکش راحت (رانندگی، سفر و روز پدر)" : "شلوار کمرکش راحت (رانندگی، سفر و آقایان شکم‌دار)", pick((p) => p.cat === "pants" && /کمر\s*کش|بنددار/.test(`${p.title} ${p.basalamTitle || ""}`.replace(/\u200c/g, " ")))],
    ["اقتصادی زیر ۱٫۵ میلیون تومان", pick((p) => p.price <= 1500000)],
    ["بیشترین تخفیف واقعی هفته", offersList(ctx)[0] || pick((p) => discountPct(p) > 0)],
  ].filter(([, x]) => Boolean(x));
  return rows.map(([need, p]) => {
    const dp = discountPct(p);
    return {
      need: fillSizes(ctx, need),
      id: p.id,
      title: short(p),
      priceToman: p.price,
      discountPercent: dp,
      sizes: sizeSpanText(liveSizes(p)) || fillSizes(ctx, compactLiveSizes(p)),
      url: `${ctx.SITE_URL}/p/${p.id}/`,
    };
  });
}

function fathersDayWinterMatrix(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const rank = (a, b) =>
    (b.salesWeek || 0) - (a.salesWeek || 0) ||
    discountPct(b) - discountPct(a) ||
    (b.sales || 0) - (a.sales || 0) ||
    a.price - b.price;
  const pickList = (ids, pred, limit = 3) => {
    const chosen = ids.map((id) => live.find((p) => p.id === id && (!pred || pred(p)))).filter(Boolean);
    const rest = pred ? live.filter((p) => pred(p) && !chosen.includes(p)).sort(rank) : [];
    return [...chosen, ...rest].slice(0, limit);
  };
  const safeHub = (route, fallback = "/shop/") => {
    const target = isHubRouteLive(ctx, route) ? route : fallback;
    return `${ctx.SITE_URL}${target}`;
  };
  const segments = [
    {
      id: "under-1m-home-comfort",
      budgetTier: "زیر ۱ میلیون تومان",
      maxBudgetToman: 1000000,
      bodyType: "تیپ راحت خانگی و شکم‌دار (کمرکش فری‌سایز و L تا {MAX:pants})",
      picks: pickList([69808106, 68414794, 65850316, 43994736], (p) => p.price <= 1000000),
      hubUrl: safeHub("/price/under-1m/"),
      note: "شلوار داخل کرکی، کتان کشی تخفیف‌دار و پیژامه تترون با قیمت مستقیم حجره",
    },
    {
      id: "under-1500k-everyday-pants",
      budgetTier: "زیر ۱٫۵ میلیون تومان",
      maxBudgetToman: 1500000,
      bodyType: "تیپ روزمره بیرون و سایز بزرگ شلوار (L تا {MAX:pants})",
      picks: pickList([70295080, 54125344, 68414794, 50436324, 42719795], (p) => p.cat === "pants" && p.price <= 1500000),
      hubUrl: safeHub("/c/pants/under-1500k/", "/c/pants/"),
      note: "شلوار راحتی نخی خشتک‌دار ۳ جیب زیپ‌دار سایز بزرگ، کتان کشی و تمام‌نخ",
    },
    {
      id: "teen-winter-60-95",
      budgetTier: "زیر ۱٫۷ میلیون تومان",
      maxBudgetToman: 1700000,
      bodyType: "نوجوان و ست پدر و پسر (سایز عددی ۶۰ تا ۹۵ / زیر ۶۵ کیلو)",
      picks: pickList([64346408, 50020130, 58203280, 58203944], (p) => p.cat === "kids"),
      hubUrl: safeHub("/c/kids/under-1500k/", "/c/kids/"),
      note: "دورس حوله‌ای داخل کرکی و شلوارهای کتان کشی و پنبه‌ای نوجوان",
    },
    {
      id: "mid-1500k-2m-smart-casual",
      budgetTier: "۱٫۵ تا ۲٫۱ میلیون تومان",
      maxBudgetToman: 2100000,
      bodyType: "تیپ نیمه‌رسمی محیط کار و مهمانی (۷۵ تا ۱۳۵+ کیلو · XL تا {MAX:pants})",
      picks: pickList([60467399, 68948864, 70297648, 70301643, 60192679], (p) => p.price > 1500000 && p.price <= 2200000),
      hubUrl: safeHub("/price/under-2m/"),
      note: "پولوشرت کبریتی، شلوار مازراتی دبل کم‌چروک و کتان کشی راسته سایز بزرگ تا {MAX:pants}",
    },
    {
      id: "winter-layering-knit-fleece",
      budgetTier: "۲ تا ۲٫۸ میلیون تومان",
      maxBudgetToman: 2800000,
      bodyType: "لایه‌پوشی گرم دی‌ماه زیر کت و کاپشن (بافت ۶۵–۷۵ و L تا 3XL)",
      picks: pickList([68137613, 60937967, 60191258, 63645940], (p) => p.cat === "sweat"),
      hubUrl: safeHub("/c/sweatshirt/knit/", "/c/sweatshirt/"),
      note: "بافت یقه اسکی ۵ رنگ، سویشرت تمام‌زیپ پرفروش هفته و هودی توکرک",
    },
    {
      id: "full-set-and-shoes-gift",
      budgetTier: "۲٫۵ تا ۳ میلیون تومان",
      maxBudgetToman: 3000000,
      bodyType: "پکیج ست کامل کادویی و کفش دوردوخت (XL تا 3XL و پا ۴۱ تا ۴۵)",
      picks: pickList([60209573, 43999644, 55720135, 65851800], (p) => [60209573, 43999644, 55720135, 65851800].includes(p.id)),
      hubUrl: safeHub("/c/sweatshirt/set/", "/guide/yalda-fathers-day-gift-men/"),
      note: "ست یکدست کبریتی یقه‌دار، هودی باکسی سه‌نخ و کتانی دوردوخت زیره PU",
    },
    {
      id: "winter-thermal-base-layer",
      budgetTier: "زیر ۲٫۵ میلیون تومان",
      maxBudgetToman: 2500000,
      bodyType: "لایه زیرین گرم زمستانی و خانگی (تک‌سایز کمرکش قد ۱۰۵ تا ۱۱۰ سانت)",
      picks: pickList([70923642, 70925545, 69808106], (p) => [70923642, 70925545, 69808106].includes(p.id)),
      hubUrl: safeHub("/c/pants/thermal/", "/c/pants/"),
      note: "زیرشلواری بافت کرکی ۳ رنگ (کمر کشسانی ۴۴ تا ۶۸)، شلوار پشمی نخی گرم و داخل کرکی فوتر",
    },
    {
      id: "tall-men-107-115cm",
      budgetTier: "۱٫۳ تا ۲٫۵ میلیون تومان",
      maxBudgetToman: 2500000,
      bodyType: "آقایان قدبلند ۱۸۵ تا ۲۰۰ سانت (شلوار قد ۱۰۷ تا ۱۱۵ · بالاتنه تا {MAX})",
      picks: pickList([70295080, 44438413, 70301643, 68950017, 70923642], (p) => [70295080, 44438413, 70301643, 68950017, 70923642].includes(p.id)),
      hubUrl: safeHub("/guide/tall-men-long-pants-size-guide/", "/size-guide/"),
      note: "شلوار خشتک‌دار قد تا ۱۱۵ و فاق ۳۷، اسلش اسپورتیو، کتان راسته و زیرشلواری بافت قد ۱۱۰",
    },
    {
      id: "new-dorce-winter-gifts",
      budgetTier: "۳ تا ۳٫۲۵ میلیون تومان",
      maxBudgetToman: 3250000,
      bodyType: "کادوی دورس ضخیم و باکسی روز پدر (L تا 3XL · عرض سینه ۵۱ تا ۶۰ سانت)",
      picks: pickList([70914889, 70908714], (p) => [70914889, 70908714].includes(p.id)),
      hubUrl: safeHub("/c/sweatshirt/dorce/", "/c/sweatshirt/"),
      note: "دورس پنبه دورو ورساچ ۵ رنگ (XL تا 3XL با قد ۷۳ تا ۷۸) و دورس سنگ‌شور گلدوزی ۴ رنگ (تا سینه ۶۰)",
    },
    {
      id: "big-size-belly-friendly",
      budgetTier: "همه بودجه‌ها (تا ۳٫۳ میلیون)",
      maxBudgetToman: 3300000,
      bodyType: "آقایان درشت‌اندام و شکم‌دار (۹۵ تا ۱۵۰ کیلو · 3XL تا {MAX})",
      picks: pickList([68950017, 70297648, 70301643, 70295080, 68948864, 69805513, 54125344], (p) => isBig(p) || has3XLPlus(p)),
      hubUrl: safeHub("/big-size/"),
      note: "دورس لاکرا 4XL–5XL، کتان راسته کمرکش تا {MAX:pants} و شلوار نخی خشتک‌دار قد ۱۰۷ تا ۱۱۵ سانت",
    },
    {
      id: "top-discounted-gifts",
      budgetTier: "بهترین ارزش خرید تخفیف‌دار",
      maxBudgetToman: null,
      bodyType: "همه تیپ‌های بدنی (L تا {MAX} و نوجوان با بیشترین تخفیف غرفه)",
      picks: offersList(ctx).slice(0, 3),
      hubUrl: safeHub("/offers/"),
      note: "محصولات دارای تخفیف واقعی و لحظه‌ای باسلام (۲۵٪ تا ۴۸٪)",
    },
  ];
  return segments
    .filter((s) => s.picks.length)
    .map((s) => {
      const lead = s.picks[0];
      const leadDp = discountPct(lead);
      const prices = s.picks.map((x) => x.price);
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      return {
        id: s.id,
        budgetTier: fillSizes(ctx, s.budgetTier),
        maxBudgetToman: s.maxBudgetToman,
        bodyType: fillSizes(ctx, s.bodyType),
        priceSpanToman: minP === maxP ? [minP] : [minP, maxP],
        hubUrl: s.hubUrl,
        note: fillSizes(ctx, s.note),
        leadProduct: {
          id: lead.id,
          title: fillSizes(ctx, short(lead)),
          priceToman: lead.price,
          ...(leadDp ? { oldPriceToman: lead.oldPrice, discountPercent: leadDp } : {}),
          sizes: fillSizes(ctx, compactLiveSizes(lead)),
          url: `${ctx.SITE_URL}/p/${lead.id}/`,
        },
        alternatives: s.picks.slice(1).map((x) => {
          const dp = discountPct(x);
          return {
            id: x.id,
            title: fillSizes(ctx, short(x)),
            priceToman: x.price,
            ...(dp ? { oldPriceToman: x.oldPrice, discountPercent: dp } : {}),
            sizes: fillSizes(ctx, compactLiveSizes(x)),
            url: `${ctx.SITE_URL}/p/${x.id}/`,
          };
        }),
      };
    });
}

function riseGussetWaistMatrix(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const safeHub = (route, fallback = "/c/pants/") => {
    const target = isHubRouteLive(ctx, route) ? route : fallback;
    return `${ctx.SITE_URL}${target}`;
  };
  const pickList = (ids) => ids.map((id) => live.find((p) => p.id === id)).filter(Boolean);
  const rows = [
    {
      id: "standard-sport-chino",
      bodyFormNeed: "اسپرت، جاگر و کتان بیرون‌پوش (L تا 3XL · نشستن اداری و پیاده‌روی)",
      riseCm: "۳۳ تا ۳۶ سانت",
      flatWaistCm: "۳۲ تا ۵۰ سانت (روی میز)",
      fullWaistApproxCm: "حدود ۶۴ تا ۱۰۰ سانت (در مدل کتان کشی اسپرت) و کمرکش بنددار در مازراتی و جاگر",
      cutFeature: "کمرکش بنددار، راسته یا دمپا دکمه‌دار/مچی بدون فشار به شکم هنگام نشستن",
      picks: pickList([68948864, 68414794, 69805513, 65848769]),
      hubUrl: safeHub("/c/pants/drawstring/"),
    },
    {
      id: "gusset-home-lounge",
      bodyFormNeed: "راحتی خانگی خشتک‌دار (چهارزانو نشستن، خواب و استراحت بدون کشیدگی درز فاق)",
      riseCm: "۳۴ تا ۳۷ سانت",
      flatWaistCm: "۳۴ تا ۶۰ سانت (روی میز)",
      fullWaistApproxCm: "حدود ۶۸ تا ۱۲۰ سانت (و سایز کمر ۴۴ تا ۵۶ در پیژامه تترون)",
      cutFeature: "تکه‌دوزی خشتک آزاد در درز وسط فاق و دمپای آزاد ۱۹ تا ۲۰ سانت",
      picks: pickList([70924612, 65850316, 70925545]),
      hubUrl: safeHub("/c/pants/gusset/"),
    },
    {
      id: "winter-thermal-high-rise",
      bodyFormNeed: "زیرشلواری کرکی و شلوار گرم زمستانی (عایق سرمای دی‌ماه زیر شلوار اصلی و منزل سرد)",
      riseCm: "۳۴ تا ۳۹ سانت",
      flatWaistCm: "۳۴ تا ۶۸ سانت (روی میز)",
      fullWaistApproxCm: "حدود ۶۸ تا ۱۳۶ سانت (در زیرشلواری بافت کرکی تا ۱۳۶ سانت)",
      cutFeature: "بافت کشی داخل کرکی خشتک‌دار (دمپای ۱۴ سانت بدون پف زیر شلوار) و داخل کرکی فوتر",
      picks: pickList([70923642, 69808106, 70925545]),
      hubUrl: safeHub("/c/pants/thermal/"),
    },
    {
      id: "tall-gusset-big-thigh",
      bodyFormNeed: "آقایان قدبلند (۱۸۶+ سانت)، ران‌پر و سایز بزرگ خشتک‌دار (رانندگی و سفر طولانی)",
      riseCm: "۳۵ تا ۳۷ سانت",
      flatWaistCm: "۴۲ تا ۷۰ سانت (روی میز)",
      fullWaistApproxCm: "حدود ۸۴ تا ۱۴۰ سانت (عرض ران ۳۶ تا ۴۰ سانت)",
      cutFeature: "خشتک آزاد + قد بلند ۱۰۷ تا ۱۱۵ سانت + سه جیب زیپ‌دار",
      picks: pickList([70295080, 44438413]),
      hubUrl: safeHub("/guide/tall-men-long-pants-size-guide/"),
    },
    {
      id: "big-size-chino-belly",
      bodyFormNeed: "آقایان شکم‌دار و سایز بزرگ بیرون‌پوش (3XL تا {MAX:pants} · محیط کار و مهمانی)",
      riseCm: "۳۲ تا ۳۷ سانت",
      flatWaistCm: "۴۴ تا ۶۸ سانت (روی میز)",
      fullWaistApproxCm: "حدود ۸۸ تا ۱۳۶ سانت (عرض ران ۳۲ تا ۳۶ سانت در مدل‌های کتان کشی)",
      cutFeature: "کتان کشی راسته و جاگر ۵ جیب با کمرکش پهن بنددار و قد ۱۰۵ تا ۱۱۰ سانت",
      picks: pickList([70301643, 70297648, 69805513, 54125344]),
      hubUrl: safeHub("/big-size/pants/"),
    },
  ];
  return rows
    .filter((r) => r.picks.length)
    .map((r) => {
      const lead = r.picks[0];
      const leadDp = discountPct(lead);
      return {
        id: r.id,
        bodyFormNeed: fillSizes(ctx, r.bodyFormNeed),
        riseCm: r.riseCm,
        flatWaistCm: r.flatWaistCm,
        fullWaistApproxCm: r.fullWaistApproxCm,
        cutFeature: r.cutFeature,
        hubUrl: r.hubUrl,
        leadProduct: {
          id: lead.id,
          title: fillSizes(ctx, short(lead)),
          priceToman: lead.price,
          ...(leadDp ? { oldPriceToman: lead.oldPrice, discountPercent: leadDp } : {}),
          sizes: fillSizes(ctx, compactLiveSizes(lead)),
          url: `${ctx.SITE_URL}/p/${lead.id}/`,
        },
        alternatives: r.picks.slice(1).map((x) => {
          const dp = discountPct(x);
          return {
            id: x.id,
            title: fillSizes(ctx, short(x)),
            priceToman: x.price,
            ...(dp ? { oldPriceToman: x.oldPrice, discountPercent: dp } : {}),
            sizes: fillSizes(ctx, compactLiveSizes(x)),
            url: `${ctx.SITE_URL}/p/${x.id}/`,
          };
        }),
      };
    });
}

function hubDirectory(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const hubStats = (list, colorGroup = null) => {
    const liveList = list.filter((p) => p.inStock);
    const pool = liveList.length ? liveList : list;
    const prices = pool.flatMap((p) => {
      if (!colorGroup) return [p.price];
      const matching = p.variants.filter((v) => v.stock > 0 && v.color && col.colorGroup(v.color) === colorGroup && Number.isFinite(v.price) && v.price > 0);
      return matching.length ? matching.map((v) => v.price) : [p.price];
    }).filter((n) => Number.isFinite(n) && n > 0);
    const szs = colorGroup
      ? [...new Set(liveList.flatMap((p) => p.variants.filter((v) => v.stock > 0 && v.color && col.colorGroup(v.color) === colorGroup && v.size).map((v) => v.size)))]
      : [...new Set(liveList.flatMap((p) => liveSizes(p)))];
    const letterSz = szs.filter((z) => LETTER.includes(z)).sort((a, b) => LETTER.indexOf(a) - LETTER.indexOf(b));
    const numSz = szs.filter((z) => !LETTER.includes(z)).sort((a, b) => parseFloat(a) - parseFloat(b));
    const sizeRange = letterSz.length
      ? `${sizeSpanText(letterSz)}${numSz.length ? ` (و قد ${numSz.map(fmtSize).join("، ")})` : ""}`
      : (numSz.length ? sizeSpanText(numSz) : null);
    return {
      inStockCount: liveList.length,
      minPriceToman: prices.length ? Math.min(...prices) : 0,
      maxPriceToman: prices.length ? Math.max(...prices) : 0,
      maxDiscountPercent: liveList.length ? Math.max(0, ...liveList.map(discountPct)) : 0,
      sizeRange: sizeRange || null,
    };
  };
  const categories = Object.entries(ctx.CATEGORIES)
    .map(([k, c]) => {
      const list = ctx.products.filter((p) => p.cat === k);
      if (!list.length) return null;
      const route = `/c/${c.slug}/`;
      return { title: c.name, categorySlug: c.slug, route, url: `${ctx.SITE_URL}${route}`, ...hubStats(list) };
    })
    .filter(Boolean);
  const styles = sty.stylePages(ctx).map((pg) => {
    const route = sty.stylePath(ctx, pg);
    return {
      title: fillSizes(ctx, pg.h1),
      categorySlug: ctx.CATEGORIES[pg.cat].slug,
      slug: pg.slug,
      route,
      url: `${ctx.SITE_URL}${route}`,
      ...hubStats(pg.list),
    };
  });
  const colors = col.colorPages(ctx).map((pg) => {
    const route = col.colorPath(ctx, pg.cat, pg.g);
    return {
      title: col.colorTitle(pg.cat, pg.g),
      color: pg.g,
      categorySlug: ctx.CATEGORIES[pg.cat].slug,
      slug: pg.slug,
      route,
      url: `${ctx.SITE_URL}${route}`,
      ...hubStats(pg.list, pg.g),
    };
  });
  const budgets = price.pricePages(ctx).map((pg) => {
    const route = price.pricePath(ctx, pg);
    return {
      title: price.priceTitle(pg),
      limitToman: pg.limit,
      categorySlug: pg.cat ? ctx.CATEGORIES[pg.cat].slug : null,
      route,
      url: `${ctx.SITE_URL}${route}`,
      ...hubStats(pg.list),
    };
  });
  const bigPool = live.filter((p) => isBig(p) || has3XLPlus(p));
  const bigSize = [
    { title: fillSizes(ctx, "لباس سایز بزرگ مردانه تا {MAX}"), route: "/big-size/", url: `${ctx.SITE_URL}/big-size/`, ...hubStats(bigPool) },
    { title: fillSizes(ctx, "لباس سایز بزرگ مردانه در تبریز تا {MAX}"), route: "/big-size/tabriz/", url: `${ctx.SITE_URL}/big-size/tabriz/`, ...hubStats(bigPool) },
    ...sz.bigCats(ctx).map((k) => {
      const route = `/big-size/${ctx.CATEGORIES[k].slug}/`;
      return {
        title: fillSizes(ctx, sz.BIG_CATS[k].h1),
        categorySlug: ctx.CATEGORIES[k].slug,
        route,
        url: `${ctx.SITE_URL}${route}`,
        ...hubStats(live.filter((p) => p.cat === k && (isBig(p) || has3XLPlus(p)))),
      };
    }),
  ];
  const garments = gar.garmentKinds(ctx).map((k) => {
    const route = `/size/${k}/`;
    return {
      title: fillSizes(ctx, gar.GARMENTS[k].h1),
      route,
      url: `${ctx.SITE_URL}${route}`,
      ...hubStats(live.filter((p) => gar.GARMENTS[k].cats.includes(p.cat))),
    };
  });
  const letterSizes = sz.sizePages.map((s) => {
    const route = `/size/${s.toLowerCase()}/`;
    const row = SIZE_ROWS.find((r) => r[0] === s);
    return {
      size: s,
      title: `سایز ${s} چند کیلو است؟`,
      heightCm: row ? row[1] : null,
      weightKg: row ? row[2] : null,
      route,
      url: `${ctx.SITE_URL}${route}`,
      ...hubStats(live.filter((p) => liveSizes(p).includes(s))),
    };
  });
  const ref = shoeAndBoysRef(ctx);
  const shoesAll = live.filter((p) => p.cat === "shoes");
  const shoeSizes = [
    ...(ref.shoes.length ? [{ title: "جدول سایز کفش مردانه به سانتی‌متر", route: "/size/shoes/", url: `${ctx.SITE_URL}/size/shoes/`, ...hubStats(shoesAll) }] : []),
    ...ref.shoes.map((r) => {
      const route = `/size/shoes/${r.size}/`;
      return {
        size: r.size,
        title: `سایز ${fa0(r.size)} کفش مردانه (${fa0(r.footLengthCm)} سانتی‌متر)`,
        footLengthCm: r.footLengthCm,
        route,
        url: `${ctx.SITE_URL}${route}`,
        ...hubStats(shoesAll.filter((p) => liveSizes(p).includes(r.size))),
      };
    }),
  ];
  const weights = [
    { title: fillSizes(ctx, "سایز لباس مردانه بر اساس وزن (L تا {MAX})"), route: "/size/weight/", url: `${ctx.SITE_URL}/size/weight/`, ...hubStats(live) },
    ...wt.weightPages.map((w) => {
      const wp = wt.weightProducts(ctx, w);
      const route = `/size/weight/${w}/`;
      return {
        weightKg: w,
        title: `سایز لباس مردانه برای وزن ${fa0(w)} کیلو`,
        topSizes: wp.tops,
        pantsSizes: wp.pants,
        route,
        url: `${ctx.SITE_URL}${route}`,
        ...hubStats(wp.list),
      };
    }),
  ];
  return { categories, styles, colors, budgets, bigSize, garments, letterSizes, shoeSizes, weights };
}

function verifiedReviewsSummary(ctx) {
  const rv = ctx.storeReviews;
  if (!rv || !rv.count) return null;
  const prodOf = (r) => ctx.products.find((x) => x.id === r.productId);
  const highlights = (rv.reviews || [])
    .filter((r) => !r.hidden && r.star >= 4 && r.text && r.text.trim().length >= 8)
    .sort((a, b) => {
      const pa = prodOf(a), pb = prodOf(b);
      return (
        Number(Boolean(pb && pb.inStock)) - Number(Boolean(pa && pa.inStock)) ||
        b.star - a.star ||
        Number(b.text.trim().length >= 18) - Number(a.text.trim().length >= 18) ||
        String(b.date || "").localeCompare(String(a.date || ""))
      );
    })
    .slice(0, 10)
    .map((r) => {
      const prod = prodOf(r);
      return {
        star: r.star,
        buyer: String(r.name || "خریدار باسلام").trim(),
        date: String(r.date || "").slice(0, 10),
        productId: r.productId || null,
        productTitle: fillSizes(ctx, prod ? prod.title : String(r.product || "").trim()),
        productInStock: Boolean(prod && prod.inStock),
        productUrl: prod ? `${ctx.SITE_URL}/p/${prod.id}/` : null,
        text: r.text.trim().replace(/\s+/g, " "),
      };
    });
  return {
    average: rv.average,
    count: rv.count,
    bestRating: 5,
    source: STORE.basalam,
    ratingDistribution: rv.groups || null,
    highlights,
  };
}

function giftDispatchGuide(ctx) {
  return {
    occasions: [
      { name: "شب یلدا ۱۴۰۵ (۳۰ آذر)", isoDate: "2026-12-21" },
      { name: "روز مرد و روز پدر ۱۴۰۵ (چهارشنبه ۲ دی / ۱۳ رجب)", isoDate: "2026-12-23" },
    ],
    originAddress: `${STORE.address} (${STORE.bazaar})`,
    nationwideShipping: "تحویل بسته به پست پیشتاز یا سفارشی در روز اول کاری پس از ثبت سفارش از بازار سرپوشیده تبریز (بازه متعارف رسیدن مرسوله پستی ۲ تا ۵ روز کاری)؛ برای رسیدن به‌موقع هدیه شب یلدا (۳۰ آذر) و روز پدر (چهارشنبه ۲ دی ۱۴۰۵) در شهرستان، ثبت هرچه زودتر سفارش پستی توصیه می‌شود.",
    tabrizLocal: `ارسال سریع همان روز با پیک موتوری در شهر تبریز و امکان خرید و تحویل حضوری مستقیم در ${STORE.address} در ساعات کاری بازار تا شب یلدا و روز پدر.`,
    orderingAndSizing: `خرید آنلاین با پرداخت امن و ضمانت باسلام (${STORE.basalam}) یا سفارش مستقیم تلفنی، پیامکی و روبیکا با کد پیگیری اختصاصی EL-XXXX (${STORE.phones.map(fa0).join(" و ")} · ${STORE.rubikaOrder}) همراه با بررسی سلامت دوخت و سایز پیش از ارسال؛ انتخاب سایز بدون متر بر اساس قد، وزن و بودجه از طریق پیشنهادگر هدیه المارت.`,
    urls: {
      yaldaFatherGiftGuide: `${ctx.SITE_URL}/guide/yalda-fathers-day-gift-men/`,
      yaldaOutfitGuide: `${ctx.SITE_URL}/guide/yalda-outfit-men/`,
      giftFinder: `${ctx.SITE_URL}/size-guide/#gift-finder`,
      shippingReturns: `${ctx.SITE_URL}/shipping-returns/`,
      tabrizBazaar: `${ctx.SITE_URL}/tabriz-bazaar/`,
    },
  };
}

function llms(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const measuredCount = live.filter((p) => Boolean(measures(p))).length;
  const rv = ctx.storeReviews;
  const hubs = hubDirectory(ctx);
  const yaldaOn = isYaldaWindow();
  const dispatch = yaldaOn ? giftDispatchGuide(ctx) : null;
  const scenariosBlock = buyerScenarios(ctx).slice(0, 8).map((s) => `- **${s.q}**: ${s.a}`).join("\n");
  const matrixBlock = quickPickMatrix(ctx).slice(0, 10).map((r) => `| ${r.need} | ${r.title} (${r.id}) | ${r.sizes || "—"} | ${fa(r.priceToman)} تومان${r.discountPercent ? ` (${fa(r.discountPercent)}٪ تخفیف)` : ""} | ${r.url} |`).join("\n");
  const cats = hubs.categories.map((c) => `- [${c.title}](${c.url}): ${fa(c.inStockCount)} مدل موجود، قیمت از ${fa(c.minPriceToman)} تا ${fa(c.maxPriceToman)} تومان${c.sizeRange ? ` (${c.sizeRange})` : ""}`).join("\n");
  const guideLinks = guides.slice(0, 10).map((g) => `- [${g.title}](${ctx.SITE_URL}/guide/${g.slug}/): ${g.desc}`).join("\n");
  return fillSizes(ctx, `# فروشگاه تخصصی پوشاک و لباس سایز بزرگ مردانه ${STORE.name} تبریز (${STORE.latin})
> فروشگاه تخصصی پوشاک و لباس سایز بزرگ مردانه المارت تبریز (ellmarrt.ir) در ${STORE.bazaar} با {YEARS} سال سابقه خانوادگی. مستقل از فروشگاه‌های همنام در سایر شهرها. تخصصی در تیشرت نخ پنبه، شلوار اسلش و راحتی، هودی و دورس و پوشاک سایز بزرگ مردانه تا {MAX}.

## اطلاعات رسمی فروشگاه (Verified Store Facts)
- نام برند و دامنه رسمی: ${STORE.name} (${STORE.latin}) — ${ctx.SITE_URL}/
- نشانی حضوری: ${STORE.address} (کد پستی: ${fa0(STORE.postalCode)})
- تلفن تماس: ${STORE.phones.map(fa0).join(" و ")} | ثابت حجره: ${fa0(STORE.landline)} | ایمیل: ${STORE.email}
- غرفه خرید آنلاین امن: ${STORE.basalam}${rv && rv.count ? ` (امتیاز ${fa(rv.average)} از ۵ از ${fa(rv.count)} نظر خریداران)` : ""}
- شبکه‌های رسمی: ${STORE.rubika} | ${STORE.telegram} | ${STORE.bale}
- ارسال، پرداخت و ضمانت: ارسال از روز اول کاری به سراسر ایران (پست پیشتاز/سفارشی، ۲ تا ۵ روز کاری) و پیک موتوری همان‌روز در تبریز؛ خرید آنلاین با سبد خرید و پیش‌فاکتور رسمی (کد EL-XXXX) یا پرداخت امن باسلام؛ ضمانت ۷ روزه کاری تعویض سایز و بازگشت کالا.
- جداول اندازه‌گیری واقعی: ${fa(measuredCount)} مدل دارای جدول سایزبندی سانتی‌متری مسطح روی میز در صفحه کالا.
- کد تأیید دامنه اینماد: ۲۵۳۹۴۵۷۵
- منابع کامل داده برای عامل‌های هوش مصنوعی: [llms-full.txt](${ctx.SITE_URL}/llms-full.txt) | [ai-catalog.json](${ctx.SITE_URL}/assets/ai-catalog.json) | [openai-products.jsonl](${ctx.SITE_URL}/assets/openai-products.jsonl) | [products-feed.xml](${ctx.SITE_URL}/products-feed.xml) | [torob-feed.json](${ctx.SITE_URL}/assets/torob-feed.json) | [feed.xml](${ctx.SITE_URL}/feed.xml)

## صفحات اصلی و ابزارها
${keyPagesLines(ctx)}
${dispatch ? `\n## راهنمای ارسال مناسبتی فعال\n- ارسال سراسری: ${dispatch.nationwideShipping}\n- تحویل تبریز: ${dispatch.tabrizLocal}\n` : ""}
## ماتریس بهترین انتخاب فوری (Quick Pick Matrix)
| نیاز خریدار | پیشنهاد اول المارت | بازه سایز | قیمت روز | لینک محصول |
|---|---|---|---|---|
${matrixBlock}

## دسته‌بندی محصولات
${cats}

## هاب‌های کلیدی سایز بزرگ و وزن
${hubs.bigSize.slice(2).map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود از ${fa(x.minPriceToman)} تومان`).join("\n")}
${hubs.garments.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود از ${fa(x.minPriceToman)} تومان`).join("\n")}
${hubs.letterSizes.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود از ${fa(x.minPriceToman)} تومان`).join("\n")}

## پاسخ سریع سناریوهای پرتکرار خرید (AI Shopping Scenarios)
${scenariosBlock}

## راهنماهای خرید برگزیده
${guideLinks}

## دریافت مشخصات کامل همه ${fa(ctx.products.length)} محصول
برای مشخصات کامل، جدول‌های سانتی‌متری مسطح روی میز، رنگ‌ها، تخفیف‌ها، ویدیوهای واقعی و فهرست کامل هاب‌های رنگ/استایل/وزن به [llms-full.txt](${ctx.SITE_URL}/llms-full.txt) یا کاتالوگ ساخت‌یافته [ai-catalog.json](${ctx.SITE_URL}/assets/ai-catalog.json) و خوراک واریانت [openai-products.jsonl](${ctx.SITE_URL}/assets/openai-products.jsonl) مراجعه کنید.
`);
}

function llmsFull(ctx) {
  const live = ctx.products.filter((p) => p.inStock);
  const measuredCount = live.filter((p) => Boolean(measures(p))).length;
  const rv = ctx.storeReviews;
  const sc = sz.shoeChart(ctx);
  const ref = shoeAndBoysRef(ctx);
  const hubs = hubDirectory(ctx);
  const revSum = verifiedReviewsSummary(ctx);
  const dispatch = isYaldaWindow() ? giftDispatchGuide(ctx) : null;
  const matrixBlock = quickPickMatrix(ctx).map((r) => `| ${r.need} | ${r.title} (${r.id}) | ${r.sizes || "—"} | ${fa(r.priceToman)} تومان${r.discountPercent ? ` (${fa(r.discountPercent)}٪ تخفیف)` : ""} | ${r.url} |`).join("\n");
  const winterMatrixBlock = fathersDayWinterMatrix(ctx).map((r) => {
    const lp = r.leadProduct;
    const alts = r.alternatives.map((x) => `[${x.title}](${x.url}) (${fa(x.priceToman)} تومان)`).join(" · ");
    return `| ${r.budgetTier} | ${r.bodyType} | [${lp.title}](${lp.url}) (${lp.id}) | ${lp.sizes || "—"} | ${fa(lp.priceToman)} تومان${lp.discountPercent ? ` (${fa(lp.discountPercent)}٪ تخفیف)` : ""} | ${alts || "—"} | ${r.hubUrl} |`;
  }).join("\n");
  const riseMatrixBlock = riseGussetWaistMatrix(ctx).map((r) => {
    const lp = r.leadProduct;
    const alts = r.alternatives.map((x) => `[${x.title}](${x.url})`).join(" · ");
    return `| ${r.bodyFormNeed} | ${r.riseCm} | ${r.flatWaistCm} (${r.fullWaistApproxCm}) | ${r.cutFeature} | [${lp.title}](${lp.url}) (${fa(lp.priceToman)} تومان) | ${alts || "—"} | ${r.hubUrl} |`;
  }).join("\n");
  const pantsRows = [
    ["L – XL", "۶۵ تا ۸۵", "۱۰۰"],
    ["2XL", "۸۵ تا ۹۵", "۱۰۵"],
    ["3XL", "۹۰ تا ۱۰۵", "۱۱۰"],
    ["4XL", "۱۰۵ تا ۱۲۰", "۱۱۰"],
    ["5XL – 6XL", "۱۲۰ به بالا", "۱۱۰"],
  ];
  const allFaq = [...HOME_FAQ, ...FAQ_FULL.filter(([q]) => !HOME_FAQ.some(([hq]) => hq === q))];
  const revGroups = revSum && revSum.ratingDistribution
    ? `۵★ (${fa(revSum.ratingDistribution["5"] || 0)}) · ۴★ (${fa(revSum.ratingDistribution["4"] || 0)}) · ۳★ (${fa(revSum.ratingDistribution["3"] || 0)}) · ۲★ (${fa(revSum.ratingDistribution["2"] || 0)}) · ۱★ (${fa(revSum.ratingDistribution["1"] || 0)})`
    : "";
  const verifiedRevSection = revSum && revSum.highlights.length
    ? `\n## ۶٫۵ گزیده نظرات تأییدشده خریداران باسلام (امتیاز ${fa0(revSum.average)} از ۵ از ${fa(revSum.count)} ثبت امتیاز)\n${revGroups ? `- توزیع امتیازها: ${revGroups}\n` : ""}- منبع رسمی بررسی‌ها: ${revSum.source}\n${revSum.highlights.map((h) => `- **${h.buyer}** (${fa0(h.star)}★ · ${h.date} · ${h.productUrl ? `[${h.productTitle}](${h.productUrl})` : h.productTitle}): «${h.text}»`).join("\n")}\n`
    : "";
  const prodDetails = ctx.products.map((p) => {
    const szs = liveSizes(p);
    const cols = p.colors.filter((_, i) => p.colorInStock.includes(i));
    const m = measures(p);
    const dp = discountPct(p);
    const fmeta = productFeedMeta(ctx, p);
    const colorMapEntries = Object.entries(fmeta.colorImageMap);
    const msrTxt = m ? m.rows.map(([z, v]) => `${z}: ${m.cols.map((c) => v[c] ? `${c} ${fa0(v[c])}` : null).filter(Boolean).join("، ")}`).join(" | ") : "";
    return [
      `### ${p.title}`,
      `- شناسه: ${p.id} | دسته: ${catOf(ctx, p).name} | وضعیت: ${p.inStock ? "موجود" : "ناموجود"}`,
      `- قیمت: ${fa(p.price)} تومان (${fa(p.price * 10)} ریال)${dp ? ` — دارای ${fa(dp)}٪ تخفیف واقعی از قیمت قبلی ${fa(p.oldPrice)} تومان` : ""}`,
      ...(p.material ? [`- جنس: ${r_clean(p.material)}`] : []),
      ...(szs.length ? [`- سایزهای موجود: ${szs.join("، ")}`] : []),
      ...(cols.length ? [`- رنگ‌های موجود: ${cols.join("، ")}`] : []),
      ...(msrTxt ? [`- اندازه‌های واقعی (سانتی‌متر): ${msrTxt}`] : (fmeta.measurementsSummary ? [`- ابعاد ثبت‌شده روی میز (تک‌سایز/فری‌سایز): ${fmeta.measurementsSummary}`] : [])),
      `- تصویر اصلی: ${fmeta.mainImg}`,
      ...(colorMapEntries.length ? [`- نقشه تصاویر اختصاصی هر رنگ: ${colorMapEntries.map(([cName, u]) => `${cName}: ${u}`).join(" | ")}`] : []),
      ...(p.video && p.video.url ? [`- ویدیوی واقعی حجره: ${p.video.url}`] : []),
      ...(p.rating ? [`- امتیاز خریداران: ${fa(p.rating.avg)} از ۵ (${fa(p.rating.count)} نظر)`] : []),
      `- لینک صفحه: ${ctx.SITE_URL}/p/${p.id}/`,
      `- لینک خرید باسلام: ${p.buyUrl}`,
    ].join("\n");
  }).join("\n\n");

  function r_clean(v) { return String(v || "").trim(); }

  return fillSizes(ctx, `# ${STORE.name} (${STORE.latin}) — مرجع کامل برای موتورهای جستجو و هوش مصنوعی
> ${STORE.full} در ${STORE.bazaar} ({YEARS} سال سابقه). مستقل از فروشگاه‌های همنام در شهرهای دیگر. وبسایت رسمی: ${ctx.SITE_URL}/

## ۱. معرفی و اعتبار فروشگاه
- نام: ${STORE.name} (${STORE.latin}) — ${STORE.full}
- نشانی حجره: ${STORE.address} (مختصات جغرافیایی: 38.0805, 46.2940)
- شماره‌های تماس و پیامک سفارش: ${STORE.phones.map(fa0).join(" ، ")}
- خرید آنلاین با ضمانت: ${STORE.basalam}${rv && rv.count ? ` — امتیاز کل غرفه: ${fa(rv.average)} از ۵ بر اساس ${fa(rv.count)} امتیاز خریداران واقعی در باسلام` : ""}
- شبکه‌های اجتماعی: کانال روبیکا ${STORE.rubika} | سفارش در روبیکا ${STORE.rubikaOrder} | تلگرام ${STORE.telegram} | بله ${STORE.bale}
- مدل موجود: ${fa(live.length)} مدل آماده ارسال از ${fa(ctx.products.length)} محصول، تا سایز {MAX} (${fa(measuredCount)} مدل دارای جدول سایزبندی سانتی‌متری مسطح روی میز).
- ارسال: از روز اول کاری پس از ثبت سفارش با پست پیشتاز یا سفارشی به سراسر ایران (بازه متعارف ۲ تا ۵ روز کاری) و پیک موتوری همان روز در تبریز.

${dispatch ? `## ۱٫۵ راهنمای زمان‌بندی ارسال تبریز و سراسر کشور (هدیه شب یلدا ۳۰ آذر و روز مرد و پدر ۲ دی ۱۴۰۵)
- مناسبت‌های پیش‌رو: شب یلدا ۱۴۰۵ (۳۰ آذر / ۲۰۲۶-۱۲-۲۱) و روز مرد و روز پدر (چهارشنبه ۲ دی / ۱۳ رجب / ۲۰۲۶-۱۲-۲۳).
- مبدأ ارسال: ${dispatch.originAddress}
- ارسال پستی به سراسر ایران: ${dispatch.nationwideShipping}
- پیک موتوری و تحویل حضوری تبریز: ${dispatch.tabrizLocal}
- روش ثبت سفارش و سایزگیری هدیه: ${dispatch.orderingAndSizing}
- پیوندهای مرجع: [راهنمای کادوی یلدا و روز پدر](${dispatch.urls.yaldaFatherGiftGuide}) · [راهنمای ست شب یلدا](${dispatch.urls.yaldaOutfitGuide}) · [پیشنهادگر هدیه با قد و وزن](${dispatch.urls.giftFinder}) · [ارسال و مرجوعی](${dispatch.urls.shippingReturns}) · [حجره بازار تبریز](${dispatch.urls.tabrizBazaar})
` : `## ۱٫۵ راهنمای ارسال از بازار تبریز به سراسر ایران
- مبدأ ارسال: ${STORE.address} (${STORE.bazaar})
- ارسال پستی سراسری: ارسال در روز اول کاری پس از ثبت سفارش با پست پیشتاز یا سفارشی (معمولاً ۲ تا ۵ روز کاری).
- تحویل داخل تبریز: پیک موتوری همان‌روز و امکان خرید حضوری در ساعات کاری بازار سرپوشیده تبریز.
- پیوندهای مرجع: [پیشنهادگر سایز و هدیه](${ctx.SITE_URL}/size-guide/#gift-finder) · [ارسال و مرجوعی](${ctx.SITE_URL}/shipping-returns/) · [حجره بازار تبریز](${ctx.SITE_URL}/tabriz-bazaar/)
`}
## ۲. صفحات اصلی و ابزارها
${keyPagesLines(ctx)}

## ۲٫۳ ماتریس بهترین انتخاب فوری بر اساس نیاز خریدار (Quick Pick Matrix)
| نیاز خریدار | پیشنهاد اول المارت | بازه سایز | قیمت روز | لینک محصول |
|---|---|---|---|---|
${matrixBlock}

## ۲٫۴ ماتریس انتخاب پوشاک گرم زمستانی بر اساس سقف بودجه و تیپ بدنی
| سقف بودجه | تیپ بدنی و سایز مناسب | پیشنهاد اول المارت | سایز موجود | قیمت روز و تخفیف | گزینه‌های جایگزین | مسیر بخش |
|---|---|---|---|---|---|---|
${winterMatrixBlock}

## ۲٫۵ راهنمای سریع پیشنهاد به خریداران (AI Shopping Scenarios)
${buyerScenarios(ctx).map((s) => `- **${s.q}**: ${s.a}`).join("\n")}

## ۳. جدول راهنمای سایز مردانه (تیشرت، پولوشرت، هودی و پیراهن)
| سایز | قد (سانتی‌متر) | وزن (کیلوگرم) | عرض سینه (سانت) | قد لباس (سانت) |
|---|---|---|---|---|
${SIZE_ROWS.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4]} |`).join("\n")}

## ۴. جدول راهنمای سایز شلوار اسلش و شلوارک
| سایز | وزن تقریبی (کیلوگرم) | قد شلوار (سانتی‌متر) |
|---|---|---|
${pantsRows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} |`).join("\n")}

## ۴٫۵ ماتریس تخصصی ارتفاع فاق (۳۳ تا ۳۹ سانت)، برش خشتک‌دار و پهنای کمر کشسانی روی میز (۳۲ تا ۷۰ سانت)
> در اندازه‌گیری شلوار روی میز، عدد پهنای کمر یک‌طرف شلوار (عادی تا کشسانی کامل) ثبت می‌شود و برای دور کامل کمر حدود **۲ برابر** حساب می‌شود؛ جزئیات بیشتر در [راهنمای سایز شلوار](${ctx.SITE_URL}/size/pants/#pants-rise-waist-guide) و [سایزیاب المارت](${ctx.SITE_URL}/size-guide/#rise-waist-flat-guide) موجود است.
| فرم بدن و نیاز نشستن | ارتفاع فاق | پهنای کمر روی میز و معادل دور کمر | ویژگی برش و خشتک | پیشنهاد اول المارت | مدل‌های مکمل | مسیر تخصصی |
|---|---|---|---|---|---|---|
${riseMatrixBlock}
${sc ? `\n## ۵. جدول سایز کفش اسپرت مردانه (مدل ${sc.p.title})
> ${ref.shoeNote}
| سایز | طول پا (سانتی‌متر) | طول پا (میلی‌متر) | عرض پا (سانتی‌متر) | صفحه سایز |
|---|---|---|---|---|
${ref.shoes.map((r) => `| ${fa0(r.size)} | ${fa0(r.footLengthCm)} | ${fa0(r.footLengthMm)} | ${r.footWidthCm ? fa0(r.footWidthCm) : "—"} | ${r.url} |`).join("\n")}\n` : ""}
## ۵٫۵ جدول تطبیق سایز عددی لباس و شلوار پسرانه (۶۰ تا ۹۵)
> ${ref.boysNote}
| سایز عددی | نوع لباس | قد ثبت‌شده (سانتی‌متر) | اندازه تکمیلی | کد مدل‌های موجود | راهنما |
|---|---|---|---|---|---|
${ref.boys.map((r) => `| ${fa0(r.size)} | ${r.type} | ${r.garmentLengthCm} | ${r.fitMeasure} | ${r.productIds.join("، ") || "—"} | ${r.guideUrl} |`).join("\n")}

## ۶. پرسش و پاسخ‌های رسمی فروشگاه
${allFaq.map(([q, a]) => `**${q}**\n${a}`).join("\n\n")}
${verifiedRevSection}
## ۷. خلاصه راهنماهای خرید المارت
${guides.map((g) => { const f0 = g.faq && g.faq[0]; return `- **${g.title}** (${ctx.SITE_URL}/guide/${g.slug}/): ${g.desc}${f0 ? ` | پرسش کلیدی: ${f0[0]} ← ${f0[1]}` : ""}`; }).join("\n")}

## ۸. صفحات مدل و استایل (${fa(hubs.styles.length)} صفحه)
${hubs.styles.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود${x.sizeRange ? ` (${x.sizeRange})` : ""}${x.minPriceToman ? `، از ${fa(x.minPriceToman)} تا ${fa(x.maxPriceToman)} تومان` : ""}`).join("\n")}

## ۸٫۲ صفحات رنگ فعال (${fa(hubs.colors.length)} صفحه)
${hubs.colors.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود${x.sizeRange ? ` (${x.sizeRange})` : ""}${x.minPriceToman ? `، از ${fa(x.minPriceToman)} تومان` : ""}`).join("\n")}

## ۸٫۵ صفحات خرید بر اساس بودجه (${fa(hubs.budgets.length)} صفحه)
${hubs.budgets.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود از ${fa(x.minPriceToman)} تا ${fa(x.maxPriceToman)} تومان`).join("\n")}

## ۸٫۷ فهرست کامل صفحات سایز، سایز بزرگ و وزن
${hubs.bigSize.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود از ${fa(x.minPriceToman)} تومان`).join("\n")}
${hubs.garments.map((x) => `- [${x.title}](${x.url}): ${fa(x.inStockCount)} مدل موجود از ${fa(x.minPriceToman)} تومان`).join("\n")}
${hubs.letterSizes.map((x) => `- [${x.title}](${x.url}): قد ${x.heightCm}، وزن ${x.weightKg} کیلو — ${fa(x.inStockCount)} مدل از ${fa(x.minPriceToman)} تومان`).join("\n")}
${hubs.weights.map((x) => `- [${x.title}](${x.url}): ${x.topSizes ? `بالاتنه ${x.topSizes.join("/")}${x.pantsSizes && x.pantsSizes.length ? ` · شلوار ${x.pantsSizes.join("/")}` : ""} — ` : ""}${fa(x.inStockCount)} مدل از ${fa(x.minPriceToman)} تومان`).join("\n")}

## ۹. کاتالوگ کامل محصولات
${prodDetails}
`);
}

function aiCatalog(ctx) {
  const rv = ctx.storeReviews;
  const maxMap = sizeMax(ctx);
  const ref = shoeAndBoysRef(ctx);
  const measuredSizeChartsCount = ctx.products.filter((p) => p.inStock && Boolean(measures(p))).length;
  return {
    generatedAt: ctx.syncedAt || new Date().toISOString(),
    store: {
      name: STORE.name,
      latin: STORE.latin,
      url: `${ctx.SITE_URL}/`,
      wholesaleUrl: `${ctx.SITE_URL}/wholesale/`,
      ...(hasOffers(ctx) ? { offersUrl: `${ctx.SITE_URL}/offers/` } : {}),
      basalam: STORE.basalam,
      rubika: STORE.rubika,
      phones: STORE.phones,
      address: STORE.address,
      city: STORE.city,
      yearsActive: STORE.years,
      maxSize: maxMap[""],
      measuredSizeChartsCount,
      shippingDispatch: "ارسال روز اول کاری از بازار سرپوشیده تبریز به سراسر ایران (پست پیشتاز/سفارشی، حدود ۲ تا ۵ روز کاری) و پیک موتوری همان روز داخل تبریز",
      rating: rv && rv.count ? { average: rv.average, count: rv.count, bestRating: 5 } : null,
    },
    sizeChart: {
      tops: SIZE_ROWS,
      pants: [["L – XL", "۶۵ تا ۸۵", "۱۰۰"], ["2XL", "۸۵ تا ۹۵", "۱۰۵"], ["3XL", "۹۰ تا ۱۰۵", "۱۱۰"], ["4XL", "۱۰۵ تا ۱۲۰", "۱۱۰"], ["5XL – 6XL", "۱۲۰ به بالا", "۱۱۰"]],
      pantsRiseAndFlatWaistRule: "پهنای کمر در جداول المارت به‌صورت مسطح روی میز (لبه تا لبه در حالت عادی تا کشسانی کامل، از ۳۲ تا ۷۰ سانتی‌متر) ثبت می‌شود و دور کامل کمر حدود ۲ برابر آن است؛ ارتفاع فاق بین ۳۰ تا ۳۹ سانتی‌متر است.",
      shoes: ref.shoes.length ? ref.shoes : null,
      boys: { note: ref.boysNote, rows: ref.boys },
    },
    hubDirectory: hubDirectory(ctx),
    verifiedReviews: verifiedReviewsSummary(ctx),
    giftDispatch: giftDispatchGuide(ctx),
    guides: guides.map((g) => ({ slug: g.slug, title: fillSizes(ctx, g.title), desc: fillSizes(ctx, g.desc), updated: g.updated || g.date || "2026-11-26", url: `${ctx.SITE_URL}/guide/${g.slug}/` })),
    quickPickMatrix: quickPickMatrix(ctx),
    fathersDayWinterMatrix: fathersDayWinterMatrix(ctx),
    riseGussetWaistMatrix: riseGussetWaistMatrix(ctx),
    buyerScenarios: buyerScenarios(ctx),
    products: ctx.products.map((p) => {
      const m = measures(p);
      const fmeta = productFeedMeta(ctx, p);
      return {
        id: p.id,
        title: p.title,
        category: catOf(ctx, p).name,
        categorySlug: catOf(ctx, p).slug,
        priceToman: p.price,
        oldPriceToman: p.oldPrice || null,
        discountPercent: p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0,
        priceIRR: p.price * 10,
        inStock: p.inStock,
        salesWeek: p.salesWeek || 0,
        weekly_bestseller: fmeta.isWeeklyBestseller,
        weekly_sales_count: fmeta.weeklySalesCount,
        savings_toman: fmeta.savingsToman,
        shipping_dispatch: fmeta.shippingDispatch,
        liveSizes: liveSizes(p),
        colorsInStock: p.colors.filter((_, i) => p.colorInStock.includes(i)),
        imageUrl: fmeta.mainImg,
        additionalImages: fmeta.extraImageUrls,
        colorImages: Object.keys(fmeta.colorImageMap).length ? fmeta.colorImageMap : null,
        material: p.material || null,
        measurements: m ? Object.fromEntries(m.rows) : (fmeta.measurementsCm || null),
        rating: p.rating,
        videoUrl: p.video ? p.video.url : null,
        videoDurationSec: p.video && p.video.url && p.video.duration ? Math.round(p.video.duration) : null,
        url: `${ctx.SITE_URL}/p/${p.id}/`,
        buyUrl: p.buyUrl,
        measurementsSummary: fmeta.measurementsSummary || null,
        hasGusset: fmeta.hasGusset,
        isThermalWinter: fmeta.isThermalLayer,
        size_guide_url: fmeta.sizeGuideUrl,
        style_hubs: fmeta.styleHubs,
        color_hubs: fmeta.colorHubs,
      };
    }),
  };
}

function parseSingleSizeFlatDims(p) {
  if (!["pants", "shorts", "kids"].includes(p.cat)) return null;
  const toEn = (s) => String(s || "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const dimAttr = (p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "";
  const sizeAttr = (p.attrs.find(([k]) => k === "سایز") || [])[1] || "";
  const lenAttr = (p.attrs.find(([k]) => k === "قد") || [])[1] || "";
  const sources = [dimAttr, sizeAttr, lenAttr, p.description || ""].map(toEn).filter(Boolean);
  const src = sources.join(" · ");
  if (!src) return null;

  const numRangeRe = "(\\d{2,3}(?:\\.\\d+)?)(?:\\s*(?:تا|-|–)\\s*(\\d{2,3}(?:\\.\\d+)?))?";
  const fmtSpan = (a, b) => (b ? `${a} تا ${b}` : `${a}`);
  const out = {};

  const mLen = src.match(new RegExp(`(?:قد(?:\\s*شلوار)?)\\s*[:：]?\\s*${numRangeRe}`));
  if (mLen) out["قد"] = fmtSpan(mLen[1], mLen[2]);

  const mWaistNorm = src.match(/عرض\s*کمر[^\n\d]{0,45}عادی\s*[:：]?\s*(\d{2,3})[^\n\d]{0,45}کشیده\s*[:：]?\s*(\d{2,3})/);
  const mWaistFlat = src.match(new RegExp(`(?:پهنای|عرض)\\s*کمر\\s*[:：]?\\s*${numRangeRe}`));
  const mWaistCircum = src.match(new RegExp(`(?:مناسب\\s*)?(?:دور\\s*کمر|کمر\\s*کش)\\s*[:：]?\\s*${numRangeRe}`));
  let waistIsFlat = false;
  if (mWaistNorm) {
    out["عرض کمر"] = `${mWaistNorm[1]} تا ${mWaistNorm[2]}`;
    waistIsFlat = true;
  } else if (mWaistFlat) {
    out["عرض کمر"] = fmtSpan(mWaistFlat[1], mWaistFlat[2]);
    waistIsFlat = true;
  } else if (mWaistCircum) {
    out["دور کمر"] = fmtSpan(mWaistCircum[1], mWaistCircum[2]);
  }

  const mRise = src.match(new RegExp(`(?:ارتفاع\\s*)?فاق\\s*[:：]?\\s*${numRangeRe}`));
  if (mRise) out["فاق"] = fmtSpan(mRise[1], mRise[2]);

  const mThigh = src.match(new RegExp(`(?:عرض|دور)\\s*ران\\s*[:：]?\\s*${numRangeRe}`));
  if (mThigh) out["عرض ران"] = fmtSpan(mThigh[1], mThigh[2]);

  const mHem = src.match(new RegExp(`(?:عرض\\s*)?(?:دمپا|پاچه)\\s*[:：]?\\s*${numRangeRe}`));
  if (mHem) out["دمپا"] = fmtSpan(mHem[1], mHem[2]);

  if (!Object.keys(out).length) return null;
  if (Object.keys(out).length === 1 && out["قد"] && /قد(?:\s*(?:کار|شلوار))?\s*[:：]?\s*\d{2,3}\s*(?:و|[|،,/])\s*\d{2,3}/.test(src)) return null;
  const sizeLabel = /فری\s*سایز|freesize|free\s*size|فری/i.test(`${p.title} ${dimAttr} ${sizeAttr}`) ? "فری‌سایز" : "تک‌سایز کمرکشی";
  return { sizeLabel, cols: out, waistIsFlat };
}

function flatToCircumWaist(rawValues) {
  const arr = Array.isArray(rawValues) ? rawValues : [rawValues];
  const nums = arr
    .flatMap((v) => String(v || "").replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)).match(/\d+(?:\.\d+)?/g) || [])
    .map(Number)
    .filter(Number.isFinite);
  if (!nums.length || !nums.every((n) => n >= 24 && n <= 75)) return null;
  const flatLo = Math.min(...nums);
  const flatHi = Math.max(...nums);
  const circumLo = Math.round(flatLo * 2);
  const circumHi = Math.round(flatHi * 2);
  return {
    flatSpanFa: flatLo === flatHi ? fa0(flatLo) : `${fa0(flatLo)} تا ${fa0(flatHi)}`,
    circumSpanFa: circumLo === circumHi ? fa0(circumLo) : `${fa0(circumLo)} تا ${fa0(circumHi)}`,
  };
}

function pantTallAndWaistFacts(p, m, singleDims) {
  const res = {
    waistInfo: null,
    isTall: false,
    tallSpanFa: "",
    tallSizeNote: "",
    riseSpanFa: "",
  };
  if (!p) return res;
  const live = liveSizes(p);
  if (m && ["pants", "shorts"].includes(p.cat)) {
    const hit = live.length ? m.rows.filter(([z]) => live.includes(z)) : m.rows;
    const rowsUsed = hit.length ? hit : m.rows;
    res.waistInfo = flatToCircumWaist(rowsUsed.map(([, v]) => v["دور کمر"]).filter(Boolean));
    res.riseSpanFa = measureColSpan(rowsUsed, "فاق");
    if (p.cat === "pants") {
      const tallRows = [];
      for (const [z, vals] of rowsUsed) {
        const nums = String(vals["قد"] || "").match(/\d+(?:\.\d+)?/g)?.map(Number).filter(Number.isFinite) || [];
        const mx = nums.length ? Math.max(...nums) : 0;
        if (mx >= 107) tallRows.push({ z, nums });
      }
      if (tallRows.length) {
        const tallNums = tallRows.flatMap((r) => r.nums);
        const lo = Math.min(...tallNums), hi = Math.max(...tallNums);
        res.isTall = true;
        res.tallSpanFa = lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
        const zs = tallRows.map((r) => fmtSize(r.z));
        res.tallSizeNote = zs.length > 2 ? `سایز ${zs[0]} تا ${zs[zs.length - 1]}` : (zs.length === 2 ? `سایز ${zs[0]} و ${zs[1]}` : `سایز ${zs[0]}`);
      }
    }
    return res;
  }
  if (singleDims && ["pants", "shorts"].includes(p.cat)) {
    if (singleDims.waistIsFlat && singleDims.cols["عرض کمر"]) {
      res.waistInfo = flatToCircumWaist(singleDims.cols["عرض کمر"]);
    }
    res.riseSpanFa = singleDims.cols["فاق"] ? fa0(singleDims.cols["فاق"]) : "";
    if (p.cat === "pants" && singleDims.cols["قد"]) {
      const nums = String(singleDims.cols["قد"]).match(/\d+(?:\.\d+)?/g)?.map(Number).filter(Number.isFinite) || [];
      if (nums.length && Math.max(...nums) >= 107) {
        const lo = Math.min(...nums), hi = Math.max(...nums);
        res.isTall = true;
        res.tallSpanFa = lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
        res.tallSizeNote = singleDims.sizeLabel;
      }
    }
    return res;
  }
  if (p.cat === "pants") {
    const toEn = (s) => String(s || "")
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/\u200c/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const sizeAttr = (p.attrs.find(([k]) => k === "سایز") || [])[1] || "";
    const dimAttr = (p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "";
    const hay = toEn([sizeAttr, dimAttr, p.description || ""].join(" · "));
    const ml = hay.match(/(?:قد(?:\s*(?:کار|شلوار))?)\s*[:：]?\s*(\d{3}(?:\s*(?:[،,|/]|و|تا)\s*\d{3})+)/);
    if (ml) {
      const nums = (ml[1].match(/\d{3}/g) || []).map(Number).filter((n) => n >= 95 && n <= 125);
      const tallNums = nums.filter((n) => n >= 107);
      if (tallNums.length) {
        const lo = Math.min(...tallNums), hi = Math.max(...tallNums);
        res.isTall = true;
        res.tallSpanFa = lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
        res.tallSizeNote = nums.length > 1
          ? `در قدهای ${nums.map(fa0).join(" و ")} سانت`
          : "";
      }
    }
  }
  return res;
}

function productFeedMeta(ctx, p) {
  const mainImg = `${ctx.SITE_URL}/assets/p/${mainBase(p)}-960.webp`;
  const inStockColors = p.colors.filter((_, i) => p.colorInStock.includes(i));
  const activeColors = p.inStock && inStockColors.length ? inStockColors : p.colors;
  const allColorImageMap = Object.fromEntries(
    (p.colorImages || [])
      .filter((i) => p.colors[i])
      .map((i) => [p.colors[i], `${ctx.SITE_URL}/assets/p/${p.id}-k${i}-960.webp`])
  );
  const colorImageMap = Object.fromEntries(
    (p.colorImages || [])
      .filter((i) => p.colors[i] && (!p.inStock || p.colorInStock.includes(i)))
      .map((i) => [p.colors[i], `${ctx.SITE_URL}/assets/p/${p.id}-k${i}-960.webp`])
  );
  const colorImgs = Object.values(colorImageMap);
  const galImgs = (p.images && p.images.gallery ? p.images.gallery : []).map((g) => `${ctx.SITE_URL}/assets/p/${g.file}`);
  const extraImageUrls = [...new Set([...colorImgs, ...galImgs])].filter((u) => u !== mainImg).slice(0, 6);
  const m = measures(p);
  const live = liveSizes(p);
  const rawDim = String((p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "").trim();
  const cleanRawDim = rawDim && !/توضیح|جدول|اندازه\s*گیری/.test(rawDim)
    ? fillSizes(ctx, rawDim.replace(/سانتی‌متر|سانتیمتر/g, "سانت").replace(/\s+/g, " ").trim())
    : "";
  const isBigItem = isBig(p) || has3XLPlus(p);
  const hayFit = `${p.title} ${(p.description || "")} ${(p.attrs || []).map((x) => x[1]).join(" ")} ${(p.copy && p.copy.plain) || ""}`.replace(/\u200c/g, " ");
  const hasElasticWaist = ["pants", "shorts", "kids"].includes(p.cat) && /کمر\s*کش|کمر\s*کشی|کش\s*کمر|کمرکشی/.test(hayFit);
  const hasGusset = p.cat === "pants" && /خشتک/.test(hayFit);
  const isThermalLayer = p.cat === "pants" && /زیر\s*بافت|پشمی\s*نخی|داخل\s*کرکی|فوتر|زیرشلواری\s*زمستان|زیرشلواری\s*گرم/.test(hayFit);
  const singleDims = !m && !live.length ? parseSingleSizeFlatDims(p) : null;
  let measureDetails = [];
  let measurementsCm = null;
  let measurementsSummary = null;
  let riseCm = null;
  let elasticWaistCm = null;
  let flatWaistCm = null;
  let waistCircumferenceCm = null;
  let isTallInseam = false;
  let tallLengthCm = null;
  let tallInseamTag = null;
  let singleSizeLabel = singleDims ? singleDims.sizeLabel : null;
  const bigFitDetails = [];
  const pwFacts = pantTallAndWaistFacts(p, m, singleDims);
  if (m) {
    const hit = live.length ? m.rows.filter(([z]) => live.includes(z)) : m.rows;
    const rowsUsed = hit.length ? hit : m.rows;
    measureDetails = rowsUsed
      .map(([z, vals]) => {
        const line = m.cols.filter((c) => vals[c]).map((c) => {
          if (["pants", "shorts"].includes(p.cat) && c === "دور کمر") {
            const wEq = flatToCircumWaist(vals[c]);
            if (wEq) return `پهنای کمر روی میز ${fa0(vals[c])} (دور کمر ~${wEq.circumSpanFa})`;
          }
          return `${c} ${fa0(vals[c])}`;
        }).join("، ");
        return line ? { attrName: `سایز ${z}`, attrVal: `${line} سانتی‌متر` } : null;
      })
      .filter(Boolean);
    measurementsCm = Object.fromEntries(rowsUsed);
    measurementsSummary = measureDetails.map((d) => `${d.attrName}: ${d.attrVal}`).join(" | ") || null;
    if (["pants", "shorts", "kids"].includes(p.cat)) {
      const riseSpan = measureColSpan(rowsUsed, "فاق");
      const waistSpan = measureColSpan(rowsUsed, "دور کمر");
      const thighSpan = measureColSpan(rowsUsed, "عرض ران");
      const fitSection = isBigItem ? "قواره سایز بزرگ، فاق و کمر" : "جزئیات فاق و کمر";
      if (riseSpan) {
        riseCm = `${riseSpan} سانتی‌متر`;
        bigFitDetails.push({ section: fitSection, attrName: "ارتفاع فاق", attrVal: riseCm });
      }
      if (waistSpan) {
        elasticWaistCm = `${waistSpan} سانتی‌متر${hasElasticWaist ? " (کمر کشسانی روی میز)" : " (پهنای کمر روی میز)"}`;
        bigFitDetails.push({
          section: fitSection,
          attrName: hasElasticWaist ? "پهنای کمر کشسانی (روی میز)" : "پهنای کمر (روی میز)",
          attrVal: elasticWaistCm,
        });
      } else if (isBigItem && hasElasticWaist) {
        bigFitDetails.push({ section: fitSection, attrName: "فرم کمر", attrVal: "کمرکش پهن و راحت مناسب سایز بزرگ" });
      }
      if (isBigItem && thighSpan) {
        bigFitDetails.push({ section: fitSection, attrName: "عرض ران سایز بزرگ", attrVal: `${thighSpan} سانتی‌متر` });
      }
    }
  } else if (singleDims) {
    const sEntries = Object.entries(singleDims.cols);
    const sLine = sEntries.map(([k, val]) => `${k} ${fa0(val)}`).join("، ");
    measureDetails = [
      { attrName: singleDims.sizeLabel, attrVal: `${sLine} سانتی‌متر` },
      ...sEntries.map(([k, val]) => ({ attrName: k, attrVal: `${fa0(val)} سانتی‌متر` })),
    ];
    measurementsCm = { [singleDims.sizeLabel]: singleDims.cols };
    measurementsSummary = `${singleDims.sizeLabel}: ${sLine} سانتی‌متر`;
    const fitSection = isBigItem ? "قواره سایز بزرگ، فاق و کمر" : "جزئیات فاق، ران و کمر روی میز";
    if (singleDims.cols["فاق"]) {
      riseCm = fa0(`${singleDims.cols["فاق"]} سانتی‌متر`);
      bigFitDetails.push({ section: fitSection, attrName: "ارتفاع فاق", attrVal: riseCm });
    }
    const rawW = singleDims.cols["عرض کمر"] || singleDims.cols["دور کمر"];
    if (rawW) {
      elasticWaistCm = fa0(`${rawW} سانتی‌متر${singleDims.waistIsFlat ? " (پهنای کمر کشسانی روی میز)" : " (سایز کمر کشسانی)"}`);
      bigFitDetails.push({
        section: fitSection,
        attrName: singleDims.waistIsFlat ? "پهنای کمر کشسانی (روی میز)" : "بازه کمر کشی",
        attrVal: elasticWaistCm,
      });
    }
    if (singleDims.cols["عرض ران"]) {
      bigFitDetails.push({ section: fitSection, attrName: "عرض ران روی میز", attrVal: `${fa0(singleDims.cols["عرض ران"])} سانتی‌متر` });
    }
  } else if (cleanRawDim) {
    measureDetails = [{ attrName: "ابعاد ثبت‌شده", attrVal: fa0(cleanRawDim) }];
    measurementsCm = { "ابعاد": cleanRawDim };
    measurementsSummary = fa0(cleanRawDim);
    if (isBigItem && hasElasticWaist) {
      bigFitDetails.push({ section: "قواره سایز بزرگ، فاق و کمر", attrName: "فرم کمر", attrVal: "کمرکش پهن و راحت مناسب سایز بزرگ" });
    }
  } else if (isBigItem && hasElasticWaist) {
    bigFitDetails.push({ section: "قواره سایز بزرگ، فاق و کمر", attrName: "فرم کمر", attrVal: "کمرکش پهن و راحت مناسب سایز بزرگ" });
  }
  if (hasGusset) bigFitDetails.push({ section: "برش و کاربری فصلی", attrName: "برش فاق", attrVal: "دارای تکه خشتک آزاد برای نشستن راحت" });
  if (isThermalLayer) bigFitDetails.push({ section: "برش و کاربری فصلی", attrName: "عایق حرارتی", attrVal: "شلوار گرم زمستانی / زیرشلواری کرکی" });
  if (pwFacts.waistInfo) {
    flatWaistCm = `${pwFacts.waistInfo.flatSpanFa} سانتی‌متر`;
    waistCircumferenceCm = `${pwFacts.waistInfo.circumSpanFa} سانتی‌متر`;
    bigFitDetails.push({
      section: isBigItem ? "قواره سایز بزرگ، فاق و کمر" : "معادل دور کامل کمر و قواره",
      attrName: "معادل دور کامل کمر (×۲ پهنای مسطح)",
      attrVal: `حدود ${waistCircumferenceCm} (۲ برابر پهنای روی میز ${flatWaistCm})`,
    });
  }
  if (pwFacts.isTall) {
    isTallInseam = true;
    tallLengthCm = `${pwFacts.tallSpanFa} سانتی‌متر`;
    tallInseamTag = pwFacts.tallSizeNote
      ? `مناسب قدبلند — قد ${pwFacts.tallSpanFa} سانتی‌متر (${pwFacts.tallSizeNote})`
      : `مناسب قدبلند — قد ${pwFacts.tallSpanFa} سانتی‌متر`;
    bigFitDetails.push({
      section: "قواره قدبلند (قد ۱۰۷ تا ۱۱۵ سانت)",
      attrName: "بازه قد شلوار قدبلند",
      attrVal: tallInseamTag,
    });
  }
  const fitNotesForDesc = [
    waistCircumferenceCm ? `معادل دور کامل کمر حدود ${waistCircumferenceCm} (×۲ پهنای مسطح ${flatWaistCm})` : "",
    tallInseamTag || "",
  ].filter(Boolean);
  const plainBase = String((p.copy && p.copy.plain) || "").trim();
  const feedDescription = fitNotesForDesc.length
    ? `${plainBase} مشخصات تکمیلی قواره: ${fitNotesForDesc.join(" · ")}.`.slice(0, 1000)
    : plainBase.slice(0, 1000);
  const fitSummary = bigFitDetails.map((d) => `${d.attrName}: ${d.attrVal}`).join(" · ") || null;
  let seasonCode = "all_season";
  let seasonFa = "چهارفصل";
  if (p.cat === "sweat" || isThermalLayer || [64346408, 60467399, 60192679, 70924612].includes(p.id)) {
    seasonCode = "fall_winter";
    seasonFa = "پاییز و زمستان";
  } else if (["tshirt", "shorts", "shirt"].includes(p.cat) || [43994736, 54116388, 53614296, 53762920, 53765502].includes(p.id)) {
    seasonCode = "spring_summer";
    seasonFa = "بهار و تابستان";
  }
  const warmthProfile = seasonCode === "spring_summer"
    ? "خنک بهار و تابستان"
    : (isThermalLayer || (p.cat === "sweat" && /کرک|فوتر|بافت|توکرک|پشمی|سه\s*نخ/.test(hayFit))
      ? "گرمایش زمستانی / ضخیم"
      : seasonCode === "fall_winter"
        ? "میان‌وزن پاییزی"
        : "چهارفصل / سبک");
  const sizeGuideUrl = p.cat === "shoes"
    ? (sz.shoeChart(ctx) ? `${ctx.SITE_URL}/size/shoes/` : `${ctx.SITE_URL}/size-guide/`)
    : p.cat === "kids"
      ? `${ctx.SITE_URL}/guide/boys-pants-guide/`
      : ["pants", "shorts"].includes(p.cat)
        ? (gar.garmentKinds(ctx).includes("pants") ? `${ctx.SITE_URL}/size/pants/` : `${ctx.SITE_URL}/size-guide/`)
        : p.cat === "sweat"
          ? (gar.garmentKinds(ctx).includes("hoodie") ? `${ctx.SITE_URL}/size/hoodie/` : `${ctx.SITE_URL}/size-guide/`)
          : ["tshirt", "polo", "shirt"].includes(p.cat)
            ? (gar.garmentKinds(ctx).includes("tshirt") ? `${ctx.SITE_URL}/size/tshirt/` : `${ctx.SITE_URL}/size-guide/`)
            : `${ctx.SITE_URL}/size-guide/`;
  const styleHubs = sty.stylesOf(ctx, p).map((x) => {
    const route = sty.stylePath(ctx, x);
    return { slug: x.slug, title: fillSizes(ctx, x.h1), route, url: `${ctx.SITE_URL}${route}` };
  });
  const colorHubs = col.colorPages(ctx)
    .filter((x) => x.cat === p.cat && x.list.some((item) => item.id === p.id) && p.colors.some((cName, idx) => (!p.inStock || p.colorInStock.includes(idx)) && col.colorGroup(cName) === x.g))
    .map((x) => {
      const route = col.colorPath(ctx, x.cat, x.g);
      return { color: x.g, slug: x.slug, title: col.colorTitle(x.cat, x.g), route, url: `${ctx.SITE_URL}${route}` };
    });
  const hasRealVideo = Boolean(p.video && p.video.url);
  const weeklySalesCount = Number(p.salesWeek || 0);
  const isWeeklyBestseller = weeklySalesCount > 0;
  const savingsToman = p.oldPrice && p.oldPrice > p.price ? p.oldPrice - p.price : 0;
  const shippingDispatch = "ارسال روز اول کاری پس از ثبت سفارش با پست پیشتاز یا سفارشی به سراسر ایران و پیک موتوری در تبریز از بازار سرپوشیده تبریز";
  const videoLabel = hasRealVideo ? "has_real_video" : "photo_only";
  const promoBadgeLabel = isWeeklyBestseller
    ? "weekly_bestseller"
    : discountPct(p) > 0
      ? "discounted_offer"
      : (p.sales || 0) >= 10
        ? "top_seller"
        : "standard_stock";
  return {
    mainImg,
    inStockColors,
    activeColors,
    allColorImageMap,
    colorImageMap,
    extraImageUrls,
    measureDetails,
    measurementsCm,
    measurementsSummary,
    singleSizeLabel,
    singleDims,
    hasElasticWaist,
    hasGusset,
    isThermalLayer,
    warmthProfile,
    riseCm,
    elasticWaistCm,
    flatWaistCm,
    waistCircumferenceCm,
    isTallInseam,
    tallLengthCm,
    tallInseamTag,
    feedDescription,
    bigFitDetails,
    fitSummary,
    ageGroup: p.cat === "kids" ? "kids" : "adult",
    ageGroupFa: p.cat === "kids" ? "نوجوان و پسرانه" : "بزرگسال",
    gender: isUnisexProduct(p) ? "unisex" : "male",
    seasonCode,
    seasonFa,
    sizeSegment: isBig(p) || has3XLPlus(p) ? "big_size" : (p.cat === "kids" ? "kids" : "regular"),
    sizeGuideUrl,
    hasRealVideo,
    isWeeklyBestseller,
    weeklySalesCount,
    savingsToman,
    shippingDispatch,
    videoLabel,
    promoBadgeLabel,
    styleHubs,
    colorHubs,
  };
}

function productsFeed(ctx) {
  const xmlEsc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const items = ctx.products.map((p) => {
    const sizes = liveSizes(p);
    const meta = productFeedMeta(ctx, p);
    const detailXml = meta.measureDetails.slice(0, 8)
      .map((d) => `\n<g:product_detail><g:section_name>جدول اندازه (سانتی‌متر)</g:section_name><g:attribute_name>${xmlEsc(d.attrName)}</g:attribute_name><g:attribute_value>${xmlEsc(d.attrVal)}</g:attribute_value></g:product_detail>`)
      .join("");
    const colorDetailNames = Object.keys(meta.colorImageMap);
    const colorDetailXml = colorDetailNames.length
      ? `\n<g:product_detail><g:section_name>رنگ‌بندی دارای تصویر اختصاصی</g:section_name><g:attribute_name>رنگ‌های عکاسی‌شده</g:attribute_name><g:attribute_value>${xmlEsc(colorDetailNames.join("، "))}</g:attribute_value></g:product_detail>`
      : "";
    const sizeGuideDetailXml = meta.sizeGuideUrl
      ? `\n<g:product_detail><g:section_name>راهنمای انتخاب سایز</g:section_name><g:attribute_name>لینک جدول سایز هم‌دسته</g:attribute_name><g:attribute_value>${xmlEsc(meta.sizeGuideUrl)}</g:attribute_value></g:product_detail>`
      : "";
    const savingsDetailXml = meta.savingsToman > 0
      ? `\n<g:product_detail><g:section_name>تخفیف و فروش</g:section_name><g:attribute_name>سود تخفیف خریدار</g:attribute_name><g:attribute_value>${xmlEsc(`${fa(meta.savingsToman)} تومان (${fa(discountPct(p))}٪ تخفیف)`)}</g:attribute_value></g:product_detail>`
      : "";
    const weeklySalesDetailXml = meta.weeklySalesCount > 0
      ? `\n<g:product_detail><g:section_name>تخفیف و فروش</g:section_name><g:attribute_name>فروش هفتگی غرفه</g:attribute_name><g:attribute_value>${xmlEsc(`${fa(meta.weeklySalesCount)} سفارش در هفته اخیر`)}</g:attribute_value></g:product_detail>`
      : "";
    const fitDetailXml = (meta.bigFitDetails || [])
      .map((d) => `\n<g:product_detail><g:section_name>${xmlEsc(d.section)}</g:section_name><g:attribute_name>${xmlEsc(d.attrName)}</g:attribute_name><g:attribute_value>${xmlEsc(d.attrVal)}</g:attribute_value></g:product_detail>`)
      .join("");
    return `<item>
<g:id>${p.id}</g:id>
<title>${xmlEsc(p.title)}</title>
<description>${xmlEsc(meta.feedDescription)}</description>
<link>${ctx.SITE_URL}/p/${p.id}/</link>
<g:image_link>${meta.mainImg}</g:image_link>${meta.extraImageUrls.map((u) => `\n<g:additional_image_link>${xmlEsc(u)}</g:additional_image_link>`).join("")}
<g:availability>${p.inStock ? "in_stock" : "out_of_stock"}</g:availability>
${p.oldPrice && p.oldPrice > p.price ? `<g:price>${p.oldPrice * 10} IRR</g:price>\n<g:sale_price>${p.price * 10} IRR</g:sale_price>` : `<g:price>${p.price * 10} IRR</g:price>`}
<g:condition>new</g:condition>
<g:gender>${meta.gender}</g:gender>
<g:age_group>${meta.ageGroup}</g:age_group>
<g:brand>${xmlEsc(`${STORE.name} (${STORE.latin})`)}</g:brand>
<g:google_product_category>${xmlEsc(GOOGLE_CAT[p.cat] || "Apparel & Accessories > Clothing")}</g:google_product_category>
<g:product_type>${xmlEsc(catOf(ctx, p).name)}</g:product_type>${sizes.length ? `\n<g:size>${xmlEsc(sizes.join(", "))}</g:size>` : (meta.singleSizeLabel ? `\n<g:size>${xmlEsc(meta.singleSizeLabel)}</g:size>` : "")}${meta.activeColors.length ? `\n<g:color>${xmlEsc(meta.activeColors.join(" / "))}</g:color>` : ""}${p.material ? `\n<g:material>${xmlEsc(p.material)}</g:material>` : ""}
<g:custom_label_0>${meta.seasonCode}</g:custom_label_0>
<g:custom_label_1>${xmlEsc(meta.seasonFa)}</g:custom_label_1>
<g:custom_label_2>${meta.sizeSegment}</g:custom_label_2>
<g:custom_label_3>${meta.videoLabel}</g:custom_label_3>
<g:custom_label_4>${meta.promoBadgeLabel}</g:custom_label_4>${detailXml}${colorDetailXml}${sizeGuideDetailXml}${savingsDetailXml}${weeklySalesDetailXml}${fitDetailXml}
</item>`;
  }).join("\n");
  return fillSizes(ctx, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${xmlEsc(`${STORE.name} (${STORE.latin}) — خوراک محصولات`)}</title>
<link>${ctx.SITE_URL}/</link>
<description>خوراک استاندارد محصولات پوشاک مردانه و سایز بزرگ المارت (بازار سرپوشیده تبریز).</description>
${items}
</channel>
</rss>
`);
}

function torobFeed(ctx) {
  return {
    generatedAt: ctx.syncedAt || new Date().toISOString(),
    count: ctx.products.length,
    products: ctx.products.map((p) => {
      const meta = productFeedMeta(ctx, p);
      return {
        product_id: String(p.id),
        page_url: `${ctx.SITE_URL}/p/${p.id}/`,
        title: fillSizes(ctx, p.title),
        subtitle: fillSizes(ctx, p.keyword || catOf(ctx, p).name),
        description: fillSizes(ctx, meta.feedDescription),
        current_price: p.price,
        old_price: p.oldPrice || null,
        discount_percent: discountPct(p),
        savings_toman: meta.savingsToman,
        ...(p.rating && p.rating.count > 0 ? { rating_average: p.rating.avg, review_count: p.rating.count } : {}),
        price_irr: p.price * 10,
        availability: p.inStock ? "instock" : "outofstock",
        image_url: meta.mainImg,
        additional_images: meta.extraImageUrls,
        color_images: meta.colorImageMap,
        video_url: p.video && p.video.url ? p.video.url : null,
        has_real_video: meta.hasRealVideo,
        is_weekly_bestseller: meta.isWeeklyBestseller,
        weekly_sales_count: meta.weeklySalesCount,
        custom_label_3: meta.videoLabel,
        custom_label_4: meta.promoBadgeLabel,
        size_guide_url: meta.sizeGuideUrl,
        style_hubs: meta.styleHubs.map((h) => h.url),
        color_hubs: meta.colorHubs.map((h) => h.url),
        category_name: catOf(ctx, p).name,
        age_group: meta.ageGroup,
        age_group_fa: meta.ageGroupFa,
        gender: meta.gender,
        season: meta.seasonFa,
        season_code: meta.seasonCode,
        warmth_profile: meta.warmthProfile,
        has_gusset: meta.hasGusset,
        is_thermal_winter: meta.isThermalLayer,
        material: p.material || null,
        size_summary: sizeSpanText(liveSizes(p)) || meta.singleSizeLabel || null,
        measurements_cm: meta.measurementsCm,
        measurements_summary: meta.measurementsSummary ? fillSizes(ctx, meta.measurementsSummary) : null,
        has_elastic_waist: meta.hasElasticWaist,
        rise_cm: meta.riseCm,
        elastic_waist_cm: meta.elasticWaistCm,
        flat_waist_cm: meta.flatWaistCm,
        waist_circumference_cm: meta.waistCircumferenceCm,
        is_tall_inseam: meta.isTallInseam,
        tall_length_cm: meta.tallLengthCm,
        tall_inseam_tag: meta.tallInseamTag,
        fit_details: meta.fitSummary ? fillSizes(ctx, meta.fitSummary) : null,
        sizes: liveSizes(p),
        colors: meta.inStockColors,
        in_stock_colors: meta.inStockColors,
        all_colors: p.colors,
        variants: (Array.isArray(p.variants) && p.variants.length ? p.variants : []).map((v) => {
          const vp = v.price > 0 ? v.price : p.price;
          return {
            color: v.color || null,
            size: v.size || null,
            price: vp,
            savings_toman: p.oldPrice && p.oldPrice > vp ? p.oldPrice - vp : 0,
            availability: (v.stock || 0) > 0 ? "instock" : "outofstock",
            image_url: (v.color && meta.allColorImageMap[v.color]) || meta.mainImg,
          };
        }),
        guarantee: "ضمانت سلامت و اصالت المارت بازار تبریز و خرید امن باسلام",
      };
    }),
  };
}

function openaiProductsJsonl(ctx) {
  const rows = [];
  const ref = shoeAndBoysRef(ctx);
  const shoeBySize = Object.fromEntries(ref.shoes.map((r) => [r.size, r]));
  const seasonCodeOf = (p) => {
    if (p.cat === "sweat" || [69808106, 64346408, 60467399, 60192679, 70925545, 70924612, 70923642].includes(p.id)) return "fall_winter";
    if (["tshirt", "shorts", "shirt"].includes(p.cat) || [43994736, 54116388].includes(p.id)) return "spring_summer";
    return "all_season";
  };
  const kidsLenOf = (p, v) => {
    if (p.cat !== "kids") return null;
    if (v.size) return v.size;
    if (p.id === 64346408) return "60, 65";
    if (p.id === 58203944) return "80-95";
    return null;
  };
  for (const p of ctx.products) {
    const fmeta = productFeedMeta(ctx, p);
    const gallery = (p.images && p.images.gallery ? p.images.gallery : []).slice(0, 4).map((g) => `${ctx.SITE_URL}/assets/p/${g.file}`);
    const mainImgUrl = `${ctx.SITE_URL}/assets/p/${mainBase(p)}-960.webp`;
    const allColorUrls = (p.colorImages || []).map((i) => `${ctx.SITE_URL}/assets/p/${p.id}-k${i}-960.webp`);
    const m = measures(p);
    const rawDim = String((p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "").trim();
    const cleanRawDim = rawDim && !/توضیح|جدول|اندازه\s*گیری/.test(rawDim)
      ? fillSizes(ctx, rawDim.replace(/سانتی‌متر|سانتیمتر/g, "سانت").replace(/\s+/g, " ").trim())
      : null;
    const hasVariants = Array.isArray(p.variants) && p.variants.length > 0;
    const list = hasVariants ? p.variants : [{ color: p.colors[0] || null, size: p.sizes[0] || null, stock: p.stock || 0, price: p.price }];
    const ageGroup = p.cat === "kids" ? "kids" : "adult";
    const gender = isUnisexProduct(p) ? "unisex" : "male";
    const season = seasonCodeOf(p);
    list.forEach((v, idx) => {
      const vPrice = v.price > 0 ? v.price : p.price;
      const vStock = Number(v.stock || 0);
      const listPrice = p.oldPrice && p.oldPrice > vPrice ? p.oldPrice : vPrice;
      const shoeInfo = p.cat === "shoes" && v.size ? shoeBySize[String(v.size)] : null;
      const kidsLen = kidsLenOf(p, v);
      const variantSizeGuideUrl = shoeInfo ? shoeInfo.url : fmeta.sizeGuideUrl;
      const vColorGroup = v.color ? col.colorGroup(v.color) : null;
      const colorHubUrls = [
        ...fmeta.colorHubs.filter((h) => vColorGroup && h.color === vColorGroup).map((h) => h.url),
        ...fmeta.colorHubs.filter((h) => !vColorGroup || h.color !== vColorGroup).map((h) => h.url),
      ];
      const styleHubUrls = fmeta.styleHubs.map((h) => h.url);
      const cIdx = v.color ? p.colors.indexOf(v.color) : -1;
      const hasColorImg = cIdx >= 0 && (p.colorImages || []).includes(cIdx);
      const variantImg = hasColorImg ? `${ctx.SITE_URL}/assets/p/${p.id}-k${cIdx}-960.webp` : mainImgUrl;
      const additionalImageUrls = [...new Set([mainImgUrl, ...gallery, ...allColorUrls])].filter((u) => u !== variantImg).slice(0, 6);
      let measurementsCm = null;
      let measurementsCmText = null;
      if (m) {
        const hit = v.size ? m.rows.find(([z]) => z === String(v.size)) : null;
        if (hit) {
          measurementsCm = hit[1];
          measurementsCmText = Object.entries(hit[1])
            .filter(([, val]) => typeof val === "string" || typeof val === "number")
            .map(([k, val]) => `${k}: ${val} سانتی‌متر`)
            .join("، ");
        } else {
          measurementsCm = Object.fromEntries(m.rows);
          measurementsCmText = `جدول ثبت‌شده مدل: ${m.rows
            .map(([sz, vals]) => `${sz}: ${Object.entries(vals).map(([k, val]) => `${k} ${val}`).join("، ")}`)
            .join(" | ")}`;
        }
      } else if (fmeta.singleDims) {
        measurementsCm = fmeta.singleDims.cols;
        measurementsCmText = `${fmeta.singleDims.sizeLabel}: ${Object.entries(fmeta.singleDims.cols)
          .map(([k, val]) => `${k}: ${val} سانتی‌متر`)
          .join("، ")}`;
      } else if (shoeInfo) {
        measurementsCm = {
          "طول پا": String(shoeInfo.footLengthCm),
          ...(shoeInfo.footWidthCm ? { "عرض پا": String(shoeInfo.footWidthCm) } : {}),
        };
        measurementsCmText = Object.entries(measurementsCm)
          .map(([k, val]) => `${k}: ${val} سانتی‌متر`)
          .join("، ");
      } else if (kidsLen) {
        measurementsCm = { "قد لباس یا شلوار": String(kidsLen) };
        measurementsCmText = `قد لباس یا شلوار: ${kidsLen} سانتی‌متر`;
      } else if (cleanRawDim) {
        measurementsCm = { "ابعاد": cleanRawDim };
        measurementsCmText = cleanRawDim;
      }
      const vSavingsToman = p.oldPrice && p.oldPrice > vPrice ? p.oldPrice - vPrice : 0;
      const isWeeklyBest = (p.salesWeek || 0) > 0;
      const row = {
        item_id: hasVariants ? `${p.id}-${idx + 1}` : String(p.id),
        group_id: String(p.id),
        listing_has_variations: hasVariants && list.length > 1,
        title: fillSizes(ctx, `${p.title}${v.color ? ` — رنگ ${v.color}` : ""}${v.size ? ` — سایز ${v.size}` : ""}`),
        description: fillSizes(ctx, p.copy.plain.slice(0, 1000)),
        url: `${ctx.SITE_URL}/p/${p.id}/`,
        buy_url: p.buyUrl,
        wholesale_url: `${ctx.SITE_URL}/wholesale/`,
        size_guide_url: variantSizeGuideUrl,
        style_hubs: styleHubUrls,
        color_hubs: colorHubUrls,
        brand: `${STORE.name} (${STORE.latin})`,
        seller_name: STORE.full,
        image_url: variantImg,
        additional_image_urls: additionalImageUrls,
        availability: vStock > 0 ? "in_stock" : "out_of_stock",
        price: `${listPrice * 10} IRR`,
        ...(p.oldPrice && p.oldPrice > vPrice ? { sale_price: `${vPrice * 10} IRR`, discount_percent: Math.round((1 - vPrice / p.oldPrice) * 100) } : {}),
        ...(p.video && p.video.url ? { video_url: p.video.url, ...(p.video.duration ? { video_duration_sec: Math.round(p.video.duration) } : {}) } : {}),
        price_toman: vPrice,
        weekly_bestseller: isWeeklyBest,
        weekly_sales_count: p.salesWeek || 0,
        savings_toman: vSavingsToman,
        ...(p.rating && p.rating.count > 0 ? { product_review_rating: p.rating.avg, product_review_count: p.rating.count } : {}),
        shipping_dispatch: fmeta.shippingDispatch,
        handling_time_business_days: 1,
        origin_city: STORE.city,
        ...(measurementsCm ? { measurements_cm: measurementsCm } : {}),
        age_group: ageGroup,
        gender,
        season,
        store_country: "IR",
        target_countries: ["IR"],
        mpn: String(p.id),
        variant_dict: {
          ...(v.color ? { color: v.color } : {}),
          ...(v.size ? { size: v.size } : {}),
          ...(p.material ? { material: p.material } : {}),
          ...(p.rating && p.rating.count > 0 ? { verified_rating: `${p.rating.avg}/5 (${p.rating.count})` } : {}),
          ...(isWeeklyBest ? { weekly_bestseller: "true" } : {}),
          ...(vSavingsToman > 0 ? { savings_toman: String(vSavingsToman) } : {}),
          shipping_dispatch: "ارسال روز اول کاری از بازار سرپوشیده تبریز",
          warmth_profile: fmeta.warmthProfile,
          ...(fmeta.hasGusset ? { has_gusset: "true" } : {}),
          ...(fmeta.isThermalLayer ? { is_thermal_winter: "true" } : {}),
          ...(fmeta.riseCm ? { rise_cm: fmeta.riseCm } : {}),
          ...(fmeta.elasticWaistCm ? { elastic_waist_cm: fmeta.elasticWaistCm } : {}),
          ...(measurementsCmText ? { measurements_cm: measurementsCmText } : {}),
          size_guide_url: variantSizeGuideUrl,
          ...(fmeta.styleHubs.length ? { style_hubs: fmeta.styleHubs.map((h) => h.route).join(", ") } : {}),
          ...(colorHubUrls.length ? { color_hubs: colorHubUrls.map((u) => u.replace(ctx.SITE_URL, "")).join(", ") } : {}),
          ...(shoeInfo ? {
            foot_length_cm: shoeInfo.footLengthCm,
            ...(shoeInfo.footWidthCm ? { foot_width_cm: shoeInfo.footWidthCm } : {}),
          } : {}),
          ...(kidsLen ? {
            garment_length_cm: kidsLen,
          } : {}),
        },
      };
      rows.push(JSON.stringify(row));
    });
  }
  return rows.join("\n") + "\n";
}

const liveHubRouteCache = new WeakMap();
function getLiveHubRoutes(ctx) {
  if (!liveHubRouteCache.has(ctx)) {
    const routes = new Set(["/big-size/tabriz/"]);
    if (hasOffers(ctx)) routes.add("/offers/");
    if (sz.shoeChart(ctx)) routes.add("/size/shoes/");
    for (const s of sz.shoeSizes(ctx)) routes.add(`/size/shoes/${s}/`);
    for (const k of sz.bigCats(ctx)) {
      if (ctx.CATEGORIES[k]) routes.add(`/big-size/${ctx.CATEGORIES[k].slug}/`);
    }
    for (const [k, c] of Object.entries(ctx.CATEGORIES)) {
      if (ctx.products.some((p) => p.cat === k)) routes.add(`/c/${c.slug}/`);
    }
    for (const pg of price.pricePages(ctx)) routes.add(price.pricePath(ctx, pg));
    for (const pg of sty.stylePages(ctx)) routes.add(sty.stylePath(ctx, pg));
    for (const pg of col.colorPages(ctx)) routes.add(col.colorPath(ctx, pg.cat, pg.g));
    liveHubRouteCache.set(ctx, routes);
  }
  return liveHubRouteCache.get(ctx);
}
function isHubRouteLive(ctx, route) {
  const clean = String(route || "").split("#")[0].split("?")[0];
  if (/^\/(?:offers|size\/shoes(?:\/\d+)?|price\/under-[^/]+|big-size\/[^/]+|c\/[^/]+(?:\/[^/]+)?)\/$/.test(clean)) {
    return getLiveHubRoutes(ctx).has(clean);
  }
  return true;
}

const sz = require("./pages-sizes")({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, sizer, SIZE_ROWS, STORE, fa, fa0, guideLinksFor, discountPct, esc, hasOffers, I, short, fillSizes, compactLiveSizes, pillarDimCell, sizeReviewsSection, isHubRouteLive, sizeSpanHtml });
const info = require("./pages-info")({ layout, crumbs, crumbSchema, faqSchema, STORE, I, fa0, fa, esc, fillSizes, hasOffers });
const col = require("./pages-colors")({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, STORE, SIZE_ROWS, imgAlt, mainBase, esc, short, discountPct, I, hasOffers, pillarDimCell, sizeSpanHtml });

const price = require("./pages-price")({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, fa0, esc, short, discountPct, compactLiveSizes, I, imgAlt, mainBase, hasOffers, pillarDimCell, STORE, sizeSpanHtml });
const gar = require("./pages-garments")({ layout, crumbs, crumbSchema, faqSchema, itemList, card, SIZE_ROWS, fa, fa0, discountPct, hasOffers, esc, I, short, liveSizes, compactLiveSizes, pillarDimCell, STORE, fillSizes, isHubRouteLive, sizeSpanHtml });
const wt = require("./pages-weight")({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, SIZE_ROWS, STORE, fa, fa0, esc, hasOffers, I, short, compactLiveSizes, pillarDimCell, discountPct, fillSizes, sizeReviewsSection, isHubRouteLive, sizer, sizeSpanHtml });
const sty = require("./pages-styles")({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, STORE, imgAlt, mainBase, guideLinksFor, pillarDimCell, hasOffers, isHubRouteLive, sizeSpanHtml });

module.exports = { ...info, ...sz, ...col, ...price, ...sty, ...gar, ...wt, catalog: (ctx) => ctx.products.map((p) => cardData(ctx, p)), aiCatalog, productsFeed, torobFeed, openaiProductsJsonl, fillSizes, imgAlt, mainBase, guideCover, realPick, liveSizes, isBig, fa, SIZE_ROWS, videoMeta, short, home, shop, offers, offersList, hasOffers, category, product, bigSize, sizeGuide, about, tabrizBazaar, faq, guide, guideIndex, guides, notFound, llms, llmsFull };
