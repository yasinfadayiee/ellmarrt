// Post-build Technical SEO, On-Page SEO, and GEO validation suite.
// Run after `node scripts/build.js`.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const DOCS = path.join(ROOT, "docs");

const requiredFiles = [
  "index.html",
  "sitemap.xml",
  "feed.xml",
  "robots.txt",
  "llms.txt",
  ".well-known/llms.txt",
  ".nojekyll",
  "llms-full.txt",
  "size/hoodie/index.html",
  "assets/catalog.json",
  "assets/ai-catalog.json",
  "products-feed.xml",
  "assets/torob-feed.json",
  "assets/openai-products.jsonl",
  "CNAME",
  "25394575.txt",
  "5553601b0a9b596a60aaaad7a46fb679.txt",
  "c/sweatshirt/burgundy/index.html",
];
for (const rel of requiredFiles) {
  const full = path.join(DOCS, rel);
  assert(fs.existsSync(full), `Missing required file: docs/${rel}`);
  if (rel !== "25394575.txt" && rel !== ".nojekyll") assert(fs.statSync(full).size > 0, `Empty required file: docs/${rel}`);
}

const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "admin" && entry.name !== "assets") walk(full);
    } else if (entry.name.endsWith(".html")) {
      htmlFiles.push(full);
    }
  }
}
walk(DOCS);

const titles = new Map();
const descs = new Map();
const brokenLinks = [];
const unreplacedTokens = [];
const titleViolations = [];
const descViolations = [];
const h1Violations = [];
const thinPages = [];
const altViolations = [];
const footerViolations = [];
const guideProdViolations = [];
const guideCatViolations = [];
const guideBloatViolations = [];
const catGuideViolations = [];
const prodGuideViolations = [];
const guideSlugs = new Set();
const guideReferrers = new Map();
const guideSiblingReferrers = new Map();
let maxFooterLinks = 0;
let checkedPages = 0;
let videoSchemaPages = 0;
let itemListPages = 0;
let canonicalStore = null;

for (const file of htmlFiles) {
  const rel = "/" + path.relative(DOCS, file).replace(/\\/g, "/").replace(/index\.html$/, "");
  const html = fs.readFileSync(file, "utf8");

  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = m[1];
    if (href.startsWith("/assets/") || href === "/favicon.png" || href === "/manifest.webmanifest") continue;
    const target = href.endsWith(".html") ? path.join(DOCS, href) : path.join(DOCS, href, "index.html");
    if (!fs.existsSync(target)) brokenLinks.push([rel, href]);
  }

  if (html.includes('http-equiv="refresh"') || rel === "/404.html") continue;
  checkedPages++;

  if (/\{MAX(?::\w+)?\}|\{YEARS\}/.test(html)) unreplacedTokens.push(rel);

  const tm = html.match(/<title>([^<]+)<\/title>/);
  const dm = html.match(/<meta name="description" content="([^"]+)"/);
  const cm = html.match(/<link rel="canonical" href="([^"]+)">/);
  assert(tm, `Missing <title> on ${rel}`);
  assert(dm, `Missing meta description on ${rel}`);
  assert(cm, `Missing canonical on ${rel}`);
  assert(html.includes('hreflang="fa-IR"'), `Missing hreflang="fa-IR" on ${rel}`);
  assert(html.includes("max-snippet:-1"), `Missing max-snippet:-1 on ${rel}`);
  assert(html.includes('property="og:title"'), `Missing og:title on ${rel}`);
  assert(html.includes('name="twitter:title"'), `Missing twitter:title on ${rel}`);
  assert(html.includes("llms.txt"), `Missing llms.txt discovery link on ${rel}`);
  assert(html.includes('type="application/rss+xml"'), `Missing RSS discovery link on ${rel}`);

  const title = tm[1];
  const desc = dm[1];
  if (title.length < 25 || title.length > 70) titleViolations.push([rel, title.length, title]);
  if (desc.length < 70 || desc.length > 165) descViolations.push([rel, desc.length, desc]);
  titles.set(title, (titles.get(title) || []).concat(rel));
  descs.set(desc, (descs.get(desc) || []).concat(rel));

  const h1Count = [...html.matchAll(/<h1[^>]*>/g)].length;
  if (h1Count !== 1) h1Violations.push([rel, h1Count]);

  const mainM = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
  const mainHtml = mainM ? mainM[1] : "";
  const mainHrefs = [...mainHtml.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);
  const words = mainHtml.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length;
  if (words < 180) thinPages.push([rel, words]);

  const ftrM = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/);
  const ftrLinks = ftrM ? [...ftrM[1].matchAll(/<a\b[^>]*href="/g)].length : 0;
  if (ftrLinks > maxFooterLinks) maxFooterLinks = ftrLinks;
  if (ftrLinks > 40) footerViolations.push([rel, ftrLinks]);

  const isGuidePage = /^\/guide\/([^/]+)\/$/.exec(rel);
  const uniqueMainGuides = new Set(mainHrefs.filter((h) => /^\/guide\/[^/]+\/$/.test(h)));
  for (const h of uniqueMainGuides) {
    const targetSlug = h.slice("/guide/".length, -1);
    if (h === rel) continue;
    if (!guideReferrers.has(targetSlug)) guideReferrers.set(targetSlug, new Set());
    guideReferrers.get(targetSlug).add(rel);
    if (isGuidePage) {
      if (!guideSiblingReferrers.has(targetSlug)) guideSiblingReferrers.set(targetSlug, new Set());
      guideSiblingReferrers.get(targetSlug).add(rel);
    }
  }
  if (isGuidePage) {
    const gSlug = isGuidePage[1];
    guideSlugs.add(gSlug);
    const prodLinks = new Set(mainHrefs.filter((h) => /^\/p\/\d+\/$/.test(h)));
    const catLinks = new Set(mainHrefs.filter((h) => /^\/c\/[^/]+\/$/.test(h)));
    const otherGuides = new Set([...uniqueMainGuides].filter((h) => h !== rel));
    if (prodLinks.size < 6) guideProdViolations.push([rel, prodLinks.size]);
    if (catLinks.size < 1) guideCatViolations.push([rel, catLinks.size]);
    if (otherGuides.size > 10) guideBloatViolations.push([rel, otherGuides.size]);
  }
  if (/^\/c\/[^/]+\/$/.test(rel)) {
    if (uniqueMainGuides.size < 1 || uniqueMainGuides.size > 6) {
      catGuideViolations.push([rel, uniqueMainGuides.size]);
    }
  }
  if (/^\/p\/\d+\/$/.test(rel)) {
    assert(html.includes('name="product_price"') && html.includes('name="product_id"'), `Missing Torob meta tags on ${rel}`);
    const prodGuideHrefs = mainHrefs.filter((h) => /^\/guide\/[^/]+\/$/.test(h));
    const uniqueProdGuides = new Set(prodGuideHrefs);
    if (uniqueProdGuides.size < 1 || uniqueProdGuides.size > 3 || prodGuideHrefs.length !== uniqueProdGuides.size) {
      prodGuideViolations.push([rel, prodGuideHrefs.length, uniqueProdGuides.size]);
    }
  }

  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(["'])(.*?)\2/g)].map((x) => [x[1].toLowerCase(), x[3]]));
    const src = attrs.src || "", alt = attrs.alt ?? "";
    if (!src || src.endsWith("/assets/img/mark.svg") || src.includes("trustseal.enamad.ir") || attrs.width === "28") continue;
    if (!alt.trim() || !/[\u0600-\u06FF]/.test(alt) || alt.includes("|") || (src.includes("/assets/p/") && alt.length > 125)) {
      altViolations.push([rel, src, alt]);
    }
  }

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const parsedSchemas = schemas.map((sm) => JSON.parse(sm[1]));
  const typesOf = (obj) => Array.isArray(obj["@type"]) ? obj["@type"] : [obj["@type"]];
  const storeSchemas = parsedSchemas.filter((obj) => {
    const t = typesOf(obj);
    return t.includes("ClothingStore") || t.includes("Organization");
  });
  assert.equal(storeSchemas.length, 1, `Expected exactly 1 ClothingStore/Organization JSON-LD on ${rel}, found ${storeSchemas.length}`);
  const storeObj = storeSchemas[0];
  const storeTypes = typesOf(storeObj);
  assert(storeTypes.includes("ClothingStore") && storeTypes.includes("Organization"), `Store JSON-LD on ${rel} must include both ClothingStore and Organization`);
  assert(storeObj["@id"] && storeObj.name && storeObj.url, `Missing @id/name/url on store JSON-LD on ${rel}`);
  assert(storeObj.logo && storeObj.logo["@type"] === "ImageObject" && storeObj.logo.url, `Store logo must be ImageObject with url on ${rel}`);
  assert(Array.isArray(storeObj.sameAs) && storeObj.sameAs.length >= 3, `Missing store sameAs on ${rel}`);
  assert(storeObj.geo && storeObj.disambiguatingDescription, `Missing store geo/disambiguatingDescription on ${rel}`);
  const storeSig = { "@id": storeObj["@id"], name: storeObj.name, url: storeObj.url, logoUrl: storeObj.logo.url, sameAs: storeObj.sameAs };
  if (!canonicalStore) canonicalStore = storeSig;
  else assert.deepEqual(storeSig, canonicalStore, `Inconsistent store JSON-LD on ${rel}`);

  const assertOrgRef = (ref, label) => {
    assert(ref && typeof ref === "object", `Missing ${label} on ${rel}`);
    assert.equal(ref["@id"], canonicalStore["@id"], `${label}.@id mismatch on ${rel}`);
    assert.equal(ref.name, canonicalStore.name, `${label}.name mismatch on ${rel}`);
    assert.equal(ref.url, canonicalStore.url, `${label}.url mismatch on ${rel}`);
    assert(ref.logo && ref.logo["@type"] === "ImageObject" && ref.logo.url === canonicalStore.logoUrl, `${label}.logo mismatch on ${rel}`);
    assert.deepEqual(ref.sameAs, canonicalStore.sameAs, `${label}.sameAs mismatch on ${rel}`);
  };

  let hasFaqSchema = false;
  for (const obj of parsedSchemas) {
    if (obj["@type"] === "FAQPage") hasFaqSchema = true;
    const il = obj["@type"] === "ItemList"
      ? obj
      : (obj["@type"] === "CollectionPage" && obj.mainEntity && obj.mainEntity["@type"] === "ItemList" ? obj.mainEntity : null);
    if (il) {
      itemListPages++;
      assert.equal(il["@id"], `${cm[1]}#itemlist`, `ItemList.@id must equal canonical#itemlist on ${rel}: ${il["@id"]}`);
      assert.equal(il.url, cm[1], `ItemList.url must equal canonical on ${rel}: ${il.url}`);
      assert(typeof il.name === "string" && il.name.trim().length >= 3 && !/\{MAX(?::\w+)?\}|\{YEARS\}/.test(il.name), `Invalid/missing ItemList.name on ${rel}: ${il.name}`);
      assert(Array.isArray(il.itemListElement) && il.itemListElement.length > 0 && il.numberOfItems === il.itemListElement.length, `Invalid ItemList.numberOfItems/itemListElement on ${rel}`);
      il.itemListElement.forEach((li, idx) => {
        assert.equal(li["@type"], "ListItem", `ListItem.@type mismatch on ${rel}`);
        assert.equal(li.position, idx + 1, `ListItem.position mismatch on ${rel}`);
        assert(typeof li.url === "string" && /^https:\/\//.test(li.url), `Invalid ListItem.url on ${rel}: ${li.url}`);
        assert(typeof li.name === "string" && li.name.trim().length > 0, `Missing ListItem.name on ${rel}`);
      });
    }
    if (obj["@type"] === "Product" && obj.offers) {
      assert(obj.offers.priceValidUntil, `Missing priceValidUntil on ${rel}`);
      assert(obj.offers.shippingDetails && obj.offers.shippingDetails.deliveryTime && obj.offers.shippingDetails.deliveryTime.transitTime, `Missing shippingDetails/transitTime on ${rel}`);
      assert(obj.offers.hasMerchantReturnPolicy && obj.offers.hasMerchantReturnPolicy.merchantReturnDays === 7, `Missing merchantReturnDays on ${rel}`);
      assert(obj.offers.hasMerchantReturnPolicy.returnMethod && obj.offers.hasMerchantReturnPolicy.returnFees, `Missing returnMethod/returnFees on ${rel}`);
      assertOrgRef(obj.offers.seller, "Product.offers.seller");
      assert(Array.isArray(obj.image) && obj.image.length > 0, `Missing Product.image array on ${rel}`);
      for (const imgUrl of obj.image) {
        assert(typeof imgUrl === "string" && /^https:\/\//.test(imgUrl), `Invalid Product.image URL on ${rel}: ${imgUrl}`);
        if (imgUrl.startsWith("https://ellmarrt.ir/")) {
          const imgPath = new URL(imgUrl).pathname.replace(/^\//, "");
          assert(fs.existsSync(path.join(DOCS, imgPath)), `Missing Product.image file on disk: docs/${imgPath} on ${rel}`);
        }
      }
      const swatchImgs = [...mainHtml.matchAll(/data-img="([^"]+)"/g)].map((m) => `https://ellmarrt.ir${m[1]}`);
      const propUrls = new Set(
        (Array.isArray(obj.additionalProperty) ? obj.additionalProperty : [])
          .map((ap) => ap && ap.url)
          .filter(Boolean)
      );
      for (const swUrl of swatchImgs) {
        assert(obj.image.includes(swUrl), `Product.image missing photographed color shot ${swUrl} on ${rel}`);
        assert(propUrls.has(swUrl), `Product.additionalProperty missing color shot URL ${swUrl} on ${rel}`);
      }
      assert(
        obj.audience &&
          obj.audience["@type"] === "PeopleAudience" &&
          ["male", "unisex"].includes(obj.audience.suggestedGender) &&
          typeof obj.audience.audienceType === "string" &&
          /[\u0600-\u06FF]/.test(obj.audience.audienceType) &&
          typeof obj.audience.suggestedMinAge === "number",
        `Invalid/incomplete Product.audience on ${rel}`
      );
      assert(
        Array.isArray(obj.additionalProperty) &&
          obj.additionalProperty.some((ap) => ap && ap["@type"] === "PropertyValue" && ap.name === "گروه مخاطب" && ap.value),
        `Missing audience PropertyValue in Product.additionalProperty on ${rel}`
      );
      for (const ap of obj.additionalProperty) {
        assert(
          ap &&
            ap["@type"] === "PropertyValue" &&
            typeof ap.name === "string" &&
            ap.name.trim().length > 0 &&
            typeof ap.value === "string" &&
            ap.value.trim().length > 0 &&
            !/\{MAX(?::\w+)?\}|\{YEARS\}/.test(`${ap.name} ${ap.value}`),
          `Invalid PropertyValue entry in Product.additionalProperty on ${rel}: ${JSON.stringify(ap)}`
        );
      }
      if (["/p/70925545/", "/p/70924612/", "/p/70923642/", "/p/69808106/", "/p/65850316/"].includes(rel)) {
        const propNames = new Set(obj.additionalProperty.map((ap) => ap.name));
        assert(propNames.has("نوع سایزبندی"), `Missing single-size type PropertyValue on ${rel}`);
        assert(propNames.has("قد شلوار (روی میز)"), `Missing single-size length PropertyValue on ${rel}`);
        assert(
          propNames.has("پهنای کمر کشسانی (روی میز)") || propNames.has("بازه کمر کشسانی"),
          `Missing single-size elastic waist PropertyValue on ${rel}`
        );
      }
      assert(typeof obj.size === "string" && obj.size.trim().length > 0, `Missing Product.size on ${rel}`);
      if (mainHtml.includes('data-color="') || mainHtml.includes("<b>رنگ:</b>")) {
        assert(typeof obj.color === "string" && obj.color.trim().length > 0, `Missing Product.color on ${rel}`);
      }
      if (mainHtml.includes("<th>جنس</th>")) {
        assert(typeof obj.material === "string" && obj.material.trim().length > 0, `Missing Product.material on ${rel}`);
      }
    }
    if (obj["@type"] === "Article") {
      assert(obj.image && obj.image.length, `Missing Article image on ${rel}`);
      assert(obj.dateModified, `Missing Article dateModified on ${rel}`);
      assertOrgRef(obj.author, "Article.author");
      assertOrgRef(obj.publisher, "Article.publisher");
    }
    if (obj["@type"] === "VideoObject") {
      videoSchemaPages++;
      assert(obj.name && !obj.name.includes("|"), `Invalid VideoObject.name on ${rel}`);
      assert(obj.description && obj.description.length >= 40, `Missing/short VideoObject.description on ${rel}`);
      assert(Array.isArray(obj.thumbnailUrl) ? obj.thumbnailUrl.length > 0 : Boolean(obj.thumbnailUrl), `Missing VideoObject.thumbnailUrl on ${rel}`);
      assert(obj.contentUrl && /^https:\/\//.test(obj.contentUrl), `Invalid VideoObject.contentUrl on ${rel}`);
      assert(obj.uploadDate && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(obj.uploadDate), `VideoObject.uploadDate must include ISO timezone on ${rel}: ${obj.uploadDate}`);
      assert(!obj.duration || /^PT(\d+M)?(\d+S)?$/.test(obj.duration), `Invalid VideoObject.duration on ${rel}: ${obj.duration}`);
      assertOrgRef(obj.publisher, "VideoObject.publisher");
      assert(mainHtml.includes('data-video="') && mainHtml.includes('class="vid-note"'), `VideoObject page missing gallery video trigger or AI summary on ${rel}`);
    }
  }
  if (/^\/guide\/[^/]+\/$/.test(rel)) assert(hasFaqSchema, `Missing FAQPage on guide ${rel}`);
}

for (const [stub, dest] of [
  ["p/46296076/index.html", "/c/tshirt/boxy/"],
  ["p/44437851/index.html", "/c/pants/cargo/"],
  ["c/shorts/under-1m/index.html", "/c/shorts/"],
  ["p/45025631/index.html", "/c/polo/"],
]) {
  const full = path.join(DOCS, stub);
  assert(fs.existsSync(full), `Missing retired redirect stub: docs/${stub}`);
  const stubHtml = fs.readFileSync(full, "utf8");
  assert(stubHtml.includes("noindex,follow") && stubHtml.includes(dest), `Invalid redirect stub docs/${stub} (expected ${dest})`);
}

assert.deepEqual(brokenLinks, [], `Broken internal links: ${JSON.stringify(brokenLinks)}`);
assert.deepEqual(unreplacedTokens, [], `Unreplaced tokens: ${JSON.stringify(unreplacedTokens)}`);
assert.deepEqual(h1Violations, [], `H1 count != 1: ${JSON.stringify(h1Violations)}`);
assert.deepEqual(titleViolations, [], `Title length violations: ${JSON.stringify(titleViolations)}`);
assert.deepEqual(descViolations, [], `Meta desc length violations: ${JSON.stringify(descViolations)}`);
assert.deepEqual([...titles.entries()].filter(([, v]) => v.length > 1), [], "Duplicate titles found");
assert.deepEqual([...descs.entries()].filter(([, v]) => v.length > 1), [], "Duplicate meta descriptions found");
assert.deepEqual(thinPages, [], `Thin pages (<180 words): ${JSON.stringify(thinPages)}`);
assert.deepEqual(altViolations, [], `Invalid/missing image alt text: ${JSON.stringify(altViolations.slice(0, 10))}`);

const lowGuideReferrers = [];
const lowGuideSiblingReferrers = [];
let minGuideSiblingReferrers = Infinity;
for (const slug of guideSlugs) {
  const totalRefs = (guideReferrers.get(slug) || new Set()).size;
  const siblingRefs = (guideSiblingReferrers.get(slug) || new Set()).size;
  if (siblingRefs < minGuideSiblingReferrers) minGuideSiblingReferrers = siblingRefs;
  if (totalRefs < 2) lowGuideReferrers.push([slug, totalRefs]);
  if (siblingRefs < 2) lowGuideSiblingReferrers.push([slug, siblingRefs]);
}
if (!guideSlugs.size) minGuideSiblingReferrers = 0;

assert.deepEqual(footerViolations, [], `Footer link count > 40: ${JSON.stringify(footerViolations)}`);
assert.deepEqual(guideProdViolations, [], `Guides with < 6 unique /p/<id>/ links in <main>: ${JSON.stringify(guideProdViolations)}`);
assert.deepEqual(guideCatViolations, [], `Guides with < 1 /c/<slug>/ link in <main>: ${JSON.stringify(guideCatViolations)}`);
assert.deepEqual(guideBloatViolations, [], `Guides with > 10 other /guide/<slug>/ links in <main>: ${JSON.stringify(guideBloatViolations)}`);
assert.deepEqual(catGuideViolations, [], `Category pages without 1-6 /guide/<slug>/ links in <main>: ${JSON.stringify(catGuideViolations)}`);
assert.deepEqual(prodGuideViolations, [], `Product pages without 1-3 distinct /guide/<slug>/ links in <main>: ${JSON.stringify(prodGuideViolations.slice(0, 10))}`);
assert.deepEqual(lowGuideReferrers, [], `Guides with < 2 referring pages across docs/: ${JSON.stringify(lowGuideReferrers)}`);
assert.deepEqual(lowGuideSiblingReferrers, [], `Guides with < 2 referring sibling guides across docs/: ${JSON.stringify(lowGuideSiblingReferrers)}`);

const robots = fs.readFileSync(path.join(DOCS, "robots.txt"), "utf8");
for (const token of ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "DuckAssistBot", "Disallow: /admin/", "Sitemap: https://ellmarrt.ir/sitemap.xml"]) {
  assert(robots.includes(token), `robots.txt missing: ${token}`);
}

const sitemap = fs.readFileSync(path.join(DOCS, "sitemap.xml"), "utf8");
assert(sitemap.includes("<lastmod>"), "sitemap.xml missing <lastmod>");
assert(sitemap.includes("<image:title>"), "sitemap.xml missing <image:title>");
assert(!/\{MAX(?::\w+)?\}|\{YEARS\}/.test(sitemap), "Unreplaced token in sitemap.xml");
const sitemapUrls = [...sitemap.matchAll(/<url>/g)].length;
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
assert.equal(lastmods.length, sitemapUrls, "Every sitemap <url> must have a <lastmod>");
for (const lm of lastmods) assert(/^\d{4}-\d{2}-\d{2}$/.test(lm), `Invalid <lastmod> format: ${lm}`);
const distinctLastmods = new Set(lastmods);
assert(distinctLastmods.size > 5, `Expected >5 distinct <lastmod> dates in sitemap.xml, found ${distinctLastmods.size}`);
const imageLocs = [...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]);
assert(imageLocs.length > 0, "sitemap.xml missing <image:loc> entries");
for (const loc of imageLocs) {
  const pathname = new URL(loc).pathname.replace(/^\//, "");
  assert(fs.existsSync(path.join(DOCS, pathname)), `Missing sitemap image on disk: docs/${pathname}`);
}
for (const tm of sitemap.matchAll(/<image:title>([^<]*)<\/image:title>/g)) {
  assert(!tm[1].includes("|"), `Raw '|' pipe in sitemap image title: ${tm[1]}`);
}
const catalogJson = JSON.parse(fs.readFileSync(path.join(DOCS, "assets/catalog.json"), "utf8"));
for (const item of catalogJson) {
  assert(item.imgAlt && /[\u0600-\u06FF]/.test(item.imgAlt) && !item.imgAlt.includes("|") && item.imgAlt.length <= 125, `Invalid catalog.json imgAlt for ${item.id}: ${item.imgAlt}`);
}

const feed = fs.readFileSync(path.join(DOCS, "feed.xml"), "utf8");
assert(feed.includes('<rss version="2.0"') && feed.includes("<item>"), "Invalid docs/feed.xml RSS feed");
assert(!/\{MAX(?::\w+)?\}|\{YEARS\}/.test(feed), "Unreplaced token in feed.xml");

const llms = fs.readFileSync(path.join(DOCS, "llms.txt"), "utf8");
const llmsFull = fs.readFileSync(path.join(DOCS, "llms-full.txt"), "utf8");
assert(!/\{MAX(?::\w+)?\}|\{YEARS\}/.test(llms + llmsFull), "Unreplaced token in llms.txt or llms-full.txt");
const requiredLlmsRoutes = [
  "/shop/", "/size-guide/", "/big-size/", "/faq/", "/about/",
  "/guide/", "/shipping-returns/", "/contact/", "/wholesale/",
];
for (const route of requiredLlmsRoutes) {
  const escaped = route.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`^- \\[[^\\]]+\\]\\(https://ellmarrt\\.ir${escaped}\\):\\s+\\S[^\\r\\n]{8,}$`, "m");
  assert(re.test(llms), `docs/llms.txt missing key route with description: ${route}`);
  assert(re.test(llmsFull), `docs/llms-full.txt missing key route with description: ${route}`);
}

const aiCatRaw = fs.readFileSync(path.join(DOCS, "assets/ai-catalog.json"), "utf8");
assert(!/\{MAX(?::\w+)?\}|\{YEARS\}/.test(aiCatRaw), "Unreplaced token in assets/ai-catalog.json");
const aiCat = JSON.parse(aiCatRaw);
assert(aiCat.store && Array.isArray(aiCat.products) && aiCat.products.length > 0, "Invalid assets/ai-catalog.json");
assert(Array.isArray(aiCat.guides) && aiCat.guides.length > 0 && aiCat.sizeChart && Array.isArray(aiCat.sizeChart.tops), "Missing guides or sizeChart in assets/ai-catalog.json");
assert(Array.isArray(aiCat.buyerScenarios) && aiCat.buyerScenarios.length >= 4, "Missing buyerScenarios in assets/ai-catalog.json");

const expectedVideos = aiCat.products.filter((p) => p.videoUrl).length;
assert.equal(videoSchemaPages, expectedVideos, `Expected ${expectedVideos} VideoObject pages, found ${videoSchemaPages}`);
if (expectedVideos > 0) {
  assert(sitemap.includes('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'), "sitemap.xml missing xmlns:video namespace");
  const videoEntries = [...sitemap.matchAll(/<video:video>([\s\S]*?)<\/video:video>/g)].map((m) => m[1]);
  assert.equal(videoEntries.length, expectedVideos, `Expected ${expectedVideos} <video:video> sitemap entries, found ${videoEntries.length}`);
  for (const ve of videoEntries) {
    for (const tag of ["<video:thumbnail_loc>", "<video:title>", "<video:description>", "<video:content_loc>", "<video:publication_date>"]) {
      assert(ve.includes(tag), `Missing ${tag} in sitemap <video:video>`);
    }
    const tloc = (ve.match(/<video:thumbnail_loc>([^<]+)<\/video:thumbnail_loc>/) || [])[1];
    if (tloc && tloc.startsWith("https://ellmarrt.ir/")) {
      const tpath = new URL(tloc).pathname.replace(/^\//, "");
      assert(fs.existsSync(path.join(DOCS, tpath)), `Missing video thumbnail on disk: docs/${tpath}`);
    }
  }
}

const prodFeed = fs.readFileSync(path.join(DOCS, "products-feed.xml"), "utf8");
assert(prodFeed.includes("<g:id>") && prodFeed.includes("<g:price>") && !/\{MAX(?::\w+)?\}|\{YEARS\}/.test(prodFeed), "Invalid docs/products-feed.xml");
const torobRaw = fs.readFileSync(path.join(DOCS, "assets/torob-feed.json"), "utf8");
assert(!/\{MAX(?::\w+)?\}|\{YEARS\}/.test(torobRaw), "Unreplaced token in assets/torob-feed.json");
const torob = JSON.parse(torobRaw);
assert(Array.isArray(torob.products) && torob.products.length > 0, "Invalid assets/torob-feed.json");

const oaiRaw = fs.readFileSync(path.join(DOCS, "assets/openai-products.jsonl"), "utf8");
assert(!/\{MAX(?::\w+)?\}|\{YEARS\}/.test(oaiRaw), "Unreplaced token in assets/openai-products.jsonl");
const oaiLines = oaiRaw.trim().split(/\r?\n/).filter(Boolean);
assert(oaiLines.length > 40, `Expected >40 variants in assets/openai-products.jsonl, found ${oaiLines.length}`);
for (const line of oaiLines) {
  const row = JSON.parse(line);
  assert(row.item_id && row.title && row.url && row.availability && row.price, `Missing required OpenAI feed field in row ${row.item_id}`);
}

assert(itemListPages >= 80, `Expected >=80 ItemList schemas, found ${itemListPages}`);
console.log(`PASS: ${checkedPages} indexable pages, ${itemListPages} ItemList schemas, ${videoSchemaPages} video pages, ${guideSlugs.size} guides (min ${minGuideSiblingReferrers} sibling referrers), max ${maxFooterLinks} footer links, ${aiCat.products.length} AI-catalog products, ${imageLocs.length} sitemap images, ${distinctLastmods.size} distinct lastmod dates, 0 broken links, 0 duplicate titles/descs, 0 thin pages, 0 alt issues, full schema & GEO verified.`);
