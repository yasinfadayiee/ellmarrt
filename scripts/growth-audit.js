// ELLMARRT Autonomous Growth Intelligence & Multi-Section Opportunity Scanner (v3.1).
// Usage:
//   node scripts/growth-audit.js
//   node scripts/growth-audit.js --json
const fs = require("node:fs");
const path = require("node:path");
const { load } = require("./catalog");
const CURATED = require("../data/curated");
const { measures } = require("./measures");
const { checkHostLock, printDecommissionedBanner } = require("./host-lock");
const { findMissingPhotos } = require("./enhance-product-photos");

const ROOT = path.join(__dirname, "..");
const DOCS = path.join(ROOT, "docs");
const ENGINE_FILE = path.join(ROOT, "GROWTH-ENGINE.md");
const GSC_FILE = path.join(ROOT, "data", "gsc-snapshots.json");
const TRAFFIC_FILE = path.join(ROOT, "data", "traffic-snapshots.json");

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
    { name: "روز مرد و روز پدر (چهارشنبه ۲ دی / ۱۳ رجب)", date: new Date(Date.UTC(y, 11, 23)) },
    { name: "اوج سرمای دی‌ماه و ست زمستانی", date: new Date(Date.UTC(y + 1, 0, 10)) },
    { name: "خرید نوروز و عید ۱۴۰۶", date: new Date(Date.UTC(y + 1, 2, 1)) },
    { name: "فصل تیشرت و پولوشرت بهار/تابستان", date: new Date(Date.UTC(y + 1, 4, 1)) },
  ];
  return events
    .map((e) => ({ name: e.name, date: e.date.toISOString().slice(0, 10), daysLeft: daysBetween(now, e.date) }))
    .filter((e) => e.daysLeft >= -7)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

function scanClusters(inStock) {
  const sitemapPath = path.join(DOCS, "sitemap.xml");
  const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, "utf8") : "";
  const candidates = [
    { name: "بلوز بافت، یقه اسکی و لباس کبریتی مردانه", cat: "sweat", slug: "/c/sweatshirt/knit/", re: /بافت|یقه\s*اسکی|کبریتی/ },
    { name: "شلوار بگ", cat: "pants", slug: "/c/pants/baggy/", re: /(?:^|\s)بگ(?:\s|$)|نیم\s*بگ|بیسکویتی/ },
    { name: "شلوار مازراتی", cat: "pants", slug: "/c/pants/mazrati/", re: /مازراتی/ },
    { name: "لباس و ست غواصی", cat: "sweat", slug: "/c/sweatshirt/scuba/", re: /غواصی/ },
    { name: "دورس و تیشرت لاکرا", cat: "sweat", slug: "/c/sweatshirt/lycra/", re: /لاکرا/ },
    { name: "شلوار کمرکش", cat: "pants", slug: "/c/pants/drawstring/", re: /کمر\s*کش/ },
    { name: "دورس و پولوشرت نیم‌زیپ مردانه", cat: "sweat", slug: "/c/sweatshirt/half-zip/", re: /نیم\s*زیپ/ },
    { name: "شلوار اسلش مچ‌دار و جاگر مردانه", cat: "pants", slug: "/c/pants/cuffed/", re: /مچ\s*دار|دمپا\s*کش|مچی|جاگر/ },
    { name: "شلوار راحتی خانگی و پیژامه مردانه", cat: "pants", slug: "/c/pants/home/", re: /پیژامه|راحتی|داخل\s*کرکی/ },
    { name: "شلوار گرم زمستانی و زیرشلواری کرکی مردانه", cat: "pants", slug: "/c/pants/thermal/", re: /زیر\s*شلواری|زیر\s*بافت|داخل\s*کرکی|پشمی/ },
    { name: "شلوار راحتی خشتک‌دار مردانه", cat: "pants", slug: "/c/pants/gusset/", re: /خشتک/, includeDesc: true },
    { name: "دورس و بلوز طرح‌دار و گلدوزی مردانه", cat: "sweat", slug: "/c/sweatshirt/printed/", re: /طرح\s*ورساچ|گلدوزی|چاپی|پشت\s*چاپ|طرح‌دار/ },
    { name: "پیراهن و ست مراکشی مردانه", cat: "tshirt", slug: "/c/tshirt/moroccan/", re: /مراکشی/ },
  ];
  const out = [];
  for (const c of candidates) {
    const matches = inStock.filter((p) => {
      if (c.cat && p.cat !== c.cat) return false;
      const hay = `${p.title} ${p.keyword || ""} ${p.basalamTitle || ""} ${p.material || ""} ${c.includeDesc ? `${p.hook || ""} ${p.description || ""}` : ""}`.replace(/\u200c/g, " ");
      return c.re.test(hay);
    });
    if (matches.length >= 2 && !sitemap.includes(`https://ellmarrt.ir${c.slug}`)) {
      out.push({
        name: c.name,
        candidateSlug: c.slug,
        inStockCount: matches.length,
        productIds: matches.map((m) => m.id),
      });
    }
  }
  return out;
}

function parseCtrCooldowns(lines, todayIso) {
  const active = [];
  for (const line of lines) {
    const m = line.match(/<!--\s*ctr-cooldown-until:\s*(\d{4}-\d{2}-\d{2})\s*\|\s*routes:\s*([^>]+?)\s*-->/);
    if (!m) continue;
    const until = m[1];
    if (until >= todayIso) {
      const routes = m[2].split(",").map((s) => s.trim()).filter(Boolean);
      active.push({ until, routes });
    }
  }
  return active;
}

function parseNewUrlsToday(lines, todayIso) {
  const added = [];
  for (const line of lines) {
    const m = line.match(/<!--\s*newUrlAdded:\s*(\d{4}-\d{2}-\d{2})\s*\|\s*([^>]+?)\s*-->/);
    if (m && m[1] === todayIso) {
      const routes = m[2].split(",").map((s) => s.trim()).filter(Boolean);
      for (const r of routes) if (!added.includes(r)) added.push(r);
    }
  }
  return added;
}

const COLOR_SLUGS = new Set([
  "black", "white", "cream", "jade", "nescafe", "gray", "navy",
  "orange", "burgundy", "brown", "pistachio", "blue", "sky", "green", "stem-green",
]);

function checkFeedGaps() {
  const torobPath = path.join(DOCS, "assets", "torob-feed.json");
  const merchPath = path.join(DOCS, "products-feed.xml");
  const torobGaps = [];
  const merchGaps = [];
  if (fs.existsSync(torobPath)) {
    try {
      const torob = JSON.parse(fs.readFileSync(torobPath, "utf8"));
      const sample = (torob.products || [])[0] || {};
      if (!Object.prototype.hasOwnProperty.call(sample, "discount_percent")) torobGaps.push("missing discount_percent");
      if (!Object.prototype.hasOwnProperty.call(sample, "video_url")) torobGaps.push("missing video_url");
      if (!Object.prototype.hasOwnProperty.call(sample, "size_summary")) torobGaps.push("missing size_summary");
    } catch {
      torobGaps.push("unreadable torob-feed.json");
    }
  }
  if (fs.existsSync(merchPath)) {
    const merch = fs.readFileSync(merchPath, "utf8");
    if (!merch.includes("<g:additional_image_link>")) merchGaps.push("missing g:additional_image_link");
    if (!merch.includes("<g:gender>")) merchGaps.push("missing g:gender");
  }
  return { torobGaps, merchGaps };
}

function readLatestJson(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const arr = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(arr) && arr.length ? arr[arr.length - 1] : null;
  } catch {
    return null;
  }
}

function readGscLatest() {
  return readLatestJson(GSC_FILE);
}

function readTrafficLatest() {
  return readLatestJson(TRAFFIC_FILE);
}

function main() {
  const asJson = process.argv.includes("--json");
  const forceRun = process.argv.includes("--force");
  const lock = checkHostLock();
  if (!lock.ok && !forceRun) {
    if (asJson) {
      console.log(
        JSON.stringify(
          {
            status: "HOST_DECOMMISSIONED",
            stopImmediately: true,
            activeHost: lock.activeHost,
            currentHost: lock.currentHost,
            instruction:
              "این سیستم قبلی توسط مدیر پروژه از چرخه خارج شده و موتور رشد روی سیستم جدید فعال است. بلافاصله بدون هیچ ویرایش، بیلد یا انتشاری کار این شیفت را متوقف کن.",
            backlog: { openCount: 0, doneCount: 0, nextTask: null, openTasks: [] },
          },
          null,
          2
        )
      );
    } else {
      printDecommissionedBanner(lock);
    }
    return;
  }
  const todayIso = new Date().toISOString().slice(0, 10);
  const { products, storeReviews } = load();
  const inStock = products.filter((p) => p.inStock);
  const uncurated = products.filter((p) => !CURATED[p.id]).map((p) => ({ id: p.id, title: p.title, cat: p.cat }));

  const bigSizes = new Set(["3XL", "4XL", "5XL", "6XL"]);
  const bigInStock = inStock.filter((p) => p.variants.some((v) => v.stock > 0 && bigSizes.has(v.size)));
  const withMeasures = inStock.filter((p) => Boolean(measures(p)));
  const unparsedWithCm = inStock
    .filter((p) => p.sizes && p.sizes.length >= 2 && !measures(p) && /(?:\b(?:XS|S|M|L|XL|2XL|3XL)\b\s*[:：]?\s*(?:عرض\s*سینه|عرض\s*شانه|سر\s*شانه|قد\s*آستین|قد\s*لباس|دور\s*کمر|عرض\s*ران)|(?:عرض\s*سینه|عرض\s*شانه|سر\s*شانه|دور\s*کمر|عرض\s*ران)\s*[:：]?\s*\d{2,3}[\s\S]{0,60}(?:2XL|XXL|3XL))/i.test([p.copy.plain || "", ...(p.sizeText || [])].join(" ")))
    .map((p) => ({ id: p.id, title: p.title }));

  const trendingThisWeek = inStock
    .filter((p) => (p.salesWeek || 0) > 0)
    .sort((a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || (b.sales || 0) - (a.sales || 0))
    .map((p) => ({ id: p.id, title: p.title, salesWeek: p.salesWeek, sales: p.sales, price: p.price }));

  const discountedInStock = inStock
    .filter((p) => p.oldPrice && p.oldPrice > p.price)
    .map((p) => ({
      id: p.id,
      title: p.title,
      price: p.price,
      oldPrice: p.oldPrice,
      discountPct: Math.round((1 - p.price / p.oldPrice) * 100),
    }))
    .sort((a, b) => b.discountPct - a.discountPct);

  const productsWithVideoInBasalam = inStock.filter((p) => Boolean(p.hasVideo)).length;
  const { missingHero: missingStudioPhotos, missingColors: missingColorPhotos } = findMissingPhotos();

  const htmlFiles = walkHtml(DOCS);
  const titleNearCap = [];
  const descMissingPriceOrSize = [];
  const inLinks = new Map();
  const commercialRoutes = new Set();
  const sectionGaps = {
    categoriesMissingQansOrTable: [],
    styleHubsMissingQansOrTable: [],
    colorHubsMissingQansOrTable: [],
    priceHubsMissingQansOrTable: [],
    sizeAndBigHubsMissingQans: [],
    sizeAndBigHubsMissingTable: [],
    guidesMissingQans: [],
    guidesMissingTable: [],
    localAndB2bGaps: [],
    commercialHubsMissingItemList: [],
  };
  let tablePages = 0;
  let faqSchemaPages = 0;
  let itemListSchemaPages = 0;
  let pagesWithVideoSchema = 0;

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
    const hasQans = mainHtml.includes('class="qans"');
    const hasTable = /<table\b/i.test(mainHtml);
    const hasItemList = html.includes('"@type":"ItemList"') || html.includes('"@type": "ItemList"');
    if (hasTable) tablePages++;
    if (hasItemList) itemListSchemaPages++;
    if (html.includes('"@type":"FAQPage"') || html.includes('"@type": "FAQPage"')) faqSchemaPages++;
    if (html.includes('"@type":"VideoObject"') || html.includes('"@type": "VideoObject"')) pagesWithVideoSchema++;

    const isCommercial = /^\/(c|big-size|size|price)\//.test(rel) || ["/offers/", "/tabriz-bazaar/", "/wholesale/"].includes(rel);
    if (isCommercial) {
      commercialRoutes.add(rel);
      if (!hasItemList) sectionGaps.commercialHubsMissingItemList.push(rel);
    } else if (rel === "/shop/" && !hasItemList) {
      sectionGaps.commercialHubsMissingItemList.push(rel);
    }

    if (/^\/c\/[^/]+\/$/.test(rel)) {
      if (!hasQans || !hasTable) sectionGaps.categoriesMissingQansOrTable.push({ rel, hasQans, hasTable });
    } else if (/^\/price\/under-[^/]+\/$/.test(rel) || /^\/c\/[^/]+\/under-[^/]+\/$/.test(rel)) {
      if (!hasQans || !hasTable) sectionGaps.priceHubsMissingQansOrTable.push({ rel, hasQans, hasTable });
    } else if (/^\/c\/[^/]+\/([^/]+)\/$/.test(rel)) {
      const sub = rel.match(/^\/c\/[^/]+\/([^/]+)\/$/)[1];
      if (COLOR_SLUGS.has(sub)) {
        if (!hasQans || !hasTable) sectionGaps.colorHubsMissingQansOrTable.push({ rel, hasQans, hasTable });
      } else {
        if (!hasQans || !hasTable) sectionGaps.styleHubsMissingQansOrTable.push({ rel, hasQans, hasTable });
      }
    } else if (/^\/size\/[^/]+(?:\/[^/]+)?\/$/.test(rel) || /^\/big-size\/(?:[^/]+\/)?$/.test(rel)) {
      if (!hasQans) sectionGaps.sizeAndBigHubsMissingQans.push(rel);
      if (!hasTable) sectionGaps.sizeAndBigHubsMissingTable.push(rel);
    } else if (/^\/guide\/[^/]+\/$/.test(rel)) {
      if (!hasQans) sectionGaps.guidesMissingQans.push(rel);
      if (!hasTable) sectionGaps.guidesMissingTable.push(rel);
    }
    if (["/tabriz-bazaar/", "/big-size/tabriz/", "/wholesale/"].includes(rel)) {
      if (!hasQans || !hasTable) sectionGaps.localAndB2bGaps.push({ rel, hasQans, hasTable });
    }

    const seen = new Set();
    for (const m of mainHtml.matchAll(/href="(\/[^"#?]*)"/g)) {
      const target = m[1];
      if (target === rel || seen.has(target)) continue;
      seen.add(target);
      inLinks.set(target, (inLinks.get(target) || 0) + 1);
    }
  }

  const underlinkedProducts = inStock
    .map((p) => ({ id: p.id, title: p.title, route: `/p/${p.id}/`, internalInLinks: inLinks.get(`/p/${p.id}/`) || 0 }))
    .sort((a, b) => a.internalInLinks - b.internalInLinks)
    .slice(0, 10);

  const underlinkedCommercialHubs = [...commercialRoutes]
    .map((route) => ({ route, internalInLinks: inLinks.get(route) || 0 }))
    .sort((a, b) => a.internalInLinks - b.internalInLinks)
    .slice(0, 12);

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

  const geoFiles = ["llms.txt", ".well-known/llms.txt", "llms-full.txt", "assets/ai-catalog.json", "assets/openai-products.jsonl", "products-feed.xml", "assets/torob-feed.json", "feed.xml", "sitemap.xml", "robots.txt"]
    .map((rel) => ({ file: rel, exists: fs.existsSync(path.join(DOCS, rel)), bytes: fs.existsSync(path.join(DOCS, rel)) ? fs.statSync(path.join(DOCS, rel)).size : 0 }));

  let nextTask = null;
  let openCount = 0;
  let doneCount = 0;
  let activeCtrCooldowns = [];
  let newUrlsToday = [];
  const openTasks = [];
  if (fs.existsSync(ENGINE_FILE)) {
    const lines = fs.readFileSync(ENGINE_FILE, "utf8").split(/\r?\n/);
    activeCtrCooldowns = parseCtrCooldowns(lines, todayIso);
    newUrlsToday = parseNewUrlsToday(lines, todayIso);
    for (const line of lines) {
      if (/^- \[ \] /.test(line)) {
        openCount++;
        const taskTxt = line.slice(6).trim();
        if (!nextTask) nextTask = taskTxt;
        if (openTasks.length < 8) openTasks.push(taskTxt);
      } else if (/^- \[x\] /i.test(line)) {
        doneCount++;
      }
    }
  }

  const cooldownRouteSet = new Set(activeCtrCooldowns.flatMap((c) => c.routes));
  const eligibleTitleNearCap = titleNearCap.filter((x) => !cooldownRouteSet.has(x.rel)).slice(0, 12);
  const eligibleDescMissingPriceOrSize = descMissingPriceOrSize.filter((x) => !cooldownRouteSet.has(x.rel));
  const feedGaps = checkFeedGaps();

  const offersPageExists = fs.existsSync(path.join(DOCS, "offers", "index.html"));
  const uncoveredClusters = scanClusters(inStock);
  const gscLatest = readGscLatest();
  const trafficLatest = readTrafficLatest();
  const gscActionable = gscLatest
    ? {
        eligibleLowCtrPages: (gscLatest.lowCtrOpportunities || []).filter((x) => x && !cooldownRouteSet.has(x.route)),
        strikingDistanceQueries: gscLatest.strikingDistanceQueries || [],
        unresolved404Urls: (gscLatest.notFound404Urls || []).filter((route) => {
          const clean = String(route || "").replace(/^\//, "");
          return !fs.existsSync(path.join(DOCS, clean, "index.html"));
        }),
        videoIndexingGap: {
          indexed: gscLatest.videoIndexed ?? null,
          notIndexed: gscLatest.videoNotIndexed ?? null,
        },
        backlinkGap: {
          externalBacklinks: gscLatest.externalBacklinks ?? null,
          referringDomains: gscLatest.referringDomains ?? null,
        },
      }
    : null;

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
      trendingThisWeek,
      discountedInStock,
      offersPageExists,
      missingStudioPhotos,
      missingColorPhotosCount: missingColorPhotos.reduce((acc, g) => acc + g.items.length, 0),
    },
    videoCoverage: {
      productsWithVideoInBasalam,
      pagesWithVideoSchema,
    },
    uncoveredClusters,
    sectionGaps,
    feedGaps,
    dailyQuotas: {
      todayIso,
      newUrlsToday,
      maxNewUrlsPerDay: 2,
      remainingNewUrlQuotaToday: Math.max(0, 2 - newUrlsToday.length),
    },
    seo: {
      indexablePages: htmlFiles.length - 1,
      titleNearCapCount: titleNearCap.length,
      titleNearCap: titleNearCap.slice(0, 10),
      eligibleTitleNearCap,
      descMissingPriceOrSizeCount: descMissingPriceOrSize.length,
      eligibleDescMissingPriceOrSize,
      keyCommercialLinks: keyCommercial,
      underlinkedProducts,
      underlinkedCommercialHubs,
      activeCtrCooldowns,
    },
    geo: {
      faqSchemaPages,
      itemListSchemaPages,
      htmlTablePages: tablePages,
      files: geoFiles,
    },
    gscLatest,
    trafficLatest,
    gscActionable,
    seasonalRadar: seasonalRadar(),
    backlog: {
      openCount,
      doneCount,
      nextTask,
      openTasks,
    },
  };

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  const totalSectionGaps =
    sectionGaps.categoriesMissingQansOrTable.length +
    sectionGaps.styleHubsMissingQansOrTable.length +
    sectionGaps.colorHubsMissingQansOrTable.length +
    sectionGaps.priceHubsMissingQansOrTable.length +
    sectionGaps.sizeAndBigHubsMissingQans.length +
    sectionGaps.sizeAndBigHubsMissingTable.length +
    sectionGaps.guidesMissingQans.length +
    sectionGaps.guidesMissingTable.length +
    sectionGaps.localAndB2bGaps.length +
    sectionGaps.commercialHubsMissingItemList.length;

  console.log("=== ELLMARRT Growth Engine Audit (v3.1 — Multi-Section Orchestrator) ===");
  console.log(`Catalog: ${report.catalog.inStock}/${report.catalog.totalProducts} in stock | Big Size (3XL-6XL): ${report.catalog.bigSizeInStock} | Size Charts: ${report.catalog.withSizeChart}`);
  console.log(`Missing studio lookbook photos: ${missingStudioPhotos.length}${missingStudioPhotos.length ? " -> " + missingStudioPhotos.map((x) => `${x.id}(${x.cat})`).join(", ") : " (all synced!)"}`);
  console.log(`Uncurated products: ${uncurated.length}${uncurated.length ? " -> " + uncurated.map((x) => `${x.id}(${x.title})`).join(", ") : ""}`);
  console.log(`Unparsed cm descriptions: ${unparsedWithCm.length}${unparsedWithCm.length ? " -> " + unparsedWithCm.map((x) => x.id).join(", ") : ""}`);
  console.log(`Commerce Goldmines: ${trendingThisWeek.length} hot weekly sellers | ${discountedInStock.length} discounted items (/offers/ exists: ${offersPageExists}) | Videos: ${pagesWithVideoSchema}/${productsWithVideoInBasalam} on site`);
  console.log(`Uncovered SEO clusters (>=2 items): ${uncoveredClusters.length ? uncoveredClusters.map((c) => `${c.name}(${c.inStockCount})`).join(", ") : "None"}`);
  console.log(`Section Gaps (${totalSectionGaps} total): cats=${sectionGaps.categoriesMissingQansOrTable.length}, styles=${sectionGaps.styleHubsMissingQansOrTable.length}, colors=${sectionGaps.colorHubsMissingQansOrTable.length}, price=${sectionGaps.priceHubsMissingQansOrTable.length}, size/big=${sectionGaps.sizeAndBigHubsMissingQans.length}, sizeTbl=${sectionGaps.sizeAndBigHubsMissingTable.length}, guides=${sectionGaps.guidesMissingQans.length}, guideTbl=${sectionGaps.guidesMissingTable.length}, local/b2b=${sectionGaps.localAndB2bGaps.length}, itemList=${sectionGaps.commercialHubsMissingItemList.length}`);
  console.log(`Feed Gaps: torob=${feedGaps.torobGaps.length ? feedGaps.torobGaps.join(",") : "OK"} | merchant=${feedGaps.merchGaps.length ? feedGaps.merchGaps.join(",") : "OK"}`);
  console.log(`Daily New-URL Quota (${todayIso}): ${newUrlsToday.length}/2 used (remaining: ${report.dailyQuotas.remainingNewUrlQuotaToday})`);
  console.log(`GEO: ${faqSchemaPages} FAQPage | ${itemListSchemaPages} ItemList | ${tablePages} HTML <table> pages | Feeds OK: ${geoFiles.every((f) => f.exists)}`);
  console.log(`Underlinked in-stock products (min links): ${underlinkedProducts.slice(0, 4).map((x) => `${x.route}:${x.internalInLinks}`).join(" | ")}`);
  console.log(`Underlinked commercial hubs (min links): ${underlinkedCommercialHubs.slice(0, 4).map((x) => `${x.route}:${x.internalInLinks}`).join(" | ")}`);
  console.log(`Eligible CTR optimizations (not in cooldown): titleNearCap=${eligibleTitleNearCap.length}, descMissing=${eligibleDescMissingPriceOrSize.length}`);
  console.log(`Active 14-day CTR Cooldowns: ${activeCtrCooldowns.length ? activeCtrCooldowns.map((c) => `until ${c.until} [${c.routes.join(", ")}]`).join(" ; ") : "None"}`);
  console.log(`GSC Baseline: ${report.gscLatest ? `${report.gscLatest.date} -> ${report.gscLatest.clicks} clicks / ${report.gscLatest.impressions} impr (${report.gscLatest.ctrPercent}% CTR)` : "None"}`);
  if (report.gscActionable) {
    console.log(`GSC Actionable: lowCtrUnlocked=${report.gscActionable.eligibleLowCtrPages.length} | unresolved404=${report.gscActionable.unresolved404Urls.length} | videoIndexed=${report.gscActionable.videoIndexingGap.indexed}/${(report.gscActionable.videoIndexingGap.indexed || 0) + (report.gscActionable.videoIndexingGap.notIndexed || 0)} | backlinks=${report.gscActionable.backlinkGap.externalBacklinks} (${report.gscActionable.backlinkGap.referringDomains} domains)`);
  }
  if (report.trafficLatest && report.trafficLatest.totals) {
    const t = report.trafficLatest.totals;
    console.log(`First-Party Traffic (${report.trafficLatest.date}): ${t.pv} pv | ${t.basalam_click} basalam clicks | ${t.direct_order} direct orders | ${t.video_play} video plays`);
  }
  console.log(`Seasonal Radar: ${report.seasonalRadar.slice(0, 3).map((e) => `${e.name} (${e.daysLeft}d)`).join(" · ")}`);
  console.log(`Backlog: ${doneCount} done, ${openCount} open`);
  console.log(`Next queued task: ${nextTask || "None (replenish GROWTH-ENGINE.md!)"}`);
}

main();
