// Colour landing pages built only from the live catalogue:
//   /c/<cat>/<colour>/   «تیشرت مشکی مردانه» — in-stock products of one category that come in one colour
// A page exists only while at least MIN products of that category are in stock in that colour, so it is never empty.
// The colour shown on each card is the colour being searched (the studio shot of that colour).
const { measures } = require("./measures");
const fa0 = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/([۰-۹])\.(?=[۰-۹])/g, "$1٫");
const MIN = 2;

// base colour group -> [url slug, short styling note]. Colours not listed here get no page.
const COLORS = {
  "مشکی": ["black", "مشکی رنگ همیشگی انتخاب مردهاست؛ با هر رنگ دیگری ست می‌شود، لک و ردپای شست‌وشو را کمتر نشان می‌دهد و هم برای محل کار و هم برای بیرون رفتن مناسب است."],
  "سفید": ["white", "سفید تمیز و تابستانی است و با شلوار تیره، جین و کفش اسپرت ست می‌شود. برای نگه‌داشتن سفیدی، آن را جدا و با آب سرد بشویید."],
  "کرمی": ["cream", "کرمی از سفید گرم‌تر و ملایم‌تر است؛ با شلوار سرمه‌ای، قهوه‌ای و مشکی ست می‌شود و کمتر از سفید خودنمایی می‌کند."],
  "یشمی": ["jade", "یشمی سبزِ سرد و آرام است؛ با مشکی، طوسی و کرمی ست می‌شود و لباس را از رنگ‌های معمولی جدا می‌کند."],
  "نسکافه‌ای": ["nescafe", "نسکافه‌ای قهوه‌ایِ روشن و گرم است؛ با مشکی، سفید و سرمه‌ای ست می‌شود و برای پاییز بسیار مناسب است."],
  "طوسی": ["gray", "طوسی رنگی خنثی و کاربردی است؛ با تقریباً هر رنگی ست می‌شود و برای استفاده روزانه گزینه‌ای بدون ریسک است."],
  "سرمه‌ای": ["navy", "سرمه‌ای شکل رسمی‌تر و خوش‌دست‌تر از مشکی دارد؛ با سفید، کرمی و طوسی ست می‌شود."],
  "نارنجی": ["orange", "نارنجی رنگی پرانرژی و متفاوت است؛ بهتر است با مشکی، سرمه‌ای یا طوسی ست شود تا لباس اصلی دیده شود."],
  "زرشکی": ["burgundy", "زرشکی رنگی گرم و پاییزی است؛ با مشکی، طوسی و سرمه‌ای ست می‌شود و شیک‌تر از رنگ‌های روشن به نظر می‌رسد."],
  "قهوه‌ای": ["brown", "قهوه‌ای رنگ گرم و کلاسیک است؛ با کرمی، سفید و مشکی ست می‌شود و برای فصل سرد بسیار مناسب است."],
  "پسته‌ای": ["pistachio", "پسته‌ای سبز ملایم و روشن است؛ با سفید، کرمی و طوسی ست می‌شود و حس تازه‌ای به لباس می‌دهد."],
  "آبی": ["blue", "آبی رنگی تمیز و دوست‌داشتنی است؛ با سفید، طوسی و سرمه‌ای ست می‌شود."],
  "هوایی": ["sky", "هوایی (آبی روشن) رنگی سبک است؛ با سفید، طوسی و سرمه‌ای ست می‌شود و برای فصل گرم مناسب است."],
  "سبز": ["green", "سبز رنگی طبیعی و جوان‌پسند است؛ با مشکی، سفید و کرمی ست می‌شود."],
  "سبز ساقه‌ای": ["stem-green", "سبز ساقه‌ای تیره‌تر از سبز معمولی و رنگی شیک است؛ با مشکی، کرمی و طوسی ست می‌شود."],
};

const NOUN = {
  tshirt: ["تیشرت", "مردانه"],
  polo: ["پولوشرت", "مردانه"],
  shirt: ["پیراهن", "مردانه"],
  sweat: ["دورس و هودی", "مردانه"], // «دورس سفید/مشکی/طوسی» is searched more than «هودی …» (Search Console, Nov 2026)
  pants: ["شلوار", "مردانه"],
  shorts: ["شلوارک", "مردانه"],
  shoes: ["کفش اسپرت", "مردانه"],
  kids: ["لباس", "پسرانه"],
};

const group = (c) => {
  const s = String(c || "").replace(/‌/g, " ").trim();
  if (/^خاکستری/.test(s) || /^طوسی/.test(s) || /^فیلی/.test(s) || /ملانژ/.test(s)) return "طوسی";
  if (/^[ذز]غالی/.test(s)) return "مشکی";
  if (/^سرمه/.test(s)) return "سرمه‌ای";
  if (/^بژ/.test(s) || /^کرمی/.test(s)) return "کرمی";
  if (/^آبی/.test(s)) return "آبی";
  if (/یشمی/.test(s)) return "یشمی";
  if (/ساقه/.test(s) || /^سدری/.test(s)) return "سبز ساقه‌ای";
  if (/زیتونی|لجنی/.test(s)) return "سبز";
  return String(c || "").replace(/ (روشن|تیره)$/, "");
};
// other words people use for the same colour (Search Console queries: «دورس خاکستری»، «هودی سیاه»)
const ALT = { "طوسی": "خاکستری", "مشکی": "سیاه", "قهوه‌ای": "شکلاتی", "سرمه‌ای": "سورمه‌ای", "هوایی": "آبی روشن" };
const SIZE_ORDER = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
const bySize = (a, b) => (SIZE_ORDER.indexOf(a) + 1 || 99 + parseFloat(a)) - (SIZE_ORDER.indexOf(b) + 1 || 99 + parseFloat(b));

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, STORE, SIZE_ROWS, imgAlt, mainBase, esc, short, discountPct, I, hasOffers, pillarDimCell, sizeSpanHtml }) => {
  const rank = (a, b) => (b.sales || 0) - (a.sales || 0) || a.price - b.price;
  // the product with the colour switched to g, so its card shows that colour's studio shot
  const asColor = (p, g) => {
    let i = p.colors.findIndex((c, k) => group(c) === g && p.colorInStock.includes(k) && p.colorImages.includes(k));
    if (i < 0) i = p.colors.findIndex((c, k) => group(c) === g && p.colorImages.includes(k));
    return i >= 0 ? { ...p, mainColor: i } : p;
  };
  const listOf = (ctx, cat, g) => ctx.products
    .filter((p) => p.inStock && p.cat === cat && p.colors.some((c, k) => group(c) === g && p.colorInStock.includes(k)))
    .sort((a, b) => {
      if (cat === "sweat") {
        const sA = /دورس|هودی|سویشرت/.test(a.title) ? 1 : 0;
        const sB = /دورس|هودی|سویشرت/.test(b.title) ? 1 : 0;
        if (sA !== sB) return sB - sA;
        const cA = asColor(a, g).mainColor != null ? 1 : 0;
        const cB = asColor(b, g).mainColor != null ? 1 : 0;
        if (cA !== cB) return cB - cA;
      }
      return rank(a, b);
    });
  // sold-out models that come in colour g (used only to keep a page Google already knows)
  const soldOf = (ctx, cat, g) => ctx.products
    .filter((p) => !p.inStock && p.cat === cat && p.colors.some((c) => group(c) === g))
    .sort(rank);

  // every page that exists right now: [{ cat, g, slug, list }]
  const colorPages = (ctx) => {
    const out = [];
    for (const cat of Object.keys(NOUN)) {
      if (!ctx.CATEGORIES[cat]) continue;
      for (const g of Object.keys(COLORS)) {
        const list = listOf(ctx, cat, g);
        if (list.length >= MIN) out.push({ cat, g, slug: COLORS[g][0], list });
        else if (ctx.prev && ctx.prev.has(`/c/${ctx.CATEGORIES[cat].slug}/${COLORS[g][0]}/`)) {
          // page is already in Google: keep it while at least one model (in stock or not) has the colour
          const keep = [...list, ...soldOf(ctx, cat, g)].slice(0, 8);
          if (keep.length) out.push({ cat, g, slug: COLORS[g][0], list: keep });
        }
      }
    }
    return out;
  };
  const pathOf = (ctx, cat, g) => `/c/${ctx.CATEGORIES[cat].slug}/${COLORS[g][0]}/`;
  const h1Of = (cat, g) => `${NOUN[cat][0]} ${g} ${NOUN[cat][1]}`;

  // «رنگ‌های موجود» links for a category page
  const colorLinks = (ctx, cat) => {
    const pg = colorPages(ctx).filter((x) => x.cat === cat);
    return pg.length ? `<p class="note-sm">رنگ‌های موجود: ${pg.map((x) => `<a class="link" href="${ctx.BASE}${pathOf(ctx, cat, x.g)}">${h1Of(cat, x.g)}</a>`).join(" · ")}</p>` : "";
  };

  function colorPage(ctx, pg) {
    const { BASE, CATEGORIES } = ctx;
    const { cat, g, list } = pg;
    const c = CATEGORIES[cat];
    const h1 = h1Of(cat, g);
    const path = pathOf(ctx, cat, g);
    const items = [["/", "خانه"], ["/shop/", "فروشگاه"], [`/c/${c.slug}/`, c.name], [path, h1]];
    const live = list.filter((p) => p.inStock);
    const prices = live.length ? live.flatMap((p) => {
      const matching = p.variants.filter((v) => v.stock > 0 && v.color && group(v.color) === g && Number.isFinite(v.price) && v.price > 0);
      return matching.length ? matching.map((v) => v.price) : [p.price];
    }) : list.map((p) => p.price);
    const min = Math.min(...prices), max = Math.max(...prices);
    // Only sizes available in the selected colour belong on this colour landing page.
    const sizes = [...new Set(live.flatMap((p) => p.variants.filter((v) => v.stock > 0 && v.color && group(v.color) === g && v.size).map((v) => v.size)))].sort(bySize);
    const first = list[0], top = asColor(first, g);
    const alt = ALT[g] ? ` (${ALT[g]})` : "";
    const nIn = live.length;
    const base = top.mainColor != null ? `${top.id}-k${top.mainColor}` : `${top.id}`;
    const noun = NOUN[cat][0];
    const isTargetCtr = cat === "sweat" && (g === "سفید" || g === "آبی");
    const isBlackSweat = cat === "sweat" && g === "مشکی";
    const isGraySweat = cat === "sweat" && g === "طوسی";
    const isCtrColorBatch = (cat === "pants" && (g === "طوسی" || g === "سرمه‌ای"))
      || (cat === "polo" && g === "مشکی")
      || (cat === "sweat" && g === "نارنجی");
    const isGeoColorTarget = !(isTargetCtr || isBlackSweat);
    const letterSizes = sizes.filter((s) => SIZE_ORDER.includes(s));
    const numSizes = sizes.filter((s) => !SIZE_ORDER.includes(s));
    const sizeTxt = sizes.length > 1 ? `از ${sizes[0]} تا ${sizes[sizes.length - 1]}` : sizes[0] || "";
    const letterSpan = letterSizes.length > 1 ? `${letterSizes[0]} تا ${letterSizes[letterSizes.length - 1]}` : letterSizes[0] || "";
    const numSpan = numSizes.length > 2 ? `${fa0(numSizes[0])} تا ${fa0(numSizes[numSizes.length - 1])}` : numSizes.length === 2 ? `${fa0(numSizes[0])} و ${fa0(numSizes[1])}` : (numSizes[0] ? fa0(numSizes[0]) : "");
    const maxDisc = isBlackSweat ? live.reduce((m, p) => (p.oldPrice && p.oldPrice > p.price ? Math.max(m, Math.round((1 - p.price / p.oldPrice) * 100)) : m), 0) : 0;
    const allMaxDisc = live.reduce((m, p) => Math.max(m, discountPct ? discountPct(p) : (p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)), 0);
    const vidCount = live.filter((p) => p.video && p.video.url).length;
    const chestNums = (isTargetCtr || isBlackSweat) ? live.flatMap((p) => {
      const m = measures(p);
      const matchSizes = isBlackSweat ? p.variants.filter((v) => v.stock > 0 && v.color && group(v.color) === "مشکی" && v.size).map((v) => v.size) : letterSizes;
      return m ? m.rows.filter(([z]) => matchSizes.includes(z)).map(([, v]) => parseFloat(v["عرض سینه"])).filter((n) => !isNaN(n)) : [];
    }) : [];
    const chestSpan = chestNums.length >= 2 ? `${fa0(Math.min(...chestNums))} تا ${fa0(Math.max(...chestNums))}` : "";
    const colorSizesOf = (p) => {
      const matched = [...new Set(p.variants.filter((v) => v.stock > 0 && v.color && group(v.color) === g && v.size).map((v) => v.size))].sort(bySize);
      return matched.length ? matched : liveSizes(p);
    };
    const colorPricesOf = (p) => {
      const matched = p.variants.filter((v) => v.stock > 0 && v.color && group(v.color) === g && Number.isFinite(v.price) && v.price > 0).map((v) => v.price);
      return matched.length ? matched : [p.price];
    };
    const colSpan = (rows, col) => {
      const nums = rows.flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
      if (!nums.length) return "";
      const lo = Math.min(...nums), hi = Math.max(...nums);
      return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
    };
    const extractGeoDims = (colName) => live.flatMap((p) => {
      const m = measures(p);
      if (!m || !m.cols.includes(colName)) return [];
      const cs = colorSizesOf(p);
      const hit = cs.length ? m.rows.filter(([z]) => cs.includes(z)) : m.rows;
      const rowsUsed = hit.length ? hit : m.rows;
      return rowsUsed.flatMap(([, v]) => String(v[colName] || "").match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
    });
    let geoDimLabel = cat === "shoes" ? "طول پا" : cat === "pants" ? "کمر کشسانی" : "عرض سینه";
    let geoDimNums = [];
    if (isGeoColorTarget) {
      if (cat === "shoes") {
        geoDimNums = extractGeoDims("طول پا");
      } else if (cat === "pants") {
        geoDimNums = extractGeoDims("دور کمر");
        if (!geoDimNums.length) {
          geoDimNums = extractGeoDims("عرض ران");
          geoDimLabel = "عرض ران";
        }
      } else {
        geoDimNums = extractGeoDims("عرض سینه");
      }
    }
    const geoDimSpan = geoDimNums.length >= 2
      ? (Math.min(...geoDimNums) === Math.max(...geoDimNums) ? fa0(Math.min(...geoDimNums)) : `${fa0(Math.min(...geoDimNums))} تا ${fa0(Math.max(...geoDimNums))}`)
      : (geoDimNums.length === 1 ? fa0(geoDimNums[0]) : "");
    const geoSizeDesc = letterSpan && numSpan
      ? `سایزهای <b>${sizeSpanHtml(letterSpan)}</b> (و قد بافت <b>${numSpan}</b>)`
      : letterSpan
        ? `سایزهای <b>${sizeSpanHtml(letterSpan)}</b>`
        : numSpan
          ? (cat === "shoes" ? `شماره <b>${numSpan}</b>` : `قد <b>${numSpan}</b>`)
          : (sizeTxt ? `سایزهای <b>${sizeSpanHtml(sizeTxt)}</b>` : "");
    const geoSizePill = letterSpan && numSpan
      ? `${sizeSpanHtml(letterSpan)} · قد ${numSpan}`
      : letterSpan
        ? sizeSpanHtml(letterSpan)
        : (numSpan ? (cat === "shoes" ? numSpan : `قد ${numSpan}`) : sizeSpanHtml(sizeTxt));
    const shareSizeTxt = letterSpan && numSpan ? `${letterSpan} و قد ${numSpan}` : (letterSpan || numSpan || sizeTxt);
    const geoPriceTxt = min === max
      ? `<b class="num">${fa(min)}</b> تومان`
      : `<b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان`;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `${h1} المارت (${fa(nIn)} مدل موجود${shareSizeTxt ? ` در سایز ${shareSizeTxt}` : ""}${nIn ? ` از ${fa(min)} تومان` : ""}${allMaxDisc ? ` با تا ${fa(allMaxDisc)}٪ تخفیف` : ""}):`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const L = SIZE_ROWS && SIZE_ROWS.find((r) => r[0] === ((isTargetCtr || isBlackSweat) ? (letterSizes[0] || sizes[0]) : sizes[0]));
    const blueSizeDesc = [letterSizes.length ? `دورس و هودی در سایزهای ${letterSizes.join("، ")}` : "", numSizes.length ? `بلوز بافت در سایز ${numSizes.map(fa0).join(" و ")}` : ""].filter(Boolean).join(" و ");
    const qa = [
      ...(isBlackSweat ? [[`دورس و هودی مشکی مردانه با چه جنس و سایزهایی موجود است؟`, nIn ? `الان ${fa(nIn)} مدل دورس مشکی، هودی توکرک، سویشرت تمام‌زیپ و ست کبریتی مشکی (از جمله مدل‌های پنبه لاکرا، سه‌نخ توکرک و فوتر) در سایز ${letterSpan}${chestSpan ? ` و عرض سینه ${chestSpan} سانتی‌متر` : ""} با قیمت ${fa(min)} تا ${fa(max)} تومان${maxDisc ? ` (تا ${fa(maxDisc)}٪ تخفیف)` : ""} آماده ارسال است.` : `مدل‌های دورس و هودی مشکی فعلاً ناموجودند؛ موجودی هر چند ساعت از باسلام به‌روز می‌شود.`]] : []),
      ...(isTargetCtr && g === "سفید" ? [[`دورس سفید مردانه در چه جنس و سایزهایی موجود است؟`, nIn ? `الان ${fa(nIn)} مدل دورس سفید، هودی سفید توکرک و بلوز آستین‌بلند سفید از جمله دورس دو نخ لاکرا ۱۰۰٪ پنبه و هودی سه‌نخ در سایزهای ${letterSizes.join("، ")} با قیمت ${fa(min)} تا ${fa(max)} تومان موجود است.` : `مدل‌های دورس و هودی سفید فعلاً ناموجودند؛ موجودی هر چند ساعت از باسلام به‌روز می‌شود.`]] : []),
      ...(cat === "pants" ? [[`برای خرید شلوار ${g} به چه اندازه‌هایی توجه کنم؟`, "دور کمر، قد شلوار و میزان آزادی ران را با یک شلوار خوش‌اندازه خود مقایسه کنید. رنگ مشترک به معنی قواره یکسان نیست؛ مدل بگ، اسلش و راسته را با توجه به فرم پاچه و اندازه‌های همان محصول انتخاب کنید."]] : []),
      [`${h1} چه سایزهایی دارد؟`, nIn ? (isTargetCtr && g === "آبی" ? `${fa(nIn)} مدل دورس، هودی و بلوز آبی الان موجود است${blueSizeDesc ? ` (${blueSizeDesc})` : ""}. اندازه و سایزهای هر مدل را در صفحه همان محصول بررسی کنید. موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.` : `${fa(nIn)} مدل ${noun} ${g} الان موجود است${sizes.length ? ` و سایزهای ${sizes.join("، ")} را دارد` : ""}. اندازه و سایزهای هر مدل را در صفحه همان محصول بررسی کنید. موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.`) : `مدل‌های ${noun} ${g} الان تمام شده‌اند؛ موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود و سایز هر مدل در صفحه همان محصول آمده است.`],
      ...(cat === "sweat" && L ? [[`${noun} ${g} برای پسر نوجوان هم مناسب است؟`, `کوچک‌ترین سایز این مدل‌ها ${L[0]} است که در جدول المارت برای قد ${L[1]} سانتی‌متر و وزن ${L[2]} کیلوگرم است. این راهنما تقریبی است؛ اندازه‌های خود را با جدول هر مدل مقایسه کنید. برای کوچک‌ترها بخش لباس پسرانه المارت را ببینید.`]] : []),
      [`قیمت ${h1} چقدر است؟`, nIn ? `قیمت مدل‌های موجود ${noun} ${g} از ${fa(min)} تا ${fa(max)} تومان است. قیمت نهایی را در باسلام بررسی کنید.` : `این مدل‌ها فعلاً ناموجودند. قیمت و موجودی نهایی را در صفحه محصول بررسی کنید.`],
      [`${noun} ${g} را از کجا بخرم؟`, `المارت ${fa(STORE.years)} سال سابقه در ${STORE.bazaar} دارد. مدل مورد نظر را باز کنید، سایز و رنگ ${g} را انتخاب کنید و از باسلام یا با «سفارش مستقیم» خرید کنید.`],
    ];
    const titleOptions = isTargetCtr
      ? (nIn >= MIN
          ? (g === "سفید"
              ? [
                  ...(letterSpan ? [`دورس سفید مردانه (${letterSpan}) | ${fa(nIn)} مدل از ${fa(min)} تومان`, `دورس سفید مردانه ${letterSpan} | از ${fa(min)} تومان`] : []),
                  `خرید دورس سفید و هودی سفید مردانه | از ${fa(min)} تومان`,
                  `دورس سفید و هودی سفید مردانه`,
                ]
              : [
                  ...(letterSpan ? [`دورس و هودی آبی (${letterSpan}) | از ${fa(min)}`, `دورس آبی مردانه (${letterSpan}) | از ${fa(min)}`] : []),
                  `دورس و هودی آبی مردانه | از ${fa(min)} تومان`,
                  `دورس آبی و هودی آبی مردانه | از ${fa(min)}`,
                  `دورس آبی و هودی آبی مردانه`,
                ])
          : [`دورس ${g} و هودی ${g} مردانه | قیمت و مدل‌ها`])
      : isBlackSweat
        ? (nIn >= MIN
            ? [
                ...(letterSpan ? [`دورس و هودی مشکی (${letterSpan}) | ${fa(nIn)} مدل از ${fa(min)} تومان`, `دورس و هودی مشکی مردانه (${letterSpan}) | از ${fa(min)} تومان`] : []),
                `خرید دورس و هودی مشکی مردانه | از ${fa(min)} تومان`,
                `دورس و هودی مشکی مردانه`,
              ]
            : [`دورس مشکی و هودی مشکی مردانه | قیمت و مدل‌ها`])
        : isGraySweat
          ? (nIn >= MIN
              ? [
                  `دورس و هودی طوسی مردانه | ${fa(nIn)} مدل از ${fa(min)} تومان`,
                  `خرید ${h1} | از ${fa(min)} تومان`,
                  h1,
                ]
              : [`${h1}${alt} | قیمت و مدل‌ها`])
          : isCtrColorBatch
            ? (nIn >= MIN
                ? (cat === "pants" && g === "طوسی"
                    ? [
                        `شلوار طوسی مردانه (خاکستری) | ${fa(nIn)} مدل از ${fa(min)} تومان`,
                        ...(letterSpan ? [`شلوار طوسی مردانه (${letterSpan}) | از ${fa(min)} تومان`] : []),
                        `شلوار طوسی مردانه | از ${fa(min)} تومان`,
                      ]
                    : cat === "pants" && g === "سرمه‌ای"
                      ? [
                          ...(letterSpan ? [`شلوار سرمه‌ای مردانه (${letterSpan}) | از ${fa(min)} تومان`] : []),
                          `شلوار سرمه‌ای (سورمه‌ای) مردانه | از ${fa(min)} تومان`,
                          `شلوار سرمه‌ای مردانه | از ${fa(min)} تومان`,
                        ]
                      : cat === "polo" && g === "مشکی"
                        ? [
                            ...(letterSpan ? [`پولوشرت مشکی مردانه (${letterSpan}) | از ${fa(min)} تومان`] : []),
                            `پولوشرت مشکی مردانه (سیاه) | از ${fa(min)} تومان`,
                            `پولوشرت مشکی مردانه | از ${fa(min)} تومان`,
                          ]
                        : [
                            `دورس و هودی نارنجی مردانه | ${fa(nIn)} مدل از ${fa(min)} تومان`,
                            ...(letterSpan ? [`دورس و هودی نارنجی (${letterSpan}) | از ${fa(min)} تومان`] : []),
                            `دورس و هودی نارنجی مردانه | از ${fa(min)} تومان`,
                          ])
                : [`${h1}${alt} | قیمت و مدل‌ها`])
            : (nIn >= MIN
                ? [
                    `خرید ${h1}${alt} | ${fa(nIn)} مدل از ${fa(min)} تومان`,
                    `خرید ${h1}${alt} | از ${fa(min)} تومان`,
                    `خرید ${h1} | از ${fa(min)} تومان`,
                    `خرید ${h1}`,
                  ]
                : [`${h1}${alt} | قیمت و مدل‌ها`, `${h1} | قیمت و مدل‌ها`]);
    const pageTitle = titleOptions.find((t) => t.length + 9 <= ((isTargetCtr || isBlackSweat || isGraySweat || isCtrColorBatch) ? 60 : 62)) || titleOptions[titleOptions.length - 1];
    const leadNoun = cat === "sweat" ? `دورس ${g} و هودی ${g} مردانه` : `${noun} ${g}${alt} ${NOUN[cat][1]}`;
    const rawDesc = isTargetCtr
      ? (nIn
          ? (g === "سفید"
              ? `خرید دورس سفید مردانه و هودی سفید (${fa(nIn)} مدل موجود${letterSpan ? ` در سایز ${letterSpan}` : ""})؛ قیمت ${min === max ? fa(min) : `${fa(min)} تا ${fa(max)}`} تومان، جدول سانتی‌متر، عکس واقعی و ارسال فوری از بازار تبریز.`
              : `خرید دورس آبی و هودی آبی مردانه (${fa(nIn)} مدل موجود${letterSpan ? `، سایز ${letterSpan}` : ""}) با قیمت ${min === max ? fa(min) : `${fa(min)} تا ${fa(max)}`} تومان؛ پارچه پنبه و توکرک، عکس واقعی و ارسال فوری از بازار تبریز.`)
          : `مدل‌های دورس ${g} و هودی ${g} مردانه المارت از بازار تبریز؛ قیمت و موجودی هر چند ساعت از باسلام به‌روز می‌شود.`)
      : isBlackSweat
        ? (nIn
            ? `خرید دورس مشکی، هودی توکرک و سویشرت مشکی مردانه (${fa(nIn)} مدل${letterSpan ? `، سایز ${letterSpan}` : ""}${maxDisc ? `، تا ${fa(maxDisc)}٪ تخفیف` : ""})؛ از ${fa(min)} تا ${fa(max)} تومان با جدول اندازه و ارسال فوری.`
            : `مدل‌های دورس مشکی و هودی مشکی مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
        : (nIn
            ? `${fa(nIn)} مدل ${leadNoun}${sizeTxt ? `، سایز ${sizeTxt}` : ""}؛ قیمت از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}، جدول اندازه سانتی‌متری، تعویض سایز ۷ روزه و ارسال روز اول از بازار تبریز.`
            : `مدل‌های ${leadNoun} المارت از بازار تبریز؛ قیمت و موجودی هر چند ساعت از باسلام به‌روز می‌شود.`);
    const pageDesc = isTargetCtr
      ? (rawDesc.length > 162 && nIn
          ? `${fa(nIn)} مدل دورس ${g} و هودی ${g} مردانه${letterSpan ? ` (${letterSpan})` : ""} از ${fa(min)} تومان؛ عکس واقعی و ارسال فوری از بازار تبریز.`
          : rawDesc)
      : isBlackSweat
        ? (rawDesc.length > 162 && nIn
            ? `${fa(nIn)} مدل دورس مشکی و هودی مشکی مردانه${letterSpan ? ` (${letterSpan})` : ""}${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""} از ${fa(min)} تومان؛ ارسال فوری.`
            : rawDesc)
        : (rawDesc.length > 160 && nIn
            ? `${fa(nIn)} مدل ${cat === "sweat" ? `دورس ${g} و هودی ${g}` : `${noun} ${g} ${NOUN[cat][1]}`}${sizeTxt ? ` (${sizeTxt})` : ""} از ${fa(min)} تومان؛ جدول سایز سانتی‌متری و ارسال روز اول کاری از تبریز.`
            : rawDesc);
    const poloSiblings = cat === "polo"
      ? [
          ["کرمی", "cream", "پولوشرت کرمی"],
          ["طوسی", "gray", "پولوشرت طوسی"],
          ["سفید", "white", "پولوشرت سفید"],
          ["نسکافه‌ای", "nescafe", "پولوشرت نسکافه‌ای"],
          ["سرمه‌ای", "navy", "پولوشرت سرمه‌ای"],
        ].filter(([cg]) => cg !== g).slice(0, 2).map(([, slug, lbl]) => `<a class="qans-pill" href="${BASE}/c/polo/${slug}/">${lbl}</a>`).join("")
      : "";
    const hasKnit = cat === "sweat" && ctx.products.filter((p) => p.inStock && p.cat === "sweat" && /بافت|یقه ?اسکی|کبریتی/.test(`${p.title} ${p.keyword || ""} ${p.basalamTitle || ""}`.replace(/‌/g, " "))).length >= 2;
    const geoExtraPills = cat === "pants"
      ? `<a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>${(g === "یشمی" || g === "سبز ساقه‌ای") ? `<a class="qans-pill" href="${BASE}/c/pants/cargo/">شلوار کارگو و جیب‌دار</a>` : ""}<a class="qans-pill" href="${BASE}/c/pants/drawstring/">شلوار کمرکش و بنددار</a><a class="qans-pill" href="${BASE}/big-size/pants/">سایز بزرگ تا {MAX:pants}</a>`
      : cat === "polo"
        ? `<a class="qans-pill" href="${BASE}/c/polo/collar/">تی‌شرت یقه‌دار مردانه</a><a class="qans-pill" href="${BASE}/c/polo/english-collar/">تیشرت یقه انگلیسی</a><a class="qans-pill" href="${BASE}/size/tshirt/">جدول سایز بالاتنه</a>${poloSiblings}`
        : cat === "shoes"
          ? `<a class="qans-pill" href="${BASE}/size/shoes/">جدول سایز کفش (۴۱ تا ۴۵) ←</a><a class="qans-pill" href="${BASE}/guide/mens-shoe-size-guide/">راهنمای سایز و خرید کفش</a><a class="qans-pill" href="${BASE}/c/shoes/${g === "مشکی" ? "white" : "black"}/">کفش اسپرت ${g === "مشکی" ? "سفید" : "مشکی"}</a>`
          : cat === "sweat"
            ? `<a class="qans-pill" href="${BASE}/size/hoodie/">راهنمای سایز هودی و دورس ←</a>${["زرشکی", "یشمی", "سبز"].includes(g) ? `<a class="qans-pill" href="${BASE}/guide/yalda-outfit-men/">راهنمای ست شب یلدا</a><a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a>` : ["سرمه‌ای", "قهوه‌ای"].includes(g) ? `${hasKnit ? `<a class="qans-pill" href="${BASE}/c/sweatshirt/knit/">بلوز بافت و یقه اسکی</a>` : ""}<a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a><a class="qans-pill" href="${BASE}/c/sweatshirt/under-2m/">هودی و دورس زیر ۲ میلیون</a>` : `<a class="qans-pill" href="${BASE}/c/sweatshirt/lycra/">دورس و هودی لاکرادار</a><a class="qans-pill" href="${BASE}/c/sweatshirt/under-2m/">هودی و دورس زیر ۲ میلیون</a><a class="qans-pill" href="${BASE}/big-size/sweatshirt/">سایز بزرگ هودی و دورس</a>`}`
            : `<a class="qans-pill" href="${BASE}/size/tshirt/">راهنمای سایز تیشرت ←</a><a class="qans-pill" href="${BASE}/c/tshirt/cotton/">تیشرت نخ پنبه</a><a class="qans-pill" href="${BASE}/c/tshirt/boxy/">تیشرت باکسی</a>${g !== "مشکی" ? `<a class="qans-pill" href="${BASE}/c/tshirt/black/">تیشرت مشکی</a>` : ""}${g === "یشمی" ? `<a class="qans-pill" href="${BASE}/guide/yalda-outfit-men/">ست شب یلدا</a>` : ""}`;
    const copyTplId = `copy-list-color-${cat}-${COLORS[g][0]}`;
    const copyColorLines = live.map((p, idx) => {
      const cSizes = colorSizesOf(p).map((s) => (/^\d+$/.test(String(s)) ? fa0(s) : String(s)));
      const szLbl = cSizes.length > 2 ? `${cSizes[0]} تا ${cSizes[cSizes.length - 1]}` : cSizes.length === 2 ? `${cSizes[0]} و ${cSizes[1]}` : (cSizes[0] || "تک‌سایز");
      const pColorMin = Math.min(...colorPricesOf(p));
      const dp = p.oldPrice && p.oldPrice > pColorMin ? Math.round((1 - pColorMin / p.oldPrice) * 100) : 0;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      return `${fa(idx + 1)}) ${pTitle} (رنگ ${g}) — سایز ${szLbl} — ${fa(pColorMin)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    }).join("\n");
    const copyColorText = `🏷️ فهرست مدل‌ها و قیمت روز ${h1} — المارت (${STORE.bazaar}):\n\n${copyColorLines}\n\nارسال از روز اول کاری به سراسر ایران و پیک تبریز\nمشاهده آنلاین و عکس رنگ‌ها: ${pageUrl}`;
    const copyBtnHtml = nIn ? `<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی فهرست مدل‌ها برای تلگرام و روبیکا</button>` : "";
    const copyTplHtml = nIn ? `<template id="${copyTplId}">${esc(copyColorText)}</template>` : "";
    const headBlock = `<header class="wrap phead"><h1>${h1}</h1><p class="phead-meta">${nIn ? `${fa(nIn)} مدل موجود · از <b class="num">${fa(min)}</b>${max && max !== min ? ` تا <b class="num">${fa(max)}</b>` : ""} تومان` : "فعلاً ناموجود"}</p></header>`;
    const qansSec = isTargetCtr
      ? (g === "سفید"
          ? `<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>راهنمای خرید و موجودی دورس سفید و هودی سفید مردانه</span></div><p>${nIn ? `الان <b>${fa(nIn)} مدل</b> <b>دورس سفید مردانه</b> (که گاهی با املای «درس سفید مردانه» هم جستجو می‌شود)، هودی سفید توکرک و بلوز پنبه سفید در سایز <b>${sizeSpanHtml(letterSpan)}</b>${chestSpan ? ` (عرض سینه <b>${chestSpan}</b> سانتی‌متر)` : ""} و قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان موجود است؛ پرفروش‌ترین مدل‌ها بالای فهرست آمده‌اند.` : `مدل‌های دورس سفید و هودی سفید مردانه فعلاً تمام شده‌اند؛ موجودی هر چند ساعت از باسلام به‌روز می‌شود.`}</p><div class="qans-pills">${letterSpan ? `<span class="qans-pill">سایز موجود: ${sizeSpanHtml(letterSpan)}</span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}${nIn ? `<a class="qans-pill" href="#color-compare">جدول مقایسه مدل‌ها ↓</a>` : ""}<a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس ←</a><a class="qans-pill" href="${BASE}/c/sweatshirt/dorce/">همه مدل‌های دورس</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}${copyBtnHtml}<a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</div></section>`
          : `<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>موجودی و سایزبندی دورس آبی، هودی و بافت مردانه</span></div><p>${nIn ? `الان <b>${fa(nIn)} مدل</b> در طیف آبی، آبی روشن، آبی تیره و آبی سیج (دورس دو نخ ۱۰۰٪ پنبه، هودی توکرک و بلوز بافت یقه اسکی) در سایز <b>${sizeSpanHtml(letterSpan)}</b>${numSpan ? ` (و سایز قدی <b>${numSpan}</b> در مدل بافت)` : ""}${chestSpan ? ` با عرض سینه <b>${chestSpan}</b> سانتی‌متر` : ""} و بازه قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان آماده ارسال است.` : `مدل‌های دورس آبی و هودی آبی مردانه فعلاً تمام شده‌اند؛ موجودی هر چند ساعت از باسلام به‌روز می‌شود.`}</p><div class="qans-pills">${letterSpan ? `<span class="qans-pill">سایز دورس و هودی: ${sizeSpanHtml(letterSpan)}</span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}${nIn ? `<a class="qans-pill" href="#color-compare">جدول مقایسه مدل‌ها ↓</a>` : ""}<a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس ←</a><a class="qans-pill" href="${BASE}/c/sweatshirt/sky/">رنگ آبی روشن (هوایی)</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}${copyBtnHtml}<a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</div></section>`)
      : isBlackSweat
        ? `<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>راهنمای خرید دورس مشکی، هودی توکرک و ست مشکی مردانه</span></div><p>${nIn ? `الان <b>${fa(nIn)} مدل</b> <b>دورس مشکی</b> (که گاهی با املای «درس مشکی مردانه» هم جستجو می‌شود)، هودی سه‌نخ توکرک، سویشرت تمام‌زیپ و ست کبریتی مشکی در سایز <b>${sizeSpanHtml(letterSpan)}</b>${chestSpan ? ` (عرض سینه <b>${chestSpan}</b> سانتی‌متر)` : ""} و قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف</b> روی مدل‌های منتخب)` : ""} آماده ارسال از ${STORE.bazaar} است.` : `مدل‌های دورس و هودی مشکی مردانه فعلاً تمام شده‌اند؛ موجودی هر چند ساعت از باسلام به‌روز می‌شود.`}</p><div class="qans-pills">${letterSpan ? `<span class="qans-pill">سایز موجود: ${sizeSpanHtml(letterSpan)}</span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}<a class="qans-pill" href="#black-compare">مقایسه مدل‌های مشکی ↓</a><a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${BASE}/big-size/sweatshirt/">سایز بزرگ تا {MAX:sweat}</a>${copyBtnHtml}<a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</div></section>`
        : isGeoColorTarget
          ? `<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>موجودی، سایزبندی و قیمت روز ${h1}</span></div><p>${nIn ? `هم‌اکنون <b>${fa(nIn)} مدل</b> ${leadNoun} در رنگ <b>${g}</b>${geoSizeDesc ? ` با ${geoSizeDesc}` : ""}${geoDimSpan ? ` (${geoDimLabel} <b class="num">${geoDimSpan}</b> سانتی‌متر)` : ""} و قیمت ${geoPriceTxt}${allMaxDisc ? ` (تا <b>${fa(allMaxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> حجره` : ""} آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های ${leadNoun} فعلاً تمام شده‌اند؛ موجودی هر چند ساعت از باسلام به‌روز می‌شود.`}</p><div class="qans-pills">${geoSizePill ? `<span class="qans-pill">سایز موجود: ${geoSizePill}</span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}${nIn ? `<a class="qans-pill" href="#color-compare">جدول مقایسه مدل‌ها ↓</a>` : ""}${geoExtraPills}${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}${copyBtnHtml}<a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</div></section>`
          : "";
    const colorDimCell = (p, cSizes) => {
      const m = measures(p);
      if (m) {
        const hit = cSizes.length ? m.rows.filter(([z]) => cSizes.includes(z)) : m.rows;
        const rowsUsed = hit.length ? hit : m.rows;
        const chest = colSpan(rowsUsed, "عرض سینه");
        const waist = colSpan(rowsUsed, "دور کمر");
        const thigh = colSpan(rowsUsed, "عرض ران");
        const foot = colSpan(rowsUsed, "طول پا");
        const len = colSpan(rowsUsed, "قد");
        const txt = chest
          ? `عرض سینه ${chest}${len ? ` · قد ${len}` : ""} سانت`
          : waist
            ? `کمر کشسانی ${waist}${len ? ` · قد ${len}` : ""} سانت`
            : thigh
              ? `عرض ران ${thigh}${len ? ` · قد ${len}` : ""} سانت`
              : foot
                ? `طول کفی/پا ${foot} سانت`
                : len
                  ? `قد ${len} سانت`
                  : "";
        if (txt) return `<span class="num">${txt}</span>`;
      }
      return pillarDimCell ? pillarDimCell(p) : "—";
    };
    const compareSec = (isTargetCtr || isGeoColorTarget) && live.length ? `<section class="sec-sm" id="color-compare"><div class="wrap prose pillar-compare">
<h2>جدول مقایسه مدل‌های موجود ${h1}</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>جنس پارچه</th><th>سایز موجود (${g})</th><th>اندازه ثبت‌شده (سانت)</th><th>تخفیف و سود شما</th><th>قیمت روز</th></tr></thead><tbody>${live.map((p) => {
      const cSizes = colorSizesOf(p).map((s) => (/^\d+$/.test(String(s)) ? fa0(s) : String(s)));
      const szCell = cSizes.length > 2 ? `${cSizes[0]} تا ${cSizes[cSizes.length - 1]}` : cSizes.length === 2 ? `${cSizes[0]} و ${cSizes[1]}` : (cSizes[0] || "تک‌سایز");
      const isRtlSz = /[\u0600-\u06FF]/.test(szCell) || szCell === "تک‌سایز";
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const pColorMin = Math.min(...colorPricesOf(p));
      const dp = p.oldPrice && p.oldPrice > pColorMin ? Math.round((1 - pColorMin / p.oldPrice) * 100) : 0;
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${pTitle}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - pColorMin)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(pColorMin)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "مشخصات در صفحه کالا")}</td><td${isRtlSz ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${isRtlSz ? sizeSpanHtml(esc(szCell)) : esc(szCell)}</td><td style="white-space:normal">${colorDimCell(p, colorSizesOf(p))}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("")}</tbody></table></div>
<p class="note-sm">${cat === "shoes" ? `اندازه طول پا از پاشنه تا نوک بلندترین انگشت ثبت شده است؛ برای انتخاب دقیق شماره از <a href="${BASE}/size/shoes/">جدول سایز کفش مردانه</a> کمک بگیرید.` : `اندازه‌ها با لباس صاف روی میز ثبت شده‌اند؛ برای تطبیق دقیق با قد و وزن از <a href="${BASE}/size-guide/">سایزیاب آنلاین</a> استفاده کنید.`}</p>
</div></section>` : "";
    const blackTable = isBlackSweat && live.length ? `<h2 id="black-compare">مقایسه مدل‌های موجود دورس و هودی مشکی مردانه</h2><div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>جنس پارچه</th><th>سایز مشکی</th><th>عرض سینه (سانت)</th><th>قیمت روز</th></tr></thead><tbody>${live.map((p) => {
      const bSizes = [...new Set(p.variants.filter((v) => v.stock > 0 && v.color && group(v.color) === "مشکی" && v.size).map((v) => v.size))].sort(bySize);
      const sTxt = bSizes.length > 2 ? `${bSizes[0]} تا ${bSizes[bSizes.length - 1]}` : bSizes.length === 2 ? `${bSizes[0]} و ${bSizes[1]}` : (bSizes[0] || "—");
      const m = measures(p);
      const ch = m ? bSizes.map((z) => m.rows.find(([rz]) => rz === z)).filter(Boolean).map(([, v]) => parseFloat(v["عرض سینه"])).filter((n) => !isNaN(n)) : [];
      const chTxt = ch.length > 1 ? (Math.min(...ch) === Math.max(...ch) ? fa0(Math.min(...ch)) : `${fa0(Math.min(...ch))} تا ${fa0(Math.max(...ch))}`) : (ch.length === 1 ? fa0(ch[0]) : "—");
      const dp = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
      const pTxt = `<span class="tbl-price"><b class="num">${fa(p.price)}</b> تومان${dp ? ` <span class="disc-badge num">${fa(dp)}٪ تخفیف</span><s class="old-price num">${fa(p.oldPrice)}</s>` : ""}</span>`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${p.title.split(" | ")[0]}</a></td><td>${p.material || "—"}</td><td style="font-weight:700">${sizeSpanHtml(sTxt)}</td><td class="num">${chTxt}</td><td>${pTxt}</td></tr>`;
    }).join("")}</tbody></table></div>` : "";
    return layout(ctx, {
      path,
      title: pageTitle,
      desc: pageDesc,
      image: `${ctx.SITE_URL}/assets/og/${first.id}.jpg`,
      schema: [crumbSchema(ctx, items), itemList(ctx, (live.length ? live : list).map((p) => asColor(p, g)), { name: h1, path }), faqSchema(qa)],
      body: `${crumbs(ctx, items)}
${headBlock}
<section class="sec-sm" style="padding-top:10px"><div class="wrap"><div class="grid">${list.map((p, k) => card(ctx, asColor(p, g), k < 2)).join("")}</div></div></section>
${qansSec}
${compareSec}
<section class="sec-sm"><div class="wrap prose"><h2>درباره رنگ ${g}</h2><p>${COLORS[g][1]}</p>${blackTable}<p>مدل‌های بالا از ${ctx.CATEGORIES[cat].name} مجموعه المارت هستند. اگر درباره سایز مطمئن نیستید، <a href="${BASE}/size-guide/">سایزیاب</a> را با قد و وزنتان امتحان کنید.</p></div></section>
<section class="sec-sm bg-cream"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap">${colorLinks(ctx, cat)}<p class="note-sm"><a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a> · <a class="link" href="${BASE}/shop/">فروشگاه</a> · <a class="link" href="${BASE}/size-guide/">سایزیاب</a></p></div></section>`,
    });
  }

  return { colorPages, colorPage, colorLinks, colorTitle: h1Of, colorPath: pathOf, colorGroup: group, colorImages: (ctx, pg) => {
    const out = [], seen = new Set();
    for (const p of pg.list) {
      const t = asColor(p, pg.g);
      const loc = `${ctx.SITE_URL}/assets/p/${mainBase(t)}-960.webp`;
      if (seen.has(loc)) continue;
      seen.add(loc);
      out.push({ loc, title: imgAlt(ctx, t) });
      if (out.length >= 4) break;
    }
    return out;
  } };
};
