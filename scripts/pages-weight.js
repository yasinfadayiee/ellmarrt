// Search landing pages for two low-competition query groups (Google suggest + SERP check, Nov 2026):
//   /size/weight/            «سایز لباس مردانه بر اساس وزن» — hub table
//   /size/weight/<kg>/       «سایز لباس مردانه برای وزن 100 کیلو» — above-the-fold matching products, quick top+pants table,
//                            real chest/waist measurements of in-stock models and FAQ
//   /big-size/tabriz/        «لباس سایز بزرگ مردانه در تبریز» — results were only small local shops and Instagram
// Weights and sizes come only from SIZE_ROWS / PANTS_W (the /size-guide/ tables); measurements from measures().
const { measures } = require("./measures");

const WEIGHTS = [65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150];
// pants groups matching /size-guide/ («L – XL ۶۵ تا ۸۵», «2XL ۸۵ تا ۹۵», «3XL ۹۰ تا ۱۰۵», «4XL ۱۰۵ تا ۱۲۰», «5XL – 6XL ۱۲۰ به بالا»)
const PANTS_W = [["L", 65, 78], ["XL", 65, 85], ["2XL", 85, 95], ["3XL", 90, 105], ["4XL", 105, 120], ["5XL", 120, 999], ["6XL", 120, 999]];
const PANT_LEN = { L: 100, XL: 100, "2XL": 105, "3XL": 110, "4XL": 110, "5XL": 110, "6XL": 110 };

const num = (s) => Number(String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const discPct = (p) => (p && p.inStock && p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
const joinOr = (a) => (a.length > 2 ? `${a.slice(0, -1).join("، ")} یا ${a[a.length - 1]}` : a.length === 2 ? `${a[0]} یا ${a[1]}` : (a[0] || "—"));

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, SIZE_ROWS, STORE, fa, fa0, esc, hasOffers, I, short, compactLiveSizes, pillarDimCell, discountPct, fillSizes, sizeReviewsSection, isHubRouteLive, sizer, sizeSpanHtml }) => {
  const rank = (a, b) => (b.salesWeek || 0) - (a.salesWeek || 0) || discPct(b) - discPct(a) || (b.sales || 0) - (a.sales || 0) || a.price - b.price;
  const rankFor = (prefSize) => (a, b) => {
    const hasPrefA = prefSize && liveSizes(a).includes(prefSize) ? 1 : 0;
    const hasPrefB = prefSize && liveSizes(b).includes(prefSize) ? 1 : 0;
    return (
      (hasPrefB - hasPrefA) ||
      (((b.salesWeek || 0) > 0) - ((a.salesWeek || 0) > 0)) ||
      ((b.salesWeek || 0) - (a.salesWeek || 0)) ||
      (discPct(b) - discPct(a)) ||
      ((b.sales || 0) - (a.sales || 0)) ||
      (Boolean(b.video && b.video.url) - Boolean(a.video && a.video.url)) ||
      (a.price - b.price)
    );
  };
  // [size, fromKg, toKg] from the size-guide rows («۶۶–۷۵», «۱۳۲+»)
  const TOPS = SIZE_ROWS.map((r) => { const [a, b] = r[2].split(/[–+]/); return [r[0], num(a), b ? num(b) : 999]; });
  const topFor = (w) => TOPS.filter(([, a, b]) => w >= a && w <= b).map((x) => x[0]);
  const pantsFor = (w) => PANTS_W.filter(([, a, b]) => w >= a && w <= b).map((x) => x[0]);
  const rowOf = (z) => SIZE_ROWS.find((r) => r[0] === z);
  const nextTopOf = (z) => {
    const idx = SIZE_ROWS.findIndex((r) => r[0] === z);
    return idx >= 0 && idx + 1 < SIZE_ROWS.length ? SIZE_ROWS[idx + 1][0] : null;
  };
  const inAnySize = (ctx, sizes, cats, prefSize) => {
    const zSet = new Set(sizes);
    return ctx.products.filter((p) => p.inStock && cats.includes(p.cat) && liveSizes(p).some((z) => zSet.has(z))).sort(rankFor(prefSize));
  };
  const dimSpan = (ctx, sizes, cats, col) => {
    const zSet = new Set(sizes);
    const n = ctx.products
      .filter((p) => p.inStock && cats.includes(p.cat))
      .flatMap((p) => {
        const m = measures(p);
        if (!m) return [];
        const live = liveSizes(p);
        return m.rows
          .filter(([q]) => zSet.has(q) && live.includes(q))
          .flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || [])
          .map(Number)
          .filter(Number.isFinite);
      });
    return n.length >= 2 ? [Math.min(...n), Math.max(...n)] : n.length === 1 ? [n[0], n[0]] : null;
  };
  const TOP_CATS = ["tshirt", "polo", "shirt", "sweat"], LIGHT_TOP_CATS = ["tshirt", "polo", "shirt"], LOW_CATS = ["pants", "shorts"];

  const weightPages = WEIGHTS.filter((w) => topFor(w).length);
  const wLink = (ctx, w) => `<a href="${ctx.BASE}/size/weight/${w}/">${fa0(w)} کیلو</a>`;
  const weightStrip = (ctx, activeW) => `<nav class="wt-strip" aria-label="انتخاب سریع وزن">${weightPages.map((w) => `<a class="wt-pill" href="${ctx.BASE}/size/weight/${w}/"${w === activeW ? ' aria-current="page"' : ""}>${fa0(w)} کیلو</a>`).join("")}</nav>`;

  function weightProducts(ctx, w) {
    const tops = topFor(w), pants = pantsFor(w);
    const main = tops[tops.length - 1];
    const mainPant = pants[pants.length - 1];
    const topMatches = inAnySize(ctx, tops, TOP_CATS, main);
    const lowMatches = pants.length ? inAnySize(ctx, pants, LOW_CATS, mainPant) : [];
    const seen = new Set();
    const out = [];
    const pushUnique = (arr, limit) => {
      for (const p of arr) {
        if (out.length >= limit || seen.has(p.id)) continue;
        seen.add(p.id);
        out.push(p);
      }
    };
    const topTarget = lowMatches.length ? 8 : 12;
    pushUnique(topMatches, topTarget);
    pushUnique(lowMatches, 12);
    if (out.length < 12) pushUnique(topMatches, 12);
    return { tops, pants, main, mainPant, topMatches, lowMatches, list: out };
  }

  function weightHub(ctx) {
    const path = "/size/weight/";
    const items = [["/", "خانه"], ["/size-guide/", "سایزیاب و جدول سایز"], [path, "سایز لباس بر اساس وزن"]];
    const qa = [
      ["سایز لباس مردانه را با وزن چطور پیدا کنم؟", "وزن خود را در جدول پیدا کنید؛ ستون اول سایز تیشرت، هودی و پیراهن و ستون دوم سایز شلوار را نشان می‌دهد. اگر وزنتان روی مرز دو سایز است یا شکم دارید، سایز بزرگ‌تر راحت‌تر است."],
      ["آیا فقط وزن برای انتخاب سایز کافی است؟", "وزن نقطه شروع خوبی است، اما قد و فرم بدن هم مهم است. بعد از پیدا کردن سایز، عرض سینه و قد همان مدل را در صفحه محصول با لباسی که اندازه‌تان است مقایسه کنید."],
    ];
    const isBig = (p) => liveSizes(p).some((z) => ["3XL", "4XL", "5XL", "6XL"].includes(z));
    const bigPicks = ctx.products.filter((p) => p.inStock && isBig(p)).sort(rank).slice(0, 4);
    const seen = new Set(bigPicks.map((p) => p.id));
    const regPicks = ctx.products.filter((p) => p.inStock && !seen.has(p.id)).sort(rank).slice(0, 4);
    const picks = [...bigPicks, ...regPicks];
    const inStockAll = ctx.products.filter((p) => p.inStock);
    const minAllP = inStockAll.length ? Math.min(...inStockAll.map((p) => p.price)) : 0;
    const maxAllDisc = inStockAll.length ? Math.max(0, ...inStockAll.map((p) => (discountPct ? discountPct(p) : discPct(p)))) : 0;
    const vidAllCount = inStockAll.filter((p) => p.video && p.video.url).length;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const rawShareTxt = `جدول سایز لباس مردانه بر اساس وزن المارت (۶۵ تا ۱۵۰ کیلو از L تا {MAX}، ${fa(inStockAll.length)} مدل از ${fa(minAllP)} تومان):`;
    const shareTxt = fillSizes ? fillSizes(ctx, rawShareTxt) : rawShareTxt;
    const tgShare = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waShare = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const copyWeightHubTplId = "copy-list-weight-hub";
    const weightMapLines = weightPages.map((w) => `• وزن ${fa0(w)} کیلو: بالاتنه ${topFor(w).join(" / ")}${pantsFor(w).length ? ` | شلوار ${pantsFor(w).join(" / ")}` : ""}`).join("\n");
    const copyWeightHubPickLines = picks.map((p, idx) => {
      const dp = discountPct ? discountPct(p) : discPct(p);
      const szText = compactLiveSizes ? compactLiveSizes(p) : liveSizes(p).join("، ");
      const lbl = short ? short(p) : p.title.split(" | ")[0];
      return `${fa(idx + 1)}) ${lbl} — سایز ${szText || "موجود"} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    }).join("\n");
    const rawCopyWeightHubText = `⚖️ جدول سایز لباس مردانه بر اساس وزن و مدل‌های منتخب — المارت (${STORE.bazaar}):\n\n${weightMapLines}${copyWeightHubPickLines ? `\n\nنمونه مدل‌های آماده ارسال (${fa(inStockAll.length)} مدل از ${fa(minAllP)} تومان تا {MAX}):\n${copyWeightHubPickLines}` : ""}\n\nارسال روز اول کاری از بازار سرپوشیده تبریز و پیک تبریز\nجدول کامل وزن‌ها: ${pageUrl}`;
    const copyWeightHubText = fillSizes ? fillSizes(ctx, rawCopyWeightHubText) : rawCopyWeightHubText;
    const kidsUnder1500Live = (() => {
      const kidsAll = ctx.products.filter((x) => x.inStock && x.cat === "kids");
      const k1000 = kidsAll.filter((x) => x.price <= 1000000).length;
      const k1500 = kidsAll.filter((x) => x.price <= 1500000).length;
      return k1500 >= 3 && k1500 > k1000 && k1500 < kidsAll.length;
    })();
    const compareRows = picks.map((p) => {
      const dp = discountPct ? discountPct(p) : discPct(p);
      const szText = compactLiveSizes ? compactLiveSizes(p) : liveSizes(p).join("، ");
      const isRtlSz = /[\u0600-\u06FF]/.test(szText);
      const lbl = short ? short(p) : p.title.split(" | ")[0];
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${lbl}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${ctx.BASE}/p/${p.id}/">${esc(lbl)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "مشخصات در صفحه کالا")}</td><td${isRtlSz ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szText || "—")}</td><td style="white-space:normal">${pillarDimCell ? pillarDimCell(p) : "—"}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");
    const reviewsSec = sizeReviewsSection ? sizeReviewsSection(ctx, { isWeightHub: true, id: "weight-reviews" }) : "";
    return layout(ctx, {
      path,
      title: "سایز لباس مردانه بر اساس وزن | جدول L تا {MAX}",
      desc: `جدول سایز لباس مردانه بر اساس وزن: برای هر وزن از ${fa0(WEIGHTS[0])} تا ${fa0(WEIGHTS[WEIGHTS.length - 1])} کیلو سایز تیشرت، هودی و شلوار را ببینید؛ از L تا {MAX} با اندازه واقعی مدل‌های المارت.`,
      schema: [crumbSchema(ctx, items), faqSchema(qa), ...(picks.length ? [itemList(ctx, picks, { name: "مدل‌های منتخب سایز لباس مردانه بر اساس وزن", path })] : [])],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>سایز لباس مردانه بر اساس وزن</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>انتخاب فوری سایز تیشرت، هودی و شلوار برای وزن ۷۰ تا ۱۵۰ کیلوگرم</span></div><p>وزنتان را در جدول پایین انتخاب کنید تا سایز دقیق بالاتنه (<bdi dir="ltr"><b>L</b></bdi> تا <bdi dir="ltr"><b>{MAX:tshirt}</b></bdi>) و شلوار (<bdi dir="ltr"><b>L</b></bdi> تا <bdi dir="ltr"><b>{MAX}</b></bdi>) را همراه با اندازه‌های سانتی‌متری روی میز ببینید. هم‌اکنون <b>${fa(inStockAll.length)} مدل آماده ارسال</b> از <b class="num">${fa(minAllP)}</b> تومان${maxAllDisc ? ` (تا <b>${fa(maxAllDisc)}٪ تخفیف واقعی</b>)` : ""}${vidAllCount ? ` و <b>${fa(vidAllCount)} ویدیوی واقعی</b> حجره` : ""} موجود است.</p><div class="qans-pills"><a class="qans-pill" href="#weight-matrix">جدول کامل وزن‌ها ↓</a>${compareRows ? `<a class="qans-pill" href="#weight-compare">مقایسه مدل‌های پرفروش و تخفیف‌دار ↓</a>` : ""}${reviewsSec ? '<a class="qans-pill" href="#weight-reviews">نظر خریداران ↓</a>' : ""}<a class="qans-pill" href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر هوشمند کادو</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${ctx.BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<button type="button" class="qans-pill" data-copy-tpl="${copyWeightHubTplId}">کپی جدول وزن و مدل‌ها برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="${copyWeightHubTplId}">${esc(copyWeightHubText)}</template>${weightStrip(ctx, null)}</header>
${sizer ? `<section class="sec-sm" id="weight-sizer" style="padding-top:10px;padding-bottom:10px"><div class="wrap"><div class="fit fit-compact"><div class="fit-copy"><h2>محاسبه سریع سایز با قد و وزن</h2><p>قد و وزن را وارد کنید تا دقیقاً سایز مناسب و مدل‌های آماده ارسال هم‌سایز را همین‌جا ببینید.</p></div>${sizer("سایزیاب سریع وزن و قد")}</div></div></section>` : ""}
<section class="sec-sm" id="weight-matrix" style="padding-top:8px"><div class="wrap prose" style="max-width:860px">
<div class="tbl-scroll"><table><thead><tr><th>وزن</th><th>تیشرت، هودی، پیراهن</th><th>شلوار</th><th>مدل‌های آماده ارسال</th></tr></thead><tbody>${weightPages.map((w) => {
  const wp = weightProducts(ctx, w);
  const wpMin = wp.list.length ? Math.min(...wp.list.map((p) => p.price)) : 0;
  const wpMaxDisc = wp.list.length ? Math.max(0, ...wp.list.map((p) => (discountPct ? discountPct(p) : discPct(p)))) : 0;
  return `<tr><td style="font-weight:800">${wLink(ctx, w)}</td><td style="direction:ltr;font-weight:700">${topFor(w).join(" / ")}</td><td style="direction:ltr;font-weight:700">${pantsFor(w).join(" / ") || "—"}</td><td>${wp.list.length ? `<a href="${ctx.BASE}/size/weight/${w}/"><span class="num">${fa(wp.list.length)}</span> مدل (از <span class="num">${fa(wpMin)}</span> تومان)</a>${wpMaxDisc ? ` <span class="disc-badge num">تا ${fa(wpMaxDisc)}٪ تخفیف</span>` : ""}` : "—"}</td></tr>`;
}).join("")}</tbody></table></div>
<p class="note-sm">برای نوجوانان و وزن زیر ۶۵ کیلوگرم (سایز عددی ۶۰ تا ۹۵): <a href="${ctx.BASE}/c/kids/slash/">شلوار اسلش پسرانه</a>، <a href="${ctx.BASE}/c/kids/under-1m/">پوشاک پسرانه زیر ۱ میلیون</a>${kidsUnder1500Live ? ` و <a href="${ctx.BASE}/c/kids/under-1500k/">پوشاک پسرانه زیر ۱٫۵ میلیون</a>` : ""}${(() => {
  const teenIds = [[50020130, "اسلش بغل‌نوار ۸۰ تا ۹۵"], [58203280, "اسلش نیم‌بگ تمام‌پنبه ۷۵ تا ۹۵"], [58203944, "راحتی نخی سبک"], [36616537, "اسلش کتان ۸۰ و ۹۰"], [64346408, "دورس حوله‌ای پسرانه"]]
    .map(([id, lbl]) => {
      const pr = ctx.products.find((x) => x.id === id && x.inStock);
      return pr ? `<a href="${ctx.BASE}/p/${pr.id}/">${lbl}</a>` : null;
    }).filter(Boolean);
  return teenIds.length ? ` (${teenIds.join(" · ")})` : "";
})()} را ببینید.</p>
</div></section>
${picks.length ? `<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">پرفروش‌ترین‌ها</span><h2>نمونه مدل‌های موجود (معمولی و سایز بزرگ)</h2></div><a class="link" href="${ctx.BASE}/shop/">همه مدل‌ها</a></div><div class="grid">${picks.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>` : ""}
${compareRows ? `<section class="sec-sm" id="weight-compare"><div class="wrap prose pillar-compare"><h2>جدول مقایسه سایز، تخفیف و ویدیو در مدل‌های منتخب</h2><div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>جنس پارچه</th><th>سایزهای موجود</th><th>ابعاد ثبت‌شده / الگو</th><th>درصد تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${compareRows}</tbody></table></div></div></section>` : ""}
${reviewsSec}
<section class="sec-sm"><div class="wrap prose" style="max-width:760px">
<h2>سوالات</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
<p>تکمیل ست بر اساس رنگ، بودجه و شماره کفش: <a href="${ctx.BASE}/c/tshirt/black/">تیشرت مشکی</a> · <a href="${ctx.BASE}/c/tshirt/white/">تیشرت سفید</a> · <a href="${ctx.BASE}/c/tshirt/cream/">تیشرت کرمی</a> · <a href="${ctx.BASE}/c/polo/white/">پولوشرت سفید</a> · <a href="${ctx.BASE}/c/polo/cream/">پولوشرت کرمی</a> · <a href="${ctx.BASE}/c/polo/navy/">پولوشرت سرمه‌ای</a> · <a href="${ctx.BASE}/c/polo/nescafe/">پولوشرت نسکافه‌ای</a> · <a href="${ctx.BASE}/c/polo/gray/">پولوشرت طوسی</a> · <a href="${ctx.BASE}/c/pants/gray/">شلوار طوسی</a> · <a href="${ctx.BASE}/c/pants/jade/">شلوار یشمی</a> · <a href="${ctx.BASE}/c/pants/stem-green/">شلوار سبز ساقه‌ای</a> · <a href="${ctx.BASE}/c/pants/under-2m/">شلوار زیر ۲ میلیون</a> · کفش اسپرت سایز <a href="${ctx.BASE}/size/shoes/41/">۴۱</a>، <a href="${ctx.BASE}/size/shoes/42/">۴۲</a>، <a href="${ctx.BASE}/size/shoes/43/">۴۳</a>، <a href="${ctx.BASE}/size/shoes/44/">۴۴</a> و <a href="${ctx.BASE}/size/shoes/45/">۴۵</a>.</p>
<p>بیشتر: <a href="${ctx.BASE}/size-guide/">سایزیاب با قد و وزن</a> · <a href="${ctx.BASE}/size-guide/#gift-finder">پیشنهادگر هوشمند کادو</a> · <a href="${ctx.BASE}/size/tshirt/">جدول سایز تیشرت مردانه</a> · <a href="${ctx.BASE}/size/pants/">جدول سایز شلوار اسلش مردانه</a> · <a href="${ctx.BASE}/big-size/">لباس سایز بزرگ مردانه</a> · <a href="${ctx.BASE}/big-size/tabriz/">لباس سایز بزرگ در تبریز</a> · <a href="${ctx.BASE}/tabriz-bazaar/">حجره بازار تبریز</a> · <a href="${ctx.BASE}/wholesale/">پخش عمده</a> · <a href="${ctx.BASE}/c/polo/collar/">تی‌شرت یقه‌دار مردانه</a> · <a href="${ctx.BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی یلدا و روز پدر</a></p>
</div></section>`,
    });
  }

  function weightPage(ctx, w) {
    const { BASE } = ctx;
    const { tops, pants, main, mainPant, topMatches, lowMatches, list } = weightProducts(ctx, w);
    const r = rowOf(main);
    const nextSz = nextTopOf(main);
    const ch = dimSpan(ctx, tops, TOP_CATS, "عرض سینه");
    const waistSpan = pants.length ? dimSpan(ctx, pants, LOW_CATS, "دور کمر") : null;
    const lightList = inAnySize(ctx, tops, LIGHT_TOP_CATS, main);
    const sweatList = inAnySize(ctx, tops, ["sweat"], main);
    const minAll = list.length ? Math.min(...list.map((p) => p.price)) : 0;
    const maxDisc = list.length ? Math.max(0, ...list.map(discPct)) : 0;
    const vidCount = list.filter((p) => p.video && p.video.url).length;
    const isBigWeight = w >= 90;
    const i = weightPages.indexOf(w), prev = weightPages[i - 1], next = weightPages[i + 1];
    const path = `/size/weight/${w}/`;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const items = [["/", "خانه"], ["/size/weight/", "سایز لباس بر اساس وزن"], [path, `وزن ${fa0(w)} کیلو`]];
    const spanText = (s) => (s[0] === s[1] ? fa0(s[0]) : `${fa0(s[0])} تا ${fa0(s[1])}`);
    const chText = ch ? spanText(ch) : r[3];
    const waistText = waistSpan ? spanText(waistSpan) : "";
    const topLabel = joinOr(tops);
    const pantLabel = joinOr(pants);
    const shareTxt = `سایز لباس مردانه برای وزن ${fa0(w)} کیلو در المارت (بالاتنه ${topLabel}${pants.length ? `، شلوار ${pantLabel}` : ""}${list.length ? `؛ ${fa(list.length)} مدل آماده ارسال از ${fa(minAll)} تومان` : ""}):`;
    const tgShare = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waShare = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;

    const lightMin = lightList.length ? Math.min(...lightList.map((p) => p.price)) : 0;
    const sweatMin = sweatList.length ? Math.min(...sweatList.map((p) => p.price)) : 0;
    const lowMin = lowMatches.length ? Math.min(...lowMatches.map((p) => p.price)) : 0;
    const pantLenVals = [...new Set(pants.map((z) => PANT_LEN[z]).filter(Boolean))];
    const pantLenText = pantLenVals.length > 1 ? `${fa0(Math.min(...pantLenVals))} تا ${fa0(Math.max(...pantLenVals))}` : fa0(pantLenVals[0] || 105);

    const qa = [
      [`سایز تیشرت برای وزن ${fa0(w)} کیلو چیست؟`, `در جدول المارت وزن ${fa0(w)} کیلو با سایز ${topLabel} جور است${tops.length > 1 ? `؛ چون روی مرز دو سایز هستید، ${main} راحت‌تر است` : ""}. عرض سینه تیشرت ${main} در جدول الگو حدود ${r[3]} سانتی‌متر و قد لباس حدود ${r[4]} سانتی‌متر است${!topMatches.length ? " (مدل‌های تیشرت و دورس سایز بزرگ فروشگاه تا {MAX:sweat} عرضه می‌شوند)" : ""}.`],
      ...(pants.length ? [[`سایز شلوار برای وزن ${fa0(w)} کیلو چیست؟`, `برای شلوار اسلش و راحتی، وزن ${fa0(w)} کیلو در گروه سایز ${pantLabel} با قد حدود ${pantLenText} سانتی‌متر قرار می‌گیرد${waistText ? ` و کشسانی کمر مدل‌های اندازه‌گیری‌شده بین ${waistText} سانتی‌متر است` : ""}. شلوارهای کمرکش و کتان کشی جای کمر را بهتر تنظیم می‌کنند.`]] : []),
      [`اگر ${fa0(w)} کیلو هستم و شکم دارم چه سایزی بگیرم؟`, nextSz
        ? `اگر شکم دارید یا لباس آزاد دوست دارید، یک سایز بالاتر (${nextSz}) را ببینید و عرض سینه آن را با لباسی که اندازه‌تان است مقایسه کنید؛ در پایین‌تنه نیز شلوار کمرکش فاق‌بلند فشار روی شکم را کم می‌کند.`
        : `در سایز ${main} که بزرگ‌ترین سایز جدول است، حتماً عرض سینه یا دور کمر یک لباس راحت خودتان را با متر اندازه بگیرید و با جدول سانتی‌متری صفحه محصول مقایسه کنید؛ شلوارها و شلوارک‌های کمرکش المارت تا {MAX:pants} آزادی بیشتری در ناحیه شکم می‌دهند.`],
    ];

    const bellyTipTop = nextSz ? `روی مرز یا شکم‌دار: <b>${nextSz}</b>` : "چک کردن عرض سینه و قد در صفحه مدل";
    const bellyTipSweat = nextSz ? `روی لباس دیگر / شکم‌دار: <b>${nextSz}</b>` : "انتخاب مدل آزاد و چک کردن عرض سینه";
    const bellyTipPant = pants.length ? `مدل‌های <a href="${BASE}/c/pants/katan/">کتان کشی</a> و کمرکش در <bdi dir="ltr"><b>${mainPant}</b></bdi>` : "—";

    const quickMatchRows = [
      `<tr><td style="text-align:start;font-weight:700">تیشرت، پولوشرت و پیراهن</td><td style="font-weight:800"><a href="${BASE}/size/${main.toLowerCase()}/">${sizeSpanHtml(topLabel)}</a></td><td>${bellyTipTop}</td><td class="num">سینه جدول ${r[3]} · قد ${r[4]} سانت${ch ? `<small class="tbl-sub">اندازه مدل‌ها: ${chText} سانت</small>` : ""}</td><td>${lightList.length ? `<a href="${BASE}/${isBigWeight ? "big-size/tshirt" : "c/tshirt"}/">${fa(lightList.length)} مدل از <span class="num">${fa(lightMin)}</span> تومان</a>` : `<a href="${BASE}/big-size/tshirt/">تیشرت سایز بزرگ تا {MAX:tshirt}</a>`}</td></tr>`,
      `<tr><td style="text-align:start;font-weight:700">هودی، دورس و بلوز</td><td style="font-weight:800"><a href="${BASE}/size/hoodie/">${sizeSpanHtml(topLabel)}</a></td><td>${bellyTipSweat}</td><td class="num">سینه جدول ${r[3]} · قد ${r[4]} سانت${ch ? `<small class="tbl-sub">برای لایه‌پوشی فضای بیشتر</small>` : ""}</td><td>${sweatList.length ? `<a href="${BASE}/${isBigWeight ? "big-size/sweatshirt" : "c/sweatshirt"}/">${fa(sweatList.length)} مدل از <span class="num">${fa(sweatMin)}</span> تومان</a>` : `<a href="${BASE}/big-size/sweatshirt/">دورس سایز بزرگ تا {MAX:sweat}</a>`}</td></tr>`,
      ...(pants.length ? [`<tr><td style="text-align:start;font-weight:700">شلوار اسلش، کتان و شلوارک</td><td style="font-weight:800"><a href="${BASE}/size/pants/">${sizeSpanHtml(pantLabel)}</a></td><td>${bellyTipPant}</td><td class="num">قد شلوار ~${pantLenText} سانت${waistText ? `<small class="tbl-sub">کشسانی کمر: ${waistText} سانت</small>` : ""}</td><td>${lowMatches.length ? `<a href="${BASE}/${isBigWeight ? "big-size/pants" : "c/pants"}/">${fa(lowMatches.length)} مدل از <span class="num">${fa(lowMin)}</span> تومان</a>` : `<a href="${BASE}/c/pants/">همه شلوارها</a>`}</td></tr>`] : []),
    ].join("");

    const pLink = (id, lbl) => {
      const pr = ctx.products.find((x) => x.id === id && x.inStock);
      return pr ? `<a href="${BASE}/p/${pr.id}/">${lbl}</a>` : null;
    };
    const extraPantLinks = [
      ...(pants.some((z) => ["L", "XL", "2XL"].includes(z)) ? [pLink(65848769, "شلوار اسلش کتان کشی جیب‌پشت زیپ‌دار")] : []),
      ...(pants.some((z) => ["2XL", "3XL"].includes(z)) ? [pLink(65848172, "شلوار اسلش کتان کشی راسته نایک")] : []),
      ...(pants.some((z) => ["4XL", "5XL", "6XL"].includes(z)) ? [pLink(54125344, "شلوار اسلش کتان کشی سایز بزرگ تا {MAX:pants}")] : []),
      ...(w >= 70 && w <= 105 ? [
        pLink(70924612, "شلوار راحتی خشتک‌دار دمپا آزاد طوسی"),
        pLink(70925545, "شلوار پیژامه‌ای پشمی نخی گرم"),
        pLink(65850316, "پیژامه تترون چهارخانه تولید المارت"),
      ] : []),
      ...(w >= 85 && w <= 130 ? [pLink(70923642, "زیرشلواری بافت کرکی زمستانی ۳ رنگ")] : []),
      ...(w <= 75 ? [
        pLink(58203944, "شلوار راحتی نخی نوجوان (زیر ۶۵ کیلو)"),
        pLink(58203280, "اسلش نیم‌بگ تمام‌پنبه نوجوان"),
        pLink(50020130, "اسلش کتان کشی پسرانه"),
        pLink(36616537, "اسلش کتان پسرانه ۸۰ و ۹۰"),
        pLink(64346408, "دورس حوله‌ای پسرانه داخل کرکی"),
      ] : []),
    ].filter(Boolean);
    const hubMap = new Map();
    const addHub = (href, lbl) => { if (!hubMap.has(href) && (!isHubRouteLive || isHubRouteLive(ctx, href))) hubMap.set(href, `<a href="${BASE}${href}">${lbl}</a>`); };
    if (w <= 75) {
      addHub("/size/l/", "راهنمای سایز L");
      addHub("/c/kids/slash/", "شلوار اسلش پسرانه زیر ۶۵ کیلو");
      addHub("/c/kids/under-1m/", "پوشاک پسرانه زیر ۱ میلیون");
      addHub("/c/tshirt/cotton/", "تیشرت نخ پنبه");
      addHub("/c/tshirt/jade/", "تیشرت سبز یشمی");
      addHub("/c/tshirt/white/", "تیشرت سفید");
      addHub("/c/tshirt/black/", "تیشرت مشکی");
      addHub("/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند");
      addHub("/c/pants/gray/", "شلوار طوسی");
      addHub("/size/shoes/41/", "کفش سایز ۴۱");
      addHub("/size/shoes/42/", "کفش سایز ۴۲");
    }
    if (w >= 75 && w <= 95) {
      if (w <= 80) addHub("/size/l/", "راهنمای سایز L");
      addHub("/c/polo/white/", "پولوشرت سفید");
      addHub("/c/polo/cream/", "پولوشرت کرمی");
      addHub("/c/polo/gray/", "پولوشرت طوسی");
      addHub("/c/polo/navy/", "پولوشرت سرمه‌ای");
      addHub("/c/polo/nescafe/", "پولوشرت نسکافه‌ای");
      addHub("/c/tshirt/cotton/", "تیشرت نخ پنبه");
      addHub("/c/tshirt/jade/", "تیشرت سبز یشمی");
      addHub("/c/tshirt/white/", "تیشرت سفید");
      addHub("/c/tshirt/black/", "تیشرت مشکی");
      addHub("/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند");
      addHub("/c/sweatshirt/green/", "دورس و هودی سبز");
      addHub("/c/sweatshirt/orange/", "دورس و هودی نارنجی");
      addHub("/c/sweatshirt/sky/", "دورس آبی هوایی");
      addHub("/c/pants/gray/", "شلوار طوسی");
      addHub("/c/pants/jade/", "شلوار یشمی");
      addHub("/c/pants/under-2m/", "شلوار زیر ۲ میلیون");
      addHub("/size/shoes/42/", "کفش سایز ۴۲");
      addHub("/size/shoes/43/", "کفش سایز ۴۳");
    }
    if (w >= 95 && w <= 115) {
      addHub("/c/shorts/", "شلوارک کتان سایز بزرگ");
      addHub("/c/polo/white/", "پولوشرت سفید");
      addHub("/c/polo/cream/", "پولوشرت کرمی");
      addHub("/c/polo/navy/", "پولوشرت سرمه‌ای");
      addHub("/c/polo/nescafe/", "پولوشرت نسکافه‌ای");
      addHub("/c/tshirt/cream/", "تیشرت کرمی");
      addHub("/c/pants/jade/", "شلوار یشمی");
      addHub("/c/pants/stem-green/", "شلوار سبز ساقه‌ای");
      addHub("/c/pants/under-2m/", "شلوار زیر ۲ میلیون");
      addHub("/tabriz-bazaar/", "حجره بازار تبریز");
      addHub("/size/shoes/44/", "کفش سایز ۴۴");
    }
    if (w >= 105 && w <= 130) {
      addHub("/c/shorts/", "شلوارک کتان سایز بزرگ");
      addHub("/c/tshirt/white/", "تیشرت سفید سایز بزرگ");
      addHub("/c/tshirt/black/", "تیشرت مشکی");
      addHub("/c/tshirt/cream/", "تیشرت کرمی");
      addHub("/c/pants/gray/", "شلوار طوسی");
      addHub("/tabriz-bazaar/", "حجره بازار تبریز");
      addHub("/wholesale/", "پخش عمده");
      addHub("/size/shoes/44/", "کفش سایز ۴۴");
      addHub("/size/shoes/45/", "کفش سایز ۴۵");
    }
    if (w >= 140) {
      addHub("/c/shorts/", "شلوارک کتان سایز بزرگ");
      addHub("/c/tshirt/black/", "تیشرت مشکی");
      addHub("/tabriz-bazaar/", "حجره بازار تبریز");
      addHub("/wholesale/", "پخش عمده");
      addHub("/size/shoes/45/", "کفش سایز ۴۵");
    }
    const extraHubLinks = [...hubMap.values()];

    const summaryLead = topMatches.length
      ? `برای وزن <b>${fa0(w)} کیلوگرم</b> سایز تیشرت، پولوشرت و هودی <b>${sizeSpanHtml(topLabel)}</b> (عرض سینه حدود <b class="num">${chText}</b> سانتی‌متر)${pants.length ? ` و سایز شلوار <b>${sizeSpanHtml(pantLabel)}</b> (قد حدود <b class="num">${pantLenText}</b> سانت)` : ""} مناسب است`
      : `برای وزن <b>${fa0(w)} کیلوگرم</b> الگوی جدول المارت سایز <b>${sizeSpanHtml(topLabel)}</b> (سینه <b class="num">${r[3]}</b> سانت) و برای پایین‌تنه <b>${sizeSpanHtml(pantLabel)}</b> است؛ در پایین‌تنه مدل‌های سایز بزرگ تا <bdi dir="ltr"><b>{MAX:pants}</b></bdi> و در بالاتنه تا <bdi dir="ltr"><b>{MAX:sweat}</b></bdi> عرضه می‌شوند`;

    const weightDimCell = (p) => {
      const targetSet = new Set(LOW_CATS.includes(p.cat) ? pants : tops);
      const m = measures(p);
      if (m) {
        const lz = liveSizes(p);
        const hit = m.rows.filter(([z]) => targetSet.has(z) && (!lz.length || lz.includes(z)));
        if (hit.length) {
          const cols = ["عرض سینه", "عرض شانه", "دور کمر", "عرض ران", "فاق", "قد"];
          const parts = cols
            .map((col) => {
              const nums = hit
                .flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || [])
                .map(Number)
                .filter(Number.isFinite);
              if (!nums.length) return "";
              const lo = Math.min(...nums), hi = Math.max(...nums);
              return `${col} ${lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`}`;
            })
            .filter(Boolean)
            .slice(0, 3);
          if (parts.length) return `<span class="num">${parts.join(" · ")} سانت</span>`;
        }
      }
      return pillarDimCell ? pillarDimCell(p) : "—";
    };

    const matchedSizesLabel = (p) => {
      const targetSet = new Set(LOW_CATS.includes(p.cat) ? pants : tops);
      const allLive = liveSizes(p);
      const matched = allLive.filter((z) => targetSet.has(z));
      const matchSzTxt = matched.length > 1 ? matched.join(" / ") : (matched[0] || "—");
      return { allLive, matched, matchSzTxt };
    };
    const copyWeightTplId = `copy-list-weight-${w}`;
    const copyWeightModels = list.slice(0, 8).map((p, idx) => {
      const dp = discountPct ? discountPct(p) : discPct(p);
      const lbl = short ? short(p) : p.title.split(" | ")[0];
      const { matched, matchSzTxt } = matchedSizesLabel(p);
      const szLbl = matched.length ? matchSzTxt : (compactLiveSizes ? compactLiveSizes(p) : "موجود");
      return `${fa(idx + 1)}) ${lbl} — سایز پیشنهادی ${szLbl} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    });
    if (list.length > 8) {
      copyWeightModels.push(`… و ${fa(list.length - 8)} مدل دیگر مناسب وزن ${fa0(w)} کیلو`);
    }
    const rawCopyWeightText = `⚖️ سایز پیشنهادی و مدل‌های آماده ارسال برای وزن ${fa0(w)} کیلوگرم — المارت (${STORE.bazaar}):\n\n• بالاتنه (تیشرت، پولوشرت، هودی و دورس): سایز ${topLabel} (عرض سینه حدود ${chText} سانت)${nextSz ? ` — شکم‌دار یا بین دو سایز: ${nextSz}` : ""}${pants.length ? `\n• شلوار اسلش، کتان و راحتی: سایز ${pantLabel} (قد حدود ${pantLenText} سانت${waistText ? ` · کمر کشسانی ${waistText} سانت` : ""})` : ""}${copyWeightModels.length ? `\n\nمدل‌های آماده ارسال هم‌سایز (${fa(list.length)} مدل از ${fa(minAll)} تومان):\n${copyWeightModels.join("\n")}` : ""}\n\nارسال روز اول کاری از بازار سرپوشیده تبریز و پیک تبریز\nمشاهده عکس، ابعاد سانتی‌متری و ویدیو: ${pageUrl}`;
    const copyWeightText = fillSizes ? fillSizes(ctx, rawCopyWeightText) : rawCopyWeightText;

    const compareModelsRows = list.map((p) => {
      const dp = discountPct ? discountPct(p) : discPct(p);
      const lbl = short ? short(p) : p.title.split(" | ")[0];
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${lbl}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const catMat = `${ctx.CATEGORIES[p.cat] ? ctx.CATEGORIES[p.cat].name : ""}${p.material ? ` · ${p.material}` : ""}`;
      const { allLive, matched, matchSzTxt } = matchedSizesLabel(p);
      const fullSzTxt = compactLiveSizes ? compactLiveSizes(p) : allLive.join("، ");
      const hasMoreSz = allLive.length > matched.length;
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(lbl)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(catMat)}</td><td style="font-weight:800">${sizeSpanHtml(esc(matchSzTxt))}${hasMoreSz ? `<small class="tbl-sub">کل سایزها: ${sizeSpanHtml(esc(fullSzTxt))}</small>` : ""}</td><td style="white-space:normal">${weightDimCell(p)}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");

    return layout(ctx, {
      path,
      title: w === 90
        ? `وزن ۹۰ کیلو چه سایزی است؟ تیشرت ${main}${pants.length ? ` و شلوار ${mainPant}` : ""}`
        : `سایز لباس وزن ${w} کیلو | تیشرت ${main}${pants.length ? ` و شلوار ${mainPant}` : ""} | المارت`,
      desc: w === 90
        ? `وزن ۹۰ کیلو چه سایزی است؟ تیشرت و هودی ${topLabel} (سینه ${chText} سانت)${pants.length ? ` و شلوار ${pantLabel}` : ""}.${list.length ? ` ${fa(list.length)} مدل آماده ارسال از ${fa(minAll)} تومان.` : ""}`
        : `برای وزن ${fa0(w)} کیلو سایز تیشرت و هودی ${topLabel}${pants.length ? ` و شلوار ${pantLabel}` : ""} مناسب است؛ اندازه سانتی‌متری${list.length ? ` و ${fa(list.length)} مدل آماده ارسال از ${fa(minAll)} تومان` : ""}.`,
      schema: [crumbSchema(ctx, items), faqSchema(qa), ...(list.length ? [itemList(ctx, list, { name: `مدل‌های مناسب وزن ${fa0(w)} کیلوگرم`, path })] : [])],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>سایز لباس مردانه برای وزن ${fa0(w)} کیلو</h1><p class="phead-meta">سایز پیشنهادی: <bdi dir="ltr">${main}</bdi>${list.length ? ` · ${fa(list.length)} مدل آماده ارسال` : ""}</p>${weightStrip(ctx, w)}</header>
${list.length ? `<section class="sec-sm" id="weight-products" style="padding-top:10px"><div class="wrap"><div class="grid">${list.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>` : ""}
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع">
  <div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>انتخاب سایز و مدل‌های موجود برای وزن ${fa0(w)} کیلوگرم</span></div>
  <p>${summaryLead}. ${list.length ? `هم‌اکنون <b>${fa(list.length)} مدل آماده ارسال</b> متناسب با این وزن از <b class="num">${fa(minAll)}</b> تومان${maxDisc ? ` (با تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` و <b>${fa(vidCount)} ویدیوی واقعی</b> حجره` : ""} آماده سفارش است.` : ""}</p>
  <div class="qans-pills">${list.length ? `<a class="qans-pill" href="#weight-products">دیدن ${fa(list.length)} مدل مناسب این وزن ↓</a><a class="qans-pill" href="#weight-models-compare">جدول مقایسه ابعاد و ویدیو (${fa(list.length)} مدل) ↓</a>` : ""}<a class="qans-pill" href="#weight-match-table">جدول تطبیق بالاتنه و شلوار ↓</a><a class="qans-pill" href="${BASE}/size-guide/#gift-finder">پیشنهادگر هوشمند کادو</a>${list.length ? `<button type="button" class="qans-pill" data-copy-tpl="${copyWeightTplId}">کپی سایز پیشنهادی و فهرست مدل‌ها برای تلگرام و روبیکا</button>` : ""}<a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div>
</div>${list.length ? `<template id="${copyWeightTplId}">${esc(copyWeightText)}</template>` : ""}</div></section>
<section class="sec-sm" id="weight-match-table"><div class="wrap prose" style="max-width:860px">
<h2>جدول تطبیق سریع بالاتنه و شلوار برای وزن ${fa0(w)} کیلوگرم</h2>
<div class="tbl-scroll"><table><thead><tr><th>نوع لباس</th><th>سایز مناسب ${fa0(w)} کیلو</th><th>شکم‌دار / بین دو سایز</th><th>اندازه سانتی‌متری</th><th>موجودی و شروع قیمت</th></tr></thead><tbody>${quickMatchRows}</tbody></table></div>
<h3>جزئیات جدول قد و سینه در سایز ${topLabel}</h3>
<div class="tbl-scroll"><table><thead><tr><th>سایز</th><th>وزن (کیلوگرم)</th><th>قد شما (سانتی‌متر)</th><th>عرض سینه تیشرت</th><th>قد تیشرت</th></tr></thead><tbody>${tops.map((z) => { const q = rowOf(z); return `<tr><td style="direction:ltr;font-weight:800"><a href="${BASE}/size/${z.toLowerCase()}/">${z}</a></td><td>${q[2]}</td><td>${q[1]}</td><td>${q[3]}</td><td>${q[4]}</td></tr>`; }).join("")}</tbody></table></div>
<p>قد معمول سایز ${main} در جدول ما ${r[1]} سانتی‌متر است؛ اگر قدبلندتر هستید یا بین دو وزن قرار دارید، جدول سانتی‌متری اختصاصی زیر دکمه سایز را در صفحه همان مدل چک کنید.${ch ? ` عرض سینه اندازه‌گیری‌شده در مدل‌های موجود المارت ${chText} سانتی‌متر است (لباس صاف روی میز).` : ""}</p>
</div></section>
${compareModelsRows ? `<section class="sec-sm" id="weight-models-compare"><div class="wrap prose pillar-compare"><h2>جدول مقایسه ابعاد سانتی‌متری، تخفیف و ویدیوی مدل‌های مناسب وزن ${fa0(w)} کیلوگرم</h2><div class="tbl-scroll"><table><thead><tr><th>مدل مناسب ${fa0(w)} کیلو</th><th>دسته و جنس پارچه</th><th>سایز پیشنهادی</th><th>ابعاد ثبت‌شده / الگو</th><th>تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${compareModelsRows}</tbody></table></div><p class="note-sm">اعداد بدون برچسب «طبق سایزیاب» اندازه واقعی ثبت‌شده همان مدل روی میز در سایز مناسب وزن <b class="num">${fa0(w)}</b> کیلوگرم هستند.</p></div></section>` : ""}
<section class="sec-sm bg-cream"><div class="wrap prose" style="max-width:860px">
<h2>سوالات پرتکرار سایز برای وزن ${fa0(w)} کیلو</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
<p class="note-sm">${prev ? `وزن کمتر: ${wLink(ctx, prev)} · ` : ""}${next ? `وزن بیشتر: ${wLink(ctx, next)} · ` : ""}<a href="${BASE}/size/weight/">جدول کامل وزن و سایز</a> · <a href="${BASE}/size/${main.toLowerCase()}/">سایز ${main} چند کیلو است؟</a> · <a href="${BASE}/size-guide/">سایزیاب با قد و وزن</a> · <a href="${BASE}/c/polo/collar/">تی‌شرت یقه‌دار مردانه</a>${isBigWeight ? ` · <a href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a> · <a href="${BASE}/big-size/tabriz/">لباس سایز بزرگ در تبریز</a>` : ""}${extraPantLinks.length ? ` · ${extraPantLinks.join(" · ")}` : ""}${extraHubLinks.length ? ` · ${extraHubLinks.join(" · ")}` : ""}</p>
</div></section>`,
    });
  }

  function bigTabriz(ctx) {
    const { BASE, CATEGORIES } = ctx;
    const BIG = ["3XL", "4XL", "5XL", "6XL"];
    const list = ctx.products.filter((p) => p.inStock && liveSizes(p).some((z) => BIG.includes(z))).sort(rank);
    const cats = Object.entries(CATEGORIES).filter(([k]) => list.some((p) => p.cat === k));
    const path = "/big-size/tabriz/";
    const items = [["/", "خانه"], ["/big-size/", "لباس سایز بزرگ مردانه"], [path, "لباس سایز بزرگ مردانه در تبریز"]];
    const min = Math.min(...list.map((p) => p.price));
    const max = Math.max(...list.map((p) => p.price));
    const topBig = BIG.filter((z) => list.some((p) => liveSizes(p).includes(z))).slice(-1)[0] || "6XL";
    const chestSpan = dimSpan(ctx, BIG, TOP_CATS, "عرض سینه");
    const waistSpan = dimSpan(ctx, BIG, LOW_CATS, "دور کمر");
    const maxDisc = Math.max(0, ...list.map(discPct));
    const vidCount = list.filter((p) => p.video && p.video.url).length;
    const fmtCm = (sp) => (sp ? (sp[0] === sp[1] ? fa0(sp[0]) : `${fa0(sp[0])} تا ${fa0(sp[1])}`) : "");
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `لباس سایز بزرگ مردانه در تبریز — المارت (${fa(list.length)} مدل 3XL تا ${topBig} از ${fa(min)} تومان با ارسال سراسری و پیک تبریز):`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const catTableRows = cats.map(([k, c]) => {
      const cl = list.filter((p) => p.cat === k);
      const cSizes = BIG.filter((z) => cl.some((p) => liveSizes(p).includes(z)));
      const cSzTxt = cSizes.length > 1 ? `${cSizes[0]} تا ${cSizes[cSizes.length - 1]}` : (cSizes[0] || "3XL");
      const cMin = Math.min(...cl.map((p) => p.price));
      const cDest = ["pants", "sweat"].includes(k) ? `${BASE}/big-size/${c.slug}/` : `${BASE}/c/${c.slug}/`;
      const cDim = LOW_CATS.includes(k)
        ? (() => {
            const sp = dimSpan(ctx, BIG, [k], "دور کمر") || dimSpan(ctx, BIG, [k], "عرض ران");
            return sp ? `کمر/ران ${fmtCm(sp)} سانت` : (k === "pants" ? "قد ۱۱۰ سانت" : "بر اساس جدول سایز");
          })()
        : (() => {
            const sp = dimSpan(ctx, BIG, [k], "عرض سینه");
            return sp ? `عرض سینه ${fmtCm(sp)} سانت` : "عرض سینه ۵۹ تا ۶۸ سانت";
          })();
      return `<tr><td style="text-align:start"><a href="${cDest}">${esc(c.name)} سایز بزرگ</a></td><td class="num">${fa(cl.length)} مدل</td><td style="font-weight:700">${sizeSpanHtml(cSzTxt)}</td><td class="num">${cDim}</td><td>از <b class="num">${fa(cMin)}</b> تومان</td></tr>`;
    }).join("");
    const maxBigRank = (p) => Math.max(-1, ...liveSizes(p).map((z) => BIG.indexOf(z)));
    const compareList = [...list].sort(
      (a, b) =>
        (b.salesWeek || 0) - (a.salesWeek || 0) ||
        discPct(b) - discPct(a) ||
        maxBigRank(b) - maxBigRank(a) ||
        (b.sales || 0) - (a.sales || 0) ||
        (Boolean(b.video && b.video.url) - Boolean(a.video && a.video.url)) ||
        a.price - b.price
    );
    const tabrizBigDimCell = (p) => {
      const m = measures(p);
      const pBig = BIG.filter((z) => liveSizes(p).includes(z));
      if (m) {
        const hit = pBig.length ? m.rows.filter(([z]) => pBig.includes(z)) : m.rows;
        const rowsUsed = hit.length ? hit : m.rows;
        const colSpanText = (col) => {
          const nums = rowsUsed
            .flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || [])
            .map(Number)
            .filter(Number.isFinite);
          if (!nums.length) return "";
          const lo = Math.min(...nums), hi = Math.max(...nums);
          return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
        };
        const chest = colSpanText("عرض سینه");
        const waist = colSpanText("دور کمر");
        const thigh = colSpanText("عرض ران");
        const rise = colSpanText("فاق");
        const len = colSpanText("قد");
        const parts = [
          chest ? `سینه ${chest}` : "",
          waist ? `کمر ${waist}` : "",
          !waist && thigh ? `ران ${thigh}` : "",
          rise ? `فاق ${rise}` : "",
          len ? `قد ${len}` : "",
        ].filter(Boolean);
        if (parts.length) return `<span class="num">${parts.slice(0, 3).join(" · ")} سانت</span>`;
      }
      return pillarDimCell ? pillarDimCell(p) : "—";
    };
    const modelCompareRows = compareList.map((p) => {
      const dp = discountPct ? discountPct(p) : discPct(p);
      const allLive = liveSizes(p);
      const pBig = BIG.filter((z) => allLive.includes(z));
      const pBigTxt = pBig.length > 2 ? `${pBig[0]} تا ${pBig[pBig.length - 1]}` : pBig.join(" و ");
      const fullSzTxt = compactLiveSizes ? compactLiveSizes(p) : allLive.join("، ");
      const hasSmaller = allLive.length > pBig.length;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${pTitle}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const catMat = `${CATEGORIES[p.cat] ? CATEGORIES[p.cat].name : ""}${p.material ? ` · ${p.material}` : ""}`;
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(catMat)}</td><td style="font-weight:800">${sizeSpanHtml(esc(pBigTxt || "3XL"))}${hasSmaller ? `<small class="tbl-sub">کل سایزها: ${sizeSpanHtml(esc(fullSzTxt))}</small>` : ""}</td><td style="white-space:normal">${tabrizBigDimCell(p)}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");
    const qa = [
      ["فروشگاه لباس سایز بزرگ مردانه در تبریز کجاست؟", `غرفه المارت در ${esc(STORE.address)} است. می‌توانید حضوری بیایید و لباس را امتحان کنید یا از همین سایت سفارش دهید.`],
      ["لباس سایز بزرگ مردانه تا چه سایزی دارید؟", "تیشرت تا {MAX:tshirt}، شلوار تا {MAX:pants} و هودی و دورس تا {MAX:sweat}؛ سایزهای موجود هر مدل روی کارت همان مدل آمده است."],
      ["در تبریز پیک دارید؟", "بله؛ برای سفارش داخل شهر تبریز پیک موتوری داریم. مدل و سایز را تلفنی یا پیامکی بگویید تا هماهنگ شود."],
    ];
    const tabrizTitleOpts = [
      `لباس سایز بزرگ مردانه تبریز | تا {MAX} از ${fa(min)} تومان | المارت`,
      `لباس سایز بزرگ مردانه در تبریز | ${fa(list.length)} مدل تا {MAX} | المارت`,
      `لباس سایز بزرگ مردانه در تبریز | المارت`,
    ];
    const tabrizTitle = tabrizTitleOpts.find((t) => t.replace(/\{MAX\}/g, topBig).length <= 62) || tabrizTitleOpts[tabrizTitleOpts.length - 1];
    const copyTplId = "copy-list-big-tabriz";
    const copyTabrizLines = compareList.slice(0, 10).map((p, idx) => {
      const dp = discountPct ? discountPct(p) : discPct(p);
      const allLive = liveSizes(p);
      const pBig = BIG.filter((z) => allLive.includes(z));
      const pBigTxt = pBig.length > 2 ? `${pBig[0]} تا ${pBig[pBig.length - 1]}` : pBig.join(" و ");
      const dimPlain = tabrizBigDimCell(p).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      const dimPart = dimPlain && dimPlain !== "—" ? ` · ${dimPlain}` : "";
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      return `${fa(idx + 1)}) ${pTitle} (سایز ${pBigTxt || "3XL"}${dimPart}) — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    });
    if (compareList.length > 10) {
      copyTabrizLines.push(`… و ${fa(compareList.length - 10)} مدل دیگر در صفحه لباس سایز بزرگ تبریز`);
    }
    const rawCopyTabrizText = `📍 فهرست لباس سایز بزرگ مردانه المارت در تبریز (${fa(list.length)} مدل 3XL تا {MAX} · از ${fa(min)} تومان):\nنشانی حجره: ${STORE.address}\nپیک موتوری فوری تبریز و ارسال روز اول کاری به سراسر ایران\n\n${copyTabrizLines.join("\n")}\n\nمشاهده همه ${fa(list.length)} مدل: ${pageUrl}`;
    const copyBigTabrizText = fillSizes ? fillSizes(ctx, rawCopyTabrizText) : rawCopyTabrizText;
    return layout(ctx, {
      path,
      title: tabrizTitle,
      desc: `لباس سایز بزرگ مردانه در تبریز از بازار سرپوشیده: ${fa(list.length)} مدل تیشرت، شلوار اسلش و هودی 3XL تا {MAX} از ${fa(min)} تومان؛ خرید حضوری و ارسال سراسری.`,
      schema: [crumbSchema(ctx, items), faqSchema(qa), itemList(ctx, list, { name: "لباس سایز بزرگ مردانه در تبریز", path })],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>لباس سایز بزرگ مردانه در تبریز</h1><p class="phead-meta">${fa(list.length)} مدل <bdi dir="ltr">3XL</bdi> تا <bdi dir="ltr">{MAX}</bdi> · از <b class="num">${fa(min)}</b> تومان</p></header>
<section class="sec-sm" style="padding-top:10px"><div class="wrap"><div class="grid">${list.slice(0, 12).map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خرید حضوری در بازار سرپوشیده تبریز و ارسال سراسری سایز 3XL تا {MAX}</span></div><p>فروشگاه المارت با <b>${fa(STORE.years)} سال سابقه</b> در <b>${esc(STORE.address)}</b> هم‌اکنون <b>${fa(list.length)} مدل</b> لباس سایز بزرگ مردانه (3XL تا {MAX}، مناسب وزن ۹۵ تا ۱۵۰ کیلوگرم${chestSpan ? `؛ عرض سینه بالاتنه <b class="num">${fmtCm(chestSpan)}</b> سانت` : ""}${waistSpan ? ` و کمر کشسانی شلوار <b class="num">${fmtCm(waistSpan)}</b> سانت` : ""}) را از <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b>` : ""} با امکان پرو حضوری در ساعات کاری بازار، پیک موتوری تبریز و ارسال روز اول کاری به کل ایران عرضه می‌کند.</p><div class="qans-pills"><a class="qans-pill" href="#tabriz-models-compare">مقایسه ${fa(list.length)} مدل سایز بزرگ و ویدیو ↓</a><a class="qans-pill" href="#tabriz-big-table">جدول دسته‌های سایز بزرگ ↓</a><a class="qans-pill" href="${BASE}/tabriz-bazaar/">آدرس و خرید از حجره تبریز</a><a class="qans-pill" href="${BASE}/size/weight/">تطبیق سایز با وزن</a><a class="qans-pill" href="${BASE}/c/shoes/black/">کفش اسپرت مشکی</a><a class="qans-pill" href="${BASE}/c/shoes/white/">کفش اسپرت سفید</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی فهرست سایز بزرگ تبریز برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="${copyTplId}">${esc(copyBigTabrizText)}</template></div></section>
<section class="sec-sm" id="tabriz-models-compare"><div class="wrap prose pillar-compare">
<h2>جدول مقایسه مدل‌های سایز بزرگ (3XL تا {MAX}) آماده تحویل حضوری تبریز و ارسال فوری</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل آماده تحویل و ارسال</th><th>دسته و جنس پارچه</th><th>سایز بزرگ موجود</th><th>اندازه سایز بزرگ (سانت)</th><th>تخفیف و سود شما</th><th>قیمت روز</th></tr></thead><tbody>${modelCompareRows}</tbody></table></div>
<p class="note-sm">تمام ${fa(list.length)} مدل بالا هم‌اکنون در <a href="${BASE}/tabriz-bazaar/">حجره المارت در بازار سرپوشیده تبریز</a> (${esc(STORE.address)}) برای پرو حضوری در ساعات کاری بازار، ارسال با پیک موتوری داخل تبریز و ارسال پستی روز اول کاری به سراسر ایران موجود هستند.</p>
</div></section>
<section class="sec-sm" id="tabriz-big-table"><div class="wrap prose" style="max-width:760px">
<h2>مقایسه دسته‌های سایز بزرگ موجود در تبریز</h2>
<div class="tbl-scroll"><table><thead><tr><th>دسته سایز بزرگ</th><th>تعداد مدل</th><th>بازه سایز</th><th>تطبیق اندازه (سانت)</th><th>شروع قیمت روز</th></tr></thead><tbody>${catTableRows}</tbody></table></div>
<h2>خرید حضوری در بازار تبریز</h2><p>نشانی غرفه: ${esc(STORE.address)}. اگر در تبریز هستید، در ساعات کاری بازار بیایید و سایز را امتحان کنید؛ برای سفارش داخل شهر پیک موتوری هم داریم. تماس: ${STORE.phones.map((p) => `<a href="tel:${p}" class="num">${fa0(p)}</a>`).join(" · ")}. جزئیات کامل در <a href="${BASE}/tabriz-bazaar/">راهنمای حجره بازار سرپوشیده تبریز، جدول ساعات پاسخ‌گویی و شرایط پیک موتوری و پست</a>، <a href="${BASE}/contact/">صفحه تماس و مسیریابی</a> و <a href="${BASE}/wholesale/">پخش عمده بازار تبریز</a> آمده است.</p>
<h2>سایز بزرگ در هر دسته</h2><p>${cats.map(([k, c]) => `<a href="${BASE}/c/${c.slug}/">${c.name}</a> (${fa(list.filter((p) => p.cat === k).length)} مدل)`).join(" · ")}</p>
<h2>سوالات</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
<p>بیشتر: <a href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a> · <a href="${BASE}/size/weight/">سایز لباس بر اساس وزن</a> · <a href="${BASE}/tabriz-bazaar/">فروشگاه لباس مردانه در تبریز</a> · <a href="${BASE}/contact/">مسیریابی و تماس با حجره</a></p>
</div></section>`,
    });
  }

  return { weightPages, weightProducts, weightHub, weightPage, bigTabriz };
};
