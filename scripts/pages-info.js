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
      `• تلفن تماس و پیامک سفارش: ${STORE.phones.map(fa0).join(" / ")}${STORE.landline ? ` · تلفن ثابت: ${fa0(STORE.landline)}` : ""}`,
      ...(STORE.email ? [`• ایمیل رسمی پشتیبانی و شکایات: ${STORE.email}`] : []),
      `• ثبت سفارش مستقیم و عمده در روبیکا: ${rubikaOrderHandle} (${STORE.rubikaOrder})`,
      `• خرید امن آنلاین با ضمانت باسلام: ${STORE.basalam}`,
      `• کانال روبیکا: ${STORE.rubika} | تلگرام: ${STORE.telegram} | بله: ${STORE.bale} | اینستاگرام: ${STORE.instagram}`,
      `• نشانی حضوری (${fa(STORE.years)} سال سابقه در ${STORE.bazaar}): ${STORE.address}${STORE.postalCode ? ` · کد پستی: ${fa0(STORE.postalCode)}` : ""}`,
      `• ساعات پاسخ‌گویی و خرید حضوری: ${STORE.hours}`,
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
<div class="qans-pills"><a class="qans-pill" href="#contact-channels">راه‌های تماس و نقشه ↓</a><a class="qans-pill" href="#order-lookup">پیگیری سفارش EL-XXXX ↓</a><a class="qans-pill" href="#complaint-form">ثبت شکایت و انتقاد ↓</a><a class="qans-pill" href="#contact-guide">راهنمای سفارش مستقیم ↓</a><button type="button" class="qans-pill" data-copy-tpl="copy-trust-contact">کپی تلفن‌ها، روبیکا و آدرس حجره</button><a class="qans-pill" href="${ctx.BASE}/tabriz-bazaar/">حجره بازار تبریز</a><a class="qans-pill" href="${ctx.BASE}/shipping-returns/">ارسال و تعویض سایز</a><a class="qans-pill" href="${ctx.BASE}/wholesale/">خرید عمده</a><a class="qans-pill" href="${tgUrl}" target="_blank" rel="noopener">اشتراک در تلگرام ↗</a><a class="qans-pill" href="${waUrl}" target="_blank" rel="noopener">ارسال در واتساپ ↗</a></div></div>
<template id="copy-trust-contact">${safeEsc(copyContactText)}</template>
</header>
<section class="sec-sm" id="contact-channels"><div class="wrap contact-g">
  <div class="contact-cards">
    ${STORE.phones.map((p, i) => `<a class="ccard" href="tel:${p}">${I.phone}<span><b class="num">${fa0(p)}</b><small>${i === 0 ? "ثبت سفارش و مشاوره" : "ثبت سفارش و خرید عمده"}</small></span></a>`).join("")}
    ${STORE.landline ? `<a class="ccard" href="tel:${STORE.landline.replace(/\D/g, "")}">${I.phone}<span><b class="num" dir="ltr">${fa0(STORE.landline)}</b><small>تلفن ثابت حجره بازار تبریز</small></span></a>` : ""}
    ${STORE.email ? `<a class="ccard" href="mailto:${safeEsc(STORE.email)}">${I.chat}<span><b dir="ltr" class="handle">${safeEsc(STORE.email)}</b><small>ایمیل رسمی پشتیبانی و شکایات</small></span></a>` : ""}
    <a class="ccard" href="${STORE.rubikaOrder}" target="_blank" rel="noopener">${I.store}<span><b>روبیکا <bdi dir="ltr" class="handle">@aliegbal</bdi></b><small>ثبت سفارش در پیام‌رسان</small></span></a>
    <a class="ccard" href="${STORE.rubika}" target="_blank" rel="noopener">${I.share}<span><b>کانال روبیکا <bdi dir="ltr" class="handle">@ellmarrt</bdi></b><small>جدیدترین مدل‌ها و موجودی</small></span></a>
    <a class="ccard" href="${STORE.telegram}" target="_blank" rel="noopener">${I.tg}<span><b>کانال تلگرام <bdi dir="ltr" class="handle">@ellmarrt</bdi></b><small>مدل‌های جدید و تخفیف‌ها</small></span></a>
    <a class="ccard" href="${STORE.bale}" target="_blank" rel="noopener">${I.chat}<span><b>کانال بله <bdi dir="ltr" class="handle">@ellmarrt</bdi></b><small>کاتالوگ و اطلاع‌رسانی سریع</small></span></a>
    <a class="ccard" href="${STORE.instagram}" target="_blank" rel="noopener">${I.ig}<span><b>اینستاگرام <bdi dir="ltr" class="handle">@${STORE.igHandle}</bdi></b><small>عکس‌ها و استوری محصولات</small></span></a>
    <a class="ccard" href="${STORE.basalam}" target="_blank" rel="noopener">${I.bag}<span><b>غرفه باسلام</b><small>خرید امن آنلاین</small></span></a>
  </div>
  <div class="contact-map">
    <div class="map-art"><img src="${ctx.BASE}/assets/img/hojreh-640.webp" width="640" height="480" loading="lazy" decoding="async" alt="حجره المارت در بازار سرپوشیده تبریز"><b>بازار سرپوشیده تبریز · راسته بازار</b></div>
    <div class="addr">${I.arch}<span><b>آدرس حجره</b>${safeEsc(STORE.address)}${STORE.postalCode ? ` · کد پستی: <span class="num" dir="ltr">${fa0(STORE.postalCode)}</span>` : ""}<small>فروش حضوری و عمده · ${safeEsc(STORE.hours)}</small></span></div>
    <div class="routes"><a class="btn btn-ink" href="https://neshan.org/maps/@${ll},17z" target="_blank" rel="noopener">مسیریابی با نشان</a><a class="btn btn-ghost" href="https://balad.ir/location?latitude=38.0805&longitude=46.2940&zoom=17" target="_blank" rel="noopener">بلد</a><a class="btn btn-ghost" href="https://www.google.com/maps/search/?api=1&query=${ll}" target="_blank" rel="noopener">گوگل مپ</a><a class="btn btn-ghost" href="${ctx.BASE}/tabriz-bazaar/">راهنمای حجره و پیک تبریز</a></div>
  </div>
</div></section>
<section class="sec-sm bg-cream" id="order-lookup"><div class="wrap prose">
  <h2>پیگیری سفارش با کد <bdi dir="ltr">EL-XXXX</bdi></h2>
  <p>اگر از طریق سبد خرید یا سفارش مستقیم سایت پیش‌فاکتور گرفته‌اید، کد پیگیری خود را وارد کنید تا جزئیات سفارش و راه‌های پیگیری فوری نمایش داده شود.</p>
  <div class="track-box">
    <form id="track-form" class="track-form" novalidate>
      <div class="fgrp">
        <label for="track-code">کد پیگیری سفارش</label>
        <span class="fhint" id="track-hint">مثال: EL-4K2Q</span>
        <div class="track-row">
          <input id="track-code" name="order_code" type="text" dir="ltr" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" required aria-describedby="track-hint" data-error="track-err" placeholder="EL-XXXX">
          <button type="submit" class="btn btn-ink">بررسی سفارش</button>
        </div>
        <div id="track-err" class="ferr">خطا: کد پیگیری سفارش را وارد کنید (مثلاً EL-4K2Q).</div>
      </div>
    </form>
    <div id="track-recent" class="track-recent" hidden></div>
    <div id="track-result" class="track-result" aria-live="polite" hidden></div>
  </div>
</div></section>
<section class="sec-sm" id="complaint-form"><div class="wrap prose">
  <h2>ثبت شکایت، پیگیری مرجوعی و ارتباط با مدیریت</h2>
  <p>هرگونه شکایت درباره کیفیت کالا، تأخیر در ارسال، درخواست تعویض سایز یا بازگشت وجه را از طریق فرم زیر ثبت کنید. تمام درخواست‌ها در <b>ساعات کاری بازار تبریز</b> بررسی و حداکثر ظرف <b>۴۸ ساعت کاری</b> پاسخ داده می‌شوند.</p>
  <div class="cmp-box">
    <form id="complaint-frm" class="ck-form" novalidate>
      <div class="fgrid-2">
        <div class="fgrp"><label for="cmp-name">نام و نام خانوادگی <span aria-hidden="true">*</span></label><input id="cmp-name" name="full_name" type="text" autocomplete="name" required minlength="3" maxlength="100" data-error="cmp-name-err"><div id="cmp-name-err" class="ferr">خطا: نام و نام خانوادگی خود را وارد کنید (حداقل ۳ حرف).</div></div>
        <div class="fgrp"><label for="cmp-phone">شماره تماس <span aria-hidden="true">*</span></label><span class="fhint" id="cmp-phone-hint">مثال: 09123456789</span><input id="cmp-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required aria-describedby="cmp-phone-hint" data-error="cmp-phone-err"><div id="cmp-phone-err" class="ferr">خطا: شماره موبایل معتبر ۱۱ رقمی با شروع 09 وارد کنید.</div></div>
      </div>
      <div class="fgrid-2">
        <div class="fgrp"><label for="cmp-code">کد پیگیری سفارش (اختیاری)</label><input id="cmp-code" name="order_code" type="text" dir="ltr" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="EL-XXXX"></div>
        <div class="fgrp"><label for="cmp-topic">موضوع درخواست <span aria-hidden="true">*</span></label><select id="cmp-topic" name="topic" required data-error="cmp-topic-err"><option value="">انتخاب کنید…</option><option value="پیگیری سفارش">پیگیری سفارش</option><option value="درخواست تعویض سایز یا مرجوعی">درخواست تعویض سایز یا مرجوعی</option><option value="ثبت شکایت از کالا یا ارسال">ثبت شکایت از کالا یا ارسال</option><option value="مشاوره خرید و عمده">مشاوره خرید و عمده</option></select><div id="cmp-topic-err" class="ferr">خطا: یکی از موضوعات درخواست را انتخاب کنید.</div></div>
      </div>
      <div class="fgrp"><label for="cmp-msg">شرح درخواست یا شکایت <span aria-hidden="true">*</span></label><textarea id="cmp-msg" name="message" required minlength="10" maxlength="1000" rows="4" data-error="cmp-msg-err"></textarea><div id="cmp-msg-err" class="ferr">خطا: شرح درخواست یا شکایت را حداقل در ۱۰ کاراکتر بنویسید.</div></div>
      <button type="submit" class="btn btn-ink btn-block">ثبت درخواست و دریافت کد پیگیری شکایت</button>
    </form>
    <div id="cmp-result" class="cmp-result" aria-live="polite" hidden></div>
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
    `<p>استفاده از وبسایت <b>${STORE.name} (<bdi dir="ltr">ellmarrt.ir</bdi>)</b> و ثبت سفارش به معنی پذیرش قوانین زیر مطابق مقررات قانون تجارت الکترونیکی جمهوری اسلامی ایران است.</p>
<h2>۱. مشخصات فروشگاه و دامنه رسمی</h2><ul><li><b>نام واحد صنفی:</b> ${STORE.full} (${STORE.latin})</li><li><b>نشانی حضوری:</b> ${safeEsc(STORE.address)}${STORE.postalCode ? ` — کد پستی: <span class="num" dir="ltr">${fa0(STORE.postalCode)}</span>` : ""}</li><li><b>تلفن تماس و پیگیری:</b> <span class="num">${STORE.phones.map(fa0).join(" و ")}</span>${STORE.landline ? ` · تلفن ثابت: <span class="num" dir="ltr">${fa0(STORE.landline)}</span>` : ""}${STORE.email ? ` · ایمیل: <bdi dir="ltr">${safeEsc(STORE.email)}</bdi>` : ""}</li><li><b>ساعات پاسخ‌گویی:</b> ${safeEsc(STORE.hours)}</li></ul>
<h2>۲. فرآیند ثبت سفارش و صدور پیش‌فاکتور در سایت</h2><ul><li>کاربر مدل، رنگ و سایز مورد نظر را به <b>سبد خرید سایت</b> اضافه می‌کند، مشخصات تحویل‌گیرنده و روش ارسال را وارد کرده و پس از تأیید قوانین، <b>پیش‌فاکتور رسمی با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi></b> دریافت می‌کند.</li><li>همچنین امکان خرید و پرداخت آنلاین امن از طریق غرفه رسمی المارت در باسلام یا ثبت «سفارش مستقیم تلفنی/پیامکی» فراهم است.</li><li>سفارش پس از تأیید موجودی و هماهنگی پرداخت توسط فروشگاه قطعی و آماده بسته‌بندی می‌شود.</li></ul>
<h2>۳. شفافیت قیمت، موجودی و هزینه ارسال</h2><ul><li>تمام قیمت‌ها به <b>تومان</b> است و شامل تخفیف‌های واقعی غرفه می‌باشد. هزینه ارسال پستی یا پیک موتوری بر اساس وزن بسته و مقصد پیش از نهایی‌سازی سفارش و پرداخت به‌صورت شفاف اعلام می‌شود.</li><li>موجودی سایت هر چند ساعت یک‌بار از انبار و غرفه باسلام به‌روزرسانی می‌شود؛ در صورت اتمام موجودی پیش از تأیید، سفارش لغو و مبلغ کامل عودت داده می‌شود.</li></ul>
<h2>۴. زمان تحویل و روش‌های ارسال</h2><p>سفارش‌های تأییدشده از <b>روز اول کاری</b> با پست پیشتاز یا سفارشی به سراسر ایران (زمان متعارف پست ۲ تا ۵ روز کاری) و در شهر تبریز با <b>پیک موتوری</b> یا تحویل حضوری ارسال می‌شوند. جزئیات کامل در صفحه <a href="${ctx.BASE}/shipping-returns/">ارسال و مرجوعی</a> درج شده است.</p>
<h2>۵. حق انصراف و ضمانت ۷ روزه بازگشت کالا (ماده ۳۷ قانون تجارت الکترونیکی)</h2><ul><li>مطابق <b>ماده ۳۷ قانون تجارت الکترونیکی</b>، خریدار از زمان تحویل کالا تا <b>۷ روز کاری</b> مهلت انصراف از خرید و ثبت درخواست تعویض سایز یا مرجوعی دارد.</li><li>شرط پذیرش مرجوعی، استفاده‌نشدن، شسته‌نشدن و سالم بودن برچسب و بسته‌بندی اصلی کالا است.</li><li><b>هزینه ارسال مرجوعی:</b> در صورت وجود هرگونه ایراد دوخت، آسیب یا مغایرت مدل/سایز/رنگ با سفارش ثبت‌شده، هزینه ارسال رفت و برگشت بر عهده فروشگاه المارت است. در درخواست تعویض سایز به انتخاب خریدار، هماهنگی و هزینه ارسال از طریق کد پیگیری اعلام می‌شود.</li></ul>
<h2>۶. شرایط و مهلت بازگشت وجه</h2><p>در صورت لغو سفارش پیش از ارسال یا پس از دریافت و تأیید سلامت کالای مرجوعی، کل مبلغ پرداختی حداکثر ظرف <b>۷۲ ساعت کاری</b> به شماره کارت یا شبای بانکی به نام خود خریدار واریز می‌شود.</p>
<h2>۷. تصاویر و اندازه‌ها</h2><p>تصاویر اصلی با نور استودیو تهیه شده‌اند و عکس‌های واقعی و ویدیوهای حجره در صفحه کالا در دسترس هستند؛ تفاوت بسیار جزئی رنگ در نمایشگرهای مختلف طبیعی است. اندازه‌های جدول سانتی‌متری روی میز اندازه‌گیری می‌شوند.</p>
<h2>۸. ثبت و رسیدگی به شکایات</h2><p>برای ثبت شکایت، پیگیری مرجوعی یا تماس با مدیریت می‌توانید از <a href="${ctx.BASE}/contact/#complaint-form">فرم ثبت شکایت در صفحه تماس با ما</a> یا تماس تلفنی استفاده کنید. تمام درخواست‌ها کد پیگیری <bdi dir="ltr">EL-T-XXXX</bdi> دریافت کرده و حداکثر ظرف <b>۴۸ ساعت کاری</b> رسیدگی و پاسخ داده می‌شوند.</p>
<h2>۹. حریم خصوصی و حفاظت از اطلاعات</h2><p>اطلاعات خریداران صرفاً برای صدور پیش‌فاکتور، بسته‌بندی، ارسال سفارش و پشتیبانی استفاده می‌شود. جزئیات کامل در صفحه <a href="${ctx.BASE}/privacy/">سیاست حریم خصوصی</a>.</p>`);

  const privacy = (ctx) => prosePage(ctx, "/privacy/", "حریم خصوصی", "سیاست حریم خصوصی فروشگاه المارت",
    "سیاست حریم خصوصی فروشگاه المارت: حفاظت از اطلاعات تماس سفارش مستقیم، ذخیره محلی سایز انتخابی سایزیاب در مرورگر شما و پرداخت امن در باسلام.",
    `<p>${STORE.name} (<bdi dir="ltr">ellmarrt.ir</bdi>) به حریم خصوصی کاربران احترام می‌گذارد و خود را متعهد به حفاظت از اطلاعات شخصی خریداران مطابق قوانین کشور می‌داند.</p>
<h2>چه اطلاعاتی دریافت و نگهداری می‌شود؟</h2><ul><li><b>در سبد خرید، صدور پیش‌فاکتور و سفارش مستقیم:</b> نام و نام خانوادگی، شماره تماس، استان و شهر، نشانی دقیق پستی و کد پستی اختیاری که برای ارسال و پیگیری سفارش وارد می‌کنید.</li><li><b>در فرم ثبت شکایت و پشتیبانی:</b> نام، شماره تماس، کد پیگیری سفارش و شرح درخواست یا شکایت جهت رسیدگی حداکثر ظرف ۴۸ ساعت کاری.</li><li><b>در مرورگر شما (localStorage):</b> سبد خرید، علاقه‌مندی‌ها، سایز انتخابی در سایزیاب، محصولات اخیراً دیده‌شده و سابقه پیش‌فاکتورهای صادرشده (<bdi dir="ltr">EL-XXXX</bdi>) روی دستگاه خودتان ذخیره می‌شوند تا بتوانید دوباره به آن‌ها دسترسی داشته باشید.</li></ul>
<h2>امنیت پرداخت بانکی</h2><p>فروشگاه المارت هیچ‌گاه اطلاعات کارت بانکی، رمز دوم یا CVV2 شما را در سایت دریافت یا ذخیره نمی‌کند. پرداخت‌های آنلاین در بستر درگاه امن بانکی و غرفه رسمی ${STORE.name} در باسلام انجام می‌گیرد و ما تنها تأییدیه ثبت سفارش را مشاهده می‌کنیم.</p>
<h2>نحوه استفاده و عدم افشا به اشخاص ثالث</h2><p>اطلاعات تماس و نشانی خریداران صرفاً برای صدور پیش‌فاکتور، هماهنگی تلفنی، بسته‌بندی، ارسال مرسوله و پاسخ‌گویی به درخواست‌های پشتیبانی و مرجوعی استفاده می‌شود. این اطلاعات در اختیار هیچ شخص یا شرکت ثالثی (جز شرکت پست یا پیک موتوری به منظور تحویل سفارش) قرار نمی‌گیرد.</p>
<h2>حق دسترسی و حذف اطلاعات</h2><p>در هر زمان می‌توانید از طریق <a href="${ctx.BASE}/contact/#complaint-form">فرم تماس و پشتیبانی</a> یا شماره‌های تماس درج‌شده، درخواست اصلاح یا حذف اطلاعات سفارش‌ها و درخواست‌های قبلی خود را ثبت کنید.</p>`);

  const shippingQa = [
    ["سفارش‌ها چه زمانی از تبریز ارسال می‌شوند؟", "سفارش‌های تأییدشده از روز اول کاری بعد از ثبت، با پست پیشتاز یا سفارشی به سراسر ایران ارسال می‌شوند (زمان متعارف پست ۲ تا ۵ روز کاری). هر بسته قبل از ارسال از نظر رنگ، سایز و سلامت دوخت بررسی می‌شود."],
    ["آیا در شهر تبریز ارسال با پیک دارید؟", "بله؛ برای خریداران داخل شهر تبریز امکان ارسال با پیک موتوری با هماهنگی تلفنی وجود دارد و همچنین می‌توانید حضوری به حجره المارت در بازار سرپوشیده تبریز مراجعه کنید."],
    ["شرایط بازگشت کالا، تعویض سایز و بازگشت وجه چیست؟", "تمام سفارش‌ها مطابق ماده ۳۷ قانون تجارت الکترونیکی مشمول ضمانت ۷ روزه کاری بازگشت و تعویض سایز هستند. در صورت استفاده‌نشدن و سلامت برچسب و بسته‌بندی، درخواست را با کد پیگیری EL-XXXX ثبت کنید؛ هزینه ارسال مرجوعی در صورت ایراد یا مغایرت با المارت است و بازگشت وجه حداکثر ظرف ۷۲ ساعت کاری پس از دریافت و تأیید کالا انجام می‌شود."],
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
  <div class="order-step"><i>۱</i><div><b>افزودن به سبد خرید و انتخاب سایز</b><span>جدول سانتی‌متری هر مدل و سایزیاب آنلاین با قد و وزن</span></div></div>
  <div class="order-step"><i>۲</i><div><b>صدور پیش‌فاکتور <bdi dir="ltr">EL-XXXX</bdi> یا باسلام</b><span>ثبت مشخصات گیرنده در سایت یا پرداخت امن در غرفه رسمی باسلام</span></div></div>
  <div class="order-step"><i>۳</i><div><b>کنترل کیفیت و ارسال روز اول</b><span>بررسی دوخت و رنگ در حجره و تحویل فوری به پست یا پیک تبریز</span></div></div>
</div>
<h2 id="shipping-methods">روش‌های ارسال</h2><table><thead><tr><th>روش</th><th>محدوده</th><th>زمان شروع ارسال</th></tr></thead><tbody><tr><td>پست پیشتاز</td><td>سراسر ایران</td><td>روز اول کاری پس از تأیید (۲ تا ۵ روز کاری)</td></tr><tr><td>پست سفارشی</td><td>سراسر ایران</td><td>روز اول کاری پس از تأیید</td></tr><tr><td>پیک موتوری</td><td>شهر تبریز</td><td>هماهنگی تلفنی</td></tr></tbody></table>
<p>هزینه ارسال بر اساس وزن بسته و مقصد، پیش از نهایی شدن سفارش و پرداخت به‌صورت شفاف در پیش‌فاکتور یا صفحه باسلام اعلام می‌شود.</p>
<h2 id="direct-order-guide">ثبت سفارش در سبد خرید سایت و سفارش مستقیم</h2>
<p>در صفحه هر محصول پس از انتخاب رنگ و سایز می‌توانید دکمه «افزودن به سبد خرید» را بزنید، مشخصات گیرنده و روش ارسال را تکمیل کنید و <b>پیش‌فاکتور رسمی با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi></b> دریافت نمایید؛ همچنین امکان خرید سریع تلفنی/پیامکی یا پرداخت آنلاین امن در غرفه رسمی المارت در باسلام همیشه فعال است.</p>
<h2 id="exchange-policy">ضمانت ۷ روزه بازگشت کالا، تعویض سایز و بازگشت وجه (حداکثر ۷۲ ساعت کاری)</h2>
<ul>
  <li><b>حق انصراف ۷ روزه (ماده ۳۷ قانون تجارت الکترونیکی):</b> پس از تحویل سفارش، تا <b>۷ روز کاری</b> فرصت دارید درخواست تعویض سایز یا مرجوعی را با کد پیگیری <bdi dir="ltr">EL-XXXX</bdi> از طریق <a href="${ctx.BASE}/contact/#complaint-form">فرم ثبت شکایت و مرجوعی</a> یا تماس تلفنی ثبت کنید.</li>
  <li><b>شرایط سلامت کالا:</b> لباس باید استفاده‌نشده، شسته‌نشده و همراه با برچسب و بسته‌بندی سالم باشد.</li>
  <li><b>هزینه ارسال مرجوعی:</b> در صورت وجود ایراد دوخت، آسیب دیدگی یا مغایرت مدل/رنگ/سایز با سفارش ثبت‌شده، <b>هزینه ارسال رفت و برگشت بر عهده فروشگاه المارت</b> است. در تعویض سایز به انتخاب خریدار، هزینه و هماهنگی ارسال از طریق کد پیگیری اعلام می‌شود.</li>
  <li><b>بازگشت وجه (حداکثر ۷۲ ساعت کاری):</b> در صورت لغو پیش از ارسال یا پس از دریافت و تأیید کالای مرجوعی، مبلغ کامل حداکثر ظرف <b>۷۲ ساعت کاری</b> به شماره کارت یا شبای بانکی به نام خود خریدار عودت داده می‌شود.</li>
  <li><b>سفارش‌های ثبت‌شده در باسلام:</b> علاوه بر ضمانت مستقل المارت، مشمول ضمانت ۷ روزه بازگشت وجه باسلام نیز هستند.</li>
</ul>
<div class="note">برای کم کردن احتمال تعویض، قبل از خرید از <a href="${ctx.BASE}/size-guide/">سایزیاب المارت</a> استفاده کنید یا با ما مشورت کنید.</div>
<h2>سوالات متداول ارسال و مرجوعی</h2>
<div class="faq">${shippingQa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`,
      [faqSchema(shippingQa)]);
  };

  return { contact, terms, privacy, shipping };
};
