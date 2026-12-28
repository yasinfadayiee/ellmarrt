// Size-chart pages per garment, for «جدول سایز تیشرت مردانه» / «جدول سایز شلوار اسلش مردانه» (search console: these
// questions reach page 1 with /size-guide/):
//   /size/tshirt/  /size/pants/
// = the size-guide rows for that garment + every in-stock model's own chart (seller numbers, measured flat) + the
// in-stock models. Nothing is typed per page; numbers come from SIZE_ROWS, PANTS and measures().
const { measures } = require("./measures");

const GARMENTS = {
  tshirt: { cats: ["tshirt", "polo", "sweat"], h1: "جدول سایز تیشرت مردانه", noun: "تیشرت", cols: ["عرض سینه", "قد", "عرض شانه", "قد آستین"], key: "عرض سینه", also: "پولوشرت، هودی و بلوز" },
  hoodie: { cats: ["sweat"], h1: "جدول سایز هودی و دورس مردانه", noun: "هودی و دورس", cols: ["عرض سینه", "قد", "عرض شانه", "قد آستین"], key: "عرض سینه", also: "سویشرت زیپ‌دار و بلوز آستین‌بلند" },
  pants: { cats: ["pants", "shorts"], h1: "جدول سایز شلوار اسلش مردانه", noun: "شلوار", cols: ["دور کمر", "قد", "فاق", "عرض ران", "عرض دمپا"], key: "قد", also: "شلوار راحتی، کارگو و شلوارک" },
};
// same groups as the pants table on /size-guide/ (weight, pants length)
const PANTS = { L: ["۶۵ تا ۸۵", "۱۰۰"], XL: ["۶۵ تا ۸۵", "۱۰۰"], "2XL": ["۸۵ تا ۹۵", "۱۰۵"], "3XL": ["۹۰ تا ۱۰۵", "۱۱۰"], "4XL": ["۱۰۵ تا ۱۲۰", "۱۱۰"], "5XL": ["۱۲۰ به بالا", "۱۱۰"], "6XL": ["۱۲۰ به بالا", "۱۱۰"] };

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, SIZE_ROWS, fa, fa0, discountPct, hasOffers, esc, I, short, liveSizes, compactLiveSizes, pillarDimCell, STORE, fillSizes, isHubRouteLive, sizeSpanHtml }) => {
  const ORDER = SIZE_ROWS.map((r) => r[0]);
  const rank = (a, b) => (b.sales || 0) - (a.sales || 0) || a.price - b.price;
  const rankCompare = (a, b) => (Boolean(b.video && b.video.url) - Boolean(a.video && a.video.url)) || ((discountPct ? discountPct(b) : 0) - (discountPct ? discountPct(a) : 0)) || ((b.salesWeek || 0) - (a.salesWeek || 0)) || rank(a, b);
  const sizeLink = (ctx, z) => `<a href="${ctx.BASE}/size/${z.toLowerCase()}/">${z}</a>`;

  const garmentList = (ctx, k) => ctx.products.filter((p) => p.inStock && GARMENTS[k].cats.includes(p.cat)).sort(rank);
  const garmentCharts = (ctx, k) => garmentList(ctx, k).map((p) => ({ p, m: measures(p) }))
    .filter((x) => x.m && x.m.rows.some(([, v]) => GARMENTS[k].cols.some((c) => v[c])));
  const garmentKinds = (ctx) => Object.keys(GARMENTS).filter((k) => garmentList(ctx, k).length >= 4);

  function garmentPage(ctx, k) {
    const { BASE } = ctx;
    const G = GARMENTS[k];
    const list = garmentList(ctx, k);
    const charts = garmentCharts(ctx, k);
    const path = `/size/${k}/`;
    const items = [["/", "خانه"], ["/size-guide/", "سایزیاب و جدول سایز"], [path, G.h1]];
    const cols = G.cols.filter((c) => charts.some(({ m }) => m.rows.some(([, v]) => v[c])));
    // one measure of one size across all charted models: [min, max, count]
    const spread = (z, c) => {
      const n = charts.map(({ m }) => { const r = m.rows.find(([q]) => q === z); return r ? parseFloat(r[1][c]) : NaN; }).filter((x) => !isNaN(x));
      return n.length ? [Math.min(...n), Math.max(...n), n.length] : null;
    };
    const qa = ORDER.map((z) => [z, spread(z, G.key)]).filter(([, r]) => r && r[2] >= 2).slice(0, 4).map(([z, r]) => [
      `${G.key} ${G.noun} سایز ${z} چند سانت است؟`,
      `در ${fa(r[2])} مدل المارت که جدول اندازه دارند، ${G.key} سایز ${z} ${r[0] === r[1] ? fa0(r[0]) : `از ${fa0(r[0])} تا ${fa0(r[1])}`} سانتی‌متر است (لباس صاف روی میز).`,
    ]);
    qa.push(k === "hoodie"
      ? ["عرض سینه هودی و دورس را چطور اندازه بگیرم؟", "هودی یا دورسی که اندازه‌تان است را صاف روی میز بگذارید و فاصله زیر یک بغل تا زیر بغل دیگر را اندازه بگیرید؛ این عدد را با ستون «عرض سینه» مقایسه کنید. اگر زیر آن لباس دیگری می‌پوشید کمی آزادی بیشتر در نظر بگیرید."]
      : k !== "pants"
        ? ["عرض سینه را چطور اندازه بگیرم؟", "تیشرتی که اندازه‌تان است را صاف روی میز بگذارید و فاصله زیر یک بغل تا زیر بغل دیگر را اندازه بگیرید؛ این عدد را با ستون «عرض سینه» مقایسه کنید. دور سینه تقریباً دو برابر این عدد است."]
        : ["دور کمر و فاق شلوار را چطور اندازه بگیرم؟", "شلواری که اندازه‌تان است را صاف روی میز بگذارید. عرض کمر را از یک لبه تا لبه دیگر و فاق را از درز وسط پا تا لبه کمر اندازه بگیرید و با جدول مقایسه کنید. در شلوارهای کمرکش، عدد کمتر حالت آزاد و عدد بیشتر حالت کشیده است."]);
    if (k === "pants") {
      qa.push([
        "تفاوت ارتفاع فاق (۳۰ تا ۳۹ سانت)، برش خشتک‌دار و پهنای کمر کشسانی روی میز در چیست؟",
        "ارتفاع فاق فاصله درز وسط پا تا لبه بالای کمر است و از ۳۰–۳۴ سانت در مدل‌های اسپرت استاندارد تا ۳۴–۳۹ سانت در مدل‌های خشتک‌دار، سایز بزرگ و زیرشلواری کرکی متغیر است. در شلوارهای کمرکش روی میز، عدد کوچک‌تر پهنای کمر بدون کشش و عدد بزرگ‌تر بیشترین باز شدن کش (معادل دور کامل کمر حدود دو برابر آن) است و برش خشتک‌دار با یک تکه‌دوزی اضافه در درز وسط، کشیدگی ران را هنگام نشستن طولانی و رانندگی حذف می‌کند.",
      ]);
    }

    const general = k !== "pants"
      ? `<table><thead><tr><th>سایز</th><th>وزن (کیلوگرم)</th><th>قد شما (سانتی‌متر)</th><th>عرض سینه ${k === "hoodie" ? "لباس" : "تیشرت"}</th><th>قد ${k === "hoodie" ? "لباس" : "تیشرت"}</th></tr></thead><tbody>${SIZE_ROWS.map((r) => `<tr><td style="direction:ltr;font-weight:800">${sizeLink(ctx, r[0])}</td><td>${r[2]}</td><td>${r[1]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join("")}</tbody></table>`
      : `<table><thead><tr><th>سایز</th><th>وزن (کیلوگرم)</th><th>قد شلوار (سانتی‌متر)</th></tr></thead><tbody>${ORDER.map((z) => `<tr><td style="direction:ltr;font-weight:800">${sizeLink(ctx, z)}</td><td>${PANTS[z][0]}</td><td>${PANTS[z][1]}</td></tr>`).join("")}</tbody></table>`;
    const vidBtnOf = (p, wrap = true) => {
      if (!p.video || !p.video.url || !I) return "";
      const vdur = p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const lbl = short ? short(p) : p.title.split(" | ")[0];
      const btn = `<button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${lbl}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button>`;
      return wrap ? `<div class="tbl-vid-wrap">${btn}</div>` : btn;
    };
    const modelTable = ({ p, m }) => {
      const c = cols.filter((x) => m.rows.some(([, v]) => v[x]));
      const dp = discountPct ? discountPct(p) : 0;
      const priceBar = `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0 10px"><span class="tbl-price"><b class="num">${fa(p.price)}</b> تومان${dp ? ` <span class="disc-badge num">${fa(dp)}٪ تخفیف</span><s class="old-price num">${fa(p.oldPrice)}</s>` : ""}</span>${vidBtnOf(p, false)}</div>`;
      return `<h3><a href="${BASE}/p/${p.id}/">${p.title}</a></h3>${priceBar}<div class="msr-t"><table><thead><tr><th>سایز</th>${c.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${m.rows.map(([z, v]) => `<tr><td style="direction:ltr;font-weight:800">${z}</td>${c.map((x) => `<td class="num">${v[x] ? fa0(v[x]) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    };
    const compareRows = [...list].sort(rankCompare).slice(0, 12).map((p) => {
      const dp = discountPct ? discountPct(p) : 0;
      const szList = compactLiveSizes ? compactLiveSizes(p) : (liveSizes ? liveSizes(p).join("، ") : "—");
      const isRtlSz = /[\u0600-\u06FF]/.test(szList);
      const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
      const discCell = dp
        ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
        : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
      const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(short ? short(p) : p.title.split(" | ")[0])}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtnOf(p, true)}</td><td style="text-align:start;white-space:normal">${esc(p.material || "مشخصات در صفحه کالا")}</td><td${isRtlSz ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${esc(szList || "—")}</td><td style="white-space:normal">${pillarDimCell ? pillarDimCell(p) : "—"}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
    }).join("");
    const compareSec = compareRows
      ? `<section class="sec-sm" id="garment-compare"><div class="wrap prose pillar-compare"><h2>جدول مقایسه سایز، تخفیف و ویدیوی مدل‌های ${G.noun}</h2><div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>جنس پارچه</th><th>سایزهای موجود</th><th>ابعاد ثبت‌شده / الگو</th><th>درصد تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${compareRows}</tbody></table></div><p class="note-sm">دکمه‌های «پخش سریع ویدیو» ویدیوی واقعی همان مدل را بدون ترک صفحه پخش می‌کنند.</p></div></section>`
      : "";
    const min = Math.min(...list.map((p) => p.price));
    const maxDisc = discountPct ? Math.max(0, ...list.map(discountPct)) : 0;
    const chartColSpan = (colName) => {
      const nums = charts
        .flatMap(({ m }) => m.rows.flatMap(([, v]) => String(v[colName] || "").match(/\d+(?:\.\d+)?/g) || []))
        .map(Number)
        .filter(Number.isFinite);
      if (!nums.length) return "";
      const lo = Math.min(...nums), hi = Math.max(...nums);
      return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
    };
    const chestSpan = k !== "pants" ? chartColSpan("عرض سینه") : "";
    const extractPantsSingleAndChartSpan = (colName, attrRe) => {
      const nums = [
        ...charts.flatMap(({ m }) => m.rows.flatMap(([, v]) => String(v[colName] || "").match(/\d+(?:\.\d+)?/g) || [])),
        ...list.flatMap((p) => {
          if (measures(p)) return [];
          const rawDim = String((p.attrs.find(([ak]) => ak === "ابعاد") || [])[1] || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
          return [...rawDim.matchAll(attrRe)].flatMap((x) => [x[1], x[2]].filter(Boolean));
        }),
      ].map(Number).filter(Number.isFinite);
      if (!nums.length) return "";
      const lo = Math.min(...nums), hi = Math.max(...nums);
      return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
    };
    const waistSpan = k === "pants"
      ? (extractPantsSingleAndChartSpan("دور کمر", /(?:عرض|دور)\s*کمر[^0-9]{0,28}(\d{2,3}(?:\.\d+)?)(?:\s*تا\s*(\d{2,3}(?:\.\d+)?))?/g) || chartColSpan("دور کمر"))
      : "";
    const riseSpan = k === "pants"
      ? extractPantsSingleAndChartSpan("فاق", /(?:ارتفاع\s*)?فاق[^0-9]{0,20}(\d{2,3}(?:\.\d+)?)(?:\s*تا\s*(\d{2,3}(?:\.\d+)?))?/g)
      : "";
    const thighSpan = k === "pants"
      ? extractPantsSingleAndChartSpan("عرض ران", /عرض\s*ران[^0-9]{0,20}(\d{2,3}(?:\.\d+)?)(?:\s*تا\s*(\d{2,3}(?:\.\d+)?))?/g)
      : "";
    const lenSpan = k === "pants"
      ? (extractPantsSingleAndChartSpan("قد", /قد[^0-9]{0,20}(\d{2,3}(?:\.\d+)?)(?:\s*تا\s*(\d{2,3}(?:\.\d+)?))?/g) || chartColSpan("قد"))
      : chartColSpan("قد");
    const allMeasuredCount = ctx.products.filter((p) => p.inStock && Boolean(measures(p))).length;
    const prodAnchor = (id, label) => {
      const pr = ctx.products.find((x) => x.id === id && x.inStock);
      return pr ? `<a href="${BASE}/p/${pr.id}/">${label}</a>` : label;
    };
    const hubAnchor = (href, label, cls = "") => {
      if (isHubRouteLive && !isHubRouteLive(ctx, href)) return "";
      return `<a${cls ? ` class="${cls}"` : ""} href="${BASE}${href}">${label}</a>`;
    };
    const pantsRiseSec = k === "pants"
      ? `<section class="sec-sm bg-cream" id="pants-rise-waist-guide"><div class="wrap prose" style="max-width:820px">
<h2>راهنمای تطبیق ارتفاع فاق (${riseSpan || "۳۰ تا ۳۹"} سانت)، برش خشتک‌دار و پهنای کمر کشسانی روی میز</h2>
<p>در <b>${fa(allMeasuredCount)} جدول اندازه سانتی‌متری واقعی</b> سایت المارت و ۵ مدل تک‌سایز/فری‌سایز اندازه‌گیری‌شده روی میز، سه معیار زیر کنار قد شلوار مانع تنگی در ران و پایین افتادن کمر هنگام نشستن می‌شوند:</p>
<ul>
<li><b>نحوه خواندن پهنای کمر کشسانی روی میز (${waistSpan || "۳۲ تا ۷۰"} سانت):</b> عدد کوچک‌تر پهنای کمر شلوار روی سطح صاف بدون کشش، و عدد بزرگ‌تر بیشترین باز شدن کش روی میز است. برای به دست آوردن <b>دور کامل کمر قابل‌پوشش</b>، هر دو عدد را ضرب‌در ۲ کنید (برای نمونه پهنای کمر ۳۴ تا ۶۰ سانت برای دور کمر حدود ۶۸ تا ۱۲۰ سانت مناسب است).</li>
<li><b>انتخاب ارتفاع فاق (${riseSpan || "۳۰ تا ۳۹"} سانت):</b> فاق فاصله درز وسط پا تا لبه بالای کمر است. فاق ۳۰ تا ۳۳ سانت روی استخوان لگن می‌نشیند؛ برای آقایان قدبلند، شکم‌دار یا سایز بزرگ تا {MAX:pants}، فاق <b>۳۴ تا ۳۹ سانت</b> پوشش کاملی روی کمر هنگام خم شدن و رانندگی ایجاد می‌کند.</li>
<li><b>مزیت برش خشتک‌دار و آزادی ران (${thighSpan ? `عرض ران ${thighSpan} سانت` : "برش آزاد ران"}):</b> در ${hubAnchor("/c/pants/gusset/", "شلوارهای راحتی خشتک‌دار") || "شلوارهای خشتک‌دار"} یک تکه‌دوزی اضافه در درز میانی فاق قرار دارد تا هنگام چهارزانو نشستن و حرکت، فشار مستقیم روی دوخت وسط نیافتد.</li>
</ul>
<div class="tbl-scroll"><table><thead><tr><th>گروه اندام و کاربرد</th><th>ارتفاع فاق</th><th>پهنای کمر کشسانی روی میز (× ۲ = دور کمر)</th><th>نوع برش و پیشنهاد مدل موجود</th></tr></thead><tbody>
<tr><td style="text-align:start;white-space:normal"><b>اسپرت و بیرون‌پوش استاندارد (L تا 2XL)</b></td><td class="num">۳۰ تا ۳۴ سانت</td><td class="num">۳۲ تا ۵۲ سانت (دور کمر ~۶۴ تا ۱۰۴)</td><td style="text-align:start;white-space:normal">ایستایی مرتب روزمره: ${prodAnchor(68414794, "کتان کشی اسپرت")} · ${prodAnchor(68948864, "مازراتی دبل کمرکش")}</td></tr>
<tr><td style="text-align:start;white-space:normal"><b>تک‌سایز و فری‌سایز خشتک‌دار منزل</b></td><td class="num">۳۴ تا ۳۷ سانت</td><td class="num">۳۴ تا ۶۰ سانت (یا دور کمر ۴۴ تا ۵۶ در تترون)</td><td style="text-align:start;white-space:normal">برش خشتک‌دار بدون کشیدگی درز: ${prodAnchor(70924612, "راحتی خشتک‌دار طوسی")} · ${prodAnchor(65850316, "پیژامه تترون")} · ${prodAnchor(70925545, "پشمی نخی گرم")}</td></tr>
<tr><td style="text-align:start;white-space:normal"><b>زیرشلواری و داخل کرکی زمستانی</b></td><td class="num">۳۴ تا ۳۹ سانت</td><td class="num">۳۸ تا ۶۸ سانت (دور کمر ~۷۶ تا ۱۳۶)</td><td style="text-align:start;white-space:normal">گرمای دی‌ماه و فاق بلند: ${prodAnchor(70923642, "زیرشلواری بافت کرکی ۳ رنگ")} · ${prodAnchor(69808106, "داخل کرکی فوتر")}</td></tr>
<tr><td style="text-align:start;white-space:normal"><b>سایز بزرگ و ران پر (3XL تا {MAX:pants})</b></td><td class="num">۳۲ تا ۳۷ سانت</td><td class="num">۳۹ تا ۷۰ سانت (ران ۳۳ تا ۴۰ سانت)</td><td style="text-align:start;white-space:normal">قد ۱۰۵ تا ۱۱۵ سانت بدون جمع‌شدن: ${prodAnchor(70295080, "نخی خشتک‌دار ۳ جیب زیپ‌دار")} · ${prodAnchor(70301643, "کتان کشی زیتونی")} · ${prodAnchor(70297648, "کتان راسته تا 6XL")} · ${prodAnchor(54125344, "کتان کشی 4XL–6XL")}</td></tr>
</tbody></table></div>
<p class="note-sm">برای مشاهده یک‌جای مدل‌های آزادی حرکت در درز وسط، صفحه ${hubAnchor("/c/pants/gusset/", "شلوار راحتی خشتک‌دار مردانه") || "شلوار خشتک‌دار"} و برای مقایسه مدل‌های گرم زیرپوشی، بخش ${hubAnchor("/c/pants/thermal/", "شلوار گرم زمستانی و زیرشلواری کرکی") || "شلوار گرم زمستانی"} را ببینید.</p>
</div></section>`
      : "";
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `${G.h1} در المارت (${fa(list.length)} مدل موجود و ${fa(charts.length)} جدول سانتی‌متر واقعی از ${fa(min)} تومان):`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const copyTplId = `copy-list-garment-${k}`;
    const sizeGuideLines = k === "pants"
      ? ORDER.map((z) => `• سایز ${z}: وزن ${PANTS[z][0]} کیلو | قد شلوار حدود ${PANTS[z][1]} سانت`).join("\n")
      : SIZE_ROWS.map((r) => `• سایز ${r[0]}: وزن ${r[2]} کیلو | قد شما ${r[1]} سانت | عرض سینه الگو ${r[3]} و قد لباس ${r[4]} سانت`).join("\n");
    const modelLines = [...list].sort(rankCompare).slice(0, 8).map((p, idx) => {
      const dp = discountPct ? discountPct(p) : 0;
      const lbl = short ? short(p) : p.title.split(" | ")[0];
      const szList = compactLiveSizes ? compactLiveSizes(p) : (liveSizes ? liveSizes(p).join("، ") : "—");
      return `${fa(idx + 1)}) ${lbl} — سایز ${szList} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    }).join("\n");
    const rawCopyGarmentText = `📏 خلاصه ${G.h1} و مدل‌های آماده ارسال — المارت (${STORE ? STORE.bazaar : "بازار سرپوشیده تبریز"}):\n\n${sizeGuideLines}\n\nمدل‌های منتخب آماده ارسال (${fa(list.length)} مدل از ${fa(min)} تومان):\n${modelLines}\n\nارسال از روز اول کاری از بازار تبریز به سراسر ایران و پیک تبریز\nجدول کامل سانتی‌متری: ${pageUrl}`;
    const copyGarmentText = fillSizes ? fillSizes(ctx, rawCopyGarmentText) : rawCopyGarmentText;
    const qansSummary = k === "pants"
      ? `برای انتخاب سایز دقیق <b>${G.noun}</b>، شلوار راحت خود را صاف روی میز بگذارید و <b>پهنای کمر</b> (عادی تا کشیده${waistSpan ? `؛ <b class="num">${waistSpan}</b> سانتی‌متر` : ""})، <b>فاق</b> و <b>قد شلوار</b>${lenSpan ? ` (<b class="num">${lenSpan}</b> سانتی‌متر)` : ""} را با جدول <b>${fa(charts.length)} مدل</b> واقعی مقایسه کنید. در سایزبندی المارت از <bdi dir="ltr">L–XL</bdi> (۶۵–۸۵ کیلو) تا <b>{MAX:${G.cats[0]}}</b> (۱۲۰ کیلو به بالا) پوشش دارد و هم‌اکنون <b>${fa(list.length)} مدل</b> از <b class="num">${fa(min)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف</b>)` : ""} آماده ارسال است.`
      : `برای تطبیق دقیق سایز <b>${G.noun}</b>، لباس راحت خود را صاف روی میز پهن کنید و فاصله <b>زیر بغل تا زیر بغل (عرض سینه)</b>${chestSpan ? ` (<b class="num">${chestSpan}</b> سانتی‌متر در مدل‌های جدول‌دار)` : ""} و <b>قد لباس</b>${lenSpan ? ` (<b class="num">${lenSpan}</b> سانتی‌متر)` : ""} را با جدول <b>${fa(charts.length)} مدل</b> واقعی مقایسه کنید${k === "hoodie" ? " (برای لایه‌پوشی روی تیشرت ۲ تا ۳ سانت آزادی اضافه بگیرید)" : ""}. سایزبندی از <bdi dir="ltr">L</bdi> (۶۶–۷۵ کیلو) تا <b>{MAX:${G.cats[0]}}</b> است و <b>${fa(list.length)} مدل</b> از <b class="num">${fa(min)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف</b>)` : ""} موجود است.`;
    const extraHubPills = (k === "tshirt"
      ? [
          ["/c/tshirt/boxy/", "تیشرت باکسی و اورسایز"],
          ["/c/tshirt/cotton/", "تیشرت نخ پنبه"],
          ["/c/tshirt/jade/", "تیشرت سبز یشمی"],
          ["/c/tshirt/white/", "تیشرت سفید مردانه"],
        ]
      : k === "hoodie"
        ? [
            ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"],
            ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"],
            ["/c/sweatshirt/set/", "ست بلوز و شلوار"],
            ["/big-size/sweatshirt/", "هودی و دورس سایز بزرگ"],
          ]
        : [
            ["/c/pants/black/", "شلوار مشکی مردانه"],
            ["/c/pants/drawstring/", "شلوار کمرکش و بنددار"],
            ["/c/pants/gusset/", "شلوار راحتی خشتک‌دار"],
            ["/big-size/pants/", "شلوار سایز بزرگ تا {MAX:pants}"],
            ["/size/shoes/", "جدول سایز کفش"],
          ]
    ).map(([href, lbl]) => hubAnchor(href, lbl, "qans-pill")).filter(Boolean).join("");
    const others = garmentKinds(ctx).filter((x) => x !== k).map((x) => ` · <a href="${BASE}/size/${x}/">${GARMENTS[x].h1}</a>`).join("");

    const hubLinksList = (k === "tshirt"
      ? [
          ["/c/tshirt/boxy/", "تیشرت باکسی و اورسایز"],
          ["/c/tshirt/cotton/", "تیشرت نخ پنبه"],
          ["/c/tshirt/jade/", "تیشرت سبز یشمی"],
          ["/c/tshirt/black/", "تیشرت مشکی"],
          ["/c/tshirt/cream/", "تیشرت کرمی"],
          ["/c/polo/english-collar/", "تیشرت یقه انگلیسی"],
          ["/c/polo/black/", "پولوشرت مشکی"],
          ["/c/polo/white/", "پولوشرت سفید"],
          ["/c/polo/cream/", "پولوشرت کرمی"],
          ["/c/polo/navy/", "پولوشرت سرمه‌ای"],
          ["/c/polo/nescafe/", "پولوشرت نسکافه‌ای"],
          ["/c/polo/gray/", "پولوشرت طوسی"],
        ]
      : k === "hoodie"
        ? [
            ["/c/sweatshirt/long-sleeve/", "بلوز آستین‌بلند"],
            ["/c/sweatshirt/zip/", "سویشرت زیپ‌دار"],
            ["/c/sweatshirt/set/", "ست بلوز و شلوار"],
            ["/c/sweatshirt/navy/", "دورس و هودی سرمه‌ای"],
            ["/c/sweatshirt/lycra/", "دورس و هودی لاکرادار"],
            ["/c/sweatshirt/brown/", "دورس و هودی قهوه‌ای"],
            ["/c/sweatshirt/burgundy/", "دورس زرشکی"],
            ["/c/sweatshirt/green/", "دورس سبز"],
            ["/c/tshirt/cotton/", "تیشرت نخ پنبه"],
            ["/c/tshirt/black/", "تیشرت مشکی"],
            ["/c/tshirt/white/", "تیشرت سفید"],
            ["/c/polo/cream/", "پولوشرت کرمی"],
            ["/c/polo/navy/", "پولوشرت سرمه‌ای"],
            ["/c/polo/gray/", "پولوشرت طوسی"],
          ]
        : [
            ["/c/pants/black/", "شلوار مشکی"],
            ["/c/pants/navy/", "شلوار سرمه‌ای"],
            ["/c/pants/gray/", "شلوار طوسی"],
            ["/c/pants/jade/", "شلوار یشمی"],
            ["/c/pants/stem-green/", "شلوار سبز ساقه‌ای"],
            ["/c/pants/gusset/", "شلوار راحتی خشتک‌دار"],
            ["/c/pants/thermal/", "شلوار گرم و زیرشلواری کرکی"],
            ["/c/pants/under-1500k/", "شلوار زیر ۱٫۵ میلیون"],
            ["/c/pants/under-2m/", "شلوار زیر ۲ میلیون"],
            ["/size/shoes/41/", "کفش سایز ۴۱"],
            ["/size/shoes/42/", "کفش سایز ۴۲"],
            ["/size/shoes/43/", "کفش سایز ۴۳"],
            ["/size/shoes/44/", "کفش سایز ۴۴"],
            ["/size/shoes/45/", "کفش سایز ۴۵"],
          ]
    ).map(([href, lbl]) => hubAnchor(href, lbl)).filter(Boolean).join(" · ");
    const hubLinksPrefix = k === "tshirt"
      ? "استایل و رنگ‌های پرمراجعه تیشرت و یقه‌دار"
      : k === "hoodie"
        ? "مدل‌های لباس گرم و زیرلایه مناسب زیر هودی و سویشرت"
        : "مدل، رنگ و بودجه شلوار و تطبیق شماره کفش";
    const hubLinksHtml = hubLinksList ? `<p>${hubLinksPrefix}: ${hubLinksList}.</p>` : "";

    return layout(ctx, {
      path,
      title: k === "hoodie"
        ? `${G.h1} (L تا {MAX:${G.cats[0]}} به سانتی‌متر) | المارت`
        : `${G.h1} | سایز L تا {MAX:${G.cats[0]}} به سانتی‌متر | المارت`,
      desc: `${G.h1} بر اساس قد و وزن${charts.length ? ` و اندازه واقعی ${fa(charts.length)} مدل (${cols.slice(0, 3).join("، ")})` : ""} به سانتی‌متر؛ روش اندازه‌گیری در خانه و ${fa(list.length)} مدل موجود از ${fa(min)} تومان.`,
      image: `${ctx.SITE_URL}/assets/og/${list[0].id}.jpg`,
      schema: [crumbSchema(ctx, items), faqSchema(qa), itemList(ctx, list, { name: G.h1, path })],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>${G.h1}</h1><p class="phead-meta">${fa(list.length)} مدل موجود · از <b class="num">${fa(min)}</b> تومان</p></header>
<section class="sec-sm" id="garment-models" style="padding-top:10px"><div class="wrap"><div class="grid">${list.slice(0, 12).map((p, i) => card(ctx, p, i < 2)).join("")}</div></div></section>
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>تطبیق فوری ${k === "pants" ? "دور کمر و قد شلوار" : "عرض سینه و قد لباس"} به سانتی‌متر</span></div><p>${qansSummary}</p><div class="qans-pills"><a class="qans-pill" href="#garment-general">جدول قد و وزن ↓</a>${k === "pants" ? `<a class="qans-pill" href="#pants-rise-waist-guide">راهنمای فاق و کمر کشسانی ↓</a>` : ""}<a class="qans-pill" href="#garment-compare">جدول مقایسه قیمت و ویدیو ↓</a><a class="qans-pill" href="#garment-models">مدل‌های موجود (${fa(list.length)}) ↓</a>${charts.length ? `<a class="qans-pill" href="#garment-real-cm">اندازه واقعی ${fa(charts.length)} مدل ↓</a>` : ""}${extraHubPills}${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی جدول سایز و مدل‌ها برای تلگرام و روبیکا</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="${copyTplId}">${esc(copyGarmentText)}</template></div></section>
<section class="sec-sm" id="garment-general" style="padding-top:8px"><div class="wrap prose" style="max-width:820px">
<h2>سایز ${G.noun} بر اساس قد و وزن</h2>${general}<p class="note-sm">انتخاب سایز مستقیم بر اساس وزن (کیلوگرم): ${[70, 80, 90, 115, 125, 140, 150].map((w) => `<a href="${BASE}/size/weight/${w}/">وزن ${fa0(w)} کیلو</a>`).join(" · ")}</p>${k === "pants" ? `<p class="note-sm">برای نوجوانان و وزن زیر ۶۵ کیلوگرم (قد شلوار ۶۰ تا ۹۵ سانتی‌متر): ${[["/c/kids/slash/", "شلوار اسلش پسرانه"], ["/c/kids/under-1m/", "پوشاک پسرانه زیر ۱ میلیون"], ["/c/kids/under-1500k/", "لباس پسرانه زیر ۱٫۵ میلیون"]].map(([href, lbl]) => hubAnchor(href, lbl)).filter(Boolean).join("، ")}${(() => {
  const kidsLinks = [[50020130, "اسلش کتان بغل‌نوار"], [58203280, "اسلش نیم‌بگ پنبه‌ای"], [58203944, "راحتی نخی سبک"], [36616537, "اسلش کتان ۸۰ و ۹۰"]]
    .map(([id, lbl]) => {
      const pr = ctx.products.find((x) => x.id === id && x.inStock);
      return pr ? `<a href="${BASE}/p/${pr.id}/">${lbl}</a>` : null;
    }).filter(Boolean);
  return kidsLinks.length ? ` (${kidsLinks.join(" · ")})` : "";
})()} را ببینید.</p>` : ""}
</div></section>
${pantsRiseSec}
${compareSec}
<section class="sec-sm" id="garment-real-cm"><div class="wrap prose" style="max-width:820px">
${charts.length ? `<h2>اندازه واقعی هر مدل (سانتی‌متر)</h2><p>این اعداد را فروشنده برای هر مدل با لباس صاف روی میز نوشته است؛ دو مدل با یک اسم سایز می‌توانند چند سانت فرق داشته باشند.</p>${charts.map(modelTable).join("")}` : ""}
<h2>سوالات سایز ${G.noun}</h2><div class="faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
${hubLinksHtml}
<p>بیشتر: <a href="${BASE}/size-guide/">سایزیاب با قد و وزن</a> · <a href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a>${others}${["tshirt", "pants"].includes(k) ? ` · <a href="${BASE}/guide/big-size-shirt-pants-size-guide/">راهنمای سایز پیراهن و شلوار سایز بزرگ</a>` : ""}${k === "pants" ? ` · <a href="${BASE}/guide/tall-men-long-pants-size-guide/">راهنمای شلوار قد بلند مردانه (۱۰۷ تا ۱۱۵ سانت)</a>` : ""} · <a href="${BASE}/tabriz-bazaar/">حجره بازار تبریز</a> · <a href="${BASE}/wholesale/">پخش عمده</a></p>
</div></section>`,
    });
  }

  return { garmentKinds, garmentPage, GARMENTS };
};
