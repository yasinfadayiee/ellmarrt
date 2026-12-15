// Style landing pages built only from the live catalogue, for the modifiers people type after the product name
// (Google suggest, Nov 2026: «شلوار بغل نوار مردانه»، «شلوار کارگو مردانه»، «تیشرت مردانه باکسی»، «دورس مردانه نیم زیپ» …):
//   /c/<cat>/<style>/
// A product belongs to a style when its curated title, focus keyword or Basalam title matches the style's pattern.
// A page exists only while at least MIN matching products are in stock, so it is never empty.
const { measures } = require("./measures");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fa0 = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/([۰-۹])\.(?=[۰-۹])/g, "$1٫");
const MIN = 2;

// [cat, slug, h1, pattern, short note on what the style is and how to wear it]
const STYLES = [
  ["pants", "side-stripe", "شلوار بغل‌نوار مردانه", /بغل ?نوار|سه ?خط/,
    "شلوار بغل‌نوار نواری در دو طرف پا دارد که قد را بلندتر و استایل را اسپرت‌تر نشان می‌دهد. با تیشرت ساده، هودی و کفش اسپرت ست می‌شود و هم برای بیرون و هم برای باشگاه مناسب است."],
  ["pants", "cargo", "شلوار کارگو و جیب‌دار مردانه", /کارگو|شش ?جیب|پنج ?جیب|[5۵] ?جیب|چهار ?جیب|4 ?جیب/,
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
  ["sweat", "lycra", "دورس و هودی لاکرادار مردانه", /لاکرا/,
    "پارچه دورس دو نخ و توکرک لاکرادار به لطف الیاف کشسان لاکرا همراه حرکت بدن کش می‌آید و پس از شست‌وشو در یقه، سرآستین و آرنج شل نمی‌شود و زانو نمی‌اندازد؛ انتخابی خوش‌فرم برای پاییز و زمستان در سایزهای معمولی و سایز بزرگ تا {MAX:sweat}."],
  ["sweat", "set", "ست بلوز و شلوار مردانه", /^ست |ست بلوز|ست ورزشی/,
    "ست بلوز و شلوار مردانه بالاتنه و پایین‌تنه هماهنگ را از یک پارچه و رنگ کنار هم قرار می‌دهد؛ گزینه‌ای سریع و مرتب برای دورهمی، سفر و استفاده روزمره در فصل خنک."],
  ["sweat", "knit", "بلوز بافت، یقه اسکی و لباس کبریتی مردانه", /بافت|یقه ?اسکی|کبریتی/,
    "بلوز بافت ریز متراکم (یقه اسکی ۵ سانتی مقاوم در برابر پرزدهی) و ست بلوز و شلوار یقه‌دار کبریتی، ظاهر نیمه‌رسمی‌تر و آراسته‌تری نسبت به هودی و دورس اسپرت می‌سازند؛ برای پوشیدن زیر کت و کاپشن، محل کار، مهمانی شب یلدا و کادوی روز مرد و پدر انتخابی گرم، کشسان و خوش‌فرم هستند."],
  ["pants", "straight", "شلوار راسته و دمپا ساده مردانه", /راسته|دمپا ?ساده/,
    "شلوار راسته و دمپا ساده روی کفش اسپرت صاف می‌ایستد و کش مچ ندارد؛ برای محیط کار نیمه‌رسمی، مهمانی و آقایانی که ظاهر کلاسیک و بدون جمع‌شدن دمپا را ترجیح می‌دهند انتخاب بهتری است."],
  ["pants", "baggy", "شلوار بگ و نیم‌بگ مردانه", /(?:^|\s)بگ(?:\s|$)|نیم ?بگ|بیسکویتی/,
    "شلوار بگ و نیم‌بگ برش آزاد در ران و ساق دارد و روی کفش اسپرت راحت می‌افتد؛ با تیشرت باکسی، دورس و هودی توکرک استایل خیابانی امروزی می‌سازد و هنگام نشستن و پیاده‌روی آزادی حرکت بیشتری نسبت به اسلش جذب می‌دهد."],
  ["pants", "drawstring", "شلوار کمرکش و بنددار مردانه", /کمر ?کش|کمر ?بنددار|بنددار/,
    "شلوار کمرکش و بنددار به‌جای دکمه و زیپ سفت، کش پهن و بند تنظیم دور کمر دارد تا هنگام نشستن طولانی، رانندگی، سفر و بعد از وعده غذایی به شکم و پهلو فشار نیاورد. مدل‌های مازراتی دبل و کتان کشی برای بیرون، محیط کار نیمه‌رسمی و کادوی روز پدر ظاهر مرتبی دارند، مدل بیسکویتی برای استایل آزاد خیابانی مناسب است و مدل داخل کرکی فوتر برای خانه و روزهای سرد زمستان کاربرد دارد."],
  ["pants", "cuffed", "شلوار اسلش مچ‌دار و جاگر مردانه", /مچ ?دار|دمپا ?کش|مچی|جاگر/,
    "شلوار اسلش مچ‌دار (دمپاکش) و جاگر مردانه در پایین پاچه کش یا مچ جمع‌شونده دارد تا شلوار بالای قوزک بایستد، زیر پاشنه نرود و فرم کتانی اسپرت یا نیم‌بوت زمستانی کامل دیده شود؛ انتخابی خوش‌استایل و کاربردی از کتان کشی و کتان اعلا برای پیاده‌روی، رانندگی، موتور، سفر و روزهای بارانی در سایزهای معمولی و سایز بزرگ."],
  ["pants", "zip-pocket", "شلوار جیب زیپ‌دار مردانه", /جیب.*زیپ|زیپ ?دار/,
    "شلوار جیب زیپ‌دار برای پیاده‌روی، باشگاه، موتور و رانندگی امن‌تر است؛ گوشی، سوئیچ و کارت هنگام نشستن یا حرکت از جیب بیرون نمی‌افتد."],
  ["pants", "span", "شلوار اسپان مردانه", /اسپان/,
    "شلوار اسپان پارچه‌ای نرم، سبک و کم‌چروک دارد که بعد از شستشو سریع خشک می‌شود و رنگش ثابت می‌ماند؛ برای خانه، باشگاه و سفرهای طولانی بسیار کاربردی است."],
  ["pants", "home", "شلوار راحتی خانگی و پیژامه مردانه", /پیژامه|داخل ?کرکی|شلوار (?:نخی )?راحتی/,
    "شلوار راحتی خانگی و پیژامه مردانه برای استراحت، خواب و استفاده روزمره در منزل طراحی می‌شود تا در کمر، فاق و ران فشاری ایجاد نکند؛ از پیژامه تترون خنک چهارخانه (تولید اختصاصی المارت با خشتک آزاد) و شلوار نخی راحتی تا مدل نخ‌پنبه جیب‌زیپ‌دار و شلوار گرم داخل کرکی فوتر برای روزهای سرد زمستان."],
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
  baggy: "استایل آزاد",
  drawstring: "کمر کشی راحت",
  cuffed: "دمپاکش",
  "english-collar": "پولوشرت یقه انگلیسی",
  "zip-pocket": "اسلش جیب‌دار",
  lycra: "کشسان و خوش‌فرم",
  knit: "بافت و یقه اسکی",
  home: "لباس راحتی منزل",
};

const STYLE_GUIDES = {
  "pants/side-stripe": ["slash-pants-style", "slash-pants"],
  "pants/cargo": ["cargo-and-baggy-pants-men", "slash-pants"],
  "pants/baggy": ["cargo-and-baggy-pants-men", "tshirt-fit"],
  "pants/drawstring": ["best-mens-pants-for-big-thighs-and-belly", "yalda-fathers-day-gift-men", "slash-pants"],
  "pants/cuffed": ["slash-pants-style", "mens-shoe-size-guide", "slash-pants"],
  "pants/katan": ["mazrati-vs-katan-slash-pants", "fabric-guide", "slash-pants"],
  "pants/cotton": ["fabric-guide", "slash-pants"],
  "pants/straight": ["mens-winter-work-smart-casual-outfit", "cargo-and-baggy-pants-men", "best-mens-pants-for-big-thighs-and-belly"],
  "pants/zip-pocket": ["gym-and-walking-outfit-men", "slash-pants"],
  "pants/span": ["fabric-guide", "slash-pants"],
  "pants/home": ["mens-home-lounge-pants-pajama-guide", "fabric-guide", "slash-pants", "best-mens-pants-for-big-thighs-and-belly"],
  "tshirt/boxy": ["tshirt-fit", "cargo-and-baggy-pants-men"],
  "tshirt/printed": ["tshirt-fit", "how-to-wash-hoodie-dorce-tshirt"],
  "tshirt/cotton": ["fabric-guide", "tshirt-fit"],
  "tshirt/plain": ["tshirt-fit", "fabric-guide"],
  "polo/collar": ["mens-winter-work-smart-casual-outfit", "polo-shirt", "tshirt-vs-polo", "turtleneck-selanik-vs-dorce-men"],
  "polo/half-zip": ["polo-shirt", "tshirt-vs-polo"],
  "polo/english-collar": ["polo-shirt", "tshirt-vs-polo"],
  "sweat/hoodie": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "sweat/dorce": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide", "turtleneck-selanik-vs-dorce-men"],
  "sweat/fleece": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide"],
  "sweat/two-thread": ["hoodie-sweatshirt", "winter-hoodie-dorce-size-guide", "turtleneck-selanik-vs-dorce-men"],
  "sweat/lycra": ["fabric-guide", "turtleneck-selanik-vs-dorce-men", "winter-hoodie-dorce-size-guide"],
  "sweat/zip": ["sweatshirt-buying-guide", "hoodie-sweatshirt"],
  "sweat/long-sleeve": ["winter-outfit-men", "winter-hoodie-dorce-size-guide", "turtleneck-selanik-vs-dorce-men"],
  "sweat/set": ["mens-winter-work-smart-casual-outfit", "winter-outfit-men", "yalda-outfit-men"],
  "sweat/knit": ["mens-winter-work-smart-casual-outfit", "turtleneck-selanik-vs-dorce-men", "yalda-fathers-day-gift-men", "yalda-outfit-men"],
  "kids/slash": ["boys-pants-guide"],
};

module.exports = ({ layout, crumbs, crumbSchema, faqSchema, itemList, card, liveSizes, fa, STORE, imgAlt, mainBase, guideLinksFor, pillarDimCell, hasOffers }) => {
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
    const isEnglishCollar = cat === "polo" && pg.slug === "english-collar";
    const isBaggy = cat === "pants" && pg.slug === "baggy";
    const isDrawstring = cat === "pants" && pg.slug === "drawstring";
    const isCuffed = cat === "pants" && pg.slug === "cuffed";
    const isCargo = cat === "pants" && pg.slug === "cargo";
    const isKatan = cat === "pants" && pg.slug === "katan";
    const isSideStripe = cat === "pants" && pg.slug === "side-stripe";
    const isStraight = cat === "pants" && pg.slug === "straight";
    const isCottonPants = cat === "pants" && pg.slug === "cotton";
    const isSpanPants = cat === "pants" && pg.slug === "span";
    const isHomePants = cat === "pants" && pg.slug === "home";
    const isZipPocket = cat === "pants" && pg.slug === "zip-pocket";
    const isLycra = cat === "sweat" && pg.slug === "lycra";
    const isHoodie = cat === "sweat" && pg.slug === "hoodie";
    const isDorce = cat === "sweat" && pg.slug === "dorce";
    const isFleece = cat === "sweat" && pg.slug === "fleece";
    const isZip = cat === "sweat" && pg.slug === "zip";
    const isLongSleeve = cat === "sweat" && pg.slug === "long-sleeve";
    const isTwoThread = cat === "sweat" && pg.slug === "two-thread";
    const isSet = cat === "sweat" && pg.slug === "set";
    const isKnit = cat === "sweat" && pg.slug === "knit";
    const isBoxy = cat === "tshirt" && pg.slug === "boxy";
    const isCottonTshirt = cat === "tshirt" && pg.slug === "cotton";
    const isKidsSlash = cat === "kids" && pg.slug === "slash";
    const isTopCat = ["sweat", "tshirt", "polo", "shirt"].includes(cat);
    const letterSizes = sizes.filter((s) => ORD.includes(s));
    const numSizes = sizes.filter((s) => !ORD.includes(s));
    const letterSpan = letterSizes.length > 2 ? `${letterSizes[0]} تا ${letterSizes[letterSizes.length - 1]}` : letterSizes.join(" و ");
    const numSpanFa = numSizes.length > 2 ? `${fa0(numSizes[0])} تا ${fa0(numSizes[numSizes.length - 1])}` : numSizes.map(fa0).join(" و ");
    const knitSizeSpan = [letterSpan, numSpanFa ? `قد ${numSpanFa}` : ""].filter(Boolean).join(" و ");
    const hasFreeSize = (isDrawstring || isHomePants) && live.some((p) => !liveSizes(p).length && /فری/.test((p.attrs.find(([k]) => k === "سایز") || [])[1] || p.title));
    const drawSizeSpan = [sizeSpan, hasFreeSize ? "فری‌سایز" : ""].filter(Boolean).join(" و ");
    const discPctOf = (p) => (p.inStock && p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
    const maxDisc = live.length ? Math.max(0, ...live.map(discPctOf)) : 0;
    const vidCount = live.filter((p) => p.video && p.video.url).length;
    const topSetDims = (p) => {
      if (!p.description || !/مشخصات\s*بلوز/.test(p.description)) return null;
      const block = p.description.slice(p.description.search(/مشخصات\s*بلوز/)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      const pickSpan = (rx) => [...block.matchAll(rx)].map((x) => Number(x[1])).filter(Number.isFinite);
      const chests = pickSpan(/عرض\s*سینه\s*[:：]?\s*(\d{2,3}(?:\.\d+)?)/g);
      const lens = pickSpan(/(?:^|\n)\s*قد\s*[:：]?\s*(\d{2,3}(?:\.\d+)?)/g);
      if (!chests.length && !lens.length) return null;
      const fmt = (arr) => {
        if (!arr.length) return "";
        const lo = Math.min(...arr), hi = Math.max(...arr);
        return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
      };
      return { chests, cSpan: fmt(chests), lSpan: fmt(lens) };
    };
    const chestNums = isTopCat ? live.flatMap((p) => {
      const m = measures(p);
      const targetSizes = isCollar ? sizes : liveSizes(p);
      const fromChart = m ? m.rows.filter(([z]) => !targetSizes.length || targetSizes.includes(z)).map(([, v]) => parseFloat(v["عرض سینه"])).filter((n) => !isNaN(n)) : [];
      if (fromChart.length) return fromChart;
      const sd = topSetDims(p);
      return sd ? sd.chests : [];
    }) : [];
    const chestSpan = chestNums.length >= 2 ? `${fa0(Math.min(...chestNums))} تا ${fa0(Math.max(...chestNums))}` : "";
    const pantsMeasureSpan = (colName, fallbackAttrRe) => {
      const nums = live.flatMap((p) => {
        const m = measures(p);
        const fromChart = m ? m.rows.filter(([z]) => !sizes.length || sizes.includes(z)).flatMap(([, v]) => String(v[colName] || "").match(/\d+(?:\.\d+)?/g) || []) : [];
        if (fromChart.length) return fromChart.map(Number).filter(Number.isFinite);
        if (!fallbackAttrRe) return [];
        const rawDim = (p.attrs.find(([k]) => k === "ابعاد") || [])[1] || "";
        return [...String(rawDim).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).matchAll(fallbackAttrRe)]
          .map((x) => Number(x[1]))
          .filter(Number.isFinite);
      });
      return nums.length >= 2 ? `${fa0(Math.min(...nums))} تا ${fa0(Math.max(...nums))}` : "";
    };
    const waistSpan = cat === "pants" ? pantsMeasureSpan("دور کمر", /(?:عرض|دور)\s*کمر[^0-9]{0,28}(\d{2,3}(?:\.\d+)?)/g) : "";
    const thighSpan = cat === "pants" ? pantsMeasureSpan("عرض ران") : "";
    const first = list[0];
    const others = stylePages(ctx).filter((x) => x.cat === cat && x.slug !== pg.slug);
    const gLinks = guideLinksFor ? guideLinksFor(ctx, STYLE_GUIDES[`${cat}/${pg.slug}`] || []) : "";
    const qa = [
      ...(isCollar ? [["فرق تی‌شرت یقه‌دار مردانه و پولوشرت چیست؟", "پولوشرت نام رایج تی‌شرت یقه‌دار است. برای انتخاب بین مدل‌ها، نوع بسته‌شدن یقه، بلندی آستین، جنس پارچه و اندازه‌های هر محصول را مقایسه کنید؛ یقه‌دار بودن به‌تنهایی جنس یا ضخامت لباس را مشخص نمی‌کند."]] : []),
      ...(isEnglishCollar ? [["تفاوت تیشرت یقه انگلیسی با پولوشرت دکمه‌دار کلاسیک چیست؟", "تیشرت یقه انگلیسی یقه‌ای بازتر و بدون دکمه یا با برش V شکل راحت‌تر دارد و به لطف پارچه خارجی خنک و کشسان، برای گرمای تابستان و استایل کژوال آزادتر از پولوشرت دکمه‌دار می‌ایستد."]] : []),
      ...(isBaggy ? [["تفاوت شلوار بگ و نیم‌بگ با اسلش معمولی و کارگو در چیست؟", "شلوار بگ و نیم‌بگ از ران تا مچ برش آزاد دارد و روی کفش اسپرت راحت می‌افتد؛ برخلاف کارگو جیب‌های برجسته روی ساق ندارد و برخلاف اسلش جذب به پا نمی‌چسبد. برای استایل خیابانی با تیشرت باکسی، دورس و هودی توکرک بهترین هماهنگی را دارد."]] : []),
      ...(isCargo ? [["فرق شلوار کارگو شش‌جیب و اسلش جاگر ۵ جیب چیست؟", "هر دو مدل جیب‌های کاربردی برای گوشی، کلید و کیف پول دارند؛ مدل شش‌جیب دمپای کش‌دار اسپرت در سایزهای XL تا 3XL دارد و اسلش جاگر ۵ جیب با دو جیب جلوی زانو و کتان اعلا در سایز بزرگ 3XL و 4XL عرضه می‌شود."]] : []),
      ...(isKatan ? [["چرا شلوار کتان کشی برای بیرون رفتن و استفاده روزمره از اسپان بهتر است؟", "پارچه کتان کشی ایستایی محکم‌تری روی پا دارد، دیرتر زانو می‌اندازد و از اسپان رسمی‌تر دیده می‌شود؛ به لطف کشسانی بافت و کمرکش در مدل‌های المارت از L تا {MAX:pants} هنگام نشستن و رانندگی هم فشار نمی‌آورد."]] : []),
      ...(isSideStripe ? [["شلوار بغل‌نوار مردانه را با چه لباس و کفشی ست کنیم؟", "نوار کناری خط عمودی می‌سازد و قد پا را کشیده‌تر نشان می‌دهد؛ بهترین ترکیب با تیشرت ساده یا باکسی، هودی تک‌رنگ و کتانی اسپرت سفید یا مشکی است."]] : []),
      ...(isStraight ? [["شلوار راسته دمپا ساده برای چه کسانی مناسب‌تر از اسلش مچی است؟", "دمپای ساده بدون کش روی کفش اسپرت صاف می‌ایستد و ساق را جمع نمی‌کند؛ برای محیط کار نیمه‌رسمی، سفر، رانندگی و آقایانی که ظاهر کلاسیک‌تر می‌پسندند انتخاب راحت‌تری است."]] : []),
      ...(isCottonPants ? [["برای پیاده‌روی، سفر و خانه شلوار تمام‌نخ و نخ‌پنبه بهتر است یا اسپان نخی؟", "مدل‌های تمام‌نخ و نخ‌پنبه تنفس‌پذیری بالا و سبکی زیادی در هوای گرم و پیاده‌روی دارند؛ اسپان نخی کمی گرم‌تر و کم‌چروک‌تر است و برای استفاده روزمره، ورزش و سفرهای خنک کاربردی‌تر می‌شود."]] : []),
      ...(isSpanPants ? [["شلوار اسپان مردانه چه مدل‌ها و سایزهایی دارد؟", `در این صفحه هم شلوار اسپان دمپا ساده و هم مدل‌های اسپان نخی قواره آزاد${sizeSpan ? ` در سایز ${sizeSpan}` : ""} عرضه می‌شوند که بعد از شست‌وشو سریع خشک می‌شوند و چروک نمی‌شوند.`]] : []),
      ...(isHomePants ? [
        ["برای استفاده روزمره در خانه پیژامه تترون بهتر است، شلوار نخی یا داخل کرکی فوتر؟", "پیژامه تترون چهارخانه (تولید اختصاصی المارت با خشتک آزاد) سبک‌ترین و خنک‌ترین انتخاب برای خواب و چهارفصل در منزل است؛ شلوار نخی دمپا ساده و مدل نخ‌پنبه سه‌جیب زیپ‌دار هم در خانه و هم برای خرید کوتاه اطراف منزل کاربرد دارند؛ و شلوار ضخیم داخل کرکی فوتر برای خانه‌های سرد و زمستان بهترین گرما را ایجاد می‌کند."],
        ["سایزبندی شلوارهای راحتی خانگی و مدل‌های فری‌سایز المارت چطور است؟", `مدل‌های سایزبندی‌شده هم‌اکنون در ${sizeSpan ? `سایز ${sizeSpan}` : "قواره راحت"} موجودند، پیژامه تترون فری‌سایز با کمر کشی مناسب سایز ۴۴ تا ۵۶ (قد ۱۰۵ سانتی‌متر) دوخته شده و شلوار گرم داخل کرکی فری‌سایز دارای پهنای کمر ۳۸ تا ۵۲ سانتی‌متر در حالت کشیده و قد ۱۰۸ سانتی‌متر است؛ برای قواره‌های بزرگ‌تر هم بخش شلوار سایز بزرگ تا {MAX:pants} در دسترس است.`],
      ] : []),
      ...(isZipPocket ? [["تفاوت مدل‌های جیب زیپ‌دار کتان کشی و نخ‌پنبه المارت در چیست؟", "اسلش کتان کشی با جیب پشت زیپ‌دار برای بیرون رفتن و ظاهر مرتب‌تر مناسب است، در حالی که شلوار راحتی نخ‌پنبه سه‌جیب زیپ‌دار و اسلش پنبه جیب‌زیپ‌دار برای باشگاه، رانندگی و موتور امنیت کامل گوشی و کلید را فراهم می‌کنند."]] : []),
      ...(isDrawstring ? [
        ["چرا شلوار کمرکش و بنددار مردانه برای رانندگی، سفر، آقایان شکم‌دار و کادوی روز پدر مناسب‌تر است؟", "کش پهن به همراه بند تنظیم باعث می‌شود دور کمر هنگام نشستن پشت فرمان، سفر طولانی یا تغییر وزن چند سانتی‌متر جا باز کند و روی شکم فشار نیاورد؛ به همین دلیل هنگام خرید هدیه روز مرد و پدر که دور کمر دقیق را نمی‌دانید هم انتخاب کم‌خطاتری نسبت به شلوار کمربندی رسمی است."],
        ["اعداد کمر کشسانی در جدول شلوار کمرکش چه معنایی دارند و برای سایز 4XL به بالا چه مدلی بگیریم؟", "عدد اول پهنای کمر در حالت عادی (بدون کشش) و عدد دوم بیشترین باز شدن کش روی میز است؛ برای دور کامل کمر هر عدد را دو برابر حساب کنید. در این صفحه مدل‌های کمرکش تا سایز 3XL و فری‌سایز گردآوری شده‌اند و برای سایزهای 4XL تا {MAX:pants} می‌توانید مجموعه تخصصی شلوار سایز بزرگ مردانه را ببینید."],
      ] : []),
      ...(isCuffed ? [
        ["تفاوت شلوار اسلش مچ‌دار و جاگر با شلوار راسته دمپا ساده در چیست؟", "در شلوار اسلش مچ‌دار (دمپاکش) و جاگر، پاچه شلوار با کش نرم بالای قوزک پا جمع می‌شود تا روی زمین یا زیر کفش کشیده نشود، کتانی اسپرت و ساق نیم‌بوت کامل دیده شود و در پیاده‌روی، دوچرخه، موتور و هوای بارانی پاییز و زمستان تمیز بماند؛ اگر ریزش صاف روی کفش را ترجیح می‌دهید بخش شلوار راسته و دمپا ساده را ببینید."],
        ["کدام مدل شلوار جاگر و دمپاکش المارت برای سایز بزرگ 3XL و 4XL مناسب است؟", "هر دو مدل کتان این مجموعه سایز بزرگ دارند: اسلش کتان کشی دمپاکش تا سایز 3XL و اسلش جاگر ۵ جیب کتان اعلا در سایزهای 3XL و 4XL (قد ۱۰۰ و ۱۰۳ سانتی‌متر، عرض ران ۲۸ و ۳۴ سانتی‌متر، عرض دمپا ۲۰ و ۲۴ سانتی‌متر و فاق ۳۳ و ۳۵ سانتی‌متر) با کمر کشی بنددار و ویدیوی واقعی حجره عرضه می‌شوند."],
      ] : []),
      ...(isLycra ? [
        ["مزیت دورس و هودی لاکرادار مردانه نسبت به دورس معمولی چیست؟", "وجود الیاف کشسان لاکرا باعث می‌شود پارچه همراه حرکت سرشانه و آرنج کش بیاید و پس از شست‌وشو یقه، سرآستین و لبه پایین شل نمی‌شود. در المارت هم مدل‌های دورس دو نخ ۱۰۰٪ پنبه لاکرادار (مناسب پاییز و زیر کاپشن) و هم هودی توکرک لاکرادار برای سرمای زمستان عرضه می‌شود."],
        ["عرض سینه دورس و هودی لاکرادار المارت تا سایز {MAX:sweat} چند سانتی‌متر است؟", "در مدل‌های دارای جدول اندازه، عرض سینه از ۴۹ تا ۵۷ سانتی‌متر در سایزهای XL تا 3XL (دورس چاپی و هودی توکرک) و از ۶۱ تا ۶۵ سانتی‌متر با قد ۸۰ تا ۸۵ سانتی‌متر در بلوز دورس سایز بزرگ 4XL و 5XL متغیر است."],
      ] : []),
      ...(isHoodie ? [["بین هودی توکرک و دورس کلاه‌دار دو نخ، کدام برای هوای سرد و زیر کاپشن مناسب‌تر است؟", "هودی سه‌نخ توکرک یا پنبه فوتر هوا را در پرزهای داخلی نگه می‌دارد و برای بیرون بدون کاپشن یا سرمای شدید زمستان گرم‌تر است؛ در حالی که دورس دو نخ ضخیم ایستایی سبک‌تری دارد و زیر کاپشن یا پالتو بدون پف اضافه می‌نشیند."]] : []),
      ...(isDorce ? [["تفاوت دورس دو نخ لاکرا، چاپی و دورس توکرک در عرض سینه و ضخامت چیست؟", "دورس دو نخ لاکرا (تا سایز {MAX:sweat}) ضخامت متعادلی برای پاییز و زیر کاپشن دارد و در یقه و مچ کشسانی خود را حفظ می‌کند؛ مدل‌های توکرک ضخیم‌تر و گرم‌ترند. حتماً عرض سینه ثبت‌شده در جدول مقایسه همین صفحه را با لباس خوش‌اندازه خودتان چک کنید."]] : []),
      ...(isFleece ? [["چطور اندازه هودی و دورس توکرک را طوری بگیریم که زیرش تیشرت هم راحت بنشیند؟", "به خاطر ضخامت کرک داخلی، اگر زیر هودی توکرک تیشرت یا بلوز آستین‌بلند می‌پوشید ۲ تا ۳ سانتی‌متر آزادی بیشتر در عرض سینه در نظر بگیرید و عدد ستون «اندازه ثبت‌شده» مدل‌ها را با لباس روی میز مقایسه کنید."]] : []),
      ...(isZip ? [["سویشرت کلاه‌دار تمام‌زیپ بهتر است یا ست نیم‌زیپ غواصی؟", "سویشرت تمام‌زیپ پنبه فوتر داخل کرکی برای تغییر دمای محیط باز و بسته (مثلاً مترو، محل کار و بیرون) بسیار کاربردی است و راحت باز و بسته می‌شود؛ ست نیم‌زیپ غواصی هم برای استایل اسپرت یکدست و پیاده‌روی سریع دو تکه هماهنگ آماده می‌دهد."]] : []),
      ...(isLongSleeve ? [["بین بلوز پنبه ۲۸ و دورس دو نخ لاکرا آستین‌بلند کدام برای زیر کاپشن مناسب‌تر است؟", "بلوز پنبه ۲۸ سبک‌تر و نرم‌تر است و برای لایه‌پوشی زیر کاپشن، پیراهن باز یا پوشیدن در خانه و محل کار بسیار راحت است؛ دورس دو نخ لاکرا کمی ضخامت و ایستایی بیشتری دارد و بدون کاپشن هم در پاییز گرم می‌ماند."]] : []),
      ...(isTwoThread ? [["دورس دو نخ مردانه تا چه سایزی عرضه می‌شود و برای چه فصلی مناسب است؟", "دورس دو نخ المارت در مدل‌های ۱۰۰٪ پنبه لاکرادار (ساده، چاپی و هودی ضخیم) تا سایز بزرگ {MAX:sweat} عرضه می‌شود و به لطف تعادل بین گرما و ضخامت، هم برای پاییز و هم زیر کاپشن زمستانی ایده‌آل است."]] : []),
      ...(isSet ? [["ست بلوز و شلوار کبریتی بهتر است یا ست ورزشی غواصی نیم‌زیپ؟", "ست یقه‌دار کبریتی دو دکمه ظاهر مرتب‌تر و نیمه‌رسمی برای دورهمی، مهمانی و کادوی روز پدر دارد، در حالی که ست غواصی نیم‌زیپ با برش آزاد لش و خط‌دوزی اسپرت برای پیاده‌روی، باشگاه و استایل خیابانی روزمره ساخته شده است."]] : []),
      ...(isKnit ? [
        ["بلوز بافت یقه اسکی ۵ رنگ و ست کبریتی یقه‌دار المارت برای چه موقعیت‌هایی مناسب‌اند؟", "بلوز بافت یقه اسکی با ریزبافت متراکم، کشسانی مناسب، یقه ۵ سانتی و مقاومت در برابر پرزدهی برای پوشیدن زیر کت و کاپشن در سرمای بیرون، محل کار و مهمانی طراحی شده است؛ ست بلوز و شلوار دو دکمه کبریتی هم ظاهری آماده و نیمه‌رسمی برای دورهمی، مهمانی شب یلدا و کادوی روز پدر می‌سازد."],
        ["سایزهای ۶۵، ۷۰ و ۷۵ در بلوز بافت یقه اسکی و سایزبندی ست کبریتی چطور انتخاب می‌شوند؟", "اعداد ۶۵، ۷۰ و ۷۵ نشان‌دهنده قد بلوز بافت روی میز به سانتی‌متر هستند و به لطف کشسانی بافت ریز، روی تن فرم می‌گیرند. ست بلوز و شلوار کبریتی در سایزهای حرفی XL تا 3XL عرضه می‌شود که عرض سینه بلوز در XL برابر ۵۲ و در 3XL برابر ۶۰ سانتی‌متر روی میز است."],
      ] : []),
      ...(isBoxy ? [["قواره تیشرت باکسی با تیشرت معمولی چه فرقی دارد و چطور ست می‌شود؟", `تیشرت باکسی عرض سینه و سرشانه افتاده بزرگ‌تری نسبت به قد دارد و پایین لباس روی کمر شلوار می‌ایستد؛ در این صفحه مدل‌های نخ پنبه ۳۰ و دورس اعلا را برای ست با شلوار بگ، نیم‌بگ و کارگو${sizeSpan ? ` در سایز ${sizeSpan}` : ""} می‌بینید.`]] : []),
      ...(isCottonTshirt ? [["تفاوت تیشرت پنبه ۲۸ و نخ ۳۰ در مدل‌های نخ پنبه المارت چیست؟", "نخ ۲۸ و نخ ۳۰ هر دو از الیاف پنبه نرم و تنفس‌پذیر بافته می‌شوند؛ نخ ۳۰ ظریف‌تر و مناسب قواره‌های آزادتر (از جمله تیشرت سایز بزرگ 4XL و 5XL با قد بلند) است و پنبه ۲۸ ایستایی متراکمی برای استفاده روزمره دارد."]] : []),
      ...(isKidsSlash ? [["سایزهای عددی ۷۵ تا ۹۵ در شلوار اسلش پسرانه بر اساس قد کودک است یا قد شلوار؟", "این اعداد مستقیماً قد شلوار از بالای کش کمر تا دمپا روی میز به سانتی‌متر هستند؛ بنابراین یک شلوار اندازه پسرانه‌تان را روی میز متر کنید و دقیق‌ترین عدد را انتخاب نمایید (برای نوجوانان قدبلند با قد شلوار حدود ۱۰۰ سانت، سایز L بزرگسال مناسب‌تر است)."]] : []),
      [`قیمت ${h1} چقدر است؟`, nIn ? `${fa(nIn)} مدل موجود از ${fa(min)} تا ${fa(max)} تومان است. قیمت نهایی را در باسلام بررسی کنید.` : `این مدل‌ها فعلاً ناموجودند. موجودی به‌روز را در صفحه محصول بررسی کنید.`],
      [`${h1} چه سایزهایی دارد؟`, sizes.length ? `سایزهای ${isKnit ? knitSizeSpan : sizes.join("، ")}${hasFreeSize ? " و فری‌سایز" : ""}. جدول اندازه هر مدل در صفحه همان محصول، زیر انتخاب سایز آمده است.` : `سایز هر مدل در صفحه همان محصول آمده است.`],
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
      : isCargo
        ? (nIn
            ? [
                `خرید شلوار کارگو و جیب‌دار مردانه | از ${fa(min)} تومان`,
                `شلوار کارگو و جیب‌دار مردانه | از ${fa(min)} تومان`,
                `خرید شلوار کارگو و جیب‌دار مردانه`,
              ]
            : [`شلوار کارگو و جیب‌دار مردانه | مدل‌ها و موجودی`])
        : isDrawstring
          ? (nIn
              ? [
                  `خرید شلوار کمرکش و بنددار مردانه | از ${fa(min)} تومان`,
                  `شلوار کمرکش و بنددار مردانه | از ${fa(min)} تومان`,
                  `خرید شلوار کمرکش و بنددار مردانه`,
                ]
              : [`شلوار کمرکش و بنددار مردانه | مدل‌ها و موجودی`])
          : isLycra
            ? (nIn
                ? [
                    `خرید دورس و هودی لاکرادار مردانه | از ${fa(min)} تومان`,
                    `دورس و هودی لاکرادار مردانه | از ${fa(min)} تومان`,
                    `خرید دورس و هودی لاکرادار مردانه`,
                  ]
                : [`دورس و هودی لاکرادار مردانه | مدل‌ها و موجودی`])
            : isCuffed
              ? (nIn
                  ? [
                      `شلوار اسلش مچ‌دار و جاگر مردانه | از ${fa(min)} تومان`,
                      `خرید شلوار اسلش مچ‌دار و جاگر مردانه`,
                    ]
                  : [`شلوار اسلش مچ‌دار و جاگر مردانه | مدل‌ها و موجودی`])
              : isKnit
                ? (nIn
                    ? [
                        `بلوز بافت و یقه اسکی مردانه | از ${fa(min)} تومان`,
                        `خرید بلوز بافت، یقه اسکی و لباس کبریتی مردانه`,
                      ]
                    : [`بلوز بافت، یقه اسکی و لباس کبریتی مردانه | موجودی`])
                : isHomePants
                  ? (nIn
                      ? [
                          `شلوار راحتی خانگی و پیژامه مردانه | از ${fa(min)} تومان`,
                          `خرید شلوار راحتی خانگی و پیژامه مردانه`,
                        ]
                      : [`شلوار راحتی خانگی و پیژامه مردانه | موجودی`])
                  : (nIn
                      ? [
                          `خرید ${h1}${altTxt} | ${fa(nIn)} مدل از ${fa(min)} تومان`,
                          `خرید ${h1} | ${fa(nIn)} مدل از ${fa(min)} تومان`,
                          `خرید ${h1}${altTxt} | از ${fa(min)} تومان`,
                          `خرید ${h1} | از ${fa(min)} تومان`,
                          `خرید ${h1}`,
                        ]
                      : [`${h1} | مدل‌ها و موجودی`]);
    const pageTitle = titleOptions.find((t) => t.length + 9 <= ((isCargo || isCuffed || isKnit || isHomePants) ? 62 : (isCollar || isDrawstring || isLycra ? 65 : 68))) || titleOptions[titleOptions.length - 1];
    const collarLead = isCollar ? "تی‌شرت یقه‌دار و پولوشرت مردانه" : `${h1}${ALT[pg.slug] ? ` یا ${ALT[pg.slug]}` : ""}`;
    const rawDesc = isCollar
      ? (nIn
          ? `خرید تی‌شرت یقه‌دار مردانه و پولوشرت (${fa(nIn)} مدل موجود${sizeSpan ? `، سایز ${sizeSpan}` : ""}) با قیمت ${min === max ? fa(min) : `${fa(min)} تا ${fa(max)}`} تومان؛ جدول سایز دقیق، عکس واقعی و ارسال فوری از بازار تبریز.`
          : `مدل‌های تی‌شرت یقه‌دار مردانه و پولوشرت المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
      : isBaggy
        ? (nIn
            ? `خرید شلوار بگ و نیم‌بگ مردانه (${fa(nIn)} مدل کتان کشی و بیسکویتی${sizeSpan ? `، سایز ${sizeSpan}` : ""}) از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}${vidCount ? " و ویدیوی واقعی" : ""}؛ ارسال فوری از بازار تبریز.`
            : `مدل‌های شلوار بگ و نیم‌بگ مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
        : isDrawstring
          ? (nIn
              ? `خرید شلوار کمرکش و بنددار مردانه (${fa(nIn)} مدل مازراتی، کتان کشی و توکرک${drawSizeSpan ? `، سایز ${drawSizeSpan}` : ""}) از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}؛ راحت برای رانندگی و روز پدر.`
              : `مدل‌های شلوار کمرکش و بنددار مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
          : isLycra
            ? (nIn
                ? `خرید دورس و هودی لاکرادار مردانه (${fa(nIn)} مدل دورس دو نخ و توکرک${sizeSpan ? `، سایز ${sizeSpan}` : ""}) از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}${vidCount ? " و ویدیوی واقعی" : ""}؛ ارسال فوری از تبریز.`
                : `مدل‌های دورس و هودی لاکرادار مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
            : isCuffed
              ? (nIn
                  ? `خرید شلوار اسلش مچ‌دار، دمپاکش و جاگر کتان مردانه (${fa(nIn)} مدل موجود${sizeSpan ? `، سایز ${sizeSpan}` : ""}) از ${fa(min)} تومان${vidCount ? " با ویدیوی واقعی حجره" : ""}؛ ارسال فوری از بازار تبریز.`
                  : `مدل‌های شلوار اسلش مچ‌دار و جاگر مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
              : isKnit
                ? (nIn
                    ? `خرید بلوز بافت یقه اسکی ۵ رنگ و ست کبریتی مردانه (${fa(nIn)} مدل${knitSizeSpan ? `، ${knitSizeSpan}` : ""}) از ${fa(min)} تومان؛ مناسب زیر کت، مهمانی و کادوی روز پدر از تبریز.`
                    : `مدل‌های بلوز بافت، یقه اسکی و لباس کبریتی مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
                : isHomePants
                  ? (nIn
                      ? `خرید شلوار راحتی خانگی و پیژامه مردانه (${fa(nIn)} مدل تترون خنک، نخی، جیب‌زیپ‌دار و داخل کرکی${drawSizeSpan ? `؛ سایز ${drawSizeSpan}` : ""}) از ${fa(min)} تومان؛ ارسال فوری از بازار تبریز.`
                      : `مدل‌های شلوار راحتی خانگی و پیژامه مردانه المارت از بازار تبریز؛ موجودی و قیمت روز هر چند ساعت از باسلام به‌روز می‌شود.`)
                  : (nIn
                      ? `${fa(nIn)} مدل ${collarLead}${sizeTxt ? `، سایز ${sizeTxt}` : ""} از بازار تبریز؛ قیمت از ${fa(min)} تومان، ارسال روز اول کاری و خرید از باسلام.`
                      : `مدل‌های ${h1} المارت فعلاً ناموجودند. جزئیات مدل‌ها و موجودی به‌روز را بررسی کنید.`);
    const pageDesc = rawDesc.length > 162 && nIn
      ? (isCollar
          ? `${fa(nIn)} مدل تی‌شرت یقه‌دار مردانه و پولوشرت${sizeSpan ? ` (${sizeSpan})` : ""} از ${fa(min)} تومان؛ جدول سایز و ارسال فوری از بازار تبریز.`
          : isBaggy
            ? `${fa(nIn)} مدل شلوار بگ و نیم‌بگ مردانه${sizeSpan ? ` (${sizeSpan})` : ""} از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}؛ ارسال فوری از بازار تبریز.`
            : isDrawstring
              ? `${fa(nIn)} مدل شلوار کمرکش و بنددار مردانه${drawSizeSpan ? ` (سایز ${drawSizeSpan})` : ""} از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}؛ ارسال فوری از بازار تبریز.`
              : isLycra
                ? `${fa(nIn)} مدل دورس و هودی لاکرادار مردانه${sizeSpan ? ` (${sizeSpan})` : ""} از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}؛ ارسال فوری از بازار تبریز.`
                : isCuffed
                  ? `${fa(nIn)} مدل شلوار اسلش مچ‌دار و جاگر کتان مردانه${sizeSpan ? ` (سایز ${sizeSpan})` : ""} از ${fa(min)} تومان؛ ارسال فوری از بازار تبریز.`
                  : isKnit
                    ? `${fa(nIn)} مدل بلوز بافت یقه اسکی و ست کبریتی مردانه${knitSizeSpan ? ` (${knitSizeSpan})` : ""} از ${fa(min)} تومان؛ ارسال فوری از بازار تبریز.`
                    : isHomePants
                      ? `${fa(nIn)} مدل شلوار راحتی خانگی و پیژامه مردانه${drawSizeSpan ? ` (${drawSizeSpan})` : ""} از ${fa(min)} تومان؛ ارسال فوری از بازار تبریز.`
                      : `${fa(nIn)} مدل ${isCollar ? "تی‌شرت یقه‌دار مردانه" : h1}${sizeTxt ? `، سایز ${sizeTxt}` : ""}؛ قیمت از ${fa(min)} تومان، ارسال از بازار تبریز.`)
      : rawDesc;
    const shareUrl = `${ctx.SITE_URL}${path}`;
    const shareSizeTxt = (isDrawstring || isHomePants) ? drawSizeSpan : (isKnit ? knitSizeSpan : sizeSpan);
    const shareLabel = `${h1} المارت (${fa(nIn)} مدل آماده ارسال${shareSizeTxt ? ` سایز ${shareSizeTxt}` : ""} از ${fa(min)} تومان${maxDisc ? ` با تا ${fa(maxDisc)}٪ تخفیف` : ""}):`;
    const tgShare = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareLabel)}`;
    const waShare = `https://wa.me/?text=${encodeURIComponent(`${shareLabel} ${shareUrl}`)}`;
    const allStyles = stylePages(ctx);
    const hasBaggy = allStyles.some((x) => x.cat === "pants" && x.slug === "baggy");
    const hasCuffed = allStyles.some((x) => x.cat === "pants" && x.slug === "cuffed");
    const hasHomePants = allStyles.some((x) => x.cat === "pants" && x.slug === "home");
    const hasSet = allStyles.some((x) => x.cat === "sweat" && x.slug === "set");
    const styleQansMeta = {
      "pants/cargo": {
        id: "cargo-compare",
        sub: "کتان کشی و کتان اعلا در مدل‌های کارگو شش‌جیب دمپاکش و جاگر ۵ جیب سایز بزرگ",
        dimNote: thighSpan ? ` (عرض ران <b class="num">${thighSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/pants/baggy/">شلوار بگ و نیم‌بگ</a><a class="qans-pill" href="${BASE}/c/tshirt/boxy/">تیشرت باکسی</a><a class="qans-pill" href="${BASE}/guide/cargo-and-baggy-pants-men/">راهنمای ست کارگو و بگ ←</a><a class="qans-pill" href="${BASE}/c/shoes/black/">کتانی اسپرت مشکی</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "pants/katan": {
        id: "katan-compare",
        sub: "کتان کشی خوش‌فرم، کارگو، بغل‌نوار کنفی، کمرکش اسپرت و راسته",
        dimNote: [waistSpan ? `کمر کشسانی <b class="num">${waistSpan}</b>` : "", thighSpan ? `ران <b class="num">${thighSpan}</b>` : ""].filter(Boolean).length
          ? ` (${[waistSpan ? `کمر کشسانی <b class="num">${waistSpan}</b>` : "", thighSpan ? `ران <b class="num">${thighSpan}</b>` : ""].filter(Boolean).join(" و ")} سانت)`
          : "",
        pills: `<a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه کتان، مازراتی و اسپان ←</a><a class="qans-pill" href="${BASE}/c/pants/black/">شلوار مشکی</a><a class="qans-pill" href="${BASE}/c/pants/navy/">شلوار سرمه‌ای</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
      },
      "pants/side-stripe": {
        id: "side-stripe-compare",
        sub: "اسلش و بگ کتان کشی بغل‌نوار کنفی و سه‌خط اسپرت",
        dimNote: waistSpan ? ` (کمر کشسانی <b class="num">${waistSpan}</b>${thighSpan ? ` و ران <b class="num">${thighSpan}</b>` : ""} سانت)` : "",
        pills: `<a class="qans-pill" href="${BASE}/guide/slash-pants-style/">راهنمای ست شلوار اسلش ←</a><a class="qans-pill" href="${BASE}/c/pants/jade/">شلوار سبز یشمی</a><a class="qans-pill" href="${BASE}/c/shoes/white/">کتانی سفید</a><a class="qans-pill" href="${BASE}/c/shoes/black/">کتانی مشکی</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ</a>`,
      },
      "pants/straight": {
        id: "straight-compare",
        sub: "شلوارهای نخی، اسپان و کتان کشی بدون کش مچ برای بیرون و روزمره",
        dimNote: " (قد <b class=\"num\">۱۰۰ تا ۱۱۰</b> سانتی‌متر بدون جمع‌شدن دمپا)",
        pills: `${hasCuffed ? `<a class="qans-pill" href="${BASE}/c/pants/cuffed/">اسلش مچ‌دار و جاگر</a>` : ""}<a class="qans-pill" href="${BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه مازراتی، کتان و اسپان ←</a><a class="qans-pill" href="${BASE}/c/pants/black/">شلوار مشکی</a><a class="qans-pill" href="${BASE}/c/pants/navy/">شلوار سرمه‌ای</a><a class="qans-pill" href="${BASE}/c/polo/black/">پولوشرت مشکی</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "pants/cuffed": {
        id: "cuffed-compare",
        sub: "اسلش دمپاکش و جاگر ۵ جیب کتان با کش نرم بالای قوزک برای ست کتانی اسپرت و نیم‌بوت",
        dimNote: thighSpan ? ` (عرض ران <b class="num">${thighSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/pants/straight/">شلوار راسته و دمپا ساده</a><a class="qans-pill" href="${BASE}/c/shoes/">ست با کفش اسپرت</a><a class="qans-pill" href="${BASE}/guide/slash-pants-style/">راهنمای ست اسلش ←</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "sweat/hoodie": {
        id: "hoodie-compare",
        sub: "هودی سه‌نخ توکرک باکسی، دورس دو نخ ضخیم، لاکرادار و سویشرت تمام‌زیپ کلاه‌دار",
        dimNote: chestSpan ? ` (عرض سینه ثبت‌شده <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${BASE}/c/sweatshirt/fleece/">مدل‌های توکرک</a><a class="qans-pill" href="${BASE}/c/sweatshirt/dorce/">دورس مردانه</a><a class="qans-pill" href="${BASE}/guide/hoodie-sweatshirt/">راهنمای خرید هودی ←</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
      },
      "sweat/dorce": {
        id: "dorce-compare",
        sub: "دورس دو نخ لاکرا ۱۰۰٪ پنبه، چاپی، سه‌نخ توکرک و سایز بزرگ قواره آزاد",
        dimNote: chestSpan ? ` (عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/sweatshirt/lycra/">دورس لاکرادار</a><a class="qans-pill" href="${BASE}/big-size/sweatshirt/">سایز بزرگ تا {MAX:sweat}</a><a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${BASE}/guide/winter-hoodie-dorce-size-guide/">راهنمای سایز دورس ←</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
      },
      "sweat/fleece": {
        id: "fleece-compare",
        sub: "هودی سه‌نخ داخل کرکی، دورس حوله‌ای توکرک لاکرادار و سویشرت پنبه فوتر",
        dimNote: chestSpan ? ` (عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/sweatshirt/hoodie/">هودی کلاه‌دار</a><a class="qans-pill" href="${BASE}/c/sweatshirt/lycra/">مدل‌های لاکرادار</a><a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a><a class="qans-pill" href="${BASE}/guide/winter-outfit-men/">راهنمای ست زمستانی ←</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
      },
      "sweat/zip": {
        id: "zip-compare",
        sub: "سویشرت کلاه‌دار تمام‌زیپ داخل کرکی فوتر و ست ورزشی غواصی نیم‌زیپ",
        dimNote: chestSpan ? ` (عرض سینه بلوز <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/guide/sweatshirt-buying-guide/">راهنمای خرید سویشرت زیپ‌دار ←</a><a class="qans-pill" href="${BASE}/c/sweatshirt/hoodie/">هودی کلاه‌دار</a>${hasSet ? `<a class="qans-pill" href="${BASE}/c/sweatshirt/set/">ست بلوز و شلوار</a>` : ""}<a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز سویشرت</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}`,
      },
      "tshirt/boxy": {
        id: "boxy-compare",
        sub: "برش آزاد سرشانه افتاده با پارچه نخ پنبه ۳۰ و دورس اعلا",
        dimNote: ' (الگوی آزاد؛ سینه استاندارد سایزیاب <b class="num">~۵۰ تا ۶۲</b> سانتی‌متر)',
        pills: `${hasBaggy ? `<a class="qans-pill" href="${BASE}/c/pants/baggy/">ست با شلوار بگ و نیم‌بگ</a>` : ""}<a class="qans-pill" href="${BASE}/c/pants/cargo/">شلوار کارگو</a><a class="qans-pill" href="${BASE}/guide/tshirt-fit/">تفاوت قواره باکسی و معمولی ←</a><a class="qans-pill" href="${BASE}/size/tshirt/">جدول سایز تیشرت</a><a class="qans-pill" href="${BASE}/big-size/tshirt/">تیشرت سایز بزرگ</a>`,
      },
      "tshirt/cotton": {
        id: "cotton-tshirt-compare",
        sub: "تیشرت نخ پنبه (نخ ۳۰ سایز بزرگ و پنبه ۲۸ خوش‌فرم، تنفس‌پذیر و ضدحساسیت)",
        dimNote: chestSpan ? ` (عرض سینه ثبت‌شده <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/tshirt/black/">تیشرت مشکی</a><a class="qans-pill" href="${BASE}/c/tshirt/jade/">تیشرت سبز یشمی</a><a class="qans-pill" href="${BASE}/big-size/tshirt/">تیشرت سایز بزرگ تا {MAX:tshirt}</a><a class="qans-pill" href="${BASE}/guide/fabric-guide/">راهنمای پارچه ←</a><a class="qans-pill" href="${BASE}/size/tshirt/">جدول سایز تیشرت</a>`,
      },
      "polo/english-collar": {
        id: "english-collar-compare",
        sub: "تیشرت یقه باز انگلیسی با پارچه خارجی خنک، کشسان و خوش‌فرم",
        dimNote: chestSpan ? ` (عرض سینه ثبت‌شده <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/polo/collar/">تی‌شرت یقه‌دار</a><a class="qans-pill" href="${BASE}/c/polo/cream/">پولوشرت کرمی</a><a class="qans-pill" href="${BASE}/guide/polo-shirt/">راهنمای خرید پولوشرت ←</a><a class="qans-pill" href="${BASE}/guide/tshirt-vs-polo/">تیشرت یا پولوشرت</a><a class="qans-pill" href="${BASE}/size/tshirt/">جدول سایز تیشرت</a>`,
      },
      "pants/cotton": {
        id: "cotton-pants-compare",
        sub: "تمام‌نخ، نخ و پنبه جیب زیپ‌دار و اسپان نخی سبک برای خانه، پیاده‌روی و سفر",
        dimNote: waistSpan ? ` (کمر کشسانی <b class="num">${waistSpan}</b> سانتی‌متر)` : ' (قد <b class="num">۱۰۰ تا ۱۱۰</b> سانتی‌متر)',
        pills: `${hasHomePants ? `<a class="qans-pill" href="${BASE}/c/pants/home/">شلوار راحتی خانگی و پیژامه</a>` : ""}<a class="qans-pill" href="${BASE}/c/pants/under-1m/">شلوار زیر ۱ میلیون</a><a class="qans-pill" href="${BASE}/c/pants/gray/">شلوار طوسی</a><a class="qans-pill" href="${BASE}/guide/slash-pants/">راهنمای خرید شلوار اسلش ←</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "pants/home": {
        id: "home-pants-compare",
        sub: "پیژامه تترون چهارخانه تولید المارت، شلوار نخی راحتی، نخ‌پنبه سه‌جیب زیپ‌دار و داخل کرکی فوتر زمستانی",
        dimNote: ' (قد <b class="num">۱۰۵ تا ۱۱۰</b> سانتی‌متر با کمر کشی راحت)',
        pills: `<a class="qans-pill" href="${BASE}/guide/mens-home-lounge-pants-pajama-guide/">راهنمای شلوار خانگی و پیژامه ←</a><a class="qans-pill" href="${BASE}/c/pants/cotton/">شلوار راحتی نخی</a><a class="qans-pill" href="${BASE}/c/pants/drawstring/">شلوار کمرکش و بنددار</a><a class="qans-pill" href="${BASE}/c/pants/under-1m/">شلوار زیر ۱ میلیون</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "pants/span": {
        id: "span-pants-compare",
        sub: "اسپان نخی نرم، سبک و کم‌چروک در مدل‌های دمپا ساده و قواره آزاد",
        dimNote: ' (قد <b class="num">۱۰۰ تا ۱۱۰</b> سانتی‌متر؛ خشک‌شدن سریع)',
        pills: `<a class="qans-pill" href="${BASE}/c/pants/under-1m/">شلوار زیر ۱ میلیون</a><a class="qans-pill" href="${BASE}/c/pants/under-1500k/">شلوار زیر ۱٫۵ میلیون</a><a class="qans-pill" href="${BASE}/guide/mazrati-vs-katan-slash-pants/">مقایسه اسپان، کتان و مازراتی ←</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ تا {MAX:pants}</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "pants/zip-pocket": {
        id: "zip-pocket-compare",
        sub: "کتان کشی جیب پشت زیپ‌دار، پنبه درجه یک و راحتی نخ‌پنبه سه‌جیب زیپ‌دار امن",
        dimNote: ' (مناسب پیاده‌روی، باشگاه و موتور)',
        pills: `<a class="qans-pill" href="${BASE}/guide/gym-and-walking-outfit-men/">ست باشگاه و پیاده‌روی ←</a><a class="qans-pill" href="${BASE}/c/pants/under-1500k/">شلوار زیر ۱٫۵ میلیون</a><a class="qans-pill" href="${BASE}/c/pants/under-2m/">شلوار زیر ۲ میلیون</a><a class="qans-pill" href="${BASE}/c/pants/stem-green/">شلوار سبز ساقه‌ای</a><a class="qans-pill" href="${BASE}/size/pants/">جدول سایز شلوار</a>`,
      },
      "sweat/long-sleeve": {
        id: "long-sleeve-compare",
        sub: "بلوز پنبه ۲۸ ساده و نواری و دورس دو نخ لانگ‌اسلیو ۱۰۰٪ پنبه",
        dimNote: chestSpan ? ` (عرض سینه ثبت‌شده <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/sweatshirt/under-2m/">هودی و دورس زیر ۲ میلیون</a><a class="qans-pill" href="${BASE}/c/sweatshirt/two-thread/">دورس دو نخ</a><a class="qans-pill" href="${BASE}/guide/turtleneck-selanik-vs-dorce-men/">مقایسه بافت، سلانیک و دورس ←</a><a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز هودی و دورس</a>`,
      },
      "sweat/two-thread": {
        id: "two-thread-compare",
        sub: "دورس دو نخ ۱۰۰٪ پنبه لاکرادار ساده، چاپی، هودی ضخیم و قواره سایز بزرگ",
        dimNote: chestSpan ? ` (عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/c/sweatshirt/lycra/">دورس لاکرادار</a><a class="qans-pill" href="${BASE}/c/sweatshirt/under-2m/">زیر ۲ میلیون</a><a class="qans-pill" href="${BASE}/big-size/sweatshirt/">سایز بزرگ تا {MAX:sweat}</a><a class="qans-pill" href="${BASE}/guide/turtleneck-selanik-vs-dorce-men/">راهنمای مقایسه دورس ←</a><a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز</a>`,
      },
      "sweat/set": {
        id: "set-compare",
        sub: "ست بلوز و شلوار یقه‌دار دو دکمه کبریتی و ست ورزشی غواصی نیم‌زیپ دو نواری",
        dimNote: chestSpan ? ` (عرض سینه بلوز <b class="num">${chestSpan}</b> سانتی‌متر)` : "",
        pills: `<a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر ←</a><a class="qans-pill" href="${BASE}/guide/yalda-outfit-men/">استایل شب یلدا</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}<a class="qans-pill" href="${BASE}/size/hoodie/">جدول سایز بالاتنه</a>`,
      },
      "sweat/knit": {
        id: "knit-compare",
        sub: "بلوز بافت یقه اسکی ریزبافت ۵ رنگ (یقه ۵ سانتی، مقاوم در برابر پرزدهی) و ست بلوز و شلوار یقه‌دار دو دکمه کبریتی",
        dimNote: chestSpan ? ` (عرض سینه ست کبریتی <b class="num">${chestSpan}</b> و قد بافت یقه اسکی <b class="num">۶۵ تا ۷۵</b> سانتی‌متر)` : ' (قد بافت یقه اسکی <b class="num">۶۵ تا ۷۵</b> سانتی‌متر)',
        pills: `<a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر ←</a><a class="qans-pill" href="${BASE}/guide/turtleneck-selanik-vs-dorce-men/">مقایسه بافت، سلانیک و دورس</a><a class="qans-pill" href="${BASE}/c/sweatshirt/set/">ست بلوز و شلوار</a><a class="qans-pill" href="${BASE}/c/polo/collar/">پولوشرت کبریتی و یقه‌دار</a><a class="qans-pill" href="${BASE}/size-guide/#gift-finder">پیشنهادگر هوشمند کادو</a>`,
      },
      "kids/slash": {
        id: "kids-slash-compare",
        sub: "اسلش کتان کشی بغل‌نوار مدرسه و نیم‌بگ تمام پنبه نوجوان",
        dimNote: ' (قد شلوار <b class="num">۷۵ تا ۹۵</b> سانتی‌متر روی میز)',
        pills: `<a class="qans-pill" href="${BASE}/c/kids/under-1m/">پسرانه زیر ۱ میلیون</a><a class="qans-pill" href="${BASE}/guide/boys-pants-guide/">راهنمای سایز شلوار پسرانه ←</a><a class="qans-pill" href="${BASE}/c/kids/">همه مدل‌های پسرانه</a><a class="qans-pill" href="${BASE}/size-guide/">سایزیاب بزرگسال</a>`,
      },
    };
    const pq = styleQansMeta[`${cat}/${pg.slug}`] || {
      id: "style-compare",
      sub: note,
      dimNote: chestSpan ? ` (عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر)` : waistSpan ? ` (کمر کشسانی <b class="num">${waistSpan}</b> سانتی‌متر)` : "",
      pills: `<a class="qans-pill" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a><a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a>`,
    };
    const fmtStySize = (s) => (/^\d+$/.test(String(s)) ? fa0(s) : String(s));
    const pqSizeSpan = isKnit ? knitSizeSpan : (sizes.length > 1 ? `${fmtStySize(sizes[0])} تا ${fmtStySize(sizes[sizes.length - 1])}` : (sizes[0] ? fmtStySize(sizes[0]) : ""));
    const pqSizeHtml = isKnit && letterSpan && numSpanFa
      ? `<bdi dir="ltr"><b>${letterSpan}</b></bdi> و قد <b>${numSpanFa}</b>`
      : (isHomePants && hasFreeSize
          ? (pqSizeSpan ? `<bdi dir="ltr"><b>${pqSizeSpan}</b></bdi> و <b>فری‌سایز</b>` : "<b>فری‌سایز</b>")
          : (pqSizeSpan ? (/[\u0600-\u06FF]/.test(pqSizeSpan) ? `<b>${pqSizeSpan}</b>` : `<bdi dir="ltr"><b>${pqSizeSpan}</b></bdi>`) : ""));
    const pqSizePill = isKnit && letterSpan && numSpanFa
      ? `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${letterSpan}</bdi> · قد ${numSpanFa}</span>`
      : (isHomePants && hasFreeSize
          ? (pqSizeSpan ? `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${pqSizeSpan}</bdi> و فری‌سایز</span>` : `<span class="qans-pill">سایز موجود: فری‌سایز</span>`)
          : (pqSizeSpan ? (/[\u0600-\u06FF]/.test(pqSizeSpan) ? `<span class="qans-pill">سایز موجود: ${pqSizeSpan}</span>` : `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${pqSizeSpan}</bdi></span>`) : ""));
    const copyTplId = `copy-list-style-${cat}-${pg.slug}`;
    const tidyRawSz = (raw) => {
      if (!raw) return "تک‌سایز";
      const s = String(raw).replace(/\*+/g, "").replace(/^سایز(?:بندی)?\s*:?\s*/g, "").replace(/(\d)(و\s)/g, "$1 $2").replace(/\s+/g, " ").trim();
      if (s.length > 22 || /(?:قد|عرض|فاق|دمپا)\s*[:：]/.test(s)) {
        return /فری/.test(s) ? "فری‌سایز" : (/کمر/.test(s) ? "تک‌سایز (کمر کشی)" : "تک‌سایز");
      }
      return fa0(s);
    };
    const copyStyleLines = live.map((p, idx) => {
      const dp = discPctOf(p);
      const zs = liveSizes(p).map(fmtStySize);
      const rawSz = !zs.length ? tidyRawSz((p.attrs.find(([k]) => k === "سایز") || [])[1]) : "";
      const szLbl = zs.length > 2 ? `${zs[0]} تا ${zs[zs.length - 1]}` : zs.length === 2 ? `${zs[0]} و ${zs[1]}` : (zs[0] || rawSz);
      return `${fa(idx + 1)}) ${p.title.split(" | ")[0]} — سایز ${szLbl} — ${fa(p.price)} تومان${dp ? ` (${fa(dp)}٪ تخفیف از ${fa(p.oldPrice)})` : ""}\n${ctx.SITE_URL}/p/${p.id}/`;
    }).join("\n");
    const copyStyleText = `🏷️ فهرست مدل‌ها و قیمت روز ${h1} — المارت (${STORE.bazaar}):\n\n${copyStyleLines}\n\nارسال از روز اول کاری به سراسر ایران و پیک تبریز\nمشاهده آنلاین: ${shareUrl}`;
    const copyBtnHtml = nIn ? `<button type="button" class="qans-pill" data-copy-tpl="${copyTplId}">کپی فهرست مدل‌ها برای تلگرام و روبیکا</button>` : "";
    const copyTplHtml = nIn ? `<template id="${copyTplId}">${esc(copyStyleText)}</template>` : "";
    const headBlock = isCollar
      ? `<header class="wrap phead"><h1>${h1}</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه موجودی تی‌شرت یقه‌دار مردانه و پولوشرت</span></div><p>${nIn ? `الان <b>${fa(nIn)} مدل</b> تی‌شرت یقه‌دار مردانه و پولوشرت (آستین کوتاه و آستین‌بلند؛ نخ سوزنی، پنبه لاکرا، کبریتی و یقه انگلیسی) در سایز <b>${sizeSpan}</b>${chestSpan ? ` (عرض سینه <b>${chestSpan}</b> سانتی‌متر)` : ""} و بازه قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های تی‌شرت یقه‌دار مردانه فعلاً تمام شده‌اند؛ موجودی هر چند ساعت از غرفه باسلام به‌روز می‌شود.`}</p><div class="qans-pills">${sizeSpan ? `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${sizeSpan}</bdi></span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}${nIn ? `<a class="qans-pill" href="#collar-compare">جدول مقایسه سایز و قیمت ↓</a>` : ""}<a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن ←</a><a class="qans-pill" href="${BASE}/c/polo/">همه پولوشرت‌ها</a><a class="qans-pill" href="${BASE}/c/polo/cream/">پولوشرت کرمی</a>${copyBtnHtml}<a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</header>`
      : isBaggy
        ? `<header class="wrap phead"><h1>${h1}</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه موجودی شلوار بگ و نیم‌بگ مردانه</span></div><p>${nIn ? `هم‌اکنون <b>${fa(nIn)} مدل</b> شلوار بگ و نیم‌بگ مردانه (کتان کشی بغل‌نوار سه‌خط و بافت کشسان کبریتی بیسکویتی) در سایزهای <bdi dir="ltr"><b>${sizeSpan}</b></bdi> با قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی</b> از تن‌خور و بافت پارچه` : ""} آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های شلوار بگ فعلاً ناموجودند.`}</p><div class="qans-pills">${sizeSpan ? `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${sizeSpan}</bdi></span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}<a class="qans-pill" href="#baggy-compare">جدول مقایسه سایز و قیمت ↓</a><a class="qans-pill" href="${BASE}/guide/cargo-and-baggy-pants-men/">راهنمای ست شلوار کارگو و بگ ←</a><a class="qans-pill" href="${BASE}/c/tshirt/boxy/">ست با تیشرت باکسی</a><a class="qans-pill" href="${BASE}/size-guide/">سایزیاب با قد و وزن</a>${copyBtnHtml}<a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</header>`
        : isDrawstring
          ? `<header class="wrap phead"><h1>${h1}</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه موجودی شلوار کمرکش و بنددار مردانه</span></div><p>${nIn ? `هم‌اکنون <b>${fa(nIn)} مدل</b> شلوار کمرکش و بنددار مردانه (مازراتی دبل، کتان کشی اسپرت، بگ بیسکویتی و داخل کرکی فوتر) در سایزهای <b>${drawSizeSpan}</b>${waistSpan ? ` (پهنای کمر کشسانی <b>${waistSpan}</b> سانتی‌متر روی میز)` : ""} با قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی حجره</b>` : ""} آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های شلوار کمرکش فعلاً ناموجودند.`}</p><div class="qans-pills">${drawSizeSpan ? `<span class="qans-pill">سایز موجود: ${drawSizeSpan}</span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}<a class="qans-pill" href="#drawstring-compare">جدول مقایسه کمرکش و سایز ↓</a><a class="qans-pill" href="${BASE}/guide/yalda-fathers-day-gift-men/">کادوی یلدا و روز پدر ←</a><a class="qans-pill" href="${BASE}/guide/best-mens-pants-for-big-thighs-and-belly/">راهنمای آقایان شکم‌دار و ران درشت</a><a class="qans-pill" href="${BASE}/big-size/pants/">شلوار سایز بزرگ 3XL تا {MAX:pants}</a>${copyBtnHtml}<a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</header>`
          : isLycra
            ? `<header class="wrap phead"><h1>${h1}</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه موجودی دورس و هودی لاکرادار مردانه</span></div><p>${nIn ? `هم‌اکنون <b>${fa(nIn)} مدل</b> دورس دو نخ ۱۰۰٪ پنبه و هودی توکرک لاکرادار (بدون شل‌شدن یقه و آرنج پس از شست‌وشو) در سایزهای <bdi dir="ltr"><b>${sizeSpan}</b></bdi>${chestSpan ? ` (عرض سینه <b class="num">${chestSpan}</b> سانتی‌متر)` : ""} با قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی حجره</b>` : ""} آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های دورس و هودی لاکرادار فعلاً ناموجودند.`}</p><div class="qans-pills">${sizeSpan ? `<span class="qans-pill">سایز موجود: <bdi dir="ltr">${sizeSpan}</bdi></span>` : ""}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}<a class="qans-pill" href="#lycra-compare">جدول مقایسه عرض سینه و قیمت ↓</a><a class="qans-pill" href="${BASE}/guide/fabric-guide/">راهنمای پارچه دورس و لاکرا ←</a><a class="qans-pill" href="${BASE}/size/hoodie/">سایز هودی و دورس</a><a class="qans-pill" href="${BASE}/big-size/sweatshirt/">سایز بزرگ تا {MAX:sweat}</a>${hasOffers && hasOffers(ctx) ? `<a class="qans-pill" href="${BASE}/offers/">تخفیف‌های ویژه</a>` : ""}${copyBtnHtml}<a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</header>`
            : `<header class="wrap phead"><h1>${h1}</h1><div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>خلاصه موجودی ${h1}</span></div><p>${nIn ? `هم‌اکنون <b>${fa(nIn)} مدل</b> ${h1} (${pq.sub})${pqSizeHtml ? ` در سایزهای ${pqSizeHtml}` : ""}${pq.dimNote} با قیمت <b class="num">${fa(min)}</b> تا <b class="num">${fa(max)}</b> تومان${maxDisc ? ` (تا <b>${fa(maxDisc)}٪ تخفیف واقعی</b>)` : ""}${vidCount ? ` همراه با <b>${fa(vidCount)} ویدیوی واقعی حجره</b>` : ""} آماده ارسال روز اول کاری از ${STORE.bazaar} است.` : `مدل‌های ${h1} فعلاً ناموجودند.`}</p><div class="qans-pills">${pqSizePill}${nIn ? `<span class="qans-pill">شروع قیمت: <b class="num">${fa(min)}</b> تومان</span>` : ""}${nIn ? `<a class="qans-pill" href="#${pq.id}">جدول مقایسه مدل و قیمت ↓</a>` : ""}${pq.pills}${copyBtnHtml}<a class="qans-pill" href="${tgShare}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waShare}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>${copyTplHtml}</header>`;
    const colSpan = (rows, col) => {
      const nums = rows.flatMap(([, v]) => String(v[col] || "").match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
      if (!nums.length) return "";
      const lo = Math.min(...nums), hi = Math.max(...nums);
      return lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`;
    };
    const pantsDimCell = (p) => {
      const m = measures(p);
      const lz = liveSizes(p);
      if (m) {
        const hit = lz.length ? m.rows.filter(([z]) => lz.includes(z)) : m.rows;
        const rowsUsed = hit.length ? hit : m.rows;
        const waist = colSpan(rowsUsed, "دور کمر");
        const thigh = colSpan(rowsUsed, "عرض ران");
        const len = colSpan(rowsUsed, "قد");
        const parts = [waist ? `کمر کشسانی ${waist}` : "", thigh ? `عرض ران ${thigh}` : "", len ? `قد ${len}` : ""].filter(Boolean);
        if (parts.length) return `<span class="num">${parts.join(" · ")} سانت</span>`;
      }
      const rawDim = (p.attrs.find(([k]) => k === "ابعاد") || [])[1];
      if (rawDim) {
        const cleanDim = String(rawDim).replace(/سانتی‌متر|سانتیمتر/g, "سانت").replace(/\s+/g, " ").trim();
        const asciiDim = cleanDim.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
        if (/^\d{2,3}(?:\s+\d{2,3})+$/.test(asciiDim)) {
          return `<span class="num">قد ${fa0(asciiDim.split(/\s+/).join(" و "))} سانت</span>`;
        }
        return `<span class="num">${esc(fa0(cleanDim))}</span>`;
      }
      const pantLen = { L: 100, XL: 100, "2XL": 105, "3XL": 110, "4XL": 110, "5XL": 110, "6XL": 110 };
      const vals = lz.map((z) => pantLen[z]).filter(Boolean);
      if (vals.length) {
        const lo = Math.min(...vals), hi = Math.max(...vals);
        return `<span class="tbl-dim-ref num">طبق سایزیاب (قد ~${lo === hi ? fa0(lo) : `${fa0(lo)} تا ${fa0(hi)}`} سانت)</span>`;
      }
      if (lz.length && lz.every((z) => /^\d+$/.test(String(z)))) {
        return `<span class="num">قد شلوار ${lz.length > 2 ? `${fa0(lz[0])} تا ${fa0(lz[lz.length - 1])}` : lz.map(fa0).join(" و ")} سانت</span>`;
      }
      const rawSzDim = String((p.attrs.find(([k]) => k === "سایز") || [])[1] || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      if (/قد/.test(rawSzDim) && /\d{2,3}/.test(rawSzDim)) {
        const nums = rawSzDim.match(/\d{2,3}/g);
        if (nums && nums.length) return `<span class="num">قد ${nums.map(fa0).join(" و ")} سانت</span>`;
      }
      return "—";
    };
    const topDimCell = (p) => {
      const m = measures(p);
      const hasChest = m && m.rows.some(([, v]) => v["عرض سینه"]);
      if (!hasChest) {
        const sd = topSetDims(p);
        if (sd && sd.cSpan) {
          return `<span class="num">بلوز: عرض سینه ${sd.cSpan}${sd.lSpan ? ` · قد ${sd.lSpan}` : ""} سانت</span>`;
        }
      }
      return pillarDimCell ? pillarDimCell(p) : "—";
    };
    const playSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
    const compareMeta = {
      "sweat/lycra": ["lycra-compare", "جدول مقایسه مدل‌های موجود دورس و هودی لاکرادار مردانه", "جنس پارچه و بافت"],
      "sweat/hoodie": ["hoodie-compare", "جدول مقایسه عرض سینه و قیمت هودی و سویشرت کلاه‌دار مردانه", "جنس پارچه و داخل لباس"],
      "sweat/dorce": ["dorce-compare", "جدول مقایسه عرض سینه و قیمت دورس مردانه", "جنس پارچه و بافت"],
      "sweat/fleece": ["fleece-compare", "جدول مقایسه عرض سینه و قیمت هودی و دورس توکرک مردانه", "جنس پارچه و کرک داخلی"],
      "sweat/zip": ["zip-compare", "جدول مقایسه عرض سینه و قیمت سویشرت و دورس زیپ‌دار مردانه", "جنس پارچه و نوع زیپ"],
      "sweat/long-sleeve": ["long-sleeve-compare", "جدول مقایسه عرض سینه، پارچه و قیمت بلوز و تیشرت آستین‌بلند مردانه", "جنس پارچه و یقه"],
      "sweat/two-thread": ["two-thread-compare", "جدول مقایسه عرض سینه، سایز و قیمت دورس دو نخ مردانه", "جنس پارچه و مدل"],
      "sweat/set": ["set-compare", "جدول مقایسه سایز، پارچه و قیمت ست بلوز و شلوار مردانه", "جنس پارچه و اجزای ست"],
      "sweat/knit": ["knit-compare", "جدول مقایسه سایز، بافت و قیمت بلوز بافت، یقه اسکی و ست کبریتی مردانه", "جنس بافت و طراحی یقه"],
      "tshirt/boxy": ["boxy-compare", "جدول مقایسه سایز، عرض سینه و قیمت تیشرت باکسی و اورسایز مردانه", "جنس پارچه و برش"],
      "tshirt/cotton": ["cotton-tshirt-compare", "جدول مقایسه سایز، عرض سینه و قیمت تیشرت نخ پنبه مردانه", "جنس نخ و طرح"],
      "polo/collar": ["collar-compare", "جدول مقایسه سایز، عرض سینه و قیمت تی‌شرت یقه‌دار و پولوشرت مردانه", "جنس پارچه و نوع یقه"],
      "polo/english-collar": ["english-collar-compare", "جدول مقایسه سایز، عرض سینه و قیمت تیشرت یقه انگلیسی مردانه", "جنس پارچه و یقه"],
      "pants/drawstring": ["drawstring-compare", "جدول مقایسه مدل‌های موجود شلوار کمرکش و بنددار مردانه", "جنس پارچه و کمر"],
      "pants/cuffed": ["cuffed-compare", "جدول مقایسه سایز، اندازه و ویدیوی شلوار اسلش مچ‌دار و جاگر مردانه", "جنس پارچه و فرم دمپا"],
      "pants/baggy": ["baggy-compare", "جدول مقایسه مدل‌های موجود شلوار بگ و نیم‌بگ مردانه", "جنس پارچه و کمر"],
      "pants/cargo": ["cargo-compare", "جدول مقایسه مدل‌های موجود شلوار کارگو و جیب‌دار مردانه", "جنس پارچه و کمر"],
      "pants/katan": ["katan-compare", "جدول مقایسه مدل‌های موجود شلوار کتان مردانه", "جنس پارچه و کمر"],
      "pants/side-stripe": ["side-stripe-compare", "جدول مقایسه مدل‌های موجود شلوار بغل‌نوار مردانه", "جنس پارچه و کمر"],
      "pants/straight": ["straight-compare", "جدول مقایسه مدل‌های موجود شلوار راسته و دمپا ساده مردانه", "جنس پارچه و کمر"],
      "pants/cotton": ["cotton-pants-compare", "جدول مقایسه سایز، قد و قیمت شلوار راحتی نخی مردانه", "جنس پارچه و دمپا"],
      "pants/home": ["home-pants-compare", "جدول مقایسه جنس، سایز، ابعاد و قیمت شلوار راحتی خانگی و پیژامه مردانه", "جنس پارچه و کاربرد خانگی"],
      "pants/span": ["span-pants-compare", "جدول مقایسه سایز، قد و قیمت شلوار اسپان مردانه", "جنس پارچه و فرم دمپا"],
      "pants/zip-pocket": ["zip-pocket-compare", "جدول مقایسه سایز، پارچه و قیمت شلوار جیب زیپ‌دار مردانه", "جنس پارچه و جیب"],
      "kids/slash": ["kids-slash-compare", "جدول مقایسه قد، دور کمر و قیمت شلوار اسلش پسرانه", "جنس پارچه و مدل"],
    }[`${cat}/${pg.slug}`] || ["style-compare", `جدول مقایسه مدل‌های موجود ${h1}`, "جنس پارچه"];
    const compareDimCell = (p) => (cat === "pants" || cat === "kids" ? pantsDimCell(p) : topDimCell(p));
    const compareSec = compareMeta && live.length
      ? `<section class="sec-sm" id="${compareMeta[0]}"><div class="wrap prose pillar-compare">
<h2>${compareMeta[1]}</h2>
<div class="tbl-scroll"><table><thead><tr><th>مدل</th><th>${compareMeta[2]}</th><th>سایزهای موجود</th><th>اندازه ثبت‌شده (سانت)</th><th>درصد تخفیف</th><th>قیمت روز</th></tr></thead><tbody>${live.map((p) => {
        const dp = discPctOf(p);
        const zs = liveSizes(p).map((s) => (/^\d+$/.test(String(s)) ? fa0(s) : String(s)));
        const rawSz = !zs.length ? tidyRawSz((p.attrs.find(([k]) => k === "سایز") || [])[1]) : "";
        const szCell = zs.length > 2 ? `${zs[0]} تا ${zs[zs.length - 1]}` : zs.length === 2 ? `${zs[0]} و ${zs[1]}` : (zs[0] || rawSz);
        const isRtlSz = /[\u0600-\u06FF]/.test(szCell) || szCell === "تک‌سایز";
        const szDirStyle = isRtlSz ? "font-weight:700" : "direction:ltr;font-weight:700";
        const subTags = [p.salesWeek > 0 ? "پرفروش هفته" : "", p.video && p.video.url ? "ویدیوی واقعی" : ""].filter(Boolean).join(" · ");
        const vdur = p.video && p.video.url && p.video.duration ? Math.max(1, Math.round(p.video.duration)) : 0;
        const vidBtn = p.video && p.video.url
          ? `<div class="tbl-vid-wrap"><button type="button" class="tbl-vid-btn" data-qv="${p.id}" aria-label="${esc(`پخش سریع ویدیوی واقعی ${p.title.split(" | ")[0]}${vdur ? ` (${fa(vdur)} ثانیه)` : ""}`)}">${playSvg}<span>پخش سریع ویدیو${vdur ? ` · ${fa(vdur)} ثانیه` : ""}</span></button></div>`
          : "";
        const discCell = dp
          ? `<span class="disc-badge num">${fa(dp)}٪ تخفیف</span><small class="tbl-sub num">${fa(p.oldPrice - p.price)} تومان سود</small>`
          : `<span class="tbl-nodisc">قیمت مستقیم</span>`;
        const priceCell = `<b class="num">${fa(p.price)}</b> تومان${dp ? `<small class="tbl-sub"><s class="old-price num">${fa(p.oldPrice)}</s></small>` : ""}`;
        return `<tr><td style="text-align:start;white-space:normal"><a href="${BASE}/p/${p.id}/">${esc(p.title.split(" | ")[0])}</a>${subTags ? `<small class="tbl-sub">${subTags}</small>` : ""}${vidBtn}</td><td style="text-align:start;white-space:normal">${esc(p.material || "مشخصات در صفحه کالا")}</td><td style="${szDirStyle}">${esc(szCell)}</td><td style="white-space:normal">${compareDimCell(p)}</td><td>${discCell}</td><td>${priceCell}</td></tr>`;
      }).join("")}</tbody></table></div>
<p class="note-sm">اندازه‌های سانتی‌متری هر مدل مستقیماً از مشخصات ثبت‌شده در غرفه استخراج شده‌اند؛ ردیف‌های دارای برچسب «طبق سایزیاب» بر پایه <a href="${BASE}/size-guide/">جدول استاندارد الگوی دوخت المارت</a> درج شده‌اند.</p>
</div></section>`
      : "";
    const boxyPairHtml = cat === "tshirt" && pg.slug === "boxy" && hasBaggy
      ? `<p class="note-sm">ست پیشنهادی پایین‌تنه: <a class="link" href="${BASE}/c/pants/baggy/">شلوار بگ و نیم‌بگ مردانه</a></p>`
      : "";
    const drawBigHtml = isDrawstring
      ? `<p>اگر به دنبال قواره‌های بزرگ‌تر از 3XL (سایزهای 4XL تا {MAX:pants} برای وزن بالای ۱۰۵ کیلوگرم) هستید، مجموعه تخصصی <a href="${BASE}/big-size/pants/">شلوار اسلش و راحتی سایز بزرگ مردانه</a> را ببینید.</p>`
      : "";
    return layout(ctx, {
      path,
      title: pageTitle,
      desc: pageDesc,
      image: `${ctx.SITE_URL}/assets/og/${first.id}.jpg`,
      schema: [crumbSchema(ctx, items), itemList(ctx, live.length ? live : list, { name: h1, path }), faqSchema(qa)],
      body: `${crumbs(ctx, items)}
${headBlock}
<section class="sec-sm" style="padding-top:8px"><div class="wrap"><div class="grid">${list.map((p, k) => card(ctx, p, k < 2)).join("")}</div></div></section>
${compareSec}
<section class="sec-sm"><div class="wrap prose"><h2>${h1} چیست و با چه ست می‌شود؟</h2><p>${note}</p><p>همه این مدل‌ها از ${c.name} المارت هستند و مستقیم از ${STORE.bazaar} ارسال می‌شوند. اگر سایزتان را نمی‌دانید، <a href="${BASE}/size-guide/">سایزیاب</a> را با قد و وزنتان امتحان کنید.</p>${drawBigHtml}</div></section>
<section class="sec-sm bg-cream"><div class="wrap faq">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>
<section class="sec-sm"><div class="wrap">${others.length ? `<p class="note-sm">مدل‌های دیگر: ${others.map((x) => link(ctx, x)).join(" · ")}</p>` : ""}${boxyPairHtml}${gLinks ? `<p class="note-sm">راهنمای خرید: ${gLinks}</p>` : ""}<p class="note-sm"><a class="link" href="${BASE}/c/${c.slug}/">همه ${c.plural}</a> · <a class="link" href="${BASE}/shop/">فروشگاه</a> · <a class="link" href="${BASE}/size-guide/">سایزیاب</a></p></div></section>`,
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
