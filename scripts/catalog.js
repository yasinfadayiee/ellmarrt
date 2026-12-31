// Normalizes Basalam product JSON (data-raw/) + curated titles into the site catalog.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const RAW = path.join(ROOT, "data-raw");
const curated = require("../data/curated");
const images = JSON.parse(fs.readFileSync(path.join(ROOT, "data/images.json"), "utf8"));
const { overrides } = require("./overrides");

const CATEGORIES = {
  tshirt: { slug: "tshirt", name: "تیشرت مردانه", plural: "تیشرت‌ها", h1: "تیشرت مردانه نخ پنبه", desc: "تیشرت مردانه نخ پنبه، باکسی و اورسایز تا سایز {MAX:tshirt}؛ مستقیم از بازار بزرگ تبریز با قیمت منصفانه و ارسال به سراسر ایران." },
  polo: { slug: "polo", name: "پولوشرت و یقه‌دار", plural: "پولوشرت‌ها", h1: "پولوشرت و تیشرت یقه‌دار مردانه", desc: "پولوشرت، نیم‌زیپ و تیشرت یقه‌دار مردانه از سایز L تا {MAX:polo} با پارچه کبریتی و نخ سوزنی؛ مناسب استایل نیمه‌رسمی و روزمره." },
  shirt: { slug: "shirt", name: "پیراهن مردانه", plural: "پیراهن‌ها", h1: "پیراهن آستین کوتاه مردانه", desc: "پیراهن آستین کوتاه یقه انگلیسی با پارچه مراکشی بیسکویتی؛ خنک، خوش‌دوخت و در رنگ‌بندی متنوع از L تا {MAX:polo}." },
  sweat: { slug: "sweatshirt", name: "هودی، دورس و بلوز", plural: "هودی و دورس‌ها", h1: "هودی، سویشرت، دورس و بلوز مردانه", desc: "هودی توکرک، سویشرت تمام‌زیپ، دورس دو نخ و بافت مردانه از سایز L تا {MAX:sweat} برای پاییز و زمستان؛ گرم، نرم و خوش‌قواره." },
  pants: { slug: "pants", name: "شلوار مردانه", plural: "شلوارها", h1: "شلوار اسلش و راحتی مردانه", desc: "شلوار اسلش، بغل‌نوار، کارگو شش جیب، بگ و راحتی مردانه از L تا {MAX:pants}؛ پرفروش‌ترین بخش المارت با سایزبندی واقعی." },
  shorts: { slug: "shorts", name: "شلوارک مردانه", plural: "شلوارک‌ها", h1: "شلوارک مردانه", desc: "شلوارک اسپرت و کتان مردانه تا سایز {MAX:shorts}؛ راحت برای تابستان، باشگاه و استفاده روزمره." },
  shoes: { slug: "shoes", name: "کفش اسپرت", plural: "کفش‌ها", h1: "کفش اسپرت مردانه", desc: "کفش اسپرت مردانه دوردوخت با زیره PU، سایز 41 تا 45؛ سبک، راحت و مناسب استفاده هر روز." },
  kids: { slug: "kids", name: "پسرانه", plural: "پسرانه", h1: "شلوار اسلش و راحتی پسرانه", desc: "شلوار اسلش، نیم‌بگ و دورس پسرانه و نوجوان (سایز ۷۵ تا ۹۵) با جنس کتان کشی و پنبه؛ مناسب مدرسه و خانه." },
};

const SIZE_ORDER = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];

const SIZE_RULES = [
  [/([2-6])\s*x\s*l/, (m) => `${m[1]}XL`],
  [/xxxxl/, () => "4XL"],
  [/xxxl/, () => "3XL"],
  [/xxl/, () => "2XL"],
  [/xl/, () => "XL"],
  [/(?<![a-z])([lms])(?![a-z])/, (m) => m[1].toUpperCase()],
  [/(?<!\d)(4[0-6]|6[05]|7[05]|8[05]|9[05])(?!\d)/, (m) => m[1]],
];

const COLOR_FIX = [
  [/^ط\.?\s*روشن$/, "طوسی روشن"], [/^ط\.?\s*تیره$/, "طوسی تیره"], [/^روشن$/, "طوسی روشن"], [/^تیره$/, "طوسی تیره"],
  [/^غازی$/, "کله‌غازی"], [/^کله غازی$/, "کله‌غازی"], [/^ساده$/, "مشکی ساده"], [/^لوزی$/, "مشکی طرح لوزی"],
  [/^سرمه( ای| ‌ای|‌ای)?$/, "سرمه‌ای"], [/^قهوای$|^قهو?اه? ?ای$/, "قهوه‌ای"], [/قهوه ای/g, "قهوه‌ای"], [/^نسکافه ?ای$/, "نسکافه‌ای"],
  [/^پسته ?ای$/, "پسته‌ای"], [/^ابی(?= |$)/, "آبی"], [/^آبی ?تیره$/, "آبی تیره"], [/^آبی ?روشن$/, "آبی روشن"], [/^ابی ?(تیره|روشن)$/, (m, t) => "آبی " + t], [/^سبز ساقه ?ای$/, "سبز ساقه‌ای"], [/^خاکستری گرافیت$/, "خاکستری گرافیتی"], [/^پایین /, ""],
];

// "مشکی 4xl" | "رنگ و سایز:طوسی تیره xl" | "2xl 105" | "41 سفید" -> {color,size}
function parseVariant(v) {
  let raw = v.properties.map((p) => p.value.title).join(" ").replace(/‌/g, " ").replace(/رنگ و سایز\s*:/, " ").toLowerCase();
  let size = null;
  for (const [re, fn] of SIZE_RULES) {
    const m = raw.match(re);
    if (m) { size = fn(m); raw = raw.replace(m[0], " "); break; }
  }
  let color = raw.replace(/[0-9a-z.*:]+/gi, " ").replace(/\s+/g, " ").trim();
  for (const [re, to] of COLOR_FIX) color = color.replace(re, to);
  color = color.replace(/^پایین /, "").trim();
  return { color: color || null, size, stock: v.stock, price: Math.round(v.price / 10) };
}

// ordered unique colour names of a Basalam product (index = colour-shot index)
function colorsOf(d) {
  return [...new Set((d.variants || []).map(parseVariant).map((v) => v.color).filter(Boolean))];
}

const clean = (s) => String(s || "").replace(/^#+\s*/gm, "").replace(/\*\*/g, "").replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").trim();

// Basalam's «جنس» field is free text, sometimes a chatty sentence ("جنس کار نخ پنبه نخ 30 هست؛ یعنی نرم…").
// Hand-written replacements for those, plus a generic tidy-up for new products.
const MATERIAL = {
  53718702: "نخ پنبه (نخ ۳۰)",
  53765502: "پارچه خارجی درجه یک",
  55720135: "رویه مصنوعی (غیرچرمی)، زیره PU",
  43999644: "رویه خارجی، زیره PU",
  62560754: "دورس لاکرادار حوله‌ای (توکرک)",
  36616362: "کتان (بنگال)",
  45025631: "مراکشی (بیسکویتی)",
};
const cleanMaterial = (id, v) => MATERIAL[id] || v.replace(/\s+/g, " ").replace(/^جنس( کار)?\s+/, "").split(/[؛.]/)[0].replace(/\s+(هست|است)$/, "").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim();

// products added on Basalam after the curated list was written
const CAT_BY_TITLE = [[/کفش/, "shoes"], [/پسرانه|دخترانه|بچگانه/, "kids"], [/^ست\s+.*مردانه|ست بلوز و شلوار/, "sweat"], [/شلوارک/, "shorts"], [/شلوار|پیژامه/, "pants"], [/سویشرت|هودی|ژاکت|دورس|بلوز|ست .*مردانه/, "sweat"], [/پیراهن/, "shirt"], [/پولو|یقه/, "polo"], [/تیشرت|تی شرت/, "tshirt"]];
function autoCurate(d, s) {
  const title = clean(d.title).replace(/\s+/g, " ");
  // The seller's broad category can conflict with the garment's own title.
  // Only fall back to that category when the title provides no match.
  const match = CAT_BY_TITLE.find(([re]) => re.test(title.replace(/‌/g, " ")))
    || CAT_BY_TITLE.find(([re]) => re.test(s.categoryTitle || ""));
  const cat = (match || [0, "tshirt"])[1];
  return [title, cat, title];
}

function load() {
  const search = JSON.parse(fs.readFileSync(path.join(RAW, "_search.json"), "utf8"));
  const products = [];
  for (const s of search) {
    const d = JSON.parse(fs.readFileSync(path.join(RAW, `${s.id}.json`), "utf8"));
    const O = overrides.products[s.id] || {};
    let [rawTitle, cat, keyword, hook] = curated[s.id] || autoCurate(d, s);
    if (O.title) rawTitle = O.title;
    if (O.hook) hook = O.hook;
    if (O.cat && CATEGORIES[O.cat]) cat = O.cat;
    // sizes read better with Latin digits (2XL, not ۲XL)
    const title = rawTitle.replace(/[۰-۹](?=XL)/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x));
    const rawVariants = (d.variants || []).map(parseVariant);
    const variants = [];
    (d.variants || []).forEach((rv, idx) => {
      const pv = rawVariants[idx];
      if (!pv.size) {
        const propText = (rv.properties || []).map((p) => (p.property && p.property.title) || "").join(" ").replace(/‌/g, " ").toLowerCase();
        const propSizes = [];
        let rest = propText;
        for (;;) {
          let hit = null;
          for (const [re, fn] of SIZE_RULES) {
            const m = rest.match(re);
            if (m && (!hit || m.index < hit.m.index)) hit = { m, fn };
          }
          if (!hit) break;
          const sz = hit.fn(hit.m);
          if (!propSizes.includes(sz)) propSizes.push(sz);
          rest = rest.slice(0, hit.m.index) + " " + rest.slice(hit.m.index + hit.m[0].length);
        }
        if (propSizes.length >= 2) {
          for (const sz of propSizes) variants.push({ ...pv, size: sz });
          return;
        }
      }
      variants.push(pv);
    });
    const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))].sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a), ib = SIZE_ORDER.indexOf(b);
      return ia >= 0 && ib >= 0 ? ia - ib : String(a).localeCompare(String(b), "en", { numeric: true });
    });
    const colors = [...new Set(variants.map((v) => v.color).filter(Boolean))];
    const attrs = [];
    for (const g of d.attributes || []) for (const a of g.attributes || [g]) {
      const k = (a.title || a.key || "").trim();
      let val = clean(a.value);
      if (k === "جنس" && /^طبق\s+جنس/.test(val)) continue;
      if ((k === "ابعاد" || k === "سایز") && !sizes.length) {
        val = val
          .replace(/^(?:تمام\s+)?انداز[هه‌]*ها\s+بر\s+حسب\s+سانتی[\s\u200c]*متر\s*[:：]?\s*/i, "")
          .replace(/(سانتی[\s\u200c]*متر|سانتیمتر)(?=[؀-ۿ])/g, "سانت · ")
          .replace(/(\d)(?=(?:عرض|قد|فاق|دمپا|ارتفاع))/g, "$1 · ")
          .replace(/\)\s*(?=(?:عرض|قد|فاق|دمپا|ارتفاع))/g, ") · ");
      }
      const maxValLen = !sizes.length && (k === "ابعاد" || k === "سایز") ? 190 : 140;
      if (k && val && k !== "سایر توضیحات" && val.length < maxValLen) attrs.push([k, val]);
    }
    const mi = attrs.findIndex(([k]) => k === "جنس");
    if (mi >= 0) attrs[mi] = ["جنس", cleanMaterial(s.id, attrs[mi][1])];
    const material = mi >= 0 ? attrs[mi][1] : null;
    const stockTotal = rawVariants.length ? rawVariants.reduce((a, v) => a + (v.stock || 0), 0) : d.inventory || s.stock || 0;
    const price = Math.round(d.price / 10);
    const primary = Math.round((d.primary_price || d.price) / 10);
    const rating = s.rating && s.rating.count > 0 && s.rating.average ? { avg: s.rating.average, count: s.rating.count } : null;
    const hasMainOverride = Boolean(O.images && O.images.main && fs.existsSync(path.join(ROOT, O.images.main)));
    const hasGeminiHero = fs.existsSync(path.join(ROOT, "src-images/gemini", `${s.id}.webp`));
    const hasStudioPhoto = hasMainOverride || hasGeminiHero;
    const pendingStudioPhoto = !hasStudioPhoto && !curated[s.id];
    products.push({
      id: s.id,
      title,
      keyword,
      hook: hook || null,
      basalamTitle: clean(d.title),
      cat,
      price,
      oldPrice: primary > price ? primary : null,
      sizes,
      colors,
      variants,
      stock: stockTotal,
      inStock: stockTotal > 0,
      hasStudioPhoto,
      pendingStudioPhoto,
      material,
      attrs,
      description: clean(d.description),
      sizeText: [clean(d.description), ...(d.attributes || []).flatMap((g) => (g.attributes || [g]).map((x) => clean(x.value)))].filter(Boolean),
      rating,
      sales: s.sales_count || 0,
      salesWeek: s.sales_count_week || 0,
      hidden: !!O.hidden,
      featured: !!O.featured,
      extra: (O.extra || "").trim() || null,
      ov: O,
      autoTitle: (curated[s.id] || autoCurate(d, s))[0],
      hasVideo: !!(s.video && s.video.PRIMARY) || !!(d.video && d.video.url),
      video: d.video && d.video.url ? {
        url: d.video.url,
        original: d.video.original || d.video.url,
        thumbnail: d.video.thumbnail || null,
        duration: Number(d.video.duration) || null,
        width: Number(d.video.width) || null,
        height: Number(d.video.height) || null,
      } : null,
      created: d.created_at,
      updated: d.updated_at || d.created_at || null,
      images: images[s.id] || { hero: null, gallery: [] },
      colorImages: colors.map((_, i) => i).filter((i) => fs.existsSync(path.join(ROOT, "assets/p", `${s.id}-k${i}-960.webp`))),
      colorInStock: colors.map((_, i) => i).filter((i) => variants.some((v) => v.color === colors[i] && v.stock > 0)),
      buyUrl: `https://basalam.com/piraysh/product/${s.id}`,
    });
  }
  for (const p of products) {
    const ok = p.colorImages.filter((i) => p.colorInStock.includes(i));
    p.mainColor = ok.length ? ok[0] : p.colorImages.length ? p.colorImages[0] : null;
  }
  const RV0 = fs.existsSync(path.join(RAW, "_reviews.json")) ? JSON.parse(fs.readFileSync(path.join(RAW, "_reviews.json"), "utf8")) : { average: 0, count: 0, groups: {}, reviews: [] };
  const basalamReviews = (RV0.reviews || []).map((r) => ({ ...r, origin: "basalam" }));
  let siteRaw = { reviews: [] };
  try {
    const sitePath = path.join(ROOT, "data/site-reviews.json");
    if (fs.existsSync(sitePath)) siteRaw = JSON.parse(fs.readFileSync(sitePath, "utf8")) || { reviews: [] };
  } catch {
    siteRaw = { reviews: [] };
  }
  const siteReviews = (Array.isArray(siteRaw.reviews) ? siteRaw.reviews : [])
    .filter((r) => r && Number(r.productId) > 0 && String(r.text || "").trim())
    .map((r, idx) => ({
      id: String(r.id || `site-${r.productId}-${idx + 1}`),
      productId: Number(r.productId),
      star: Math.min(5, Math.max(1, Math.round(Number(r.star) || 5))),
      text: String(r.text).trim(),
      name: String(r.name || "خریدار المارت").trim(),
      date: String(r.date || "").trim(),
      fit: String(r.fit || "").trim() || null,
      source: String(r.source || "وب‌سایت المارت").trim(),
      verified: Boolean(r.verified || (r.orderCode && /^EL-/i.test(String(r.orderCode).trim()))),
      origin: "site",
    }));
  const hiddenRv = new Set(overrides.reviewsHidden);
  const RV = { ...RV0, reviews: [...siteReviews, ...basalamReviews].map((r) => ({ ...r, hidden: hiddenRv.has(r.id) })) };
  const visibleRv = RV.reviews.filter((r) => !r.hidden);
  for (const p of products) {
    p.reviews = visibleRv
      .filter((r) => r.productId === p.id)
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    if (p.reviews.length) p.rating = { avg: Math.round((p.reviews.reduce((a, r) => a + r.star, 0) / p.reviews.length) * 10) / 10, count: p.reviews.length };
  }
  const visibleSite = visibleRv.filter((r) => r.origin === "site");
  const baseCount = Number(RV0.count) || 0;
  const baseAvg = Number(RV0.average) || 0;
  const totalCount = baseCount + visibleSite.length;
  const combinedAvg = visibleSite.length > 0 && totalCount > 0
    ? Math.round(((baseAvg * baseCount + visibleSite.reduce((s, r) => s + r.star, 0)) / totalCount) * 10) / 10
    : baseAvg;
  const copy = require("./copy");
  for (const p of products) p.copy = copy.build(p);
  const visible = products.filter((p) => !p.hidden && !p.pendingStudioPhoto);
  return { products: visible, all: products, CATEGORIES, SIZE_ORDER, storeReviews: { ...RV, average: combinedAvg, count: totalCount, reviews: visibleRv }, allReviews: RV.reviews };
}

module.exports = { load, parseVariant, colorsOf, CATEGORIES };
