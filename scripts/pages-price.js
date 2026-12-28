// Budget landing pages from the live catalogue: «پوشاک مردانه زیر ۱ میلیون تومان», «شلوار مردانه زیر ۱ میلیون تومان».
//   /price/under-<n>m/        every in-stock product at or under the limit
//   /c/<cat>/under-<n>m/      one category, only when it is a real subset (>= MIN items and fewer than the category's in-stock items)
// Counts and prices are read at build time, so a page disappears by itself when stock or prices move.
const MIN = 3;
const LIMITS = [[1000000, "1m", "۱ میلیون"], [1500000, "1500k", "۱٫۵ میلیون"], [2000000, "2m", "۲ میلیون"]];
const NOUN = { tshirt: "تیشرت", polo: "پولوشرت", shirt: "پیراهن", sweat: "هودی و دورس", pants: "شلوار", shorts: "شلوارک", shoes: "کفش اسپرت", kids: "لباس پسرانه" };

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, fa0, esc, short, discountPct, compactLiveSizes, I, imgAlt, mainBase, hasOffers, pillarDimCell, STORE, sizeSpanHtml }) => {
  const LETTER_ORDER = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
  const cheap = (a, b) => a.price - b.price || (b.sales || 0) - (a.sales || 0);
  const under = (ctx, limit, cat) => ctx.products.filter((p) => p.inStock && p.price <= limit && (cat ? p.cat === cat : p.cat !== "kids")).sort(cheap);

  const pricePages = (ctx) => {
    const out = [];
    let prevAll = 0;
    const prevCat = {};
    for (const [limit, slug, label] of LIMITS) {
      const all = under(ctx, limit);
      // a limit that already covers everything (or adds nothing over the smaller bracket) adds no page
      if (all.length >= MIN && all.length > prevAll && all.length < ctx.products.filter((p) => p.inStock && p.cat !== "kids").length) {
        out.push({ limit, slug, label, cat: null, list: all });
        prevAll = all.length;
      }
      for (const cat of Object.keys(NOUN)) {
        if (!ctx.CATEGORIES[cat]) continue;
        const list = under(ctx, limit, cat), total = ctx.products.filter((p) => p.inStock && p.cat === cat).length;
        const prev = prevCat[cat] || 0;
        if (list.length >= MIN && list.length > prev && list.length < total) {
          out.push({ limit, slug, label, cat, list });
          prevCat[cat] = list.length;
        }
      }
    }
    return out;
  };
  const pathOf = (ctx, pg) => (pg.cat ? `/c/${ctx.CATEGORIES[pg.cat].slug}/under-${pg.slug}/` : `/price/under-${pg.slug}/`);
  const h1Of = (pg) => `${pg.cat ? NOUN[pg.cat] + (pg.cat === "kids" ? "" : " مردانه") : "پوشاک مردانه"} زیر ${pg.label} تومان`;

  function pricePage(ctx, pg) {
    const { BASE, CATEGORIES } = ctx;
    const { list, cat, label } = pg;
    const h1 = h1Of(pg), path = pathOf(ctx, pg);
    const c = cat ? CATEGORIES[cat] : null;
    const items = [["/", "خانه"], ["/shop/", "فروشگاه"], ...(c ? [[`/c/${c.slug}/`, c.name]] : []), [path, h1]];
    const min = list[0].price, max = list[list.length - 1].price;
    const cats = [...new Set(list.map((p) => p.cat))].filter((k) => CATEGORIES[k]);
    const what = cat ? NOUN[cat] : "پوشاک";
    const titleFull = `${h1} | ${fa(list.length)} مدل از ${fa(min)} تومان`;
    const titleShort = `${h1} | از ${fa(min)} تومان`;
    const isPants1500 = cat === "pants" && pg.slug === "1500k";
    const isCtrPriceBatch = (!cat && (pg.slug === "1500k" || pg.slug === "2m")) || (pg.slug === "2m" && (cat === "pants" || cat === "sweat")) || (cat === "kids" && pg.slug === "1500k");
    const shortH1 = h1.replace(/\s+تومان$/, "");
    const pageTitle = isPants1500
      ? ([
          `شلوار مردانه زیر ۱٫۵ میلیون | ${fa(list.length)} مدل از ${fa(min)} تومان`,
          titleShort,
        ].find((t) => t.length + 9 <= 62) || titleShort)
      : isCtrPriceBatch
        ? ([
            `${shortH1} | ${fa(list.length)} مدل از ${fa(min)} تومان`,
            `${shortH1} | از ${fa(min)} تومان`,
            titleShort,
          ].find((t) => t.length + 9 <= 62) || titleShort)
        : (titleFull.length + 9 <= 68 ? titleFull : titleShort);
    const qa = [
      [`${h1} چه مدل‌هایی دارد؟`, `${fa(list.length)} مدل ${cat ? NOUN[cat] : "لباس"} با قیمت از ${fa(min)} تا ${fa(max)} تومان${cats.length > 1 ? `؛ از دسته‌های ${cats.map((k) => CATEGORIES[k].name).join("، ")}` : ""}. فهرست با ارزان‌ترین مدل شروع می‌شود.`],
      ["قیمت‌ها نهایی است؟", "قیمت هر مدل همان است که در غرفه المارت در باسلام ثبت شده و هر چند ساعت یک‌بار به‌روز می‌شود؛ هنگام خرید، قیمت نهایی را در صفحه سفارش باسلام می‌بینید."],
      ["سایز مناسب را چطور پیدا کنم؟", "قد و وزنتان را در سایزیاب وارد کنید یا جدول اندازه همان مدل را ببینید؛ سایز هر کارت همین الان موجود بودن آن را نشان می‌دهد."],
    ];
    const otherPrices = pricePages(ctx).filter((x) => pathOf(ctx, x) !== path);
    const allPages = pricePages(ctx);
    const discItems = list.filter((p) => discountPct(p) > 0);
    const maxDisc = discItems.length ? Math.max(...discItems.map(discountPct)) : 0;
    const maxSave = discItems.length ? Math.max(...discItems.map((p) => p.oldPrice - p.price)) : 0;
    const vidCount = list.filter((p) => p.video && p.video.url).length;
    const lSizes = [...new Set(list.flatMap((p) => liveSizes(p).filter((z) => LETTER_ORDER.includes(z))))]
      .sort((a, b) => LETTER_ORDER.indexOf(a) - LETTER_ORDER.indexOf(b));
    const szTxt = cat === "kids"
      ? "۶۰ و ۶۵ (بلوز) و قد شلوار ۸۰ تا ۹۵"
      : lSizes.length > 1
        ? `${lSizes[0]} تا ${lSizes[lSizes.length - 1]}`
        : (lSizes[0] || "متنوع");
    const offOn = hasOffers && hasOffers(ctx);
    const pageUrl = `${ctx.SITE_URL}${path}`;
    const shareTxt = `${h1} در المارت تبریز (${fa(list.length)} مدل آماده ارسال از ${fa(min)} تا ${fa(max)} تومان):`;
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    const copyTplId = `copy-list-price-${cat || "all"}-${pg.slug}`;
    const copyPriceLines = list.map((p, idx) => {
      const dp = discountPct(p);
      return `${fa(idx + 1)}) ${short(p)} — سایز ${compactLiveSizes(p)} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    }).join("\n");
    const copyPriceText = `🏷️ فهرست قیمت و موجودی ${h1} — المارت (${STORE ? STORE.bazaar : "بازار سرپوشیده تبریز"}):\n\n${copyPriceLines}\n\nارسال از روز اول کاری به سراسر ایران و پیک تبریز\nمشاهده آنلاین: ${pageUrl}`;
    const compareRows = list.map((p) => {
      const dp = discountPct(p);
      const save = dp ? p.oldPrice - p.price : 0;
      const szCell = compactLiveSizes(p);
      const isRtlSize = /[\u0600-\u06FF]/.test(szCell);
      const catMat = `${CATEGORIES[p.cat] ? CATEGORIES[p.cat].name : ""}${p.material ? ` · ${p.material}` : ""}`;
      const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
      const vidBtn = p.video && p.video.url
        ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${short(p)}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${I.play}<span>ویدیو${vdur ? ` · ${fa(vdur)}ث` : ""}</span></button></div>`
        : "";
      return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(short(p))}</a>${p.salesWeek > 0 ? '<small class="tbl-sub">پرفروش هفته</small>' : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(catMat)}</td><td${isRtlSize ? ' style="font-weight:700"' : ' style="direction:ltr;font-weight:700"'}>${isRtlSize ? sizeSpanHtml(esc(szCell)) : esc(szCell)}</td><td style="white-space:normal">${pillarDimCell ? pillarDimCell(p) : "—"}</td><td>${dp ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(save)} تومان سود</small>` : `<span class="tbl-nodisc">قیمت مستقیم</span>`}</td><td><b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}</td></tr>`;
    }).join("");
    return layout(ctx, {
      path,
      title: pageTitle,
      desc: `${fa(list.length)} مدل ${what}${cat === "kids" ? "" : " مردانه"} زیر ${label} با قیمت ${fa(min)} تا ${fa(max)} تومان، از بازار تبریز. سایز و رنگ هر مدل را ببینید و از باسلام یا سفارش مستقیم بخرید.`,
      image: `${ctx.SITE_URL}/assets/og/${list[0].id}.jpg`,
      schema: [crumbSchema(ctx, items), itemList(ctx, list, { name: h1, path }), faqSchema(qa)],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>${h1}</h1><p class="phead-meta">${fa(list.length)} مدل آماده ارسال · از <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان</p></header>
<div class="wrap"><nav class="wt-strip" aria-label="سایر سقف‌های بودجه">${allPages.map((x) => { const xp = pathOf(ctx, x); return `<a class="wt-pill" href="${BASE}${xp}"${xp === path ? ' aria-current="page"' : ""}>${h1Of(x)} (${fa(x.list.length)})</a>`; }).join("")}</nav></div>
<section class="sec-sm" style="padding-top:10px"><div class="wrap"><div class="grid">${list.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>
<section class="qans-sec"><div class="wrap"><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خرید اقتصادی از بازار سرپوشیده تبریز — ${h1}</span></div>
<p>هم‌اکنون <b>${fa(list.length)} مدل</b> ${cat ? NOUN[cat] : "لباس مردانه"} آماده ارسال در بازه قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان و سایزهای <b>${sizeSpanHtml(szTxt)}</b> (مرتب‌شده از ارزان‌ترین مدل) آماده سفارش است${discItems.length ? `؛ شامل <b>${fa(discItems.length)} مدل تخفیف‌دار</b> تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b> (صرفه‌جویی تا <b class="num">${fa(maxSave)}</b> تومان)` : ""}${vidCount ? ` و <b>${fa(vidCount)} مدل</b> دارای ویدیوی واقعی حجره` : ""}.</p>
<div class="qans-pills"><a class="qans-pill" href="#price-compare">جدول مقایسه (${fa(list.length)} مدل) ↓</a>${offOn ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه المارت</a>` : ""}<a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a>${cat === "kids" ? `<a class="qans-pill" href="${BASE}/c/kids/slash/">شلوار اسلش پسرانه</a>` : `<a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر</a>`}<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی لیست قیمت برای روبیکا و تلگرام</button><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="${copyTplId}">${esc(copyPriceText)}</template></div></section>
<section class="sec-sm" id="price-compare"><div class="wrap prose pillar-compare">
<h2>جدول مقایسه مدل، سایز، اندازه سانتی‌متری و سود تخفیف — ${h1}</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>دسته و جنس</th><th>سایزهای موجود</th><th>اندازه ثبت‌شده / الگو</th><th>تخفیف و سود شما</th><th>قیمت روز</th></tr></thead><tbody>${compareRows}</tbody></table></div>
<p class="note-sm">تمامی قیمت‌ها هر چند ساعت مستقیم با غرفه باسلام المارت همگام می‌شود.${offOn ? ` برای دیدن همه اجناس حراجی در هر بازه قیمتی، <a href="${BASE}/offers/">صفحه تخفیف‌های ویژه</a> را هم ببینید.` : ""}</p>
</div></section>
<section class="sec-sm"><div class="wrap prose"><h2>نکات خرید اقتصادی در این بازه قیمتی</h2><p>همه قیمت‌های این صفحه مستقیماً با غرفه رسمی المارت در باسلام همگام‌سازی می‌شوند و بازتاب قیمت واقعی بازار سرپوشیده تبریز بدون واسطه هستند. در هر کارت می‌توانید سایزهای آماده ارسال و تصویر واقعی کالا را پیش از باز کردن صفحه محصول ببینید.</p><p>برای انتخاب دقیق‌تر، روی محصول موردنظر بزنید تا جدول اندازه‌گیری سانتی‌متری (در مدل‌های دارای جدول) و جنس پارچه را با لباس اندازه خودتان مقایسه کنید. اگر قد و وزن را می‌دانید <a href="${BASE}/size-guide/">سایزیاب المارت</a> در چند ثانیه سایز پیشنهادی را نشان می‌دهد و برای قواره‌های آزادتر می‌توانید بخش <a href="${BASE}/big-size/">لباس سایز بزرگ مردانه</a> را هم ببینید.</p></div></section>
<section class="sec-sm bg-cream"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap">${otherPrices.length ? `<p class="note-sm">سایر بازه‌های بودجه: ${otherPrices.map((x) => `<a class="link" href="${BASE}${pathOf(ctx, x)}">${h1Of(x)}</a>`).join(" · ")}</p>` : ""}<p class="note-sm">${hasOffers && hasOffers(ctx) ? `<a class="link" href="${BASE}/offers/">تخفیف‌های ویژه المارت</a> · ` : ""}${c ? `<a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a> · ` : ""}<a class="link" href="${BASE}/shop/">فروشگاه</a> · <a class="link" href="${BASE}/size-guide/">سایزیاب</a>${cats.length > 1 ? " · " + cats.map((k) => `<a class="link" href="${BASE}/c/${CATEGORIES[k].slug}/">${CATEGORIES[k].name}</a>`).join(" · ") : ""}</p></div></section>`,
    });
  }

  const priceLinks = (ctx, cat) => {
    const pg = pricePages(ctx).filter((x) => (x.cat || null) === (cat || null));
    return pg.length ? `<p class="note-sm">بر اساس بودجه: ${pg.map((x) => `<a class="link" href="${ctx.BASE}${pathOf(ctx, x)}">${h1Of(x)}</a>`).join(" · ")}</p>` : "";
  };

  return { pricePages, pricePage, pricePath: pathOf, priceTitle: h1Of, priceLinks, priceImages: (ctx, pg) => {
    const out = [], seen = new Set();
    for (const p of pg.list) {
      const loc = `${ctx.SITE_URL}/assets/p/${mainBase(p)}-960.webp`;
      if (seen.has(loc)) continue;
      seen.add(loc);
      out.push({ loc, title: imgAlt(ctx, p) });
      if (out.length >= 4) break;
    }
    return out;
  } };
};
