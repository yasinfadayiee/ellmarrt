// ELLMARRT Growth Engine diagnostic & opportunity scanner.
// Usage:
//   node scripts/growth-audit.js
//   node scripts/growth-audit.js --json
const fs = require("node:fs");
const path = require("node:path");
const { load } = require("./catalog");
const CURATED = require("../data/curated");
const { measures } = require("./measures");

const ROOT = path.join(__dirname, "..");
const DOCS = path.join(ROOT, "docs");
const ENGINE_FILE = path.join(ROOT, "GROWTH-ENGINE.md");

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "admin" && entry.name !== "assets") walkHtml(full, out);
    } else if (entry.name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

function daysBetween(now, target) {
  return Math.ceil((target.getTime() - now.getTime()) / 864e5);
}

function seasonalRadar(now = new Date()) {
  const y = now.getUTCFullYear();
  const events = [
    { name: "شب یلدا (۳۰ آذر)", date: new Date(Date.UTC(y, 11, 21)) },
    { name: "روز مرد و روز پدر (۱۳ رجب)", date: new Date(Date.UTC(y, 11, 22)) },
    { name: "اوج سرمای دی‌ماه و ست زمستانی", date: new Date(Date.UTC(y + 1, 0, 10)) },
    { name: "خرید نوروز و عید ۱۴۰۶", date: new Date(Date.UTC(y + 1, 2, 1)) },
    { name: "فصل تیشرت و پولوشرت بهار/تابستان", date: new Date(Date.UTC(y + 1, 4, 1)) },
  ];
  return events
    .map((e) => ({ name: e.name, date: e.date.toISOString().slice(0, 10), daysLeft: daysBetween(now, e.date) }))
    .filter((e) => e.daysLeft >= -7)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

function main() {
  const asJson = process.argv.includes("--json");
  const { products, storeReviews } = load();
  const inStock = products.filter((p) => p.inStock);
  const uncurated = products.filter((p) => !CURATED[p.id]).map((p) => ({ id: p.id, title: p.title, cat: p.cat }));

  const bigSizes = new Set(["3XL", "4XL", "5XL", "6XL"]);
  const bigInStock = inStock.filter((p) => p.variants.some((v) => v.stock > 0 && bigSizes.has(v.size)));
  const withMeasures = inStock.filter((p) => Boolean(measures(p)));
  const unparsedWithCm = inStock
    .filter((p) => !measures(p) && /(عرض\s*سینه|قد\s*کار|دور\s*کمر|عرض\s*ران|سانت)/.test(p.copy.plain || ""))
    .map((p) => ({ id: p.id, title: p.title }));

  const htmlFiles = walkHtml(DOCS);
  const titleNearCap = [];
  const descMissingPriceOrSize = [];
  const inLinks = new Map();
  let tablePages = 0;
  let faqSchemaPages = 0;

  for (const file of htmlFiles) {
    const rel = "/" + path.relative(DOCS, file).replace(/\\/g, "/").replace(/index\.html$/, "");
    const html = fs.readFileSync(file, "utf8");
    if (html.includes('http-equiv="refresh"') || rel === "/404.html") continue;

    const tm = html.match(/<title>([^<]+)<\/title>/);
    const dm = html.match(/<meta name="description" content="([^"]+)"/);
    if (tm && tm[1].length >= 66) titleNearCap.push({ rel, len: tm[1].length, title: tm[1] });
    if (dm && !/تومان|سایز|وزن|سانت/.test(dm[1])) descMissingPriceOrSize.push({ rel, desc: dm[1] });

    const mainM = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
    const mainHtml = mainM ? mainM[1] : html;
    if (/<table\b/i.test(mainHtml)) tablePages++;
    if (html.includes('"@type":"FAQPage"') || html.includes('"@type": "FAQPage"')) faqSchemaPages++;

    const seen = new Set();
    for (const m of mainHtml.matchAll(/href="(\/[^"#?]*)"/g)) {
      const target = m[1];
      if (target === rel || seen.has(target)) continue;
      seen.add(target);
      inLinks.set(target, (inLinks.get(target) || 0) + 1);
    }
  }

  const keyCommercial = [
    "/c/polo/collar/",
    "/c/sweatshirt/white/",
    "/c/sweatshirt/black/",
    "/c/sweatshirt/blue/",
    "/c/sweatshirt/gray/",
    "/size/shoes/",
    "/guide/yalda-outfit-men/",
    "/guide/yalda-fathers-day-gift-men/",
    "/big-size/",
    "/big-size/tabriz/",
  ].map((route) => ({ route, internalInLinks: inLinks.get(route) || 0 }));

  const geoFiles = ["llms.txt", ".well-known/llms.txt", "llms-full.txt", "assets/ai-catalog.json", "products-feed.xml", "assets/torob-feed.json", "feed.xml", "sitemap.xml", "robots.txt"]
    .map((rel) => ({ file: rel, exists: fs.existsSync(path.join(DOCS, rel)), bytes: fs.existsSync(path.join(DOCS, rel)) ? fs.statSync(path.join(DOCS, rel)).size : 0 }));

  let nextTask = null;
  let openCount = 0;
  let doneCount = 0;
  if (fs.existsSync(ENGINE_FILE)) {
    const lines = fs.readFileSync(ENGINE_FILE, "utf8").split(/\r?\n/);
    for (const line of lines) {
      if (/^- \[ \] /.test(line)) {
        openCount++;
        if (!nextTask) nextTask = line.slice(6).trim();
      } else if (/^- \[x\] /i.test(line)) {
        doneCount++;
      }
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    catalog: {
      totalProducts: products.length,
      inStock: inStock.length,
      bigSizeInStock: bigInStock.length,
      withSizeChart: withMeasures.length,
      uncurated,
      unparsedWithCm,
      storeRating: storeReviews && storeReviews.count ? storeReviews : null,
    },
    seo: {
      indexablePages: htmlFiles.length - 1,
      titleNearCapCount: titleNearCap.length,
      titleNearCap: titleNearCap.slice(0, 10),
      descMissingPriceOrSizeCount: descMissingPriceOrSize.length,
      keyCommercialLinks: keyCommercial,
    },
    geo: {
      faqSchemaPages,
      htmlTablePages: tablePages,
      files: geoFiles,
    },
    seasonalRadar: seasonalRadar(),
    backlog: {
      openCount,
      doneCount,
      nextTask,
    },
  };

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log("=== ELLMARRT Growth Engine Audit ===");
  console.log(`Catalog: ${report.catalog.inStock}/${report.catalog.totalProducts} in stock | Big Size (3XL-6XL): ${report.catalog.bigSizeInStock} | Size Charts: ${report.catalog.withSizeChart}`);
  console.log(`Uncurated products: ${uncurated.length}${uncurated.length ? " -> " + uncurated.map((x) => `${x.id}(${x.title})`).join(", ") : ""}`);
  console.log(`Unparsed cm descriptions: ${unparsedWithCm.length}${unparsedWithCm.length ? " -> " + unparsedWithCm.map((x) => x.id).join(", ") : ""}`);
  console.log(`GEO: ${faqSchemaPages} FAQPage schemas | ${tablePages} HTML <table> pages | Feeds OK: ${geoFiles.every((f) => f.exists)}`);
  console.log(`Key commercial internal links: ${keyCommercial.map((k) => `${k.route}:${k.internalInLinks}`).join(" | ")}`);
  console.log(`Seasonal Radar: ${report.seasonalRadar.slice(0, 3).map((e) => `${e.name} (${e.daysLeft}d)`).join(" · ")}`);
  console.log(`Backlog: ${doneCount} done, ${openCount} open`);
  console.log(`Next queued task: ${nextTask || "None (replenish GROWTH-ENGINE.md!)"}`);
}

main();
