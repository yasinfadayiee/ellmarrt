// Search landing pages built only from the site's own data:
//   /size/<s>/        «سایز 4XL چند کیلو است؟» — the size-guide table + real measurements of our models in that size
//   /big-size/<cat>/  «تیشرت سایز بزرگ مردانه» — in-stock products of one category that have 3XL or larger
// Nothing here is typed by hand per page: weights/heights come from SIZE_ROWS (same table as /size-guide/),
// measurements from measures() (the seller's own chart), products and prices from the live catalogue.
const { measures } = require("./measures");
const { priceBreakdown, WHOLESALE_MIN_QTY } = require("./pricing");

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, sizer, SIZE_ROWS, STORE, fa, fa0, guideLinksFor, discountPct, esc, hasOffers, I, short, fillSizes, compactLiveSizes, pillarDimCell, sizeReviewsSection, isHubRouteLive, sizeSpanHtml }) => {
  const SHOE_WIDTH_CM = { "41": "9.75", "42": "10.10", "43": "10.25", "44": "10.45", "45": "10.65" };
  const ORDER = SIZE_ROWS.map((r) => r[0]);
  const ALIAS = { L: ["لارج"], XL: ["ایکس لارج"], "2XL": ["XXL", "دو ایکس لارج"], "3XL": ["XXXL", "سه ایکس لارج"], "4XL": ["XXXXL", "چهار ایکس لارج"], "5XL": ["XXXXXL", "پنج ایکس لارج"], "6XL": ["XXXXXXL", "شش ایکس لارج"] };
  // same groups as the pants table on /size-guide/
  const PANTS = { L: ["۶۵ تا ۸۵", "۱۰۰"], XL: ["۶۵ تا ۸۵", "۱۰۰"], "2XL": ["۸۵ تا ۹۵", "۱۰۵"], "3XL": ["۹۰ تا ۱۰۵", "۱۱۰"], "4XL": ["۱۰۵ تا ۱۲۰", "۱۱۰"], "5XL": ["۱۲۰ به بالا", "۱۱۰"], "6XL": ["۱۲۰ به بالا", "۱۱۰"] };
  const slug = (s) => s.toLowerCase();
  const range = (s) => s.replace("–", " تا ").replace("+", " به بالا");
  const rank = (a, b) => (b.sales || 0) - (a.sales || 0) || a.price - b.price;
  const BIG = ["3XL", "4XL", "5XL", "6XL"];

  const inSize = (ctx, s) => ctx.products.filter((p) => p.inStock && liveSizes(p).includes(s)).sort(rank);
  // real per-model numbers for one size: [{p, v}] where v = measures row
  const realRows = (list, s) => list.map((p) => { const m = measures(p); const r = m && m.rows.find(([z]) => z === s); return r ? { p, v: r[1] } : null; }).filter(Boolean);
  const span = (rows, k) => { const n = rows.map((r) => parseFloat(r.v[k])).filter((x) => !isNaN(x)); return n.length >= 2 ? [Math.min(...n), Math.max(...n)] : null; };
  const realTable = (ctx, rows, cols) => `<div class="msr-t"><table><thead><tr><th>مدل</th>${cols.map((k) => `<th>${k}</th>`).join("")}</tr></thead><tbody>${rows.map(({ p, v }) => `<tr><td style="text-align:start;white-space:normal"><a href="${ctx.BASE}/p/${p.id}/">${p.title}</a></td>${cols.map((k) => `<td class="num">${v[k] ? fa0(v[k]) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const pickCols = (rows) => ["عرض سینه", "قد", "قد آستین", "دور کمر"].filter((k) => rows.filter((r) => r.v[k]).length >= 1);

  const sizePages = ORDER;

  function sizePage(ctx, s) {
    const { BASE } = ctx;
    const i = ORDER.indexOf(s), [, h, w, chest, len] = SIZE_ROWS[i];
    const prev = ORDER[i - 1], next = ORDER[i + 1];
    const list = inSize(ctx, s);
    const real = realRows(list, s);
    const LOW = ["pants", "shorts", "kids"];
    const tops = real.filter((r) => !LOW.includes(r.p.cat)), lows = real.filter((r) => LOW.includes(r.p.cat));
    const ch = span(tops, "عرض سینه");
    const alias = ALIAS[s] || [];
    const path = `/size/${slug(s)}/`;
    const items = [["/", "خانه"], ["/size-guide/", "سایزیاب و جدول سایز"], [path, `سایز ${s}`]];
    const qa = [
      [`سایز ${s} چند کیلو است؟`, `در جدول سایز المارت، ${s} برای وزن حدود ${range(w)} کیلوگرم است. اگر شکم یا سرشانه پهن‌تری دارید یا لباس آزاد دوست دارید، یک سایز بالاتر را هم ببینید.`],
      [`سایز ${s} برای چه قدی مناسب است؟`, `برای قد حدود ${range(h)} سانتی‌متر. اگر قدتان ۱۸۸ سانتی‌متر یا بیشتر است، قد لباس و شلوار را در صفحه همان مدل نگاه کنید یا یک سایز بزرگ‌تر بگیرید.`],
      ...(next ? [[`سایز ${s} بزرگ‌تر است یا ${next}؟`, `${next} یک سایز بزرگ‌تر از ${s} است. ${s} برای وزن ${range(w)} و ${next} برای وزن ${range(SIZE_ROWS[i + 1][2])} کیلوگرم است. عرض سینه تیشرت در جدول ما از حدود ${chest} به ${SIZE_ROWS[i + 1][3]} سانتی‌متر می‌رسد.`]] : []),
      [`شلوار سایز ${s} برای چه وزنی است؟`, `شلوار اسلش و راحتی سایز ${s} برای وزن ${PANTS[s][0]} کیلوگرم است و قد آن حدود ${PANTS[s][1]} سانتی‌متر است.`],
      ...(alias.length ? [[`${s} همان ${alias[0]} است؟`, `بله. ${s}${alias[1] ? ` یا «${alias[1]}»` : ""} همان ${alias[0]} است؛ فروشگاه‌ها هر دو شکل را می‌نویسند.`]] : []),
    ];
    const WEIGHT_MAP = {
      L: [70, 75, 80],
      XL: [70, 75, 80, 85],
      "2XL": [80, 85, 90, 95, 100],
      "3XL": [90, 95, 100, 105, 115],
      "4XL": [100, 105, 110, 115, 125],
      "5XL": [105, 115, 120, 125, 130, 140],
      "6XL": [125, 140, 150],
    };
    const wLinks = (WEIGHT_MAP[s] || []).map((kg) => `<a class="link" href="${BASE}/size/weight/${kg}/">وزن ${fa0(kg)} کیلو</a>`).join(" · ");
    const minP = list.length ? Math.min(...list.map((p) => p.price)) : 0;
    const discItems = list.filter((p) => discountPct && discountPct(p) > 0);
    const maxDisc = discItems.length ? Math.max(...discItems.map(discountPct)) : 0;
    const vidCount = list.filter((p) => p.video && p.video.url).length;
    const chTxt = ch ? (ch[0] === ch[1] ? fa0(ch[0]) : `${fa0(ch[0])} تا ${fa0(ch[1])}`) : chest;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `راهنمای سایز ${s} مردانه المارت (وزن ${range(w)} کیلو، قد ${range(h)} سانت · ${fa(list.length)} مدل آماده ارسال${minP ? ` از ${fa(minP)} تومان` : ""}):`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const HUB_BY_SIZE = {
      L: [["/c/tshirt/jade/", "تیشرت سبز یشمی"], ["/c/tshirt/cotton/", "تیشرت نخ پنبه"], ["/c/tshirt/white/", "تیشرت سفید"], ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"], ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"], ["/c/sweatshirt/navy/", "دورس و هودی سرمه‌ای"], ["/c/kids/slash/", "اسلش نوجوان ریزنقش"], ["/c/kids/under-1m/", "پسرانه زیر ۱ میلیون"], ["/price/under-1m/", "پوشاک زیر ۱ میلیون"], ...(shoeChart(ctx) ? [["/size/shoes/41/", "کفش سایز ۴۱ (۲۵٫۵ سانت)"], ["/size/shoes/42/", "کفش سایز ۴۲"]] : [])],
      XL: [["/c/polo/english-collar/", "تیشرت یقه انگلیسی"], ["/c/polo/gray/", "پولوشرت طوسی"], ["/c/tshirt/cotton/", "تیشرت نخ پنبه"], ["/c/tshirt/jade/", "تیشرت سبز یشمی"], ["/c/tshirt/white/", "تیشرت سفید"], ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"], ["/c/sweatshirt/green/", "دورس و هودی سبز"], ["/c/sweatshirt/orange/", "دورس و هودی نارنجی"], ["/c/sweatshirt/sky/", "دورس آبی هوایی"], ["/c/sweatshirt/set/", "ست بلوز و شلوار"], ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"], ["/c/sweatshirt/navy/", "دورس و هودی سرمه‌ای"], ["/c/tshirt/black/", "تیشرت مشکی"], ["/c/pants/gray/", "شلوار طوسی"], ["/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون"], ...(shoeChart(ctx) ? [["/size/shoes/42/", "کفش سایز ۴۲"], ["/size/shoes/43/", "کفش سایز ۴۳ (۲۷٫۵ سانت)"]] : [])],
      "2XL": [["/c/polo/english-collar/", "تیشرت یقه انگلیسی"], ["/c/polo/cream/", "پولوشرت کرمی"], ["/c/polo/gray/", "پولوشرت طوسی"], ["/c/tshirt/cotton/", "تیشرت نخ پنبه"], ["/c/tshirt/jade/", "تیشرت سبز یشمی"], ["/c/tshirt/white/", "تیشرت سفید"], ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"], ["/c/sweatshirt/green/", "دورس و هودی سبز"], ["/c/sweatshirt/orange/", "دورس و هودی نارنجی"], ["/c/sweatshirt/sky/", "دورس آبی هوایی"], ["/c/sweatshirt/set/", "ست بلوز و شلوار"], ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"], ["/c/sweatshirt/navy/", "دورس و هودی سرمه‌ای"], ["/c/pants/under-2m/", "شلوار زیر ۲ میلیون"], ["/price/under-1500k/", "پوشاک زیر ۱٫۵ میلیون"], ...(shoeChart(ctx) ? [["/size/shoes/", "جدول سایز کفش ۴۱ تا ۴۵"]] : [])],
      "3XL": [["/big-size/tabriz/", "سایز بزرگ در تبریز"], ["/c/shorts/", "شلوارک کتان سایز بزرگ"], ["/c/polo/gray/", "پولوشرت طوسی"], ["/c/tshirt/cotton/", "تیشرت نخ پنبه"], ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"], ["/c/sweatshirt/green/", "دورس و هودی سبز"], ["/c/sweatshirt/orange/", "دورس و هودی نارنجی"], ["/c/sweatshirt/sky/", "دورس آبی هوایی"], ["/c/sweatshirt/set/", "ست بلوز و شلوار"], ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"], ["/c/sweatshirt/navy/", "دورس و هودی سرمه‌ای"], ["/c/pants/jade/", "شلوار یشمی"], ["/c/pants/navy/", "شلوار سرمه‌ای"], ["/c/pants/under-2m/", "شلوار زیر ۲ میلیون"], ["/wholesale/", "پخش عمده المارت"]],
      "4XL": [["/c/tshirt/white/", "تیشرت سفید 4XL"], ["/c/tshirt/cotton/", "تیشرت نخ پنبه"], ["/c/tshirt/jade/", "تیشرت سبز یشمی"], ["/c/shorts/", "شلوارک کتان سایز بزرگ"], ["/c/sweatshirt/navy/", "دورس و هودی سرمه‌ای"], ["/c/pants/stem-green/", "شلوار سبز ساقه‌ای"], ["/c/tshirt/black/", "تیشرت مشکی"], ["/price/under-2m/", "پوشاک زیر ۲ میلیون"], ["/wholesale/", "پخش عمده المارت"]],
      "5XL": [["/c/tshirt/white/", "تیشرت سفید سایز بزرگ"], ["/c/shorts/", "شلوارک کتان سایز بزرگ"], ["/c/pants/gray/", "شلوار طوسی"], ["/c/polo/black/", "پولوشرت مشکی"], ["/wholesale/", "پخش عمده المارت"]],
      "6XL": [["/big-size/pants/", "شلوار سایز بزرگ تا {MAX:pants}"], ["/c/shorts/", "شلوارک کتان سایز بزرگ"], ["/c/pants/under-1m/", "شلوار زیر ۱ میلیون"], ["/tabriz-bazaar/", "حجره بازار تبریز"], ["/wholesale/", "پخش عمده المارت"]],
    };
    const extraHubPills = (HUB_BY_SIZE[s] || [])
      .filter(([href]) => !isHubRouteLive || isHubRouteLive(ctx, href))
      .map(([href, lbl]) => `<a class="qans-pill" href="${BASE}${href}">${lbl}</a>`)
      .join("");
    const EXTRA_PRODS_BY_SIZE = {
      L: [[70924612, "شلوار راحتی خشتک‌دار طوسی (قد ۱۰۰، کمر ۳۴ تا ۵۸)"], [70925545, "شلوار پیژامه‌ای پشمی نخی گرم (قد ۱۰۵)"], [69808106, "شلوار گرم داخل کرکی (فری‌سایز تا ۵۲ سانت)"], [68137613, "بلوز بافت یقه اسکی (قد ۶۵ تا ۷۵ سانت)"], [65848769, "اسلش کتان کشی جیب‌پشت زیپ‌دار"], [42719795, "اسلش پنبه جیب زیپ‌دار (قد ۱۰۰)"], [58203944, "شلوار راحتی نخی نوجوان (زیر ۶۵ کیلو)"], [58203280, "اسلش نیم‌بگ پنبه‌ای نوجوان (قد ۹۵)"], [50020130, "اسلش کتان کشی بغل‌نوار نوجوان (قد ۹۵)"], [36616537, "اسلش کتان پسرانه (قد ۹۰)"], [64346408, "دورس حوله‌ای داخل کرکی نوجوان"]],
      XL: [[70924612, "شلوار راحتی خشتک‌دار طوسی (قد ۱۰۰)"], [70925545, "شلوار پیژامه‌ای پشمی نخی گرم (کمر ۳۴ تا ۶۰)"], [70923642, "زیرشلواری بافت کرکی زمستانی (قد ۱۱۰)"], [69808106, "شلوار گرم داخل کرکی (فری‌سایز)"], [68137613, "بلوز بافت یقه اسکی (قد ۷۵ سانت)"], [65850316, "پیژامه تترون چهارخانه (کمر ۴۴ تا ۵۶)"], [65848769, "اسلش کتان کشی جیب‌پشت زیپ‌دار"], [65848172, "اسلش کتان کشی راسته نایک"], [42719795, "اسلش پنبه جیب زیپ‌دار (قد ۱۰۰)"]],
      "2XL": [[70924612, "شلوار راحتی خشتک‌دار طوسی (کمر تا ۵۸)"], [70925545, "شلوار پیژامه‌ای پشمی نخی گرم (کمر تا ۶۰)"], [70923642, "زیرشلواری بافت کرکی ۳ رنگ (کمر ۴۴ تا ۶۸)"], [69808106, "شلوار گرم داخل کرکی (فری‌سایز)"], [68137613, "بلوز بافت یقه اسکی (قد ۷۵ سانت)"], [65850316, "پیژامه تترون چهارخانه (کمر ۴۴ تا ۵۶)"], [65848769, "اسلش کتان کشی جیب‌پشت زیپ‌دار"], [65848172, "اسلش کتان کشی راسته نایک"]],
      "3XL": [[70924612, "شلوار راحتی خشتک‌دار طوسی (کمر تا ۵۸ سانت)"], [70925545, "شلوار پیژامه‌ای پشمی نخی گرم (کمر تا ۶۰ سانت)"], [70923642, "زیرشلواری بافت کرکی ۳ رنگ (کمر تا ۶۸ سانت)"], [65850316, "پیژامه تترون چهارخانه (کمر تا ۵۶ سانت)"], [65848172, "اسلش کتان کشی راسته نایک (3XL)"], [42719795, "اسلش پنبه جیب زیپ‌دار (قد ۱۱۰)"]],
      "4XL": [[70925545, "شلوار پیژامه‌ای پشمی نخی گرم (کمر تا ۶۰ سانت)"], [70923642, "زیرشلواری بافت کرکی زمستانی (کمر ۴۴ تا ۶۸ سانت)"], [42719795, "اسلش پنبه جیب زیپ‌دار (قد ۱۱۰)"]],
      "5XL": [[70923642, "زیرشلواری بافت کرکی زمستانی (کمر کشسانی ۴۴ تا ۶۸ سانت)"]],
    };
    const extraProdLinks = (EXTRA_PRODS_BY_SIZE[s] || [])
      .map(([id, lbl]) => {
        const prod = ctx.products.find((x) => x.id === id && x.inStock);
        return prod ? `<a href="${BASE}/p/${prod.id}/">${esc ? esc(lbl) : lbl}</a>` : null;
      })
      .filter(Boolean);
    const compareList = [...list].sort(
      (a, b) =>
        (b.salesWeek || 0) - (a.salesWeek || 0) ||
        (discountPct ? discountPct(b) - discountPct(a) : 0) ||
        (b.sales || 0) - (a.sales || 0) ||
        a.price - b.price
    );
    const sizeDimOf = (p) => {
      const m = measures(p);
      const hit = m && m.rows.find(([z]) => z === s);
      if (hit) {
        const cols = ["عرض سینه", "عرض شانه", "دور کمر", "عرض ران", "فاق", "قد", "قد آستین"].filter((k) => hit[1][k]);
        const parts = cols.slice(0, 3).map((k) => `${k} ${fa0(hit[1][k])}`);
        if (parts.length) return `<span class="num">${parts.join(" · ")} سانت</span>`;
      }
      const rawDim = String((p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "").trim();
      if (rawDim && !/توضیح|جدول|اندازه\s*گیری/.test(rawDim)) {
        return `<span class="num">${esc(fa0(rawDim.replace(/سانتی‌متر|سانتیمتر/g, "سانت").replace(/\s+/g, " ").trim()))}</span>`;
      }
      if (["pants", "shorts"].includes(p.cat)) {
        return `<span class="tbl-dim-ref num">طبق سایزیاب (قد ~${PANTS[s][1]} سانت)</span>`;
      }
      return `<span class="tbl-dim-ref num">طبق سایزیاب (سینه ~${chest} · قد ~${len} سانت)</span>`;
    };
    const compareRowsHtml = compareList.map((p) => {
      const dp = discountPct ? discountPct(p) : 0;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${pTitle}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const catMat = `${ctx.CATEGORIES[p.cat] ? ctx.CATEGORIES[p.cat].name : ""}${p.material ? ` · ${p.material}` : ""}`;
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(catMat)}</td><td style="white-space:normal">${sizeDimOf(p)}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");
    const reviewsSec = sizeReviewsSection ? sizeReviewsSection(ctx, { size: s, id: "size-reviews" }) : "";
    const copyTplId = `copy-list-size-${slug(s)}`;
    const sizeDimPlain = (p) => {
      const m = measures(p);
      const hit = m && m.rows.find(([z]) => z === s);
      if (hit) {
        const cols = ["عرض سینه", "عرض شانه", "دور کمر", "عرض ران", "فاق", "قد", "قد آستین"].filter((k) => hit[1][k]);
        const parts = cols.slice(0, 3).map((k) => `${k} ${fa0(hit[1][k])}`);
        if (parts.length) return ` (${parts.join("، ")} سانت)`;
      }
      return p.material ? ` (${p.material})` : "";
    };
    const copySizeLines = compareList.slice(0, 10).map((p, idx) => {
      const dp = discountPct ? discountPct(p) : 0;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      return `${fa(idx + 1)}) ${pTitle}${sizeDimPlain(p)} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    });
    if (compareList.length > 10) {
      copySizeLines.push(`… و ${fa(compareList.length - 10)} مدل دیگر در صفحه سایز ${s}`);
    }
    const rawCopySizeText = `📏 مدل‌های آماده ارسال سایز ${s} مردانه المارت (وزن ${range(w)} کیلو، قد ${range(h)} سانت · ${fa(list.length)} مدل):\n\n${copySizeLines.join("\n")}\n\nارسال روز اول کاری از ${STORE.bazaar} و پیک تبریز\nمشاهده همه مدل‌ها: ${pageUrl}`;
    const copySizeText = fillSizes ? fillSizes(ctx, rawCopySizeText) : rawCopySizeText;
    return layout(ctx, {
      path,
      title: s === "XL"
        ? `سایز XL چند کیلو است؟ وزن ${range(w)} کیلو + جدول و مدل‌ها`
        : s === "2XL"
          ? `سایز 2XL (XXL) چند کیلو است؟ وزن ${range(w)} کیلو + جدول`
          : s === "3XL"
            ? `سایز 3XL (XXXL) چند کیلو است؟ وزن ${range(w)} کیلو + جدول`
            : `سایز ${s} چند کیلو است؟ جدول وزن و قد سایز ${s} مردانه`,
      desc: (() => {
        const baseDesc = `سایز ${s} مردانه برای وزن حدود ${range(w)} کیلو و قد ${range(h)} سانتی‌متر است.${ch ? ` عرض سینه ${s} در مدل‌های ما ${ch[0] === ch[1] ? fa0(ch[0]) : `${fa0(ch[0])} تا ${fa0(ch[1])}`} سانت.` : ""}${list.length ? ` ${fa(list.length)} مدل موجود در سایز ${s}.` : ""}`;
        return (!["XL", "2XL", "3XL"].includes(s) && baseDesc.length < 120)
          ? `${baseDesc} قیمت مستقیم بازار تبریز و تعویض سایز ۷ روزه.`
          : baseDesc;
      })(),
      schema: [crumbSchema(ctx, items), faqSchema(qa), ...(list.length ? [itemList(ctx, list, { name: `مدل‌های موجود سایز ${s} مردانه در المارت`, path })] : [])],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>سایز ${s} مردانه چند کیلو است؟</h1><p class="phead-meta">وزن ${range(w)} کیلو · قد ${range(h)} سانت${list.length ? ` · ${fa(list.length)} مدل موجود` : ""}</p></header>
<div class="wrap"><nav class="wt-strip" aria-label="پرش سریع بین سایزها">${ORDER.map((z) => `<a class="wt-pill" href="${BASE}/size/${slug(z)}/"${z === s ? ' aria-current="page"' : ""}>سایز ${z}</a>`).join("")}<a class="wt-pill" href="${BASE}/size/weight/">بر اساس وزن</a></nav></div>
${list.length ? `<section class="sec-sm" id="size-products" style="padding-top:10px"><div class="wrap"><div class="grid">${list.slice(0, 12).map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>` : ""}
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>تطبیق وزن، قد و مدل‌های آماده ارسال در سایز ${s}</span></div>
<p>سایز <bdi dir="ltr"><b>${s}</b></bdi>${alias.length ? ` (${alias.join("، ")})` : ""} در جدول المارت برای وزن <b>${range(w)} کیلوگرم</b> و قد <b>${range(h)} سانتی‌متر</b> مناسب است؛ عرض سینه مدل‌های بالاتنه <b class="num">${chTxt}</b> سانتی‌متر، قد لباس حدود <b class="num">${len}</b> و قد شلوار <b class="num">${PANTS[s][1]}</b> سانتی‌متر است. هم‌اکنون <b>${fa(list.length)} مدل</b> آماده ارسال در سایز <bdi dir="ltr"><b>${s}</b></bdi>${minP ? ` از قیمت <b class="num">${fa(minP)}</b> تومان` : ""}${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b>` : ""} در المارت آماده سفارش است.</p>
<div class="qans-pills">${list.length ? `<a class="qans-pill" href="#size-products">مشاهده ${fa(list.length)} مدل موجود ↓</a><a class="qans-pill" href="#size-compare">جدول مقایسه قیمت و ویدیو (${fa(list.length)}) ↓</a>` : ""}${real.length ? `<a class="qans-pill" href="#size-real-cm">جدول سانتی‌متری مدل‌ها ↓</a>` : ""}<a class="qans-pill" href="#size-calc">محاسبه دقیق قد و وزن ↓</a>${reviewsSec ? '<a class="qans-pill" href="#size-reviews">نظر خریداران ↓</a>' : ""}${extraHubPills}${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}${compareList.length ? `<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی فهرست مدل‌های سایز ${s} برای تلگرام و روبیکا</button>` : ""}<a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${compareList.length ? `<template id="${copyTplId}">${esc(copySizeText)}</template>` : ""}</div></section>
${list.length ? `<div class="wrap"><p class="note-sm">برای خرید در سایز ${s}: ${Object.entries(ctx.CATEGORIES).filter(([k]) => list.some((p) => p.cat === k)).map(([k, c]) => `<a class="link" href="${BASE}/c/${c.slug}/?size=${encodeURIComponent(s)}&amp;stock=1">${c.name}</a>`).join(" · ")} · <a class="link" href="${BASE}/shop/?size=${encodeURIComponent(s)}&amp;stock=1">همه در فروشگاه</a></p></div>` : ""}
<section class="sec-sm" style="padding-top:8px"><div class="wrap prose">
<table><thead><tr><th>سایز</th><th>وزن (کیلوگرم)</th><th>قد (سانتی‌متر)</th><th>عرض سینه تیشرت</th><th>قد شلوار</th></tr></thead><tbody>${[prev, s, next].filter(Boolean).map((z) => { const r = SIZE_ROWS[ORDER.indexOf(z)]; return `<tr${z === s ? ' style="background:var(--gold-soft)"' : ""}><td style="direction:ltr;font-weight:800">${z === s ? z : `<a href="${BASE}/size/${slug(z)}/">${z}</a>`}</td><td>${r[2]}</td><td>${r[1]}</td><td>${r[3]}</td><td>${PANTS[z][1]}</td></tr>`; }).join("")}</tbody></table>
</div></section>
${list.length ? `<section class="sec-sm" id="size-compare"><div class="wrap prose pillar-compare"><h2>جدول مقایسه قیمت، اندازه ثبت‌شده و ویدیوی مدل‌های سایز ${s}</h2><div class="tbl-scroll"><table><thead><tr><th>مدل آماده ارسال (${s})</th><th>دسته و جنس پارچه</th><th>اندازه سایز ${s} (سانت)</th><th>تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${compareRowsHtml}</tbody></table></div><p class="note-sm">اعداد بدون برچسب «طبق سایزیاب» اندازه واقعی ثبت‌شده همان مدل روی میز در سایز <bdi dir="ltr">${s}</bdi> هستند.</p></div></section>` : ""}
<section class="sec-sm" id="size-real-cm"><div class="wrap prose">
${real.length ? `<h2>اندازه واقعی سایز ${s} در مدل‌های المارت</h2><p>این اعداد را فروشنده برای هر مدل نوشته است (سانتی‌متر، لباس صاف روی میز).${ch && ch[0] !== ch[1] ? ` عرض سینه ${s} از ${fa0(ch[0])} تا ${fa0(ch[1])} سانتی‌متر فرق می‌کند؛ برای همین فقط به اسم سایز اکتفا نکنید.` : ""}</p>${tops.length ? `<h3>تیشرت، هودی و بلوز</h3>${realTable(ctx, tops, pickCols(tops))}` : ""}${lows.length ? `<h3>شلوار و شلوارک</h3>${realTable(ctx, lows, ["قد", "دور کمر", "فاق", "عرض ران"].filter((k) => lows.some((r) => r.v[k])))}` : ""}` : ""}
${extraProdLinks.length ? `<p class="note-sm"><b>مدل‌های تک‌قدی و فری‌سایز هم‌اندازه با سایز ${s}:</b> ${extraProdLinks.join(" · ")}.</p>` : ""}
<h2>بین دو سایز هستید؟</h2>
<p>${prev ? `اگر وزنتان نزدیک ${range(SIZE_ROWS[i - 1][2])} است، <a href="${BASE}/size/${slug(prev)}/">سایز ${prev}</a> را ببینید` : ""}${prev && next ? "؛ " : ""}${next ? `اگر لباس آزاد دوست دارید یا هودی را روی لباس دیگر می‌پوشید، <a href="${BASE}/size/${slug(next)}/">سایز ${next}</a> مناسب‌تر است` : ""}. برای جواب دقیق، قد و وزنتان را در سایزیاب زیر وارد کنید.</p>
</div></section>
<section class="sec-sm" id="size-calc"><div class="wrap" style="max-width:640px">${sizer()}</div></section>
${reviewsSec}
<section class="sec-sm bg-cream"><div class="wrap faq"><h2>سوالات سایز ${s}</h2>${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap"><p class="note-sm">سایزهای دیگر: ${sizePages.filter((z) => z !== s).map((z) => `<a class="link" href="${BASE}/size/${slug(z)}/">${z}</a>`).join(" · ")} · <a class="link" href="${BASE}/size-guide/">جدول کامل سایز</a> · <a class="link" href="${BASE}/size-guide/#gift-finder">پیشنهادگر کادو</a>${["2XL", "3XL", "4XL", "5XL", "6XL"].includes(s) ? ` · <a class="link" href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a> · <a class="link" href="${BASE}/big-size/tabriz/">لباس سایز بزرگ در تبریز</a>` : ""} · <a class="link" href="${BASE}/tabriz-bazaar/">حجره بازار سرپوشیده تبریز</a> · <a class="link" href="${BASE}/wholesale/">خرید عمده</a> · <a class="link" href="${BASE}/guide/yalda-fathers-day-gift-men/">راهنمای کادوی یلدا و روز پدر</a></p>${wLinks ? `<p class="note-sm">سایز بر اساس وزن و دسته: ${wLinks} · <a class="link" href="${BASE}/size/tshirt/">جدول سایز تیشرت</a> · <a class="link" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a> · <a class="link" href="${BASE}/size/pants/">جدول سایز شلوار</a></p>` : ""}</div></section>`,
    });
  }

  const BIG_CATS = {
    tshirt: { h1: "تیشرت سایز بزرگ مردانه", what: "تیشرت" },
    pants: { h1: "شلوار اسلش و راحتی سایز بزرگ مردانه", what: "شلوار" },
    sweat: { h1: "هودی و دورس سایز بزرگ مردانه", what: "هودی و دورس" },
    polo: { h1: "پولوشرت سایز بزرگ مردانه", what: "پولوشرت" },
  };
  const BIG_CAT_GUIDES = {
    pants: ["tall-men-long-pants-size-guide", "best-mens-pants-for-big-thighs-and-belly", "big-size-shirt-pants-size-guide"],
    tshirt: ["big-size-men", "big-size-shirt-pants-size-guide"],
    sweat: ["big-size-winter-men", "winter-hoodie-dorce-size-guide", "turtleneck-selanik-vs-dorce-men"],
    polo: ["big-size-shirt-pants-size-guide", "polo-shirt"],
  };
  const bigList = (ctx, cat) => ctx.products.filter((p) => p.inStock && p.cat === cat && liveSizes(p).some((z) => BIG.includes(z)))
    .sort((a, b) => ORDER.indexOf(liveSizes(b).slice(-1)[0]) - ORDER.indexOf(liveSizes(a).slice(-1)[0]) || rank(a, b));
  const bigCats = (ctx) => Object.keys(BIG_CATS).filter((k) => bigList(ctx, k).length >= 3);

  function bigCat(ctx, cat) {
    const { BASE, CATEGORIES } = ctx;
    const c = CATEGORIES[cat], B = BIG_CATS[cat];
    const list = bigList(ctx, cat);
    const sizes = BIG.filter((z) => list.some((p) => liveSizes(p).includes(z)));
    const top = sizes[sizes.length - 1];
    const prices = list.map((p) => p.price);
    const min = Math.min(...prices), max = Math.max(...prices);
    const real = [];
    for (const z of sizes.slice().reverse()) for (const r of realRows(list, z)) if (!real.some((x) => x.p.id === r.p.id)) real.push({ ...r, z });
    const cols = pickCols(real);
    const path = `/big-size/${c.slug}/`;
    const items = [["/", "خانه"], ["/big-size/", "لباس سایز بزرگ مردانه"], [path, B.h1]];
    const w = (z) => range(SIZE_ROWS[ORDER.indexOf(z)][2]);
    const qa = [
      [`${B.h1} تا چه سایزی دارید؟`, `الان ${B.what} در سایزهای ${sizes.join("، ")} موجود است؛ بزرگ‌ترین سایز موجود ${top} است. موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.`],
      [`قیمت ${B.h1} چقدر است؟`, `قیمت ${fa(list.length)} مدل موجود از ${fa(min)} تا ${fa(max)} تومان است و خرید از غرفه رسمی المارت در باسلام انجام می‌شود.`],
      [`برای وزن ${w(top)} کیلو چه سایزی بگیرم؟`, `در جدول سایز المارت این وزن با سایز ${top} جور است. جدول دقیق هر مدل در صفحه همان محصول، زیر انتخاب سایز آمده است.`],
    ];
    const sizesRange = sizes.length > 2 ? `${sizes[0]} تا ${top}` : sizes.join("، ");
    const titleOpts = [
      `${B.h1} | ${sizesRange} از ${fa(min)} تومان`,
      `${B.h1} | ${sizesRange}`,
      `${B.h1} از ${fa(min)} تومان`,
      B.h1,
    ];
    const pageTitle = titleOpts.find((t) => t.length + 9 <= 68) || titleOpts[titleOpts.length - 1];
    const gLinks = guideLinksFor ? guideLinksFor(ctx, BIG_CAT_GUIDES[cat] || ["big-size-men"]) : "";
    const chSpan = cat !== "pants" ? span(real, "عرض سینه") : null;
    const wSpan = cat === "pants" ? (span(real, "دور کمر") || span(real, "عرض ران")) : null;
    const lenSpan = span(real, "قد");
    const fmtSpan = (sp) => (sp ? (sp[0] === sp[1] ? fa0(sp[0]) : `${fa0(sp[0])} تا ${fa0(sp[1])}`) : "");
    const dimTxt = chSpan
      ? `عرض سینه <b class="num">${fmtSpan(chSpan)}</b>${lenSpan ? ` و قد <b class="num">${fmtSpan(lenSpan)}</b>` : ""} سانتی‌متر`
      : wSpan
        ? `${span(real, "دور کمر") ? "کمر کشسانی" : "عرض ران"} <b class="num">${fmtSpan(wSpan)}</b>${lenSpan ? ` و قد <b class="num">${fmtSpan(lenSpan)}</b>` : ""} سانتی‌متر`
        : "";
    const maxDisc = discountPct ? Math.max(0, ...list.map(discountPct)) : 0;
    const vidCount = list.filter((p) => p.video && p.video.url).length;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `${B.h1} المارت (${fa(list.length)} مدل در سایز ${sizesRange} از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}):`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const wStart = w(sizes[0]).split(" تا ")[0];
    const weightSpan = sizes.length > 1
      ? (w(top).includes("به بالا") ? `${wStart} کیلوگرم به بالا` : `${wStart} تا ${w(top).split(" تا ").slice(-1)[0]} کیلوگرم`)
      : `${w(top)} کیلوگرم`;
    const garmentRoute = cat === "pants" ? "pants" : "hoodie";
    const compareList = [...list].sort(
      (a, b) =>
        (b.salesWeek || 0) - (a.salesWeek || 0) ||
        (discountPct ? discountPct(b) - discountPct(a) : 0) ||
        (ORDER.indexOf(liveSizes(b).slice(-1)[0]) - ORDER.indexOf(liveSizes(a).slice(-1)[0])) ||
        rank(a, b)
    );
    const bigDimCell = (p) => {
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
    const bigCompareRows = compareList.map((p) => {
      const dp = discountPct ? discountPct(p) : 0;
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
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "مشخصات در صفحه کالا")}</td><td style="font-weight:800">${sizeSpanHtml(esc(pBigTxt || "3XL"))}${hasSmaller ? `<small class="tbl-sub">کل سایزها: ${sizeSpanHtml(esc(fullSzTxt))}</small>` : ""}</td><td style="white-space:normal">${bigDimCell(p)}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");
    const copyTplId = `copy-list-bigcat-${c.slug}`;
    const copyBigLines = compareList.slice(0, 10).map((p, idx) => {
      const dp = discountPct ? discountPct(p) : 0;
      const allLive = liveSizes(p);
      const pBig = BIG.filter((z) => allLive.includes(z));
      const pBigTxt = pBig.length > 2 ? `${pBig[0]} تا ${pBig[pBig.length - 1]}` : pBig.join(" و ");
      const dimPlain = bigDimCell(p).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      const dimPart = dimPlain && dimPlain !== "—" ? ` · ${dimPlain}` : "";
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      return `${fa(idx + 1)}) ${pTitle} (سایز ${pBigTxt || top}${dimPart}) — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    });
    if (compareList.length > 10) {
      copyBigLines.push(`… و ${fa(compareList.length - 10)} مدل دیگر در صفحه ${B.h1}`);
    }
    const rawCopyBigCatText = `📏 فهرست ${B.h1} در المارت (${fa(list.length)} مدل آماده ارسال در سایز ${sizesRange} · از ${fa(min)} تومان):\n\n${copyBigLines.join("\n")}\n\nارسال روز اول کاری از ${STORE.bazaar} و پیک تبریز\nمشاهده همه مدل‌ها: ${pageUrl}`;
    const copyBigCatText = fillSizes ? fillSizes(ctx, rawCopyBigCatText) : rawCopyBigCatText;
    return layout(ctx, {
      path,
      title: pageTitle,
      desc: `${fa(list.length)} مدل ${B.what} مردانه ${sizes.length > 1 ? `در سایز ${sizes[0]} تا ${top}` : `در سایز ${top}`}، موجود و آماده ارسال از بازار تبریز. اندازه واقعی هر سایز، قیمت از ${fa(min)} تومان و خرید امن از باسلام.`,
      schema: [crumbSchema(ctx, items), itemList(ctx, list, { name: B.h1, path }), faqSchema(qa)],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>${B.h1}</h1><p class="phead-meta">${fa(list.length)} مدل آماده ارسال · از <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان</p></header>
<section class="sec-sm" id="bigcat-models" style="padding-top:10px"><div class="wrap"><div class="grid">${list.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>تطبیق فوری وزن، سانتی‌متر و موجودی ${B.h1}</span></div><p>هم‌اکنون <b>${fa(list.length)} مدل</b> ${B.what} سایز بزرگ مردانه در سایزهای <b>${sizes.map((z) => `<bdi dir="ltr">${z}</bdi>`).join("، ")}</b> (مناسب وزن حدود <b>${weightSpan}</b>${dimTxt ? `؛ ${dimTxt} روی میز` : ""}) با قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` و <b>${fa(vidCount)} ویدیوی واقعی</b>` : ""} آماده ارسال از ${STORE.bazaar} است.</p><div class="qans-pills"><a class="qans-pill" href="#bigcat-models">مشاهده ${fa(list.length)} مدل ↓</a><a class="qans-pill" href="#bigcat-compare">جدول مقایسه قیمت و ویدیو (${fa(list.length)}) ↓</a>${real.length ? `<a class="qans-pill" href="#bigcat-real-cm">جدول سانتی‌متری واقعی ↓</a>` : ""}<a class="qans-pill" href="#bigcat-weight">تطبیق وزن و قد ↓</a><a class="qans-pill" href="${BASE}/size/${garmentRoute}/">جدول سایز ${B.what}</a><a class="qans-pill" href="${BASE}/big-size/tabriz/">سایز بزرگ در تبریز</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی فهرست مدل‌ها برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="${copyTplId}">${esc(copyBigCatText)}</template></div></section>
<section class="sec-sm" id="bigcat-compare"><div class="wrap prose pillar-compare"><h2>جدول مقایسه سایز بزرگ (3XL تا ${top})، اندازه، تخفیف و ویدیو — ${B.h1}</h2><div class="tbl-scroll"><table><thead><tr><th>مدل سایز بزرگ</th><th>جنس پارچه</th><th>سایز بزرگ موجود</th><th>اندازه سایز بزرگ (سانت)</th><th>تخفیف و سود شما</th><th>قیمت روز</th></tr></thead><tbody>${bigCompareRows}</tbody></table></div><p class="note-sm">تمام ${fa(list.length)} مدل بالا هم‌اکنون حداقل در یکی از سایزهای <bdi dir="ltr">3XL</bdi> تا <bdi dir="ltr">{MAX:${cat}}</bdi> آماده ارسال از ${STORE.bazaar} هستند.</p></div></section>
${real.length ? `<section class="sec-sm" id="bigcat-real-cm"><div class="wrap prose"><h2>اندازه واقعی سایزهای بزرگ</h2><p>عددها از جدول سایز خود هر مدل است (سانتی‌متر). سایز هر ردیف کنار نام مدل آمده است.</p>${realTable(ctx, real.map((r) => ({ ...r, p: { ...r.p, title: `${r.p.title} — ${r.z}` } })), cols)}</div></section>` : ""}
<section class="sec-sm" id="bigcat-weight"><div class="wrap prose"><h2>کدام سایز؟</h2><table><thead><tr><th>سایز</th><th>وزن (کیلوگرم)</th><th>قد (سانتی‌متر)</th></tr></thead><tbody>${sizes.map((z) => { const r = SIZE_ROWS[ORDER.indexOf(z)]; return `<tr><td style="direction:ltr;font-weight:800"><a href="${BASE}/size/${slug(z)}/">${z}</a></td><td>${r[2]}</td><td>${r[1]}</td></tr>`; }).join("")}</tbody></table></div></section>
<section class="sec-sm bg-cream"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap"><p class="note-sm">${bigCats(ctx).filter((k) => k !== cat).map((k) => `<a class="link" href="${BASE}/big-size/${CATEGORIES[k].slug}/">${BIG_CATS[k].h1}</a>`).join(" · ")} · <a class="link" href="${BASE}/big-size/">همه لباس‌های سایز بزرگ</a> · <a class="link" href="${BASE}/big-size/tabriz/">لباس سایز بزرگ در تبریز</a> · <a class="link" href="${BASE}/tabriz-bazaar/">حجره بازار تبریز</a> · <a class="link" href="${BASE}/wholesale/">پخش عمده</a> · <a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a></p><p class="note-sm">راهنمای سایز بر اساس وزن (سایز بزرگ): ${[115, 125, 140, 150].map((kg) => `<a class="link" href="${BASE}/size/weight/${kg}/">وزن ${fa0(kg)} کیلو</a>`).join(" · ")}</p>${gLinks ? `<p class="note-sm">راهنماهای مرتبط: ${gLinks}</p>` : ""}</div></section>`,
    });
  }

  // /size/shoes/ «سایز کفش ۴۲ چند سانت است؟» — foot lengths from the seller's chart of an in-stock shoe
  const shoeChart = (ctx) => {
    // in-stock shoes first; a sold-out shoe's chart keeps the page (top search page) alive when stock runs out
    for (const p of ctx.products.filter((x) => x.cat === "shoes").sort((a, b) => b.inStock - a.inStock || rank(a, b))) {
      const m = measures(p);
      if (m && m.cols.includes("طول پا")) return { p, rows: m.rows.filter(([, v]) => v["طول پا"]) };
    }
    return null;
  };
  function shoePage(ctx) {
    const { BASE, CATEGORIES } = ctx;
    const ch = shoeChart(ctx);
    const shoes = ctx.products.filter((x) => x.inStock && x.cat === "shoes").sort(rank);
    const path = "/size/shoes/";
    const first = ch.rows[0][0], last = ch.rows[ch.rows.length - 1][0];
    const modelTitle = ch.p.title.split(" | ")[0];
    const items = [["/", "خانه"], ["/size-guide/", "سایزیاب و جدول سایز"], [path, "سایز کفش مردانه"]];
    const qa = [
      ...ch.rows.map(([z, v]) => [`سایز ${fa0(z)} کفش چند سانت است؟`, `در جدول مدل ${modelTitle}، سایز ${fa0(z)} برای طول پای حدود ${fa0(v["طول پا"])} سانتی‌متر است. اندازه‌ها ممکن است بین مدل‌ها متفاوت باشند.`]),
      ["طول پا را چطور اندازه بگیرم؟", "کاغذ را روی زمین بگذارید، با جوراب همیشگی پاشنه را به دیوار بچسبانید، جلوی بلندترین انگشت را علامت بزنید و فاصله تا دیوار را اندازه بگیرید. اگر دو پا فرق دارند، پای بزرگ‌تر را ملاک بگیرید."],
      ["اگر طول پایم بین دو سایز بود چه کنم؟", "اندازه‌گیری در خانه چند میلی‌متر خطا دارد؛ اگر نزدیک مرز دو سایز هستید، سایز بزرگ‌تر را ببینید یا قبل از سفارش با ما تماس بگیرید."],
    ];
    const shoePrices = shoes.map((x) => x.price);
    const shoeMin = shoePrices.length ? Math.min(...shoePrices) : 0;
    const firstCm = ch.rows[0][1]["طول پا"];
    const lastCm = ch.rows[ch.rows.length - 1][1]["طول پا"];
    const shoeHubTitles = [
      `جدول سایز کفش مردانه به سانتی‌متر (${fa0(first)} تا ${fa0(last)} | طول پا)`,
      `جدول سایز کفش مردانه ${fa0(first)} تا ${fa0(last)} به سانتی‌متر`,
    ];
    const shoeHubTitle = shoeHubTitles.find((t) => t.length + 9 <= 65) || shoeHubTitles[shoeHubTitles.length - 1];
    const rawShoeDesc = shoes.length
      ? `جدول دقیق سایز کفش مردانه ${fa0(first)} تا ${fa0(last)} بر اساس طول پا (${fa0(firstCm)} تا ${fa0(lastCm)} سانتی‌متر) + روش اندازه‌گیری پا در خانه و ${fa(shoes.length)} مدل کفش اسپرت موجود از ${fa(shoeMin)} تومان.`
      : `جدول دقیق سایز کفش مردانه ${fa0(first)} تا ${fa0(last)} بر اساس طول پا (${fa0(firstCm)} تا ${fa0(lastCm)} سانتی‌متر) به همراه روش دقیق اندازه‌گیری پا در خانه.`;
    const shoeHubDesc = rawShoeDesc.length > 162
      ? `جدول دقیق سایز کفش مردانه ${fa0(first)} تا ${fa0(last)} بر اساس طول پا (${fa0(firstCm)} تا ${fa0(lastCm)} سانتی‌متر) به همراه روش دقیق اندازه‌گیری پا در خانه.`
      : rawShoeDesc;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `جدول سایز کفش مردانه ${fa0(first)} تا ${fa0(last)} بر اساس طول پا (${fa0(firstCm)} تا ${fa0(lastCm)} سانتی‌متر)${shoes.length ? ` + ${fa(shoes.length)} مدل کفش اسپرت موجود از ${fa(shoeMin)} تومان` : ""} در المارت:`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const shoeCompareRows = shoes.map((p) => {
      const dp = discountPct ? discountPct(p) : 0;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const liveCols = p.colors.filter((_, idx) => p.colorInStock.includes(idx));
      const colTxt = liveCols.length ? liveCols.join("، ") : (p.colors.join("، ") || "مشکی و سفید");
      const szCell = compactLiveSizes ? compactLiveSizes(p) : liveSizes(p).map(fa0).join("، ");
      const m = measures(p);
      const hasFoot = m && m.cols.includes("طول پا");
      const dimTxt = hasFoot
        ? `طول پا ${fa0(firstCm)} تا ${fa0(lastCm)} سانت · جدول اختصاصی`
        : `کفی استاندارد (~${fa0(firstCm)} تا ${fa0(lastCm)} سانت)`;
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${pTitle}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "رویه خارجی، زیره PU دوردوخت")}<small class="tbl-sub">رنگ موجود: ${esc(colTxt)}</small></td><td style="font-weight:700">${esc(szCell)}</td><td class="num">${dimTxt}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");
    const copyShoeRowsText = ch.rows.map(([z, v]) => `• سایز ${fa0(z)}: طول پا ${fa0(v["طول پا"])} سانت${SHOE_WIDTH_CM[z] ? ` (عرض پا ${fa0(SHOE_WIDTH_CM[z])} سانت)` : ""}`).join("\n");
    const copyShoeModelLines = shoes.map((p, idx) => {
      const dp = discountPct ? discountPct(p) : 0;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const liveCols = p.colors.filter((_, cIdx) => p.colorInStock.includes(cIdx));
      const colTxt = liveCols.length ? liveCols.join("، ") : (p.colors.join("، ") || "مشکی و سفید");
      const szCell = compactLiveSizes ? compactLiveSizes(p) : liveSizes(p).map(fa0).join("، ");
      return `${fa(idx + 1)}) ${pTitle} (سایز ${szCell} · رنگ ${colTxt}) — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    });
    const rawCopyShoesHubText = `👟 جدول طول پای کفش مردانه (${fa0(first)} تا ${fa0(last)}) و مدل‌های آماده ارسال المارت:\n\n${copyShoeRowsText}${copyShoeModelLines.length ? `\n\nمدل‌های کفش اسپرت موجود:\n${copyShoeModelLines.join("\n")}` : ""}\n\nقالب کتانی‌های دوردوخت کمی جمع است (بین دو سایز، یک شماره بزرگ‌تر مناسب‌تر است).\nارسال روز اول کاری از ${STORE.bazaar} و پیک تبریز\nجدول کامل سایز کفش: ${pageUrl}`;
    const copyShoesHubText = fillSizes ? fillSizes(ctx, rawCopyShoesHubText) : rawCopyShoesHubText;
    return layout(ctx, {
      path,
      title: shoeHubTitle,
      desc: shoeHubDesc,
      schema: [crumbSchema(ctx, items), faqSchema(qa), ...(shoes.length ? [itemList(ctx, shoes, { name: "کفش اسپرت مردانه المارت (سایز ۴۱ تا ۴۵)", path })] : [])],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>جدول سایز کفش مردانه (طول پا به سانتی‌متر)</h1><p class="phead-meta">سایز ${fa0(first)} تا ${fa0(last)} (${fa0(firstCm)} تا ${fa0(lastCm)} سانت)${shoes.length ? ` · ${fa(shoes.length)} مدل موجود` : ""}</p></header>
<div class="wrap"><nav class="wt-strip" aria-label="پرش سریع بین سایزهای کفش">${ch.rows.map(([z]) => `<a class="wt-pill" href="${BASE}/size/shoes/${z}/">سایز ${fa0(z)}</a>`).join("")}<a class="wt-pill" href="${BASE}/c/shoes/black/">کفش مشکی</a><a class="wt-pill" href="${BASE}/c/shoes/white/">کفش سفید</a></nav></div>
<section class="sec-sm" id="shoe-products" style="padding-top:10px"><div class="wrap"><div class="grid">${shoes.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>تبدیل فوری طول پا به شماره کفش مردانه</span></div><p>برای انتخاب شماره درست، فاصله پاشنه تا نوک بلندترین انگشت را به سانتی‌متر اندازه بگیرید و با جدول زیر از <a href="${BASE}/p/${ch.p.id}/">${modelTitle}</a> مقایسه کنید (بین دو سایز، سایز بزرگ‌تر را انتخاب کنید).${shoes.length ? ` الان <b>${fa(shoes.length)} مدل</b> کفش اسپرت دوردوخت در سایز <b>${fa0(first)} تا ${fa0(last)}</b> از <b class="num">${fa(shoeMin)}</b> تومان موجود است.` : ""}</p><div class="qans-pills">${ch.rows.map(([z, v]) => `<a class="qans-pill num" href="${BASE}/size/shoes/${z}/">سایز ${fa0(z)} = ${fa0(v["طول پا"])} سانت</a>`).join("")}${shoes.length ? `<a class="qans-pill" href="#shoe-products">دیدن مدل‌های موجود ↓</a><a class="qans-pill" href="#shoe-compare">جدول مقایسه و ویدیو (${fa(shoes.length)} مدل) ↓</a>` : ""}<button type="button" class="qans-pill" data-copy-tpl="copy-list-shoes-hub">کپی جدول طول پا و مدل‌ها برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="copy-list-shoes-hub">${esc(copyShoesHubText)}</template></div></section>
<section class="sec-sm" style="padding-top:8px"><div class="wrap prose" style="max-width:720px">
<table><thead><tr><th>سایز</th><th>طول پا (سانتی‌متر)</th><th>عرض پا (سانتی‌متر)</th></tr></thead><tbody>${ch.rows.map(([z, v]) => `<tr><td style="font-weight:800"><a href="${BASE}/size/shoes/${z}/">${fa0(z)}</a></td><td class="num">${fa0(v["طول پا"])}</td><td class="num">${SHOE_WIDTH_CM[z] ? fa0(SHOE_WIDTH_CM[z]) : "—"}</td></tr>`).join("")}</tbody></table>
</div></section>
${shoes.length ? `<section class="sec-sm" id="shoe-compare"><div class="wrap prose pillar-compare"><h2>جدول مقایسه سایز موجود، طول پا، قیمت روز و ویدیوی کفش‌های اسپرت مردانه</h2><div class="tbl-scroll"><table><thead><tr><th>مدل کفش اسپرت</th><th>رویه، زیره و رنگ موجود</th><th>سایز موجود</th><th>طول پا (سانتی‌متر)</th><th>تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${shoeCompareRows}</tbody></table></div><p class="note-sm">قالب کتانی‌های دوردوخت اسپرت کمی جمع است؛ اگر طول پایتان روی مرز دو شماره است یا پنجه پهنی دارید، یک سایز بزرگ‌تر انتخاب کنید.</p></div></section>` : ""}
<section class="sec-sm"><div class="wrap prose" style="max-width:720px">
<h2>اندازه‌گیری پا در خانه</h2>
<ol><li>یک کاغذ روی زمین بگذارید و با جورابی که معمولاً می‌پوشید، پاشنه را کامل به دیوار بچسبانید.</li><li>جلوی بلندترین انگشت را علامت بزنید.</li><li>فاصله دیوار تا علامت را با متر یا خط‌کش اندازه بگیرید و با جدول مقایسه کنید.</li><li>اگر دو پا فرق دارند، پای بزرگ‌تر ملاک است.</li></ol>
<div class="note">اندازه‌گیری دستی چند میلی‌متر خطا دارد. اگر نزدیک مرز دو سایز هستید، قبل از سفارش با <a href="tel:${STORE.phones[0]}">${fa0(STORE.phones[0])}</a> تماس بگیرید.</div>
<h2>سوالات سایز کفش</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
<p>بیشتر بخوانید: <a href="${BASE}/guide/mens-shoe-size-guide/">راهنمای انتخاب کفش مردانه</a> · <a href="${BASE}/guide/gym-and-walking-outfit-men/">راهنمای لباس باشگاه و پیاده‌روی</a> · <a href="${BASE}/c/${CATEGORIES.shoes.slug}/">همه کفش‌ها</a> · <a href="${BASE}/c/shoes/black/">کفش مشکی</a> · <a href="${BASE}/c/shoes/white/">کفش سفید</a> · <a href="${BASE}/size/shoes/41/">سایز ۴۱</a> · <a href="${BASE}/size/shoes/43/">سایز ۴۳</a></p>
</div></section>`,
    });
  }

  // /size/shoes/<n>/ «سایز ۴۲ کفش چند سانت است؟» — one page per size of the same seller chart (search console: these
  // questions already reach page 1 with the general table page)
  const shoeSizes = (ctx) => { const ch = shoeChart(ctx); return ch ? ch.rows.map(([z]) => z) : []; };
  function shoeSizePage(ctx, z) {
    const { BASE, CATEGORIES } = ctx;
    const ch = shoeChart(ctx);
    const i = ch.rows.findIndex(([x]) => x === z);
    const cm = ch.rows[i][1]["طول پا"], prev = ch.rows[i - 1], next = ch.rows[i + 1];
    const mm = Math.round(parseFloat(cm) * 10);
    const shoes = ctx.products.filter((x) => x.inStock && x.cat === "shoes").sort(rank);
    const has = shoes.filter((x) => liveSizes(x).includes(z));
    const path = `/size/shoes/${z}/`;
    const modelTitle = short ? short(ch.p) : ch.p.title.split(" | ")[0];
    const widthCm = SHOE_WIDTH_CM[z] || "";
    const items = [["/", "خانه"], ["/size-guide/", "سایزیاب و جدول سایز"], ["/size/shoes/", "سایز کفش مردانه"], [path, `سایز ${fa0(z)} کفش`]];
    const qa = [
      [`سایز ${fa0(z)} کفش چند سانت است؟`, `در جدول مدل ${modelTitle}، سایز ${fa0(z)} برای طول پای حدود ${fa0(cm)} سانتی‌متر (${fa0(mm)} میلی‌متر)${widthCm ? ` و عرض پای ${fa0(widthCm)} سانتی‌متر` : ""} است. اندازه‌ها در مدل‌های دیگر ممکن است فرق کنند.`],
      ...(next ? [[`فرق سایز ${fa0(z)} و ${fa0(next[0])} کفش چقدر است؟`, `طول پا در سایز ${fa0(z)} حدود ${fa0(cm)} و در سایز ${fa0(next[0])} حدود ${fa0(next[1]["طول پا"])} سانتی‌متر است؛ یعنی حدود ${fa0(Math.round((parseFloat(next[1]["طول پا"]) - parseFloat(cm)) * 10))} میلی‌متر فرق.`]] : []),
      [`پای من ${fa0(cm)} سانت است؛ چه سایزی بخرم؟`, `در جدول این مدل، سایز ${fa0(z)} به این طول پا نزدیک است. قالب کفش‌های اسپرت کمی جمع است؛ اگر پنجه پهن دارید یا نزدیک مرز دو سایز هستید، سایز بزرگ‌تر را بررسی کنید.`],
      [`سایز ${fa0(z)} کفش در المارت موجود است؟`, has.length ? `بله؛ الان ${fa(has.length)} مدل کفش اسپرت در سایز ${fa0(z)} موجود است و فهرستش پایین همین صفحه آمده است. موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.` : `الان مدلی در سایز ${fa0(z)} موجود نیست؛ موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.`],
    ];
    const shoePrices = (has.length ? has : shoes).map((x) => x.price);
    const shoeMin = shoePrices.length ? Math.min(...shoePrices) : 0;
    const shoeTitleOpts = [
      `سایز ${fa0(z)} کفش چند سانت است؟ ${fa0(cm)} سانت + جدول و مدل‌ها`,
      `سایز ${fa0(z)} کفش چند سانت است؟ (${fa0(cm)} سانتی‌متر)`,
      `سایز ${fa0(z)} کفش چند سانت است؟`,
    ];
    const shoeTitle = shoeTitleOpts.find((t) => t.length + 9 <= 65) || shoeTitleOpts[shoeTitleOpts.length - 1];
    const shoeDesc = has.length
      ? `سایز ${fa0(z)} کفش چند سانت است؟ دقیقاً ${fa0(cm)} سانتی‌متر (${fa0(mm)} میلی‌متر). جدول طول پا و ${fa(has.length)} مدل کفش اسپرت موجود از ${fa(shoeMin)} تومان.`
      : `سایز ${fa0(z)} کفش چند سانت است؟ دقیقاً ${fa0(cm)} سانتی‌متر (${fa0(mm)} میلی‌متر).${shoeMin ? ` مدل‌های اسپرت المارت از ${fa(shoeMin)} تومان؛` : ""} جدول و روش اندازه‌گیری پا.`;
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `سایز ${fa0(z)} کفش معادل طول پای ${fa0(cm)} سانتی‌متر (${fa0(mm)} میلی‌متر)${has.length ? ` — ${fa(has.length)} مدل کفش اسپرت موجود از ${fa(shoeMin)} تومان در المارت` : ""}:`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const shownShoes = has.length ? has : shoes;
    const shoeRowsHtml = shownShoes.map((p) => {
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const zColors = [...new Set(p.variants.filter((v) => v.stock > 0 && v.size === z && v.color).map((v) => v.color))];
      const colTxt = zColors.length ? zColors.join("، ") : (p.colors.filter((_, idx) => p.colorInStock.includes(idx)).join("، ") || "مشکی و سفید");
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${pTitle}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const dimTxt = p.id === ch.p.id
        ? `طول پا ${fa0(cm)}${widthCm ? ` · عرض ${fa0(widthCm)}` : ""} سانت`
        : `طبق کفی استاندارد (~${fa0(cm)} سانت)`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "رویه خارجی، زیره PU")}</td><td style="text-align:start;white-space:normal">${esc(colTxt)}</td><td class="num">${dimTxt}</td><td><b class="num">${fa(p.price)}</b> تومان</td></tr>`;
    }).join("");
    const copyTplId = `copy-list-shoe-size-${z}`;
    const neighborLine = [prev, ch.rows[i], next]
      .filter(Boolean)
      .map(([x, v]) => `سایز ${fa0(x)} = ${fa0(v["طول پا"])} سانت`)
      .join(" | ");
    const copyModelLines = shownShoes.map((p, idx) => {
      const dp = discountPct ? discountPct(p) : 0;
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const zColors = [...new Set(p.variants.filter((v) => v.stock > 0 && v.size === z && v.color).map((v) => v.color))];
      const colTxt = zColors.length ? zColors.join("، ") : (p.colors.filter((_, cIdx) => p.colorInStock.includes(cIdx)).join("، ") || "مشکی و سفید");
      return `${fa(idx + 1)}) ${pTitle} (رنگ ${colTxt}) — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    });
    const rawCopyShoeSizeText = `👟 راهنمای سایز ${fa0(z)} کفش اسپرت مردانه المارت — طول پا ${fa0(cm)} سانتی‌متر (${fa0(mm)} میلی‌متر)${widthCm ? ` · عرض پا ${fa0(widthCm)} سانت` : ""}:\nتطبیق نزدیک: ${neighborLine}${copyModelLines.length ? `\n\nمدل‌های موجود:\n${copyModelLines.join("\n")}` : ""}\n\nارسال روز اول کاری از ${STORE.bazaar} و پیک تبریز\nمشاهده سایز ${fa0(z)}: ${pageUrl}`;
    const copyShoeSizeText = fillSizes ? fillSizes(ctx, rawCopyShoeSizeText) : rawCopyShoeSizeText;
    return layout(ctx, {
      path,
      title: shoeTitle,
      desc: shoeDesc,
      schema: [crumbSchema(ctx, items), faqSchema(qa), ...(has.length ? [itemList(ctx, has, { name: `کفش اسپرت مردانه سایز ${fa0(z)}`, path })] : [])],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>سایز ${fa0(z)} کفش چند سانت است؟</h1><p class="phead-meta">طول پا ${fa0(cm)} سانتی‌متر${has.length ? ` · ${fa(has.length)} مدل موجود` : ""}</p></header>
<div class="wrap"><nav class="wt-strip" aria-label="پرش سریع بین سایزهای کفش">${ch.rows.map(([x]) => `<a class="wt-pill" href="${BASE}/size/shoes/${x}/"${x === z ? ' aria-current="page"' : ""}>سایز ${fa0(x)}</a>`).join("")}<a class="wt-pill" href="${BASE}/size/shoes/">جدول کامل ۴۱ تا ۴۵</a></nav></div>
${shownShoes.length ? `<section class="sec-sm" id="shoe-size-models" style="padding-top:10px"><div class="wrap"><div class="grid">${shownShoes.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>` : ""}
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>اندازه دقیق طول و عرض پا در سایز ${fa0(z)} کفش مردانه</span></div><p>در جدول اندازه <a href="${BASE}/p/${ch.p.id}/">${esc(modelTitle)}</a>، سایز <b>${fa0(z)}</b> برای طول پای <b class="num">${fa0(cm)}</b> سانتی‌متر (<span class="num">${fa0(mm)}</span> میلی‌متر)${widthCm ? ` و عرض پای حدود <b class="num">${fa0(widthCm)}</b> سانتی‌متر` : ""} است. قالب کفش‌های اسپرت کمی جمع است؛ اگر پنجه پهن دارید یا بین دو سایز هستید، سایز بزرگ‌تر را انتخاب کنید.${has.length ? ` هم‌اکنون <b>${fa(has.length)} مدل</b> کفش اسپرت دوردوخت زیره PU در سایز <b>${fa0(z)}</b> از <b class="num">${fa(shoeMin)}</b> تومان آماده ارسال از ${STORE.bazaar} است.` : ""}</p><div class="qans-pills">${has.length ? `<a class="qans-pill" href="#shoe-size-models">مدل‌های موجود سایز ${fa0(z)} (${fa(has.length)}) ↓</a>` : ""}<a class="qans-pill" href="${BASE}/c/shoes/">همه کفش‌های اسپرت</a><a class="qans-pill" href="${BASE}/c/shoes/black/">کفش مشکی</a><a class="qans-pill" href="${BASE}/c/shoes/white/">کفش سفید</a>${z !== "41" ? `<a class="qans-pill" href="${BASE}/size/shoes/41/">سایز ۴۱</a>` : ""}<a class="qans-pill" href="${BASE}/guide/mens-shoe-size-guide/">راهنمای سایز و خرید کفش ←</a><button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی جدول سایز ${fa0(z)} و مدل‌ها برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div><template id="${copyTplId}">${esc(copyShoeSizeText)}</template></div></section>
<section class="sec-sm" style="padding-top:8px"><div class="wrap prose" style="max-width:720px">
<table><thead><tr><th>سایز</th><th>طول پا (سانتی‌متر)</th><th>عرض پا (سانتی‌متر)</th></tr></thead><tbody>${[prev, ch.rows[i], next].filter(Boolean).map(([x, v]) => `<tr${x === z ? ' style="background:var(--gold-soft)"' : ""}><td style="font-weight:800">${x === z ? fa0(x) : `<a href="${BASE}/size/shoes/${x}/">${fa0(x)}</a>`}</td><td class="num">${fa0(v["طول پا"])}</td><td class="num">${SHOE_WIDTH_CM[x] ? fa0(SHOE_WIDTH_CM[x]) : "—"}</td></tr>`).join("")}</tbody></table>
</div></section>
${shownShoes.length ? `<section class="sec-sm"><div class="wrap prose pillar-compare"><h2>مقایسه کفش‌های اسپرت دوردوخت در سایز ${fa0(z)}</h2><div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>جنس رویه و زیره</th><th>رنگ‌های موجود (${fa0(z)})</th><th>طول و عرض پا</th><th>قیمت روز</th></tr></thead><tbody>${shoeRowsHtml}</tbody></table></div></div></section>` : ""}
<section class="sec-sm"><div class="wrap prose" style="max-width:720px">
<h2>چطور بفهمم سایز ${fa0(z)} برایم درست است؟</h2>
<p>پاشنه را به دیوار بچسبانید، جلوی بلندترین انگشت را روی کاغذ علامت بزنید و فاصله را بسنجید. در جدول این مدل، طول پای حدود ${fa0(cm)} سانتی‌متر با سایز ${fa0(z)} مطابقت دارد. اندازه‌ها ممکن است بین مدل‌ها فرق کنند؛ جدول همان مدل را بررسی کنید و اگر مطمئن نیستید با ما تماس بگیرید.</p>
<h2>سوالات سایز ${fa0(z)}</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
<p>سایزهای دیگر: ${ch.rows.filter(([x]) => x !== z).map(([x]) => `<a href="${BASE}/size/shoes/${x}/">سایز ${fa0(x)}</a>`).join(" · ")} · <a href="${BASE}/size/shoes/">جدول کامل سایز کفش</a> · <a href="${BASE}/guide/mens-shoe-size-guide/">راهنمای انتخاب کفش مردانه</a></p>
</div></section>`,
    });
  }

  // /wholesale/ «خرید عمده پوشاک مردانه از بازار تبریز» — wholesale pricing is 10% below base retail (without Basalam fee),
  // minimum order 6 pieces (series or assorted). Official wholesale channel: Telegram @ellmarrt.
  function wholesale(ctx) {
    const { BASE, CATEGORIES, products: P } = ctx;
    const live = P.filter((p) => p.inStock);
    const catKeys = Object.keys(CATEGORIES);
    const cats = catKeys.map((k) => [k, live.filter((p) => p.cat === k)]).filter(([, l]) => l.length);
    const totalBig = live.filter((p) => liveSizes(p).some((z) => BIG.includes(z))).length;
    const totalVid = live.filter((p) => p.video && p.video.url).length;
    const minQtyFa = fa(WHOLESALE_MIN_QTY);
    const catStats = cats.map(([k, l]) => {
      const wpr = l.map((p) => priceBreakdown(p).wholesale);
      const minW = Math.min(...wpr), maxW = Math.max(...wpr);
      const priceSpan = minW === maxW ? `${fa(minW)} تومان` : `${fa(minW)} تا ${fa(maxW)} تومان`;
      const catBig = l.filter((p) => liveSizes(p).some((z) => BIG.includes(z)));
      const catBigSizes = BIG.filter((z) => catBig.some((p) => liveSizes(p).includes(z)));
      const bigSpan = catBigSizes.length > 1 ? `${catBigSizes[0]} تا {MAX:${k}}` : (catBigSizes[0] || "");
      const bigText = catBig.length ? `${fa(catBig.length)} مدل (${bigSpan})` : "— (سایز استاندارد / نوجوان)";
      const catVid = l.filter((p) => p.video && p.video.url).length;
      const vidText = catVid ? `${fa(catVid)} مدل ویدیودار` : "عکس واقعی غرفه";
      return { k, l, priceSpan, catBig, bigSpan, bigText, catVid, vidText };
    });
    const quoteList = [...live].sort(
      (a, b) =>
        catKeys.indexOf(a.cat) - catKeys.indexOf(b.cat) ||
        (b.salesWeek || 0) - (a.salesWeek || 0) ||
        rank(a, b)
    );
    const path = "/wholesale/";
    const items = [["/", "خانه"], [path, "خرید عمده"]];
    const tel = STORE.phones.map((x) => `<a href="tel:${x}" class="num">${fa0(x)}</a>`).join(" یا ");
    const rubikaHandle = "@" + STORE.rubikaOrder.replace(/^https?:\/\/[^/]+\//, "").replace(/\/+$/, "").replace(/^@/, "");
    const tgHandle = "@" + STORE.telegram.replace(/^https?:\/\/[^/]+\//, "").replace(/\/+$/, "").replace(/^@/, "");
    const qa = [
      ["آیا المارت فروش عمده دارد؟ شرایط و حداقل خرید چیست؟", `بله. ${STORE.full} در ${STORE.bazaar} فروش عمده مستقیم دارد. حداقل خرید ${minQtyFa} عدد (سری یا جور) است و قیمت عمده ۱۰٪ زیر قیمت تک‌فروشی پایه (بدون کارمزد باسلام) محاسبه می‌شود.`],
      ["لیست قیمت عمده را کجا ببینم و چطور سفارش بدهم؟", `قیمت عمده هر مدل در جدول همین صفحه و به‌صورت اختصاصی در کانال تلگرام المارت (${tgHandle}) درج شده است. برای ثبت سفارش، کد مدل، رنگ، سایز و تعداد (حداقل ${minQtyFa} عدد) را در تلگرام به @aliegball، در روبیکا به ${rubikaHandle} یا به شماره ${STORE.phones.map(fa0).join(" یا ")} بفرستید.`],
      ["خرید عمده به شهرستان ارسال می‌شود؟", "بله. سفارش‌ها با پست و باربری به سراسر ایران و در تبریز با پیک ارسال می‌شوند."],
      ["چه سایزهایی برای عمده دارید؟", `الان از ${cats.length} دسته محصول داریم (${fa(totalBig)} مدل سایز بزرگ تا {MAX}). موجودی هر مدل در صفحه همان محصول به‌روز است.`],
    ];
    const wsUrl = `${ctx.SITE_URL}${path}`;
    const wsLines = catStats.map((s, idx) =>
      `${fa(idx + 1)}) ${CATEGORIES[s.k].name}: ${fa(s.l.length)} مدل فعال${s.catBig.length ? ` (${fa(s.catBig.length)} مدل سایز بزرگ ${s.bigSpan})` : ""}${s.catVid ? ` · ${fa(s.catVid)} ویدیو` : ""} — قیمت عمده ${s.priceSpan}`
    ).join("\n");
    const rawCopyWsText = `📦 خلاصه موجودی و قیمت عمده المارت (${STORE.bazaar}):\nحداقل خرید: ${minQtyFa} عدد (سری یا جور) | قیمت عمده: ۱۰٪ زیر تک‌فروشی پایه (بدون کارمزد باسلام)\nجمع کل: ${fa(live.length)} مدل فعال در ${fa(cats.length)} دسته · ${fa(totalBig)} مدل سایز بزرگ (3XL تا {MAX}) · ${fa(totalVid)} مدل دارای ویدیوی واقعی\n\n${wsLines}\n\nسایزبندی تا {MAX}\nکانال عمده تلگرام: ${STORE.telegram}\nنشانی حجره: ${STORE.address}\nتلفن و پیامک سفارش عمده: ${STORE.phones.map(fa0).join(" / ")}\nمشاهده آنلاین: ${wsUrl}`;
    const copyWsText = fillSizes ? fillSizes(ctx, rawCopyWsText) : rawCopyWsText;
    const rawCopyWsInquiryText = [
      `🤝 سلام، درخواست ثبت سفارش عمده از ${STORE.full} (${STORE.bazaar}):`,
      `• شرایط همکاری: حداقل ${minQtyFa} عدد (۱۰٪ زیر تک‌فروشی پایه بدون کارمزد باسلام)`,
      `• موجودی مرجع سایت: ${fa(live.length)} مدل فعال (${fa(totalBig)} مدل سایز بزرگ تا {MAX} و ${fa(totalVid)} مدل دارای ویدیوی واقعی)`,
      "• دسته‌ها / کد مدل‌های درخواستی: [مثلاً: تیشرت، شلوار اسلش و سایز بزرگ یا کد کالا]",
      "• رنگ و رنج سایز موردنیاز: [مثلاً: L تا {MAX} / سری کامل یا جور]",
      `• تعداد سفارش (حداقل ${minQtyFa} عدد): [تعداد را بنویسید]`,
      "• شهر مقصد ارسال (پست / باربری / پیک تبریز): [نام شهر]",
      "",
      `📢 کانال عمده تلگرام: ${STORE.telegram}`,
      `📞 تماس و پیامک مستقیم: ${STORE.phones.map(fa0).join(" / ")}`,
      `💬 روبیکا: ${rubikaHandle} (${STORE.rubikaOrder})`,
      `🔗 جدول قیمت عمده مدل‌ها: ${wsUrl}#wholesale-models`,
    ].join("\n");
    const copyWsInquiryText = fillSizes ? fillSizes(ctx, rawCopyWsInquiryText) : rawCopyWsInquiryText;
    const wsShareTxt = fillSizes
      ? fillSizes(ctx, `پخش عمده پوشاک مردانه المارت در بازار تبریز (حداقل ${minQtyFa} عدد · ۱۰٪ زیر تک‌فروشی پایه · ${fa(live.length)} مدل آماده تا {MAX})`)
      : `پخش عمده پوشاک مردانه المارت در بازار تبریز (حداقل ${minQtyFa} عدد · ${fa(live.length)} مدل آماده)`;
    const tgShare = `https://t.me/share/url?url=${encodeURIComponent(wsUrl)}&text=${encodeURIComponent(wsShareTxt)}`;
    const waShare = `https://wa.me/?text=${encodeURIComponent(`پخش عمده پوشاک مردانه المارت از بازار سرپوشیده تبریز (حداقل ${minQtyFa} عدد): ${wsUrl}`)}`;
    const quoteRowsHtml = quoteList.map((p) => {
      const pr = priceBreakdown(p);
      const pTitle = short ? short(p) : p.title.split(" | ")[0];
      const catName = CATEGORIES[p.cat] ? CATEGORIES[p.cat].name : "";
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url && I
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${pTitle}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      const szTxt = compactLiveSizes ? compactLiveSizes(p) : (liveSizes(p).join("، ") || "تک‌سایز");
      const isRtlSz = /[\u0600-\u06FF]/.test(szTxt);
      const liveCols = (p.colors || []).filter((_, idx) => (p.colorInStock || []).includes(idx));
      const colTxt = liveCols.length ? liveCols.join("، ") : ((p.colors || []).length ? p.colors.join("، ") : "تک‌رنگ");
      const photoCols = (p.colorImages || []).filter((idx) => p.colors[idx]);
      const galCount = (p.images && p.images.gallery ? p.images.gallery : []).length;
      const photoNote = photoCols.length > 1
        ? `عکس اختصاصی ${fa(photoCols.length)} رنگ`
        : (galCount ? `${fa(galCount)} عکس واقعی حجره` : "عکس استودیویی");
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(pTitle)}</a><small class="tbl-sub">کد مدل: <b class="num">${p.id}</b> · ${esc(catName)}${p.salesWeek > 0 ? " · پرفروش هفته" : ""}</small>${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "مشخصات در صفحه کالا")}</td><td${isRtlSz ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szTxt)}</td><td style="text-align:start;white-space:normal">${esc(colTxt)}<small class="tbl-sub">${esc(photoNote)}</small></td><td><b class="num">${fa(pr.wholesale)}</b> تومان<small class="tbl-sub">حداقل ${minQtyFa} عدد · ۱۰٪ زیر تک‌فروشی پایه</small></td></tr>`;
    }).join("");
    const kidsHub = live.filter((p) => p.cat === "kids" && p.price <= 1000000).length >= 3
      ? ["/c/kids/under-1m/", "لباس پسرانه زیر ۱ میلیون"]
      : ["/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون"];
    return layout(ctx, {
      path,
      title: "تولیدی و پخش عمده پوشاک مردانه تبریز از بازار تبریز",
      desc: `پخش عمده پوشاک مردانه از ${STORE.bazaar}: حداقل خرید ${minQtyFa} عدد با قیمت ۱۰٪ زیر تک‌فروشی پایه. ${fa(live.length)} مدل تیشرت، شلوار اسلش، هودی و سایز بزرگ تا {MAX}.`,
      schema: [crumbSchema(ctx, items), ...(quoteList.length ? [itemList(ctx, quoteList, { name: "مدل‌های آماده خرید عمده پوشاک مردانه المارت", path })] : []), faqSchema(qa)],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>تولیدی و پخش عمده پوشاک مردانه در تبریز</h1><p>المارت ${STORE.full} در ${STORE.bazaar} است و به مغازه‌ها، فروشندگان آنلاین و خریداران تعداد بالا می‌فروشد. حداقل خرید عمده <b>${minQtyFa} عدد</b> (سری یا جور) با قیمت <b>۱۰٪ زیر تک‌فروشی پایه</b> است: ${tel}.</p>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>شرایط خرید عمده و خلاصه موجودی حجره بازار تبریز</span></div><p>هم‌اکنون <b>${fa(live.length)} مدل</b> آماده ارسال در <b>${fa(cats.length)} دسته</b> پوشاک مردانه و پسرانه (شامل <b>${fa(totalBig)} مدل</b> سایز بزرگ در بازه <bdi dir="ltr"><b>3XL</b></bdi> تا <bdi dir="ltr"><b>{MAX}</b></bdi> و <b>${fa(totalVid)} مدل</b> دارای ویدیوی واقعی حجره) برای خرید عمده فعال است. <b>حداقل خرید: ${minQtyFa} عدد</b> (سری یا جور) با قیمت <b>۱۰٪ زیر تک‌فروشی پایه (بدون کارمزد باسلام)</b>؛ لیست قیمت عمده در جدول پایین و <a href="${STORE.telegram}" target="_blank" rel="noopener">کانال تلگرام المارت (<bdi dir="ltr" class="handle">${esc(tgHandle)}</bdi>)</a> منتشر می‌شود.</p><div class="qans-pills"><a class="qans-pill" href="#wholesale-assortment">بازه قیمت عمده دسته‌ها ↓</a><a class="qans-pill" href="#wholesale-models">جدول قیمت عمده (${fa(quoteList.length)} مدل) ↓</a><a class="qans-pill" href="${STORE.telegram}" target="_blank" rel="noopener">کانال عمده تلگرام (${esc(tgHandle)}) ↗</a><button type="button" class="qans-pill" data-copy-tpl="copy-list-wholesale">کپی لیست قیمت عمده برای تلگرام و روبیکا</button><button type="button" class="qans-pill" data-copy-tpl="copy-wholesale-inquiry">کپی فرم آماده سفارش عمده</button><a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a><a class="qans-pill" href="${BASE}/tabriz-bazaar/">نشانی حجره بازار تبریز</a><a class="qans-pill" href="${BASE}/big-size/tabriz/">سایز بزرگ تبریز</a></div></div>
<template id="copy-list-wholesale">${esc(copyWsText)}</template>
<template id="copy-wholesale-inquiry">${esc(copyWsInquiryText)}</template>
</header>
<section class="sec-sm" style="padding-top:8px"><div class="wrap prose" style="max-width:920px">
<h2>شرایط همکاری و نحوه سفارش عمده</h2>
<ul><li><b>حداقل خرید:</b> ${minQtyFa} عدد (امکان انتخاب سری کامل یا جور).</li><li><b>فرمول قیمت عمده:</b> ۱۰٪ زیر قیمت تک‌فروشی پایه (بدون کارمزد باسلام)؛ رند به نزدیک‌ترین ۱۰٬۰۰۰ تومان.</li><li><b>کانال رسمی عمده:</b> فقط قیمت‌های عمده در <a href="${STORE.telegram}" target="_blank" rel="noopener">کانال تلگرام المارت (<bdi dir="ltr" class="handle">${esc(tgHandle)}</bdi>)</a> درج می‌شود.</li></ul>
<ol><li>مدل‌ها را از جدول زیر یا <a href="${BASE}/shop/">فروشگاه</a> انتخاب کنید.</li><li>کد کالا (در صفحه هر محصول)، رنگ، سایز و تعداد (حداقل ${minQtyFa} عدد) را بنویسید یا از دکمه کپی فرم سفارش کمک بگیرید.</li><li>در <a href="https://t.me/aliegball" target="_blank" rel="noopener">تلگرام (<bdi dir="ltr" class="handle">@aliegball</bdi>)</a>، <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener">روبیکا (<bdi dir="ltr" class="handle">${esc(rubikaHandle)}</bdi>)</a> یا به شماره ${tel} پیام بدهید تا موجودی و هزینه ارسال را قطعی کنیم.</li></ol>
<p>آدرس حجره: ${STORE.address}. ارسال به سراسر ایران با پست و باربری و در تبریز با پیک.</p>
<h2 id="wholesale-assortment">خلاصه موجودی فعال عمده به تفکیک دسته، سایز بزرگ (3XL تا {MAX}) و ویدیوی واقعی</h2>
<div class="tbl-scroll"><table><thead><tr><th>دسته کالا</th><th>مدل فعال</th><th>سایز بزرگ (3XL تا {MAX})</th><th>ویدیوی واقعی حجره</th><th>بازه قیمت عمده (حداقل ${minQtyFa} عدد)</th></tr></thead><tbody>${catStats.map((s) => `<tr><td style="text-align:start;font-weight:700"><a href="${BASE}/c/${CATEGORIES[s.k].slug}/">${CATEGORIES[s.k].name}</a></td><td class="num">${fa(s.l.length)} مدل</td><td>${s.bigText}</td><td>${s.vidText}</td><td class="num">${s.priceSpan}</td></tr>`).join("")}<tr><th style="text-align:start">جمع کل موجودی آماده فروش عمده</th><th class="num">${fa(live.length)} مدل فعال</th><th>${fa(totalBig)} مدل (3XL تا {MAX})</th><th>${fa(totalVid)} مدل دارای ویدیو</th><th>حداقل ${minQtyFa} عدد · ۱۰٪ زیر تک‌فروشی پایه</th></tr></tbody></table></div>
<p>مبالغ جدول بالا قیمت عمده (۱۰٪ زیر تک‌فروشی پایه بدون کارمزد باسلام) برای خرید حداقل ${minQtyFa} عدد هستند. برای استعلام تیراژ بالا و همکاری مداوم فروشگاهی تماس بگیرید یا در کانال تلگرام همراه باشید.</p>
<p style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="btn btn-ink" data-copy-tpl="copy-wholesale-inquiry">کپی متن آماده سفارش عمده</button><a class="btn btn-ghost" href="${STORE.telegram}" target="_blank" rel="noopener">عضویت در کانال عمده تلگرام (<bdi dir="ltr" class="handle">${esc(tgHandle)}</bdi>)</a><a class="btn btn-ghost" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">پیام در روبیکا (<bdi dir="ltr" class="handle">${esc(rubikaHandle)}</bdi>)</a></p>
${(() => {
  const wsHubs = [
    kidsHub,
    ["/c/pants/under-2m/", "شلوار زیر ۲ میلیون"],
    ["/c/tshirt/black/", "تیشرت مشکی مردانه"],
    ["/c/polo/cream/", "پولوشرت کرمی"],
    ["/c/pants/gray/", "شلوار طوسی"],
  ].map(([h, lbl]) => `<a href="${BASE}${h}">${lbl}</a>`).join(" · ");
  const wsProds = [
    [65850316, "پیژامه تترون چهارخانه تولید المارت"],
    [58203944, "شلوار راحتی نخی پسرانه"],
    [58203280, "اسلش نیم‌بگ پنبه‌ای نوجوان"],
    [50020130, "اسلش کتان کشی پسرانه"],
    [36616537, "اسلش کتان پسرانه ۸۰ و ۹۰"],
    [64346408, "دورس حوله‌ای پسرانه"],
    [65848769, "اسلش کتان کشی جیب‌پشت زیپ‌دار"],
    [65848172, "اسلش کتان کشی راسته نایک"],
  ].map(([id, lbl]) => {
    const pr = live.find((x) => x.id === id);
    return pr ? `<a href="${BASE}/p/${pr.id}/">${lbl}</a>` : null;
  }).filter(Boolean).join(" · ");
  return `<p class="note-sm"><b>دسته‌های پرتقاضا برای همکاری و بوتیک‌ها:</b> ${wsHubs}${wsProds ? `.<br><b>مدل‌های پایه و اقتصادی آماده سفارش تعداد:</b> ${wsProds}` : ""}.</p>`;
})()}
<h2>سوالات خرید عمده</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</div></section>
<section class="sec-sm" id="wholesale-models"><div class="wrap prose pillar-compare"><h2>جدول کامل مدل‌های آماده خرید عمده (کد مدل، جنس، سایز و قیمت عمده)</h2><p class="note-sm">کد مدل‌های موردنظر، رنگ، بازه سایز و تعداد درخواستی (حداقل ${minQtyFa} عدد) را در <a href="https://t.me/aliegball" target="_blank" rel="noopener">تلگرام</a>، <a href="${STORE.rubikaOrder}" target="_blank" rel="noopener">روبیکا</a> یا به شماره ${tel} بفرستید. مبالغ ستون آخر <b>قیمت عمده</b> (۱۰٪ زیر تک‌فروشی پایه، بدون کارمزد باسلام) هستند.</p><div class="tbl-scroll"><table><thead><tr><th>مدل و کد استعلام</th><th>جنس پارچه</th><th>رنج سایز موجود</th><th>رنگ‌بندی و عکس رنگ‌ها</th><th>قیمت عمده (حداقل ${minQtyFa} عدد)</th></tr></thead><tbody>${quoteRowsHtml}</tbody></table></div></div></section>
<section class="sec-sm"><div class="wrap"><div class="sec-head"><div><span class="kicker">پرفروش‌ها</span><h2>مدل‌های پرفروش</h2></div><a class="link" href="${BASE}/shop/">همه مدل‌ها</a></div><div class="grid">${live.slice().sort(rank).slice(0, 8).map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>`,
    });
  }

  return { sizePages, sizePage, bigCats, bigCat, BIG_CATS, shoeChart, shoePage, shoeSizes, shoeSizePage, wholesale };
};
