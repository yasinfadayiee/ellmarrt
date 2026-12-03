// Style landing pages built only from the live catalogue, for the modifiers people type after the product name
// (Google suggest, Nov 2026: «شلوار بغل نوار مردانه»، «شلوار کارگو مردانه»، «تیشرت مردانه باکسی»، «دورس مردانه نیم زیپ» …):
//   /c/<cat>/<style>/
// A product belongs to a style when its curated title, focus keyword or Basalam title matches the style's pattern.
// A page exists only while at least MIN matching products are in stock, so it is never empty.
const { measures } = require("./measures");
const fa0 = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/([۰-۹])\.(?=[۰-۹])/g, "$1٫");
const MIN = 2;

// [cat, slug, h1, pattern, short note on what the style is and how to wear it]
const STYLES = [
  ["pants", "side-stripe", "شلوار بغل‌نوار مردانه", /بغل ?نوار|سه ?خط/,
    "شلوار بغل‌نوار نواری در دو طرف پا دارد که قد را بلندتر و استایل را اسپرت‌تر نشان می‌دهد. با تیشرت ساده، هودی و کفش اسپرت ست می‌شود و هم برای بیرون و هم برای باشگاه مناسب است."],
  ["pants", "cargo", "شلوار کارگو و جیب‌دار مردانه", /کارگو|شش ?جیب|چهار ?جیب|4 ?جیب/,
    "شلوار کارگو جیب‌های اضافه روی پا دارد؛ گوشی، کیف پول و کلید را بدون کیف جا می‌دهد. دمپای مچی یا کش‌دار آن با کفش اسپرت و نیم‌بوت خوش‌فرم می‌نشیند و برای سفر، کار و بیرون رفتن کاربردی است."],
  ["pants", "katan", "شلوار کتان مردانه", /کتان/,
    "کتان پارچه‌ای محکم‌تر از اسپان و نخ است؛ فرمش را بهتر نگه می‌دارد و دیرتر زانو می‌اندازد. کتان کشی هنگام نشستن و راه رفتن راحت است و برای بیرون رفتن مرتب‌تر از شلوار راحتی به نظر می‌رسد."],
  ["pants", "cotton", "شلوار راحتی نخی مردانه", /نخی|تمام ?نخ|نخ و پنبه|اسپان/,
    "شلوار نخی سبک و تنفس‌پذیر است و برای خانه، پیاده‌روی و سفر انتخاب راحتی است. بهتر است با آب سرد و پشت‌ورو شسته شود تا رنگ و فرمش بماند."],
  ["tshirt", "boxy", "تیشرت باکسی و اورسایز مردانه", /باکسی|اورسایز/,
    "تیشرت باکسی برش گشاد و شانه افتاده دارد و قدش کوتاه‌تر از عرضش است؛ همان فرم ترندی که با شلوار بگ، کارگو و جین خوب ست می‌شود. برای انتخاب اندازه، عرض سینه و قد همین مدل را با لباس خوش‌اندازه خود مقایسه کنید."],
  ["tshirt", "printed", "تیشرت طرح‌دار مردانه", /طرح(?! ساده| متفاوت)|چاپ/,
    "تیشرت طرح‌دار با یک شلوار ساده یک‌رنگ بهتر دیده می‌شود. برای ماندگاری چاپ، تیشرت را پشت‌ورو و با آب سرد بشویید و روی چاپ اتو نکشید."],
  ["tshirt", "cotton", "تیشرت نخ پنبه مردانه", /نخ ?پنبه|پنبه/,
    "تیشرت نخ پنبه مردانه برای استفاده روزمره و زیر لباس در تمام فصل‌ها مناسب است؛ تنفس‌پذیری بالا و لمس نرم پارچه باعث می‌شود در گرما و استفاده طولانی راحت باشد. برای مقایسه ضخامت و جنس دقیق، مشخصات و جدول سایز هر مدل را در صفحه محصول ببینید."],
  ["tshirt", "plain", "تیشرت ساده مردانه", /ساده|مشکی مردانه پنبه/,
    "تیشرت ساده پایه کمد لباس است؛ زیر سویشرت و پیراهن باز، یا تنها با شلوار اسلش و جین پوشیده می‌شود. برای مقایسه ضخامت، جنس و مشخصات همان مدل را بررسی کنید؛ نمره نخ به‌تنهایی معیار ضخامت پارچه نیست."],
  ["polo", "collar", "تیشرت یقه‌دار مردانه", /یقه ?دار|یقه انگلیسی|یقه سفید|دو دکمه/,
    "تیشرت یقه‌دار (پولو) از تیشرت معمولی رسمی‌تر و از پیراهن راحت‌تر است؛ برای محل کار، مهمانی ساده و بیرون رفتن مناسب است و با شلوار کتان و جین ست می‌شود."],
  ["polo", "half-zip", "پولوشرت نیم‌زیپ مردانه", /نیم ?زیپ/,
    "نیم‌زیپ یقه‌ای دارد که با زیپ کوتاه باز و بسته می‌شود؛ بسته‌اش مرتب و رسمی است و بازش اسپرت. روی تیشرت سفید یا مشکی و با شلوار کتان خیلی خوب می‌نشیند."],
  ["sweat", "hoodie", "هودی و سویشرت کلاه‌دار مردانه", /هودی|کلاه ?دار/,
    "هودی کلاه دارد و برای روزهای سرد و باد گرم‌تر از دورس است؛ با شلوار اسلش، کارگو و جین ست می‌شود. اگر می‌خواهید روی تیشرت یا بلوز بپوشید، جای کافی در سینه و شانه داشته باشد."],
  ["sweat", "dorce", "دورس مردانه", /دورس/,
    "دورس پارچه‌ای ضخیم‌تر از تیشرت است که داخلش معمولاً کرکی یا حوله‌ای است؛ گرم و نرم است و برای پاییز و زمستان، تنها یا زیر کاپشن، انتخاب راحتی است."],
  ["sweat", "long-sleeve", "بلوز و تیشرت آستین‌بلند مردانه", /آستین ?بلند|لانگ ?اسلیو/,
    "بلوز آستین‌بلند پنبه برای پاییز و روزهای خنک است؛ تنها یا زیر کاپشن و سویشرت پوشیده می‌شود. اگر می‌خواهید زیر لباس دیگری بپوشید، سایز همیشگی‌تان را بردارید تا جمع نشود."],
  ["sweat", "fleece", "هودی و دورس توکرک مردانه", /توکرک|کرکی|فوتر/,
    "هودی و دورس توکرک داخل کرکی و نرم دارند و هوا را در بافت خود نگه می‌دارند؛ بهترین انتخاب برای سرمای پاییز و زمستان در بیرون و مسیرهای روزمره هستند. پیش از انتخاب، عرض سینه مدل را با یک لباس گرم اندازه خودتان مقایسه کنید."],
  ["sweat", "zip", "سویشرت و دورس زیپ‌دار مردانه", /زیپ/,
    "مدل‌های زیپ‌دار شامل سویشرت تمام‌زیپ و دورس نیم‌زیپ هستند؛ تمام‌زیپ برای باز و بسته کردن راحت در محیط بسته و نیم‌زیپ برای ظاهر مرتب زیر کاپشن کاربرد بیشتری دارد."],
  ["sweat", "two-thread", "دورس دو نخ مردانه", /دو ?نخ/,
    "دورس دو نخ ایستایی خوب و ضخامت متعادل دارد؛ نه آن‌قدر نازک است که فرم خود را از دست بدهد و نه خیلی سنگین، به همین دلیل هم برای پاییز و هم زیر کاپشن زمستانی مناسب است."],
  ["sweat", "set", "ست بلوز و شلوار مردانه", /^ست |ست بلوز|ست ورزشی/,
    "ست بلوز و شلوار مردانه بالاتنه و پایین‌تنه هماهنگ را از یک پارچه و رنگ کنار هم قرار می‌دهد؛ گزینه‌ای سریع و مرتب برای دورهمی، سفر و استفاده روزمره در فصل خنک."],
  ["pants", "straight", "شلوار راسته و دمپا ساده مردانه", /راسته|دمپا ?ساده/,
    "شلوار راسته و دمپا ساده روی کفش اسپرت صاف می‌ایستد و کش مچ ندارد؛ برای محیط کار نیمه‌رسمی، مهمانی و آقایانی که ظاهر کلاسیک و بدون جمع‌شدن دمپا را ترجیح می‌دهند انتخاب بهتری است."],
  ["pants", "zip-pocket", "شلوار جیب زیپ‌دار مردانه", /جیب.*زیپ|زیپ ?دار/,
    "شلوار جیب زیپ‌دار برای پیاده‌روی، باشگاه، موتور و رانندگی امن‌تر است؛ گوشی، سوئیچ و کارت هنگام نشستن یا حرکت از جیب بیرون نمی‌افتد."],
  ["pants", "span", "شلوار اسپان مردانه", /اسپان/,
    "شلوار اسپان پارچه‌ای نرم، سبک و کم‌چروک دارد که بعد از شستشو سریع خشک می‌شود و رنگش ثابت می‌ماند؛ برای خانه، باشگاه و سفرهای طولانی بسیار کاربردی است."],
  ["polo", "english-collar", "تیشرت یقه انگلیسی مردانه", /یقه انگلیسی/,
    "تیشرت یقه انگلیسی یقه‌ای بازتر و پهن‌تر از پولوشرت دکمه‌دار کلاسیک دارد و ظاهر تابستانی و امروزی‌تری با شلوار کتان و شلوارک می‌سازد."],
  ["kids", "slash", "شلوار اسلش پسرانه", /اسلش/,
    "شلوار اسلش پسرانه برای مدرسه، بیرون و استفاده روزمره طراحی شده و در مدل‌های کتان کشی بغل‌نوار و نیم‌بگ عرضه می‌شود؛ سایز عددی را با قد و دور کمر شلوار فعلی مقایسه کنید."],
];

// other names people search for the same style (Search Console: «پولوشرت یقه دار»، «پلوشرت یقه دار»)
const ALT = {
  collar: "پولوشرت",
  fleece: "داخل کرکی",
  zip: "نیم‌زیپ و تمام‌زیپ",
  "english-collar": "پولوشرت یقه انگلیسی",
  "zip-pocket": "اسلش جیب‌دار",
};

const STYLE_GUIDES = {
  "pants/side-stripe": ["slash-pants-style", "slash-pants"],
  "pants/cargo": ["cargo-and-baggy-pants-men", "slash-pants"],
  "pants/katan": ["fabric-guide", "slash-pants"],
  "pants/cotton": ["fabric-guide", "slash-pants"],
  "pants/straight": ["cargo-and-baggy-pants-men", "best-mens-pants-for-big-thighs-and-belly"],
  "pants/zip-pocket": ["gym-and-walking-outfit-men", "slash-pants"],
  "pants/span": ["fabric-guide", "slash-pants"],
  "tshirt/boxy": ["tshirt-fit", "cargo-and-baggy-pants-men"],
  "tshirt/printed": ["tshirt-fit", "how-to-wash-hoodie-dorce-tshirt"],
  "tshirt/cotton": ["fabric-guide", "tshirt-fit"],
  "tshirt/plain": ["tshirt-fit", "fabric-guide"],
  "polo/collar": ["polo-shirt", "tshirt-vs-polo"],
  "polo/half-zip": ["polo-shirt", "tshirt-vs-polo"],
  "polo/english-collar": ["polo-shirt", "tshirt-vs-polo"],
  "sweat/hoodie": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "sweat/dorce": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "sweat/fleece": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "sweat/two-thread": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "sweat/zip": ["sweatshirt-buying-guide", "hoodie-sweatshirt"],
  "sweat/long-sleeve": ["winter-outfit-men", "winter-hoodie-dorce-size-guide"],
  "sweat/set": ["winter-outfit-men", "yalda-outfit-men"],
  "kids/slash": ["boys-pants-guide"],
};

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, STORE, imgAlt, mainBase, guideLinksFor }) => {
  const rank = (a, b) => (b.sales || 0) - (a.sales || 0) || a.price - b.price;
  const hay = (p) => `${p.title} ${p.keyword || ""} ${p.basalamTitle || ""}`.replace(/‌/g, " ");
  const listOf = (ctx, s) => ctx.products.filter((p) => p.inStock && p.cat === s[0] && s[3].test(hay(p))).sort(rank);

  const stylePages = (ctx) => STYLES.filter((s) => ctx.CATEGORIES[s[0]])
    .map((s) => ({ cat: s[0], slug: s[1], h1: s[2], note: s[4], list: listOf(ctx, s) }))
    .map((x) => {
      if (x.list.length >= MIN || !ctx.prev || !ctx.prev.has(`/c/${ctx.CATEGORIES[x.cat].slug}/${x.slug}/`)) return x;
      // already in Google: keep the page with sold-out models of the same style
      const s = STYLES.find((y) => y[0] === x.cat && y[1] === x.slug);
      return { ...x, list: [...x.list, ...ctx.products.filter((p) => !p.inStock && p.cat === x.cat && s[3].test(hay(p))).sort(rank)].slice(0, 8) };
    })
    .filter((x) => x.list.length >= MIN || (x.list.length && ctx.prev && ctx.prev.has(`/c/${ctx.CATEGORIES[x.cat].slug}/${x.slug}/`)));
  const pathOf = (ctx, pg) => `/c/${ctx.CATEGORIES[pg.cat].slug}/${pg.slug}/`;
  const link = (ctx, pg) => `<a class="link" href="${ctx.BASE}${pathOf(ctx, pg)}">${pg.h1}</a>`;

  // «مدل‌ها» links for a category page / home
  const styleLinks = (ctx, cat) => {
    const pg = stylePages(ctx).filter((x) => cat == null || x.cat === cat);
    return pg.length ? `<p class="note-sm">${cat == null ? "خرید بر اساس مدل" : "مدل‌ها"}: ${pg.map((x) => link(ctx, x)).join(" · ")}</p>` : "";
  };
  // style pages a product page should link to
  const stylesOf = (ctx, p) => stylePages(ctx).filter((x) => x.list.includes(p));

  function stylePage(ctx, pg) {
    const { BASE, CATEGORIES } = ctx;
    const { cat, h1, list, note } = pg;
    const c = CATEGORIES[cat];
    const path = pathOf(ctx, pg);
    const items = [["/", "خانه"], ["/shop/", "فروشگاه"], [`/c/${c.slug}/`, c.name], [path, h1]];
    const live = list.filter((p) => p.inStock);
    const prices = (live.length ? live : list).map((p) => p.price);
    const min = Math.min(...prices), max = Math.max(...prices);
    const ORD = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
    const sizes = [...new Set(list.filter((p) => p.inStock).flatMap((p) => liveSizes(p)))].sort((a, b) => (ORD.indexOf(a) + 1 || 99 + parseFloat(a)) - (ORD.indexOf(b) + 1 || 99 + parseFloat(b)));
    const nIn = list.filter((p) => p.inStock).length;
    const sizeTxt = sizes.length > 1 ? `از ${sizes[0]} تا ${sizes[sizes.length - 1]}` : sizes[0] || "";
    const sizeSpan = sizes.length > 1 ? `${sizes[0]} تا ${sizes[sizes.length - 1]}` : sizes[0] || "";
    const isCollar = cat === "polo" && pg.slug === "collar";
    const chestNums = isCollar ? live.flatMap((p) => {
      const m = measures(p);
      return m ? m.rows.filter(([z]) => sizes.includes(z)).map(([, v]) => parseFloat(v["عرض سینه"])).filter((n) => !isNaN(n)) : [];
    }) : [];
    const chestSpan = chestNums.length >= 2 ? `${fa0(Math.min(...chestNums))} تا ${fa0(Math.max(...chestNums))}` : "";
    const first = list[0];
    const others = stylePages(ctx).filter((x) => x.cat === cat && x.slug !== pg.slug);
    const gLinks = guideLinksFor ? guideLinksFor(ctx, STYLE_GUIDES[`${cat}/${pg.slug}`] || []) : "";
    const qa = [
      ...(isCollar ? [["فرق تی‌شرت یقه‌دار مردانه و پولوشرت چیست؟", "پولوشرت نام رایج تی‌شرت یقه‌دار است. برای انتخاب بین مدل‌ها، نوع بسته‌شدن یقه، بلندی آستین، جنس پارچه و اندازه‌های هر محصول را مقایسه کنید؛ یقه‌دار بودن به‌تنهایی جنس یا ضخامت لباس را مشخص نمی‌کند."]] : []),
      [`قیمت ${h1} چقدر است؟`, nIn ? `${fa(nIn)} مدل موجود از ${fa(min)} تا ${fa(max)} تومان است. قیمت نهایی را در باسلام بررسی کنید.` : `این مدل‌ها فعلاً ناموجودند. موجودی به‌روز را در صفحه محصول بررسی کنید.`],
      [`${h1} چه سایزهایی دارد؟`, sizes.length ? `سایزهای ${sizes.join("، ")}. جدول اندازه هر مدل در صفحه همان محصول، زیر انتخاب سایز آمده است.` : `سایز هر مدل در صفحه همان محصول آمده است.`],
      [`${h1} را از کجا بخرم؟`, `المارت ${fa(STORE.years)} سال سابقه در ${STORE.bazaar} دارد. مدل را باز کنید، رنگ و سایز را انتخاب کنید و از غرفه رسمی المارت در باسلام یا با «سفارش مستقیم» (تلفن و پیامک) خرید کنید.`],
    ];
    const altTxt = ALT[pg.slug] ? ` (${ALT[pg.slug]})` : "";
    const titleOptions = isCollar
      ? (nIn
          ? [
              ...(sizeSpan ? [`خرید تی‌شرت یقه‌دار مردانه (${sizeSpan}) | از ${fa(min)} تومان`, `تی‌شرت یقه‌دار مردانه ${sizeSpan} | از ${fa(min)} تومان`] : []),
              `خرید تی‌شرت یقه‌دار مردانه | از ${fa(min)} تومان`,
              `تی‌شرت یقه‌دار مردانه`,
            ]
          : [`تی‌شرت یقه‌دار مردانه | پولوشرت و قیمت روز`])
      : (nIn
          ? [
              `خرید ${h1}${altTxt} | ${fa(nIn)} مدل از ${fa(min)} تومان`,
              `خرید ${h1} | ${fa(nIn)} مدل از ${fa(min)} تومان`,
              `خرید ${h1}${altTxt} | از ${fa(min)} تومان`,
              `خرید ${h1} | از ${fa(min)} تومان`,
              `خرید ${h1}`,
            ]
          : [`${h1} | مدل‌ها و موجودی`]);
    const pageTitle = titleOptions.find((t) => t.length + 9 <= (isCollar ? 65 : 68)) || titleOptions[titleOptions.length - 1];
    const collarLead = isCollar ? "تی‌شرت یقه‌دار و پولوشرت مردانه" : `${h1}${ALT[pg.slug] ? ` یا ${ALT[pg.slug]}` : ""}`;
    const rawDesc = isCollar
      ? (nIn
          ? `خرید تی‌شرت یقه‌دار مردانه و پولوشرت (${fa(nIn)} مدل موجود${sizeSpan ? `، سایز ${sizeSpan}` : ""}) با قیمت ${min === max ? fa(min) : `${fa(min)} تا ${fa(max)}`} تومان؛ جدول سایز دقیق، عکس واقعی و ارسال فوری از بازار تبریز.`
          : `مدل‌های تی‌شرت یقه‌دار مردانه و پولوشرت المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
      : (nIn
          ? `${fa(nIn)} مدل ${collarLead}${sizeTxt ? `، سایز ${sizeTxt}` : ""} از بازار تبریز؛ قیمت از ${fa(min)} تومان، ارسال روز اول کاری و خرید از باسلام.`
          : `مدل‌های ${h1} المارت فعلاً ناموجودند. جزئیات مدل‌ها و موجودی به‌روز را بررسی کنید.`);
    const pageDesc = rawDesc.length > 162 && nIn
      ? (isCollar
          ? `${fa(nIn)} مدل تی‌شرت یقه‌دار مردانه و پولوشرت${sizeSpan ? ` (${sizeSpan})` : ""} از ${fa(min)} تومان؛ جدول سایز و ارسال فوری از بازار تبریز.`
          : `${fa(nIn)} مدل ${isCollar ? "تی‌شرت یقه‌دار مردانه" : h1}${sizeTxt ? `، سایز ${sizeTxt}` : ""}؛ قیمت از ${fa(min)} تومان، ارسال از بازار تبریز.`)
      : rawDesc;
    const headBlock = isCollar
      ? `<header class="wrap phead"><h1>${h1}</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه موجودی تی‌شرت یقه‌دار مردانه و پولوشرت</span></div><p>${nIn ? `الان <b>${fa(nIn)} مدل</b> تی‌شرت یقه‌دار مردانه و پولوشرت (آستین کوتاه و آستین‌بلند؛ نخ سوزنی، پنبه لاکرا، کبریتی و یقه انگلیسی) در سایز <b>${sizeSpan}</b>${chestSpan ? ` (عرض سینه <b>${chestSpan}</b> سانتی‌متر)` : ""} و بازه قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های تی‌شرت یقه‌دار مردانه فعلاً تمام شده‌اند؛ موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.`}</p><div class="qans-pills">${sizeSpan ? `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${sizeSpan}</bdi></span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}<a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن ←</a><a class="qans-pill" href="${BASE}/c/polo/">همه پولوشرت‌ها</a></div></div></header>`
      : `<header class="wrap phead"><h1>${h1}</h1><p>${pg.slug === "collar" ? "تی‌شرت یقه‌دار مردانه؛ " : ""}${fa(list.length)} مدل${sizeTxt ? ` در سایز ${sizeTxt}` : ""}؛ قیمت از <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان، ارسال روز اول کاری. پرفروش‌ترین‌ها اول آمده‌اند.</p></header>`;
    return layout(ctx, {
      path,
      title: pageTitle,
      desc: pageDesc,
      image: `${ctx.SITE_URL}/assets/og/${first.id}.jpg`,
      schema: [crumbSchema(ctx, items), itemList(ctx, list), faqSchema(qa)],
      body: `${crumbs(ctx, items)}
${headBlock}
<section class="sec-sm" style="padding-top:8px"><div class="wrap"><div class="grid">${list.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>
<section class="sec-sm"><div class="wrap prose"><h2>${h1} چیست و با چه ست می‌شود؟</h2><p>${note}</p><p>همه این مدل‌ها از ${c.name} المارت هستند و مستقیم از ${STORE.bazaar} ارسال می‌شوند. اگر سایزتان را نمی‌دانید، <a href="${BASE}/size-guide/">سایزیاب</a> را با قد و وزنتان امتحان کنید.</p></div></section>
<section class="sec-sm bg-cream"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap">${others.length ? `<p class="note-sm">مدل‌های دیگر: ${others.map((x) => link(ctx, x)).join(" · ")}</p>` : ""}${gLinks ? `<p class="note-sm">راهنمای خرید: ${gLinks}</p>` : ""}<p class="note-sm"><a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a> · <a class="link" href="${BASE}/shop/">فروشگاه</a> · <a class="link" href="${BASE}/size-guide/">سایزیاب</a></p></div></section>`,
    });
  }

  return { stylePages, stylePage, stylePath: pathOf, styleLinks, stylesOf, styleImages: (ctx, pg) => {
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
