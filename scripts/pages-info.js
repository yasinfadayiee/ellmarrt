// Trust pages: contact, terms, privacy, shipping & returns (also needed later for eNamad).
module.exports = ({ layout, crumbs, crumbSchema, faqSchema, STORE, I, fa0, fa, esc, fillSizes, hasOffers }) => {
  const safeEsc = esc || ((s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const applyTokens = (ctx, s) => (fillSizes ? fillSizes(ctx, s) : s);
  const rubikaOrderHandle = "@" + STORE.rubikaOrder.replace(/^https?:\/\/[^/]+\//, "").replace(/\/+$/, "").replace(/^@/, "");
  const prosePage = (ctx, route, crumb, title, desc, html, extraSchema = []) => {
    const items = [["/", "خانه"], [route, crumb]];
    return layout(ctx, {
      path: route, title, desc,
      schema: [crumbSchema(ctx, items), ...extraSchema],
      body: `${crumbs(ctx, items)}<article class="sec-sm"><div class="wrap prose"><h1 style="font-size:clamp(28px,4vw,42px)">${crumb}</h1>${html}<p style="color:var(--muted);font-size:14px;margin-top:2em">آخرین به‌روزرسانی: آذر ۱۴۰۵</p></div></article>`,
    });
  };

  function contact(ctx) {
    const items = [["/", "خانه"], ["/contact/", "تماس با ما"]];
    const ll = "38.0805,46.2940";
    const pageUrl = `${ctx.SITE_URL}/contact/`;
    const copyContactText = applyTokens(ctx, [
      `📞 راه‌های تماس و سفارش مستقیم ${STORE.full} (${STORE.latin}):`,
      `• تلفن تماس و پیامک سفارش: ${STORE.phones.map(fa0).join(" / ")}`,
      `• ثبت سفارش مستقیم و عمده در روبیکا: ${rubikaOrderHandle} (${STORE.rubikaOrder})`,
      `• خرید امن آنلاین با ضمانت باسلام: ${STORE.basalam}`,
      `• کانال روبیکا: ${STORE.rubika} | تلگرام: ${STORE.telegram} | بله: ${STORE.bale} | اینستاگرام: ${STORE.instagram}`,
      `• نشانی حضوری (${fa(STORE.years)} سال سابقه در ${STORE.bazaar}): ${STORE.address}`,
      "• پاسخ‌گویی و خرید حضوری: در ساعات کاری بازار سرپوشیده تبریز (سفارش آنلاین و ثبت پیام شبانه‌روزی)",
      "• زمان ارسال: ارسال روز اول کاری به سراسر ایران با پست پیشتاز/سفارشی و پیک موتوری داخل شهر تبریز",
      `• صفحه تماس و مسیریابی: ${pageUrl}`,
    ].join("\n"));
    const shareTxt = applyTokens(ctx, `راه‌های تماس، روبیکا (${rubikaOrderHandle}) و آدرس حجره ${STORE.name} در ${STORE.bazaar} ({YEARS} سال سابقه):`);
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    return layout(ctx, {
      path: "/contact/",
      title: "تماس با المارت؛ تلفن، روبیکا و آدرس بازار تبریز",
      desc: `تماس با ${STORE.name} برای سفارش مستقیم، مشاوره سایز و خرید عمده: تلفن ${STORE.phones.map(fa0).join(" و ")}، روبیکا @aliegbal و نشانی حجره در بازار سرپوشیده تبریز.`,
      schema: [crumbSchema(ctx, items)],
      body: `${crumbs(ctx, items)}
<header class="wrap phead"><h1>تماس با المارت</h1>
<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>تلفن مستقیم، پیام‌رسان روبیکا، غرفه باسلام و نشانی حجره بازار تبریز</span></div>
<p>برای ثبت سفارش مستقیم، مشاوره انتخاب سایز یا استعلام عمده می‌توانید با شماره‌های <b class="num">${STORE.phones.map(fa0).join(" و ")}</b> تماس بگیرید یا در روبیکا به <bdi dir="ltr"><b>${rubikaOrderHandle}</b></bdi> پیام بدهید؛ خرید آنلاین با پرداخت امن در <a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه باسلام المارت</a> نیز شبانه‌روزی فعال است. نشانی حضوری حجره با <b>{YEARS} سال سابقه</b> در ${STORE.bazaar}: <b>${safeEsc(STORE.address)}</b> (پاسخ‌گویی در ساعات کاری بازار تبریز، ارسال پستی روز اول کاری به سراسر ایران و ارسال با پیک موتوری در تبریز).</p>
<div class="qans-pills"><a class="qans-pill" href="#contact-channels">راه‌های تماس و نقشه ↓</a><a class="qans-pill" href="#contact-guide">راهنمای سفارش مستقیم EL-XXXX ↓</a><button type="button" class="qans-pill" data-copy-tpl="copy-trust-contact">کپی تلفن‌ها، روبیکا و آدرس حجره (تلگرام و روبیکا)</button><a class="qans-pill" href="${ctx.BASE}/tabriz-bazaar/">حجره بازار تبریز</a><a class="qans-pill" href="${ctx.BASE}/shipping-returns/">ارسال و تعویض سایز</a><a class="qans-pill" href="${ctx.BASE}/wholesale/">خرید عمده</a><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-trust-contact">${safeEsc(copyContactText)}</template>
</header>
<section class="sec-sm" id="contact-channels"><div class="wrap contact-g">
  <div class="contact-cards">
    ${STORE.phones.map((p, i) => `<a class="ccard" href="tel:${p}">${I.phone}<span><b class="num">${fa0(p)}</b><small>${i === 0 ? "ثبت سفارش و مشاوره" : "ثبت سفارش و خرید عمده"}</small></span></a>`).join("")}
    <a class="ccard" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">${I.store}<span><b>روبیکا <bdi dir="ltr" class="handle">@aliegbal</bdi></b><small>ثبت سفارش در پیام‌رسان</small></span></a>
    <a class="ccard" href="${STORE.rubika}" target="_blank" rel="noopener">${I.share}<span><b>کانال روبیکا <bdi dir="ltr" class="handle">@ellmarrt</bdi></b><small>جدیدترین مدل‌ها و موجودی</small></span></a>
    <a class="ccard" href="${STORE.telegram}" target="_blank" rel="noopener">${I.tg}<span><b>کانال تلگرام <bdi dir="ltr" class="handle">@ellmarrt</bdi></b><small>مدل‌های جدید و تخفیف‌ها</small></span></a>
    <a class="ccard" href="${STORE.bale}" target="_blank" rel="noopener">${I.chat}<span><b>کانال بله <bdi dir="ltr" class="handle">@ellmarrt</bdi></b><small>کاتالوگ و اطلاع‌رسانی سریع</small></span></a>
    <a class="ccard" href="${STORE.instagram}" target="_blank" rel="noopener">${I.ig}<span><b>اینستاگرام <bdi dir="ltr" class="handle">@${STORE.igHandle}</bdi></b><small>عکس‌ها و استوری محصولات</small></span></a>
    <a class="ccard" href="${STORE.basalam}" target="_blank" rel="noopener">${I.bag}<span><b>غرفه باسلام</b><small>خرید امن آنلاین</small></span></a>
  </div>
  <div class="contact-map">
    <div class="map-art"><img src="${ctx.BASE}/assets/img/hojreh-640.webp" width="640" height="480" loading="lazy" decoding="async" alt="حجره المارت در بازار سرپوشیده تبریز"><b>بازار سرپوشیده تبریز · راسته بازار</b></div>
    <div class="addr">${I.arch}<span><b>آدرس حجره</b>${STORE.address}<small>فروش حضوری و عمده</small></span></div>
    <div class="routes"><a class="btn btn-ink" href="https://neshan.org/maps/@${ll},17z" target="_blank" rel="noopener">مسیریابی با نشان</a><a class="btn btn-ghost" href="https://balad.ir/location?latitude=38.0805&longitude=46.2940&zoom=17" target="_blank" rel="noopener">بلد</a><a class="btn btn-ghost" href="https://www.google.com/maps/search/?api=1&query=${ll}" target="_blank" rel="noopener">گوگل مپ</a><a class="btn btn-ghost" href="${ctx.BASE}/tabriz-bazaar/">راهنمای حجره و پیک تبریز</a></div>
  </div>
</div></section>
<section class="sec-sm bg-cream" id="contact-guide"><div class="wrap prose">
  <h2>راهنمای سریع ارتباط، مشاوره سایز و خرید حضوری</h2>
  <ul>
    <li><b>مشاوره فوری انتخاب سایز:</b> قبل از تماس یا ارسال پیام در روبیکا و اینستاگرام، قد و وزن خودتان یا عرض سینه و قد یک لباس اندازه را آماده داشته باشید تا دقیق‌ترین سایز و قواره را پیشنهاد بدهیم. همچنین می‌توانید پیش از پیام دادن از <a href="${ctx.BASE}/size-guide/">سایزیاب آنلاین المارت</a> کمک بگیرید.</li>
    <li><b>ثبت و پیگیری سفارش مستقیم:</b> وقتی در صفحه هر محصول دکمه «سفارش تلفنی / پیامکی» را بزنید، یک کد پیگیری اختصاصی (مانند <bdi dir="ltr">EL-XXXX</bdi>) ساخته می‌شود. هنگام تماس با شماره‌های المارت یا پیام به <bdi dir="ltr">@aliegbal</bdi> این کد را اعلام کنید تا موجودی، رنگ، سایز و هزینه ارسال با شما هماهنگ شود.</li>
    <li><b>خرید حضوری و پیک در تبریز:</b> فروشگاه و <a href="${ctx.BASE}/tabriz-bazaar/">حجره المارت در بازار سرپوشیده تبریز</a> با ${fa(STORE.years)} سال سابقه آماده مراجعه حضوری برای بررسی جنس پارچه و امتحان کردن سایز (از جمله مجموعه <a href="${ctx.BASE}/big-size/tabriz/">لباس سایز بزرگ در تبریز</a>) است. برای مشتریان داخل شهر تبریز، ارسال با پیک موتوری نیز انجام می‌شود.</li>
    <li><b>خرید عمده و همکاری فروشگاهی:</b> برای استعلام قیمت عمده تیشرت، شلوار اسلش، هودی و لباس سایز بزرگ، کد کالا و تعداد را ارسال کنید یا صفحه <a href="${ctx.BASE}/wholesale/">پخش عمده پوشاک مردانه</a> را ببینید.</li>
  </ul>
</div></section>`,
    });
  }

  const terms = (ctx) => prosePage(ctx, "/terms/", "قوانین و مقررات", "قوانین و مقررات خرید از المارت",
    "قوانین خرید از فروشگاه پوشاک مردانه المارت: ثبت سفارش در باسلام یا مستقیم با کد پیگیری، قیمت به تومان، ارسال روز اول و شرایط تعویض سایز.",
    `<p>استفاده از وبسایت ${STORE.name} و ثبت سفارش به معنی پذیرش قوانین زیر است. هدف این قوانین، خریدی شفاف و مطمئن برای هر دو طرف است.</p>
<h2>۱. ثبت سفارش</h2><ul><li>سفارش از دو راه ثبت می‌شود: خرید آنلاین از غرفه رسمی المارت در باسلام، یا «سفارش مستقیم» با تماس، پیامک یا روبیکا.</li><li>هر سفارش مستقیم یک <b>کد پیگیری</b> (مانند EL-1A2B) دارد که هنگام پیگیری لازم است.</li><li>سفارش پس از تأیید موجودی و هماهنگی پرداخت قطعی می‌شود.</li></ul>
<h2>۲. قیمت و موجودی</h2><ul><li>قیمت‌ها به تومان و شامل هزینه ارسال نیستند؛ هزینه ارسال هنگام ثبت سفارش اعلام می‌شود.</li><li>موجودی سایت از غرفه باسلام به‌روزرسانی می‌شود؛ در صورت اتمام موجودی پیش از تأیید، سفارش لغو و هزینه کامل بازگردانده می‌شود.</li></ul>
<h2>۳. ارسال</h2><p>سفارش‌ها از روز اول کاری پس از تأیید، با پست پیشتاز یا سفارشی به سراسر ایران و در تبریز با پیک ارسال می‌شوند. جزئیات در صفحه <a href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a>.</p>
<h2>۴. تصاویر و اندازه‌ها</h2><p>تصاویر اصلی با نور استودیو تهیه شده‌اند و جنس، رنگ و دوخت کالا را نشان می‌دهند؛ تفاوت جزئی رنگ به‌دلیل نمایشگرها طبیعی است. اندازه‌ها تقریبی و بر اساس سانتی‌متر هستند.</p>
<h2>۵. مرجوعی</h2><p>سفارش‌های باسلام مطابق قوانین و ضمانت باسلام و سفارش‌های مستقیم مطابق صفحه ارسال و مرجوعی بررسی می‌شوند.</p>
<h2>۶. حریم خصوصی</h2><p>اطلاعات شما فقط برای ارسال سفارش استفاده می‌شود. <a href="${ctx.BASE}/privacy/">سیاست حریم خصوصی</a> را بخوانید.</p>
<h2>۷. ارتباط</h2><p>هرگونه سوال یا شکایت را از طریق <a href="${ctx.BASE}/contact/">صفحه تماس</a> با ما در میان بگذارید.</p>`);

  const privacy = (ctx) => prosePage(ctx, "/privacy/", "حریم خصوصی", "سیاست حریم خصوصی فروشگاه المارت",
    "سیاست حریم خصوصی فروشگاه المارت: حفاظت از اطلاعات تماس سفارش مستقیم، ذخیره محلی سایز انتخابی سایزیاب در مرورگر شما و پرداخت امن در باسلام.",
    `<p>${STORE.name} به حریم خصوصی شما احترام می‌گذارد و تنها اطلاعات لازم برای ثبت و ارسال سفارش را دریافت می‌کند.</p>
<h2>چه اطلاعاتی جمع می‌شود؟</h2><ul><li><b>در سفارش مستقیم:</b> نام، شماره تماس و آدرس که خودتان برای ارسال اعلام می‌کنید.</li><li><b>در مرورگر شما:</b> علاقه‌مندی‌ها، سایز انتخابی در سایزیاب و محصولات اخیراً دیده‌شده، فقط روی دستگاه خودتان (localStorage) ذخیره می‌شوند و برای ما ارسال نمی‌شوند.</li><li>این سایت حساب کاربری و رمز عبور ندارد و اطلاعات کارت بانکی دریافت نمی‌کند؛ پرداخت آنلاین در درگاه امن باسلام انجام می‌شود.</li></ul>
<h2>پرداخت امن و ارتباط با باسلام</h2><p>هنگام خرید آنلاین، کاربر به غرفه رسمی ${STORE.name} در باسلام هدایت می‌شود و تمامی مراحل پرداخت بانکی و ضمانت معامله زیر نظر قوانین باسلام انجام می‌گیرد. ما به اطلاعات کارت بانکی، رمز دوم یا سوابق مالی شما در باسلام دسترسی نداریم.</p>
<h2>استفاده از اطلاعات</h2><p>اطلاعات تماس و آدرس در سفارش‌های مستقیم فقط برای هماهنگی تلفنی، بسته‌بندی، ارسال سفارش و پشتیبانی استفاده می‌شود و در اختیار هیچ شخص ثالثی (جز شرکت پست یا پیک برای تحویل) قرار نمی‌گیرد.</p>
<h2>حذف اطلاعات</h2><p>برای حذف اطلاعات سفارش‌های قبلی خود از طریق <a href="${ctx.BASE}/contact/">صفحه تماس</a> درخواست دهید.</p>`);

  const shippingQa = [
    ["سفارش‌ها چه زمانی از تبریز ارسال می‌شوند؟", "سفارش‌های تأییدشده از روز اول کاری بعد از ثبت، با پست پیشتاز یا سفارشی به سراسر ایران ارسال می‌شوند. هر بسته قبل از ارسال از نظر رنگ، سایز و سلامت دوخت بررسی می‌شود."],
    ["آیا در شهر تبریز ارسال با پیک دارید؟", "بله؛ برای خریداران داخل شهر تبریز امکان ارسال با پیک موتوری با هماهنگی تلفنی وجود دارد و همچنین می‌توانید حضوری به حجره المارت در بازار سرپوشیده تبریز مراجعه کنید."],
    ["اگر سایز انتخابی اندازه نبود چه کار کنم؟", "برای سفارش‌های باسلام، درخواست مطابق قوانین و ضمانت باسلام بررسی می‌شود. در سفارش‌های مستقیم، در صورت استفاده‌نشدن و سالم بودن برچسب و بسته‌بندی، با کد پیگیری تماس بگیرید تا برای تعویض سایز راهنمایی شوید."],
  ];

  const shipping = (ctx) => {
    const pageUrl = `${ctx.SITE_URL}/shipping-returns/`;
    const copyShippingText = applyTokens(ctx, [
      `🚚 شرایط ارسال، سفارش مستقیم و تعویض سایز ${STORE.full}:`,
      `• مبدأ بسته‌بندی و ارسال: ${STORE.address} (${STORE.bazaar})`,
      "• ارسال سراسری ایران: تحویل بسته در روز اول کاری پس از تأیید سفارش با پست پیشتاز یا سفارشی",
      "• تبریز: ارسال هماهنگ‌شده با پیک موتوری داخل شهر تبریز یا تحویل حضوری در حجره",
      `• دو روش خرید: پرداخت امن در باسلام (${STORE.basalam}) یا سفارش مستقیم (تلفنی، پیامکی و روبیکا ${rubikaOrderHandle}) با کد پیگیری EL-XXXX`,
      `• تلفن هماهنگی و پیگیری: ${STORE.phones.map(fa0).join(" / ")}`,
      "• تعویض سایز و مرجوعی: سفارش‌های باسلام طبق ضمانت ۷ روزه باسلام و سفارش‌های مستقیم با کد EL-XXXX در صورت استفاده‌نشدن و سلامت برچسب بررسی و هماهنگ می‌شوند.",
      `• جزئیات کامل: ${pageUrl}`,
    ].join("\n"));
    const shareTxt = applyTokens(ctx, `شرایط ارسال روز اول از بازار تبریز، سفارش مستقیم EL-XXXX و تعویض سایز در ${STORE.name}:`);
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareTxt)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTxt} ${pageUrl}`)}`;
    return prosePage(ctx, "/shipping-returns/", "ارسال و مرجوعی", "ارسال و مرجوعی سفارش‌ها",
      "روش‌ها و زمان ارسال سفارش‌های المارت به سراسر ایران، بسته‌بندی، سفارش مستقیم و شرایط بررسی مرجوعی و تعویض سایز.",
      `<div class="qans" role="region" aria-label="پاسخ سریع"><div class="qans-hd"><span class="qans-badge">پاسخ سریع</span><span>زمان ارسال از بازار تبریز، سفارش مستقیم EL-XXXX و شرایط تعویض سایز</span></div>
<p>تمامی بسته‌ها پس از بررسی سلامت دوخت و رنگ در <b>${STORE.bazaar}</b>، از <b>روز اول کاری</b> با پست پیشتاز یا سفارشی به سراسر ایران ارسال می‌شوند و در شهر تبریز ارسال با <b>پیک موتوری</b> و تحویل حضوری فعال است. سفارش هم با پرداخت امن در <a href="${STORE.basalam}" target="_blank" rel="noopener">غرفه باسلام</a> و هم به‌صورت مستقیم (تلفن، پیامک و روبیکا <bdi dir="ltr">${rubikaOrderHandle}</bdi>) با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> ثبت می‌شود و در صورت استفاده‌نشدن و سالم بودن برچسب و بسته‌بندی، درخواست بازگشت و تعویض سایز در بازه <b>۷ روزه</b> بررسی و هماهنگ می‌گردد.</p>
<div class="qans-pills"><a class="qans-pill" href="#shipping-methods">روش‌های ارسال ↓</a><a class="qans-pill" href="#direct-order-guide">سفارش مستقیم EL-XXXX ↓</a><a class="qans-pill" href="#exchange-policy">شرایط تعویض سایز ↓</a><button type="button" class="qans-pill" data-copy-tpl="copy-trust-shipping">کپی خلاصه شرایط ارسال و تعویض سایز (تلگرام و روبیکا)</button><a class="qans-pill" href="${ctx.BASE}/size-guide/">سایزیاب آنلاین</a><a class="qans-pill" href="${ctx.BASE}/tabriz-bazaar/">حجره بازار تبریز</a><a class="qans-pill" href="${ctx.BASE}/contact/">تماس با ما</a><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-trust-shipping">${safeEsc(copyShippingText)}</template>
<p>تمام سفارش‌های ${STORE.name} مستقیماً از <a href="${ctx.BASE}/tabriz-bazaar/">حجره بازار سرپوشیده تبریز</a> بسته‌بندی و ارسال می‌شوند. هدف ما این است که لباس دقیقاً با همان رنگ، سایز و کیفیتی که انتخاب کرده‌اید به دستتان برسد.</p>
<div class="order-steps" aria-label="مراحل خرید و ارسال المارت">
  <div class="order-step"><i>۱</i><div><b>انتخاب سایز دقیق</b><span>جدول سانتی‌متری هر مدل و سایزیاب آنلاین با قد و وزن</span></div></div>
  <div class="order-step"><i>۲</i><div><b>باسلام یا کد پیگیری EL-XXXX</b><span>پرداخت امن باسلام یا ثبت تلفنی/پیامکی با کد پیگیری اختصاصی</span></div></div>
  <div class="order-step"><i>۳</i><div><b>کنترل کیفیت و ارسال روز اول</b><span>بررسی دوخت و رنگ در حجره و تحویل فوری به پست یا پیک تبریز</span></div></div>
</div>
<h2 id="shipping-methods">روش‌های ارسال</h2><table><thead><tr><th>روش</th><th>محدوده</th><th>زمان شروع ارسال</th></tr></thead><tbody><tr><td>پست پیشتاز</td><td>سراسر ایران</td><td>روز اول کاری پس از تأیید</td></tr><tr><td>پست سفارشی</td><td>سراسر ایران</td><td>روز اول کاری پس از تأیید</td></tr><tr><td>پیک موتوری</td><td>شهر تبریز</td><td>هماهنگی تلفنی</td></tr></tbody></table>
<p>هزینه ارسال بر اساس وزن بسته و مقصد، هنگام ثبت سفارش در باسلام یا پیش از نهایی شدن سفارش مستقیم به شما اعلام می‌شود.</p>
<h2 id="direct-order-guide">سفارش مستقیم (تلفنی، پیامکی و روبیکا) چطور انجام می‌شود؟</h2>
<p>اگر ترجیح می‌دهید بدون ثبت سفارش در باسلام خرید کنید، در صفحه محصول رنگ و سایز را انتخاب کنید و دکمه «سفارش تلفنی / پیامکی» را بزنید. یک کد پیگیری اختصاصی (مانند EL-4K2Q) برایتان ساخته می‌شود تا هنگام تماس با شماره‌های <a href="${ctx.BASE}/contact/">تماس با ما</a>، ارسال پیامک یا پیام در روبیکا، موجودی و هزینه ارسال دقیق هماهنگ و سفارش ثبت شود.</p>
<h2 id="exchange-policy">تعویض سایز و مرجوعی</h2><ul><li><b>سفارش‌های باسلام:</b> مطابق قوانین و ضمانت بازگشت وجه باسلام؛ درخواست را از بخش سفارش‌های باسلام ثبت کنید.</li><li><b>سفارش‌های مستقیم:</b> پس از دریافت کالا، اگر سایز اندازه نبود یا ایرادی داشت، با ذکر کد پیگیری سفارش با ما تماس بگیرید تا برای تعویض یا بازگشت راهنمایی‌تان کنیم. کالا باید استفاده‌نشده و با برچسب و بسته‌بندی سالم باشد.</li></ul>
<div class="note">برای کم کردن احتمال تعویض، قبل از خرید از <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> استفاده کنید یا با ما مشورت کنید.</div>
<h2>سوالات متداول ارسال و مرجوعی</h2>
<div class="faq">${shippingQa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`,
      [faqSchema(shippingQa)]);
  };

  return { contact, terms, privacy, shipping };
};
