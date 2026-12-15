/* ELLMARRT site interactions — zero dependencies */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const BASE = document.documentElement.dataset.base || "";
  let CAT = [];
  const VER = (document.querySelector("script[src*=\"site.js\"]")?.src.split("v=")[1]) || "";
  let catP = null;
  const catReady = () => (catP ??= fetch(`${BASE}/assets/catalog.json?v=${VER}`).then((r) => r.json()).then((d) => (CAT = d)).catch(() => CAT));

  /* header */
  const hdr = $(".hdr"), fab = $(".fab");
  const onScroll = () => {
    if (hdr) hdr.classList.toggle("scrolled", scrollY > 24);
    if (fab) fab.classList.toggle("vis", scrollY > 360);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const nav = $(".nav"), scrim = $(".scrim");
  const closeAll = () => { nav && nav.classList.remove("open"); $(".drawer")?.classList.remove("open"); scrim?.classList.remove("on"); document.body.style.overflow = ""; };
  $(".menu-btn")?.addEventListener("click", () => { nav.classList.add("open"); scrim.classList.add("on"); document.body.style.overflow = "hidden"; });
  scrim?.addEventListener("click", closeAll);
  $(".nav-x")?.addEventListener("click", closeAll);
  $$(".nav a").forEach((a) => a.addEventListener("click", closeAll));
  addEventListener("keydown", (e) => e.key === "Escape" && (closeAll(), closeLb()));

  /* progressive reveal with safe viewport fallback */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "140px 0px 140px 0px" }) : null;
  const reveal = (root = document) => {
    $$(".rv:not(.in)", root).forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (!io || rect.top < innerHeight + 140) { el.classList.add("in"); }
      else { io.observe(el); }
    });
  };
  reveal();
  setTimeout(() => $$(".rv:not(.in)").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 1.35) el.classList.add("in");
  }), 700);

  /* eager-hydrate visible & near-viewport lazy images for instant paint */
  const hydrateImgs = (root = document) => {
    const pad = Math.max(480, innerHeight * 0.7);
    $$('img[loading="lazy"]', root).forEach((img) => {
      const r = img.getBoundingClientRect();
      const urgent = img.closest(".qcats, .story-cats, .hero-floats, #pdp .thumbs, #pdp .opts, #best");
      if (urgent || (r.top < innerHeight + pad && r.bottom > -200)) {
        img.loading = "eager";
        if (img.decode) img.decode().catch(() => {});
      }
    });
  };
  hydrateImgs();
  addEventListener("scroll", () => hydrateImgs(), { passive: true });

  /* toast */
  let tt;
  const toast = (msg) => { let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); } t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); };

  /* favorites */
  let favs = store.get("elm-favs", []);
  const favBadge = () => $$(".fav-count").forEach((b) => (b.textContent = favs.length ? fa(favs.length) : ""));
  const paintFavs = () => $$(".fav[data-id]").forEach((b) => { const on = favs.includes(+b.dataset.id); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".fav[data-id]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = +b.dataset.id;
    favs = favs.includes(id) ? favs.filter((x) => x !== id) : [id, ...favs];
    store.set("elm-favs", favs); paintFavs(); favBadge(); renderDrawer();
    toast(favs.includes(id) ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد");
  });
  const drawer = $(".drawer");
  let favShareText = "";
  function renderDrawer() {
    if (!drawer) return;
    const body = $(".drawer-b", drawer);
    const items = favs.map((id) => CAT.find((p) => p.id === id)).filter(Boolean);
    if (!items.length) {
      favShareText = "";
      body.innerHTML = `<div class="empty"><p>هنوز چیزی را نشان نکرده‌اید.</p><a class="btn btn-ink" href="${BASE}/shop/">دیدن محصولات</a></div>`;
      return;
    }
    const totalP = items.reduce((s, p) => s + (p.p || 0), 0);
    const totalSave = items.reduce((s, p) => s + (p.st && p.op > p.p ? p.op - p.p : 0), 0);
    const origin = location.origin.startsWith("http") ? location.origin : "https://ellmarrt.ir";
    const lines = items.map((p, k) => `${fa(k + 1)}) ${p.t} — ${fa(p.p)} تومان${p.st && p.dp ? ` (${fa(p.dp)}٪ تخفیف)` : ""}\n${origin}${p.url.replace(BASE, "")}`).join("\n");
    favShareText = `فهرست منتخب من از فروشگاه المارت تبریز (${fa(items.length)} مدل · مجموع ${fa(totalP)} تومان${totalSave > 0 ? ` · سود تخفیف ${fa(totalSave)} تومان` : ""}):\n\n${lines}`;
    const tgHref = `https://t.me/share/url?url=${encodeURIComponent(`${origin}${BASE}/shop/`)}&text=${encodeURIComponent(favShareText)}`;
    const waHref = `https://wa.me/?text=${encodeURIComponent(favShareText)}`;
    body.innerHTML = items.map((p) => `<a class="mini" href="${p.url}"><img src="${p.img}" alt="" width="72" height="90" loading="lazy"><div><b>${p.t}</b><span class="drawer-mini-pr"><strong class="num">${fa(p.p)} تومان</strong>${p.st && p.dp && p.op > p.p ? `<s class="old-price num">${fa(p.op)}</s><span class="disc-badge num">${fa(p.dp)}٪</span>` : ""}</span></div><span aria-hidden="true">‹</span></a>`).join("")
      + `<div class="drawer-sum"><div class="drawer-sum-row"><span>جمع ${fa(items.length)} مدل نشان‌شده:</span><b class="num">${fa(totalP)} تومان</b></div>${totalSave > 0 ? `<div class="drawer-sum-row drawer-save"><span>سود تخفیف واقعی شما:</span><b class="num">${fa(totalSave)} تومان</b></div>` : ""}<div class="drawer-act"><button type="button" class="btn btn-ink" data-fav-copy>کپی فهرست برای روبیکا</button><a class="btn btn-ghost" href="${tgHref}" target="_blank" rel="noopener">تلگرام ↗</a><a class="btn btn-ghost" href="${waHref}" target="_blank" rel="noopener">واتساپ ↗</a></div></div>`;
  }
  $$(".open-favs").forEach((b) => b.addEventListener("click", async () => { await catReady(); renderDrawer(); drawer.classList.add("open"); scrim.classList.add("on"); }));
  $(".drawer-x")?.addEventListener("click", closeAll);
  paintFavs(); favBadge();

  /* product card template (for shop filtering & recent items) */
  const fa0 = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const fmtSize = (s) => (/^\d+$/.test(String(s)) ? fa0(s) : String(s));
  const camI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>';
  const sizeTags = (p) => { const z = p.s || []; return (z.length > 5 ? [z[0], "…", ...z.slice(-3)] : z).map((s) => (s === "…" ? "<i>…</i>" : `<span>${fmtSize(s)}</span>`)).join(""); };
  const escA = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const card = (p) => `<article class="card rv${p.st ? "" : " out"}" data-vid="${p.vid ? 1 : 0}" data-big="${(p.s || []).some((z) => ["3XL", "4XL", "5XL", "6XL"].includes(z)) ? 1 : 0}" data-warm="${p.warm ? 1 : 0}">
    <div class="card-media"><img src="${p.img}" srcset="${p.img} 480w, ${p.img.replace(/-480\.webp$/, "-960.webp")} 960w" sizes="(max-width:600px) 50vw, 25vw" alt="${escA(p.imgAlt || p.t)}" width="480" height="600" loading="lazy" decoding="async">${!p.real && p.alt ? `<img class="alt" src="${p.alt}" alt="${escA(p.altImgAlt || "")}" width="480" height="600" loading="lazy" decoding="async">` : ""}
    <div class="card-tags">${p.tag ? `<span class="tag ${p.tagc}">${p.tag}</span>` : ""}${p.st && p.dp ? `<span class="tag tag-disc num">${fa(p.dp)}٪−</span>` : ""}</div>
    <button type="button" class="fav" data-id="${p.id}" aria-label="افزودن به علاقه‌مندی‌ها"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.5 1.1 5 2.9 1.5-1.8 3-2.9 5-2.9 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z"/></svg></button>${p.real ? `<button type="button" class="real-tg" data-real="${p.real}" aria-pressed="false" aria-label="نمایش عکس واقعی ${escA(p.t)}">${camI}<span>عکس واقعی</span></button>` : ""}${p.vid ? `<button type="button" class="vid-pill" data-qv="${p.id}" aria-label="پخش سریع ویدیوی واقعی ${escA(p.t)}${p.vdur ? ` (${fa(p.vdur)} ثانیه)` : ""}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg><span class="vid-pill-lbl">ویدیو</span>${p.vdur ? `<em class="vid-pill-dur num">${fa(p.vdur)} ثانیه</em>` : ""}</button>` : ""}</div>
    <div class="card-body"><div class="card-top"><span class="card-cat">${p.cn}${p.msr ? " · جدول سایز دارد" : ""}</span>${p.rate ? `<span class="card-rate num"><i>★</i>${p.rate}</span>` : ""}</div><h3 class="card-title"><a href="${p.url}">${p.t}</a></h3>
    <div class="price"><b class="num">${fa(p.p)}</b><small>تومان</small><span class="card-cta" aria-hidden="true">مشاهده ←</span>${p.st && p.dp && p.op > p.p ? `<span class="price-old"><s class="old-price num">${fa(p.op)}</s><span class="disc-badge num">${fa(p.dp)}٪ تخفیف</span></span>` : ""}</div>${p.dots || ""}<div class="card-sizes">${sizeTags(p)}</div></div></article>`;

  /* live color-swatch photo switch on product cards */
  const applyCardSwatch = (btn) => {
    const cardEl = btn.closest(".card");
    if (!cardEl) return;
    const primary = $(".card-media > img:first-child", cardEl);
    if (!primary) return;
    primary.src = btn.dataset.swImg;
    if (btn.dataset.swSrcset) primary.srcset = btn.dataset.swSrcset;
    if (btn.dataset.swAlt) primary.alt = btn.dataset.swAlt;
    cardEl.classList.remove("show-real");
    $(".real-tg", cardEl)?.setAttribute("aria-pressed", "false");
    $$(".dot", cardEl).forEach((d) => d.classList.toggle("on", d === btn));
  };
  document.addEventListener("click", (e) => {
    const sw = e.target.closest(".dot[data-sw-img]");
    if (!sw) return;
    e.preventDefault(); e.stopPropagation();
    applyCardSwatch(sw);
  });

  /* real-photo card toggle (lazy injection on hover or tap) */
  const ensureReal = (media, url) => {
    let img = $("img.alt.real", media);
    if (!img) {
      img = document.createElement("img");
      img.className = "alt real";
      img.loading = "eager";
      img.decoding = "async";
      img.alt = "";
      img.src = url;
      media.insertBefore(img, media.children[1] || null);
    }
    return img;
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".real-tg[data-real]");
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    const cardEl = btn.closest(".card");
    const media = $(".card-media", cardEl);
    ensureReal(media, btn.dataset.real);
    const on = !cardEl.classList.contains("show-real");
    cardEl.classList.toggle("show-real", on);
    cardEl.classList.toggle("hide-real", !on);
    btn.setAttribute("aria-pressed", String(on));
  });
  if (matchMedia("(hover:hover)").matches) {
    document.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      const sw = e.target.closest(".dot[data-sw-img]");
      if (sw) { applyCardSwatch(sw); return; }
      const media = e.target.closest(".card-media");
      const btn = media && $(".real-tg[data-real]", media);
      if (btn) ensureReal(media, btn.dataset.real);
    }, true);
    document.addEventListener("pointerleave", (e) => {
      if (!(e.target instanceof Element)) return;
      e.target.closest(".card-media")?.closest(".card")?.classList.remove("hide-real");
    }, true);
  }

  /* shared text normalizer + instant visual search modal */
  const normTxt = (s) => String(s || "").replace(/[‌\s]+/g, " ").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[آأإ]/g, "ا").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).toLowerCase().trim();
  const GIFT_IDS = new Set([68137613, 60209573, 60467399, 60192679, 68948864, 60937967, 68950017, 43999644, 55720135, 60094668, 65851800]);
  const SIZE_ALIASES = { "2XL": "xxl دو ایکس", "3XL": "xxxl سه ایکس", "4XL": "xxxxl چهار ایکس", "5XL": "xxxxxl پنج ایکس", "6XL": "xxxxxxl شش ایکس" };
  const searchHay = (p) => {
    if (p._hay) return p._hay;
    const base = normTxt([p.t, p.q || "", p.cn, p.k || "", (p.s || []).join(" ")].join(" "));
    const tags = [];
    if (/یقه اسکی|ریزبافت/.test(base)) tags.push("یقهاسکی بافت بافتنی گپ پلیور");
    if (p.hw || /پیژامه|راحتی|داخل کرکی/.test(base)) tags.push("پیژامه بیژامه خانگی خونگی شلوار خانگی لباس راحتی منزل");
    if (/جاگر|دمپا کش|مچ دار|مچی/.test(base)) tags.push("جاگر دمپاکش دمپا کش مچدار مچ دار مچی اسلش مچ دار");
    if (p.c === "shoes") tags.push("کتانی کتونی اسنیکرز کفش اسپرت");
    if (/توکرک|داخل کرکی|کرکی|فوتر/.test(base)) tags.push("توکرک تو کرک داخل کرکی کرکی پشمی زمستانی گرم");
    if (p.c === "tshirt" || /تیشرت|تی شرت/.test(base)) tags.push("تیشرت تی شرت");
    if (p.c === "polo" || /یقه دار|پولوشرت|یقه انگلیسی/.test(base)) tags.push("پولوشرت پلو شرت پولو تیشرت یقه دار یقهدار");
    if (/زیتونی/.test(base)) tags.push("زیتونی سبز زیتونی");
    if (/سدری|ساقه/.test(base)) tags.push("سدری سبز ساقه ای");
    if (/طوسی|خاکستری|فیلی|ملانژ/.test(base)) tags.push("ملانژ طوسی خاکستری فیلی");
    if (/خشتک/.test(base)) tags.push("خشتک خشتکدار خشتک دار");
    if (/زیرشلواری|شلوار زیر|زیر بافت/.test(base)) tags.push("زیرشلواری زیر شلواری شلوار زیر");
    if (/مازراتی/.test(base)) tags.push("مازراتی مازاراتی");
    if (/ورساچ/.test(base)) tags.push("ورساچ ورساچه");
    if ((p.s || []).some((z) => ["3XL", "4XL", "5XL", "6XL"].includes(z))) tags.push("سایز بزرگ سایزبزرگ قواره بزرگ درشت اندام");
    for (const z of (p.s || [])) if (SIZE_ALIASES[z]) tags.push(SIZE_ALIASES[z]);
    if (p.st && (p.dp || 0) > 0) tags.push("تخفیف حراج تخفیفدار");
    if (GIFT_IDS.has(p.id)) tags.push("کادو هدیه یلدا روز پدر روز مرد");
    p._hay = `${base} ${tags.join(" ")}`;
    return p._hay;
  };
  const normQuery = (q) => normTxt(q)
    .replace(/بیژامه|پیجامه|بیجامه/g, "پیژامه")
    .replace(/خونگی/g, "خانگی")
    .replace(/کتونی|اسنیکرز/g, "کتانی")
    .replace(/سوییشرت/g, "سویشرت")
    .replace(/مازاراتی/g, "مازراتی")
    .replace(/خشتک\s*دار/g, "خشتکدار")
    .replace(/زیر\s*شلواری/g, "زیرشلواری")
    .replace(/تو\s*کرک/g, "توکرک");
  const matchesQ = (p, q) => { const hay = searchHay(p); return normQuery(q).split(" ").filter(Boolean).every((w) => hay.includes(w)); };
  const smodal = $("#search-modal"), smq = $("#smodal-q"), smres = $("#smodal-res");
  const closeSearch = () => { if (smodal && !smodal.hidden) { smodal.hidden = true; document.body.style.overflow = ""; } };
  const renderSearch = async () => {
    if (!smres) return;
    await catReady();
    const val = (smq?.value || "").trim();
    const pool = val
      ? CAT.filter((p) => matchesQ(p, val)).sort((a, b) => (b.st - a.st) || ((b.sw || 0) - (a.sw || 0)) || (b.sales || 0) - (a.sales || 0))
      : CAT.filter((p) => p.st).sort((a, b) => ((b.sw || 0) - (a.sw || 0)) || ((b.dp || 0) - (a.dp || 0)) || (b.sales || 0) - (a.sales || 0));
    const hits = pool.slice(0, val ? 8 : 6);
    const lbl = val ? `${fa(pool.length)} نتیجه برای «${escA(val)}»` : "پیشنهادهای پرفروش و تخفیف‌دار المارت";
    const tryBar = (!val || !hits.length)
      ? `<div class="smodal-try"><span>جستجوی سریع:</span><button type="button" data-sq="یقه اسکی">یقه اسکی</button><button type="button" data-sq="پیژامه">پیژامه</button><button type="button" data-sq="مازراتی">مازراتی</button><button type="button" data-sq="زیتونی">زیتونی</button><button type="button" data-sq="جاگر">جاگر</button><button type="button" data-sq="کتانی">کتانی ۴۱–۴۵</button><button type="button" data-sq="4XL">سایز 4XL</button></div>`
      : "";
    smres.innerHTML = `${!val ? tryBar : ""}<div class="smodal-lbl">${lbl}</div>` + (hits.length
      ? hits.map((p) => `<a class="sres-item" href="${p.url}"><img src="${p.img}" alt="" width="52" height="65" loading="eager"><div class="sres-in"><b>${p.t}</b><small>${p.cn}${(p.s || []).length ? ` · سایز ${p.s.slice(0, 4).map(fmtSize).join("، ")}${p.s.length > 4 ? "…" : ""}` : ""}</small></div><div class="sres-p"><b class="num">${fa(p.p)} تومان</b>${p.st && p.dp ? `<span class="disc-badge num">${fa(p.dp)}٪ تخفیف</span>` : (!p.st ? `<small>ناموجود</small>` : "")}</div></a>`).join("")
      : `<div class="empty" style="padding:24px 14px"><p>مدلی با این عبارت پیدا نشد؛ یکی از عبارت‌های زیر یا واژه ساده‌تری مثل «هودی»، «یقه اسکی» یا «4XL» را امتحان کنید.</p></div>${tryBar}`) +
      (val && pool.length > 8 ? `<a class="btn btn-ink btn-block" style="margin-top:6px" href="${BASE}/shop/?q=${encodeURIComponent(val)}">مشاهده همه ${fa(pool.length)} نتیجه در فروشگاه ←</a>` : "");
  };
  const openSearch = (init = "") => {
    if (!smodal) return;
    closeAll();
    smodal.hidden = false;
    document.body.style.overflow = "hidden";
    if (init && smq) smq.value = init;
    renderSearch();
    setTimeout(() => smq?.focus(), 30);
  };
  if (smodal) {
    $(".smodal-x", smodal)?.addEventListener("click", closeSearch);
    smodal.addEventListener("click", (e) => {
      if (e.target === smodal) { closeSearch(); return; }
      const sq = e.target.closest("[data-sq]");
      if (sq && smq) {
        e.preventDefault();
        smq.value = sq.dataset.sq || "";
        renderSearch();
        smq.focus();
      }
    });
    $(".hdr-search-ico")?.addEventListener("click", (e) => { e.preventDefault(); openSearch(); });
    $(".hdr-search")?.addEventListener("click", (e) => { e.preventDefault(); openSearch($(".hdr-search input")?.value || ""); });
    $(".hdr-search input")?.addEventListener("focus", (e) => { const v = e.target.value; e.target.blur(); openSearch(v); });
    let sqt;
    smq?.addEventListener("input", () => { clearTimeout(sqt); sqt = setTimeout(renderSearch, 110); });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSearch();
      else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) { e.preventDefault(); openSearch(); }
    });
  }

  /* shop filters */
  const shop = $("#shop");
  if (shop) {
    const grid = $("#shop-grid"), cnt = $("#shop-count"), q = $("#q"), sort = $("#sort");
    const params = new URLSearchParams(location.search);
    const state = { cat: params.get("cat") || shop.dataset.cat || "all", sizes: new Set((params.get("size") || "").split(",").filter(Boolean)), q: params.get("q") || "", sort: params.get("sort") || "featured", stock: params.get("stock") === "1", disc: params.get("disc") === "1", vid: params.get("video") === "1" };
    q.value = state.q; sort.value = state.sort;
    const tbt = $(".tb-toggle");
    const sync = () => {
      $$("[data-cat-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.catF === state.cat));
      $$("[data-size-f]").forEach((b) => b.setAttribute("aria-pressed", state.sizes.has(b.dataset.sizeF)));
      $("#stock-f")?.setAttribute("aria-pressed", state.stock);
      $("#disc-f")?.setAttribute("aria-pressed", state.disc);
      $$("[data-vid-f]").forEach((b) => b.setAttribute("aria-pressed", state.vid));
      if (tbt) {
        const activeN = state.sizes.size + (state.stock ? 1 : 0) + (state.disc ? 1 : 0) + (state.vid ? 1 : 0) + (state.sort !== "featured" ? 1 : 0);
        tbt.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 14-14 4 4L7 21z"/><path d="m7 9 2 2M10 6l2 2M13 13l2 2M4 14l2 2"/></svg> سایز و فیلتر${activeN ? ` (${fa(activeN)})` : ""}`;
      }
    };
    const run = async (push = true) => {
      await catReady();
      let list = CAT.filter((p) => (state.cat === "all" || p.c === state.cat) && (!state.stock || p.st) && (!state.disc || (p.st && (p.dp || 0) > 0)) && (!state.vid || (p.st && p.vid)) && (!state.sizes.size || (p.s || []).some((s) => state.sizes.has(s))) && (!state.q || matchesQ(p, state.q)));
      if (state.sort === "low") list.sort((a, b) => a.p - b.p);
      else if (state.sort === "high") list.sort((a, b) => b.p - a.p);
      else if (state.sort === "new") list.sort((a, b) => (b.d || "").localeCompare(a.d || ""));
      else if (state.sort === "best") list.sort((a, b) => (b.sw || 0) - (a.sw || 0) || b.sales - a.sales);
      grid.innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1"><p>محصولی با این فیلترها پیدا نشد.</p><button class="btn btn-ghost" id="reset">پاک کردن فیلترها</button></div>`;
      cnt.textContent = `${fa(list.length)} محصول`;
      reveal(grid); hydrateImgs(grid); paintFavs(); sync();
      $("#reset")?.addEventListener("click", () => { state.cat = shop.dataset.cat || "all"; state.sizes.clear(); state.q = ""; q.value = ""; state.stock = false; state.disc = false; state.vid = false; run(); });
      if (push && !shop.dataset.cat) {
        const u = new URLSearchParams();
        if (state.cat !== "all") u.set("cat", state.cat);
        if (state.sizes.size) u.set("size", [...state.sizes].join(","));
        if (state.q) u.set("q", state.q);
        if (state.sort !== "featured") u.set("sort", state.sort);
        if (state.stock) u.set("stock", "1");
        if (state.disc) u.set("disc", "1");
        if (state.vid) u.set("video", "1");
        history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : ""));
      }
    };
    $$("[data-cat-f]").forEach((b) => b.addEventListener("click", () => { if (shop.dataset.cat) return (location.href = b.dataset.href); state.cat = b.dataset.catF; run(); }));
    $$("[data-size-f]").forEach((b) => b.addEventListener("click", () => { const s = b.dataset.sizeF; state.sizes.has(s) ? state.sizes.delete(s) : state.sizes.add(s); run(); }));
    $("#stock-f")?.addEventListener("click", () => { state.stock = !state.stock; run(); });
    $("#disc-f")?.addEventListener("click", () => { state.disc = !state.disc; run(); });
    $$("[data-vid-f]").forEach((b) => b.addEventListener("click", () => { state.vid = !state.vid; run(); }));
    $$("[data-vid-jump]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); state.vid = true; run(); shop.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    let qt; q.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => { state.q = q.value.trim(); run(); }, 160); });
    sort.addEventListener("change", () => { state.sort = sort.value; run(); });
    if (params.toString()) run(false); else sync();
    const tb = $(".toolbar");
    const openTb = (on) => { tb.classList.toggle("open", on); tbt.setAttribute("aria-expanded", on); };
    tbt?.addEventListener("click", () => openTb(!tb.classList.contains("open")));
    if (state.sizes.size || state.stock || state.disc || state.sort !== "featured") openTb(true);
  }

  /* live homepage collection tabs */
  const homeBest = $("#best");
  const hTabs = homeBest ? $$(".home-tabs button[data-htab]", homeBest) : [];
  if (homeBest && hTabs.length) {
    const hGrid = $(".grid", homeBest);
    const bestHtml = hGrid ? hGrid.innerHTML : "";
    const bestMore = $("#best-more", homeBest);
    const defMoreHref = bestMore?.getAttribute("href") || `${BASE}/shop/`;
    const defMoreTxt = bestMore?.textContent || "";
    const bigSet = new Set(["4XL", "5XL", "6XL"]);
    const tabMatch = {
      offers: (p) => (p.dp || 0) > 0,
      video: (p) => !!p.vid,
      tops: (p) => ["tshirt", "polo", "shirt"].includes(p.c),
      pants: (p) => ["pants", "shorts"].includes(p.c),
      sweat: (p) => p.c === "sweat",
      big: (p) => (p.s || []).some((s) => bigSet.has(s)),
      shoes: (p) => p.c === "shoes",
    };
    hTabs.forEach((btn) => btn.addEventListener("click", async () => {
      const k = btn.dataset.htab;
      hTabs.forEach((b) => b.setAttribute("aria-selected", b === btn));
      if (!hGrid) return;
      if (k === "best") {
        hGrid.innerHTML = bestHtml;
        if (bestMore) { bestMore.setAttribute("href", defMoreHref); bestMore.textContent = defMoreTxt; }
        reveal(hGrid); hydrateImgs(hGrid); paintFavs();
        return;
      }
      await catReady();
      const fn = tabMatch[k] || (() => true);
      const allMatches = CAT.filter((p) => p.st && fn(p));
      const list = [...allMatches].sort(k === "offers"
        ? (a, b) => (b.dp || 0) - (a.dp || 0) || (b.sw || 0) - (a.sw || 0) || (b.sales || 0) - (a.sales || 0)
        : k === "video"
          ? (a, b) => (b.sw || 0) - (a.sw || 0) || (b.dp || 0) - (a.dp || 0) || (b.sales || 0) - (a.sales || 0)
          : (a, b) => (b.sw || 0) - (a.sw || 0) || (b.sales || 0) - (a.sales || 0)).slice(0, 8);
      if (!list.length) return;
      if (bestMore) {
        if (k === "video") { bestMore.setAttribute("href", `${BASE}/shop/?video=1`); bestMore.textContent = `همه ویدیودارها (${fa(allMatches.length)})`; }
        else if (k === "offers") { bestMore.setAttribute("href", `${BASE}/offers/`); bestMore.textContent = `همه تخفیف‌دارها (${fa(allMatches.length)})`; }
        else { bestMore.setAttribute("href", defMoreHref); bestMore.textContent = defMoreTxt; }
      }
      hGrid.innerHTML = list.map(card).join("");
      reveal(hGrid); hydrateImgs(hGrid); paintFavs();
    }));
  }

  /* offers page filter tabs (/offers/) */
  const offersTabs = $("#offers-tabs"), offersGrid = $("#offers-grid");
  if (offersTabs && offersGrid) {
    const oBtns = $$("[data-of-tab]", offersTabs);
    const oCards = $$(".card", offersGrid);
    const oRows = $$("#offers-compare tbody tr[data-warm]");
    const matchOfferEl = (el, tab) => tab === "all"
      || (tab === "warm" && el.dataset.warm === "1")
      || (tab === "video" && el.dataset.vid === "1")
      || (tab === "big" && el.dataset.big === "1");
    const applyOffersTab = (tab) => {
      const valid = oBtns.some((b) => b.dataset.ofTab === tab) ? tab : "all";
      oBtns.forEach((b) => b.setAttribute("aria-selected", b.dataset.ofTab === valid));
      oCards.forEach((c) => { c.hidden = !matchOfferEl(c, valid); });
      oRows.forEach((r) => { r.hidden = !matchOfferEl(r, valid); });
      reveal(offersGrid); hydrateImgs(offersGrid);
    };
    oBtns.forEach((b) => b.addEventListener("click", () => applyOffersTab(b.dataset.ofTab)));
    $$("[data-of-jump]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      applyOffersTab(a.dataset.ofJump || "video");
      offersTabs.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    const initOfferTab = new URLSearchParams(location.search).get("tab");
    if (initOfferTab && oBtns.some((b) => b.dataset.ofTab === initOfferTab)) applyOffersTab(initOfferTab);
  }

  /* guide directory topic filter tabs (/guide/) */
  const guideTabs = $("#guide-tabs"), guideGrid = $("#guide-grid");
  if (guideTabs && guideGrid) {
    const gBtns = $$("[data-gtab]", guideTabs);
    const gCards = $$(".gcard[data-gtopics]", guideGrid);
    const gCnt = $("#guide-count");
    const topicNames = {
      all: "راهنمای تخصصی خرید و سایزگیری",
      size: "راهنمای انتخاب سایز و سایز بزرگ",
      gift: "راهنمای هدیه شب یلدا و روز پدر",
      fabric: "راهنمای شناخت پارچه و نگهداری",
      style: "راهنمای ست و استایل مردانه",
    };
    const applyGuideTab = (tab) => {
      const active = topicNames[tab] ? tab : "all";
      gBtns.forEach((b) => b.setAttribute("aria-selected", b.dataset.gtab === active));
      let shown = 0;
      gCards.forEach((c) => {
        const topics = (c.dataset.gtopics || "").split(" ").filter(Boolean);
        const show = active === "all" || topics.includes(active);
        c.hidden = !show;
        if (show) shown++;
      });
      if (gCnt) {
        gCnt.innerHTML = active === "all"
          ? `نمایش همه <b class="num">${fa(shown)}</b> ${topicNames.all}`
          : `نمایش <b class="num">${fa(shown)}</b> ${topicNames[active]}`;
      }
      hydrateImgs(guideGrid);
    };
    gBtns.forEach((b) => b.addEventListener("click", () => applyGuideTab(b.dataset.gtab)));
    const initTopic = new URLSearchParams(location.search).get("topic");
    if (initTopic && topicNames[initTopic]) applyGuideTab(initTopic);
  }

  /* quick real-booth video preview modal ([data-qv] on cards & /offers/ comparison table) */
  let vmodal = null;
  const closeVidModal = () => {
    if (!vmodal || vmodal.hidden) return;
    const v = $("video", vmodal);
    if (v) { v.pause(); v.querySelectorAll("source").forEach((s) => s.remove()); v.removeAttribute("src"); v.load(); }
    vmodal.hidden = true;
    document.body.style.overflow = "";
  };
  const ensureVidModal = () => {
    if (vmodal) return vmodal;
    vmodal = document.createElement("div");
    vmodal.id = "vid-modal";
    vmodal.className = "vmodal";
    vmodal.setAttribute("role", "dialog");
    vmodal.setAttribute("aria-modal", "true");
    vmodal.setAttribute("aria-label", "پیش‌نمایش ویدیوی واقعی محصول");
    vmodal.hidden = true;
    vmodal.innerHTML = `<div class="vmodal-c"><button type="button" class="ibtn vmodal-x" aria-label="بستن ویدیو">✕</button><div class="vmodal-media"></div><div class="vmodal-b"></div></div>`;
    document.body.append(vmodal);
    $(".vmodal-x", vmodal).addEventListener("click", closeVidModal);
    vmodal.addEventListener("click", (e) => { if (e.target === vmodal) closeVidModal(); });
    return vmodal;
  };
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeVidModal(); });
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-qv]");
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    const id = +btn.dataset.qv;
    await catReady();
    const p = CAT.find((x) => x.id === id);
    if (!p || !p.vurl) { if (p?.url) location.href = p.url; return; }
    const box = ensureVidModal();
    const media = $(".vmodal-media", box);
    const info = $(".vmodal-b", box);
    media.innerHTML = "";
    const v = document.createElement("video");
    v.className = "vmodal-v";
    v.controls = true;
    v.playsInline = true;
    v.autoplay = true;
    v.preload = "metadata";
    v.poster = p.real || p.img.replace(/-480\.webp$/, "-960.webp");
    const urls = [...new Set([p.vurl, p.vorig].filter(Boolean))];
    urls.forEach((u) => {
      const s1 = document.createElement("source"); s1.src = u; s1.type = "video/mp4"; v.append(s1);
      const s2 = document.createElement("source"); s2.src = u; v.append(s2);
    });
    let fb = null;
    v.querySelector("source:last-of-type")?.addEventListener("error", () => {
      if (fb) return;
      v.hidden = true;
      fb = document.createElement("div");
      fb.className = "gal-vid-fallback";
      fb.innerHTML = `<span>پخش مستقیم در این مرورگر پشتیبانی نشد.</span><a href="${escA(urls[0])}" target="_blank" rel="noopener">باز کردن فایل ویدیو</a>`;
      media.append(fb);
    });
    media.append(v);
    const szList = (p.s || []).map(fmtSize);
    const szTxt = szList.length > 1 ? `سایز ${szList[0]} تا ${szList[szList.length - 1]}` : szList.length === 1 ? `سایز ${szList[0]}` : "";
    info.innerHTML = `<span class="vmodal-k">ویدیوی واقعی حجره بازار تبریز${p.vdur ? ` · ${fa(p.vdur)} ثانیه` : ""}</span><h3 class="vmodal-t">${escA(p.t)}</h3>${szTxt ? `<div class="vmodal-sz">${escA(p.cn)} · ${escA(szTxt)}</div>` : ""}<div class="vmodal-pr"><b class="num">${fa(p.p)} تومان</b>${p.st && p.dp && p.op > p.p ? `<s class="old-price num">${fa(p.op)}</s><span class="disc-badge num">${fa(p.dp)}٪ تخفیف</span>` : ""}</div><a class="btn btn-accent btn-block" href="${escA(p.url)}">مشاهده جدول سایز و خرید ←</a>`;
    box.hidden = false;
    document.body.style.overflow = "hidden";
    v.play().catch(() => {});
  });

  /* product page */
  const pdp = $("#pdp");
  let lbImgs = [], lbI = 0;
  const lb = $(".lb");
  function openLb(i) { if (!lb) return; lbI = i; $("img", lb).src = lbImgs[i]; lb.classList.add("on"); document.body.style.overflow = "hidden"; }
  function closeLb() { if (lb?.classList.contains("on")) { lb.classList.remove("on"); document.body.style.overflow = ""; } }
  if (lb) {
    $(".lb-x", lb).addEventListener("click", closeLb);
    $(".lb-prev", lb).addEventListener("click", () => openLb((lbI - 1 + lbImgs.length) % lbImgs.length));
    $(".lb-next", lb).addEventListener("click", () => openLb((lbI + 1) % lbImgs.length));
    lb.addEventListener("click", (e) => e.target === lb && closeLb());
  }
  if (pdp) {
    const P = JSON.parse($("#pdp-data").textContent);
    const galMain = $(".gal-main");
    const main = $(".gal-main img");
    const thumbs = $$(".thumbs button");
    const thumbsImg = thumbs.filter((t) => t.dataset.full).map((t) => t.dataset.full);
    lbImgs = thumbsImg;
    const vidIdx = thumbs.findIndex((t) => t.dataset.video);
    let cur = 0, vidEl = null, fbEl = null;
    const ensureVideo = (btn) => {
      if (vidEl) return vidEl;
      const v = document.createElement("video");
      v.className = "gal-video";
      v.controls = true;
      v.playsInline = true;
      v.preload = "metadata";
      if (btn.dataset.poster) v.poster = btn.dataset.poster;
      const urls = [...new Set([btn.dataset.video, btn.dataset.videoOrig].filter(Boolean))];
      urls.forEach((u) => {
        const s1 = document.createElement("source");
        s1.src = u; s1.type = "video/mp4";
        v.append(s1);
        const s2 = document.createElement("source");
        s2.src = u;
        v.append(s2);
      });
      const lastSource = v.querySelector("source:last-of-type");
      lastSource?.addEventListener("error", () => {
        if (fbEl) return;
        v.hidden = true;
        fbEl = document.createElement("div");
        fbEl.className = "gal-vid-fallback";
        fbEl.innerHTML = `<span>پخش مستقیم در این مرورگر پشتیبانی نشد.</span><a href="${urls[0]}" target="_blank" rel="noopener">باز کردن فایل ویدیو</a>`;
        galMain.append(fbEl);
      });
      galMain.append(v);
      vidEl = v;
      return v;
    };
    const show = (i, autoplay = false) => {
      cur = i;
      thumbs.forEach((t, k) => t.setAttribute("aria-current", k === i));
      const gc = $("#gal-count");
      if (gc) gc.textContent = `${fa(i + 1)} / ${fa(thumbs.length)}`;
      const btn = thumbs[i];
      if (!btn) return;
      if (btn.dataset.video) {
        galMain.classList.add("is-video");
        const v = ensureVideo(btn);
        if (autoplay) v.play().catch(() => {});
        return;
      }
      if (vidEl && !vidEl.paused) vidEl.pause();
      galMain.classList.remove("is-video");
      main.classList.toggle("cover", !btn.dataset.real);
      const next = btn.dataset.full;
      if (!next || main.getAttribute("src") === next) { main.style.opacity = 1; return; }
      const pre = new Image();
      const swap = () => {
        if (cur !== i) return;
        main.removeAttribute("srcset"); main.removeAttribute("sizes");
        main.src = next;
        const tAlt = $("img", btn)?.alt;
        if (tAlt) main.alt = tAlt;
        main.style.opacity = 1;
      };
      pre.onload = pre.onerror = swap;
      pre.src = next;
      if (pre.complete) swap();
    };
    thumbs.forEach((t, i) => t.addEventListener("click", () => show(i, !!t.dataset.video)));
    $$("[data-open-video]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      if (vidIdx >= 0) {
        show(vidIdx, true);
        if (b.closest(".vid-note")) galMain.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }));
    galMain.addEventListener("click", (e) => {
      if (e.target.closest("video, [data-open-video], .gal-vid-fallback")) return;
      const full = thumbs[cur]?.dataset.full;
      if (!full) return;
      lbImgs = thumbsImg;
      const idx = thumbsImg.indexOf(full);
      openLb(idx >= 0 ? idx : 0);
    });
    let sx = null;
    galMain.addEventListener("touchstart", (e) => { sx = e.target.closest("video") ? null : e.touches[0].clientX; }, { passive: true });
    galMain.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show((cur + (dx > 0 ? 1 : -1) + thumbs.length) % thumbs.length); sx = null; }, { passive: true });

    const sel = { color: null, size: null };
    const V = P.variants;
    const avail = (c, s) => V.some((v) => (!c || v.color === c) && (!s || v.size === s) && v.stock > 0);
    const paint = () => {
      $$("[data-color]").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.color === sel.color); b.disabled = !avail(b.dataset.color, null); });
      $$("[data-size]").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.size === sel.size); b.disabled = !avail(sel.color, b.dataset.size); });
      $("#sel-color") && ($("#sel-color").textContent = sel.color || "انتخاب کنید");
      $("#sel-size") && ($("#sel-size").textContent = sel.size || "انتخاب کنید");
      $("#sel-color")?.closest(".opt").classList.toggle("ok", !!sel.color);
      $("#sel-size")?.closest(".opt").classList.toggle("ok", !!sel.size);
      $$("[data-msr]").forEach((r) => r.classList.toggle("on", r.dataset.msr === sel.size));
      const msrLive = $("#msr-live");
      if (msrLive) {
        const row = sel.size ? $(`tr[data-msr="${CSS.escape(sel.size)}"]`, pdp) : null;
        if (row) {
          const ths = $$(".msr thead th", pdp).slice(1).map((x) => x.textContent.trim());
          const tds = $$("td", row).map((x) => x.textContent.trim());
          const pairs = ths.map((k, idx) => (tds[idx] && tds[idx] !== "—" ? `${k} ${tds[idx]}` : null)).filter(Boolean);
          if (pairs.length) {
            const msrKind = row.closest(".msr")?.dataset.msrKind || "cm";
            const szLbl = fmtSize(sel.size);
            msrLive.innerHTML = msrKind === "fit"
              ? `راهنمای سایز <b dir="ltr">${szLbl}</b>: ${pairs.join(" · ")}`
              : `اندازه سایز <b dir="ltr">${szLbl}</b>: ${pairs.join(" · ")} سانتی‌متر`;
            msrLive.hidden = false;
          }
          else { msrLive.hidden = true; }
        } else { msrLive.hidden = true; }
      }
      const st = $("#stock");
      const match = V.filter((v) => (!sel.color || v.color === sel.color) && (!sel.size || v.size === sel.size));
      const n = match.reduce((a, v) => a + (v.stock || 0), 0);
      const prices = [...new Set(match.filter((v) => v.stock > 0 && v.price > 0).map((v) => v.price))];
      if (prices.length) {
        const price = Math.min(...prices), from = prices.length > 1;
        $("#product-price").textContent = fa(price);
        $("#price-from").hidden = !from;
        if ($("#mobile-price")) $("#mobile-price").textContent = `${from ? "از " : ""}${fa(price)} تومان`;
        if (P.oldPrice && P.oldPrice > price) {
          const pct = Math.round((1 - price / P.oldPrice) * 100);
          if ($("#product-disc")) { $("#product-disc").hidden = false; $("#product-disc").textContent = `${fa(pct)}٪ تخفیف`; }
          if ($("#product-old-price")) $("#product-old-price").hidden = false;
          if ($("#mobile-disc")) { $("#mobile-disc").hidden = false; $("#mobile-disc").textContent = `${fa(pct)}٪`; }
          if ($("#mobile-old-price")) $("#mobile-old-price").hidden = false;
        } else {
          if ($("#product-disc")) $("#product-disc").hidden = true;
          if ($("#product-old-price")) $("#product-old-price").hidden = true;
          if ($("#mobile-disc")) $("#mobile-disc").hidden = true;
          if ($("#mobile-old-price")) $("#mobile-old-price").hidden = true;
        }
      }
      if (st && (sel.color || sel.size)) { st.className = "stock" + (n === 0 ? " no" : n <= 2 ? " low" : ""); st.textContent = n === 0 ? "ناموجود" : n <= 2 ? `فقط ${fa(n)} عدد باقی‌مانده` : "موجود در انبار"; }
    };
    const showColor = (c) => { const i = c ? thumbs.findIndex((t) => t.dataset.tc === c) : 0; if (i >= 0 && i !== cur) show(i); };
    $$("[data-color]").forEach((b) => b.addEventListener("click", () => { sel.color = sel.color === b.dataset.color ? null : b.dataset.color; if (sel.size && !avail(sel.color, sel.size)) sel.size = null; paint(); showColor(sel.color); }));
    thumbs.forEach((t) => t.addEventListener("click", () => { const c = t.dataset.tc; if (c && c !== sel.color) { const btn = $$("[data-color]").find((b) => b.dataset.color === c); if (btn && !btn.disabled) { sel.color = c; if (sel.size && !avail(sel.color, sel.size)) sel.size = null; paint(); } } }));
    $$("[data-size]").forEach((b) => b.addEventListener("click", () => { sel.size = sel.size === b.dataset.size ? null : b.dataset.size; if (sel.size) $("details.msr", pdp)?.setAttribute("open", ""); paint(); }));
    const tc0 = thumbs[0]?.dataset.tc;
    if (tc0 && $$("[data-color]").some((b) => b.dataset.color === tc0) && avail(tc0, null)) sel.color = tc0;
    const only = $$("[data-size]").filter((b) => avail(sel.color, b.dataset.size));
    if (only.length === 1) sel.size = only[0].dataset.size;
    const mine = store.get("elm-size", null);
    const mineBtn = mine && $$("[data-size]").find((b) => b.dataset.size === mine.s);
    if (mineBtn) {
      mineBtn.classList.add("mine");
      const hint = document.createElement("p"); hint.className = "size-hint";
      hint.innerHTML = `سایزیاب برای شما <b>${mine.s}</b> پیشنهاد داده است${avail(sel.color, mine.s) ? "" : " (در این رنگ تمام شده)"}.`;
      mineBtn.closest(".opt").append(hint);
    }
    paint();
    if (matchMedia("(max-width:900px)").matches) $(".pbox details[open]")?.removeAttribute("open");
    const buy = (e) => {
      const needSize = $$("[data-size]").length > 0, needColor = $$("[data-color]").length > 1;
      if ((needSize && !sel.size) || (needColor && !sel.color)) {
        e.preventDefault();
        const miss = needColor && !sel.color ? "#sel-color" : "#sel-size";
        toast(miss === "#sel-size" ? "اول سایز را انتخاب کنید" : "اول رنگ را انتخاب کنید");
        const box = $(miss)?.closest(".opt");
        box?.scrollIntoView({ behavior: "smooth", block: "center" });
        box?.classList.remove("need"); void box?.offsetWidth; box?.classList.add("need");
        return;
      }
      store.set("elm-last-choice", { id: P.id, ...sel });
    };
    $$(".buy-go").forEach((a) => a.addEventListener("click", buy));
    $("#share")?.addEventListener("click", async () => {
      const data = { title: document.title, url: location.href };
      if (navigator.share) { try { await navigator.share(data); } catch {} }
      else { try { await navigator.clipboard.writeText(location.href); toast("لینک کپی شد"); } catch {} }
    });
    const mbar = $(".mbar"), buyBox = $(".buy");
    if (mbar && buyBox) {
      const syncMbar = () => mbar.classList.toggle("on", buyBox.getBoundingClientRect().bottom < 0);
      addEventListener("scroll", syncMbar, { passive: true });
      syncMbar();
    }
    const rv = store.get("elm-recent", []).filter((x) => x !== P.id);
    store.set("elm-recent", [P.id, ...rv].slice(0, 12));
    const box = $("#recent");
    if (box && rv.length) catReady().then(() => { const items = rv.map((id) => CAT.find((p) => p.id === id)).filter(Boolean).slice(0, 4); if (items.length) { box.hidden = false; $(".grid", box).innerHTML = items.map(card).join(""); reveal(box); paintFavs(); } });
  }

  /* size finder */
  const TALL_META = {
    70295080: "قد ۱۰۷ تا ۱۱۵ · خشتک‌دار",
    70301643: "قد ۱۰۵ تا ۱۱۰ · کتان راسته",
    44438413: "قد ۱۰۵ تا ۱۱۵ · ۳ جیب زیپ‌دار",
    68950017: "قد ۸۰ تا ۸۵ · دورس لاکرا",
  };
  const THERMAL_META = {
    70923642: "زیرشلواری کرکی · قد ۱۱۰",
    70925545: "پشمی نخی گرم · قد ۱۰۵",
    69808106: "داخل کرکی فوتر · قد ۱۰۸",
  };
  $$(".sizer").forEach((root) => {
    const h = $("[name=h]", root), w = $("[name=w]", root), out = $(".sizer-out", root), picksBox = $(".sizer-picks", root);
    let fit = "regular", calcSeq = 0;
    $$(".seg button", root).forEach((b) => b.addEventListener("click", () => { fit = b.dataset.fit; $$(".seg button", root).forEach((x) => x.setAttribute("aria-pressed", x === b)); calc(); }));
    const SZ = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
    const renderPickItem = (p, note) => `<a class="sizer-pick" href="${p.url}"><img src="${p.img}" width="40" height="50" alt="${escA(p.t)}" loading="lazy"><div class="sizer-pick-in"><b>${escA(p.t)}</b><small>${escA(note)}</small></div><span class="sizer-pick-pr num">${fa(p.p)} تومان</span></a>`;
    function calc() {
      const H = +String(h.value).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)), W = +String(w.value).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      if (!H || !W || H < 140 || W < 40) {
        out.innerHTML = `<b>—</b><span>قد و وزن را وارد کنید تا سایز مناسب شما را پیشنهاد بدهیم.</span>`;
        if (picksBox) { picksBox.hidden = true; picksBox.innerHTML = ""; }
        return;
      }
      let i = W < 58 ? 0 : W < 66 ? 1 : W < 75 ? 2 : W < 85 ? 3 : W < 95 ? 4 : W < 105 ? 5 : W < 118 ? 6 : W < 132 ? 7 : 8;
      if (H >= 188 && i < 8) i++;
      if (H < 165 && W < 95 && i > 0) i--;
      if (fit === "loose" && i < 8) i++;
      if (fit === "slim" && i > 0) i--;
      const s = SZ[i];
      const tallNote = H >= 186 ? `<small class="sizer-tall-note">قد بلند (${fa(H)} سانت): مدل‌های شلوار قد ۱۰۷ تا ۱۱۵ و بالاتنه قدبلند پیشنهاد شدند.</small>` : "";
      out.innerHTML = `<b>${s}</b><span>سایز پیشنهادی برای قد ${fa(H)} و وزن ${fa(W)} کیلو. ${i >= 5 ? "مناسب قواره درشت" : ""}${tallNote}<br><a class="sizer-go" href="${BASE}/shop/?size=${encodeURIComponent(s)}&stock=1">مشاهده مدل‌های سایز ${s} ←</a></span>`;
      store.set("elm-size", { H, W, fit, s });
      if (picksBox) {
        const isSizeGuide = location.pathname.includes("/size-guide/");
        if (H < 186 && !isSizeGuide) {
          picksBox.hidden = true;
          picksBox.innerHTML = "";
        } else {
          const seq = ++calcSeq;
          const nearSet = new Set([s, SZ[i - 1], SZ[i + 1]].filter(Boolean));
          catReady().then(() => {
            if (seq !== calcSeq || !picksBox) return;
            const tallIds = [70295080, 70301643, 44438413, 68950017];
            const thermalOrder = W >= 95 ? [70923642, 70925545, 69808106] : [69808106, 70923642, 70925545];
            const findLive = (id) => CAT.find((x) => x.id === id && x.st);
            if (H >= 186) {
              const tallPicks = tallIds
                .map(findLive)
                .filter(Boolean)
                .sort((a, b) => ((b.s || []).includes(s) - (a.s || []).includes(s)) || ((b.s || []).some((z) => nearSet.has(z)) - (a.s || []).some((z) => nearSet.has(z))))
                .slice(0, 2);
              const thermalPick = [70923642, 70925545, 69808106].map(findLive).find(Boolean);
              const cards = [
                ...tallPicks.map((p) => renderPickItem(p, TALL_META[p.id])),
                ...(thermalPick ? [renderPickItem(thermalPick, THERMAL_META[thermalPick.id])] : []),
              ];
              if (!cards.length) { picksBox.hidden = true; picksBox.innerHTML = ""; return; }
              picksBox.innerHTML = `<div class="sizer-picks-hd">پیشنهاد هوشمند قد بلند (${fa(H)} سانت) و زیرشلواری گرم دی‌ماه</div><div class="sizer-pick-list">${cards.join("")}</div><div class="sizer-picks-ft"><a class="link" href="${BASE}/guide/tall-men-long-pants-size-guide/">راهنمای شلوار قدبلند ←</a><a class="link" href="${BASE}/c/pants/thermal/">شلوار گرم و زیرشلواری کرکی ←</a></div>`;
              picksBox.hidden = false;
            } else {
              const thermalPick = thermalOrder.map(findLive).find(Boolean);
              if (!thermalPick) { picksBox.hidden = true; picksBox.innerHTML = ""; return; }
              picksBox.innerHTML = `<div class="sizer-picks-hd">پیشنهاد لایه زیرین گرم دی‌ماه (تک‌سایز کمرکشی)</div><div class="sizer-pick-list">${renderPickItem(thermalPick, THERMAL_META[thermalPick.id])}</div><div class="sizer-picks-ft"><a class="link" href="${BASE}/c/pants/thermal/">همه مدل‌های گرم و زیرشلواری کرکی ←</a></div>`;
              picksBox.hidden = false;
            }
          });
        }
      }
    }
    [h, w].forEach((el) => el.addEventListener("input", calc));
    $$("[data-preset-h]", root).forEach((btn) => btn.addEventListener("click", () => {
      h.value = btn.dataset.presetH;
      w.value = btn.dataset.presetW;
      $$("[data-preset-h]", root).forEach((x) => x.classList.toggle("active", x === btn));
      calc();
    }));
    const prev = store.get("elm-size", null);
    if (prev) { h.value = prev.H; w.value = prev.W; }
    calc();
  });

  /* viral 10-second gift & outfit recommender (#gift-finder on /size-guide/) */
  const gf = $("#gift-finder");
  if (gf) {
    const gfResults = $("#gf-results", gf), gfSizeLbl = $("#gf-size-lbl", gf), gfShoeRow = $("#gf-shoe-row", gf);
    const gfTg = $("#gf-tg", gf), gfWa = $("#gf-wa", gf), gfCopy = $("#gf-copy", gf);
    const szOrder = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
    const knitMap = { S: "65", M: "65", L: "65", XL: "70", "2XL": "75" };
    const catLabels = {
      all: "همه دسته‌های کادویی",
      sweat: "هودی، دورس و بافت زمستانی",
      pants: "شلوار مردانه",
      homewear: "شلوار راحتی خانگی و کمرکش",
      tops: "تیشرت و پولوشرت",
      shoes: "کفش اسپرت دوردوخت (۴۱ تا ۴۵)",
    };
    let gfBudget = "all", gfCat = "all", gfShoe = "auto", gfLastText = "";
    const curSuggSize = () => (store.get("elm-size", null)?.s) || "XL";
    const numVal = (raw) => +String(raw || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[^\d]/g, "");
    const matchCat = (p) => {
      if (gfCat === "all") return true;
      if (gfCat === "tops") return ["tshirt", "polo", "shirt"].includes(p.c);
      if (gfCat === "homewear") return p.c === "pants" && (p.hw || /پیژامه|راحتی|کرکی|کمرکش|بنددار/.test(`${p.t} ${p.k || ""}`));
      return p.c === gfCat;
    };
    const matchBudget = (p) => gfBudget === "all" ? true : gfBudget === "disc" ? (p.dp > 0) : p.p <= +gfBudget;
    const renderGiftFinder = async () => {
      await catReady();
      if (gfShoeRow) gfShoeRow.hidden = gfCat !== "shoes";
      const s = curSuggSize();
      const idx = Math.max(0, szOrder.indexOf(s));
      const nearSizes = [szOrder[idx], szOrder[idx + 1], szOrder[idx - 1]].filter(Boolean);
      const saved = store.get("elm-size", null);
      const H = numVal($("#sz-h")?.value) || (saved && saved.H) || 176;
      const W = numVal($("#sz-w")?.value) || (saved && saved.W) || 0;
      const targetShoe = gfShoe !== "auto" ? gfShoe : (H < 171 ? "41" : H < 176 ? "42" : H < 182 ? "43" : H < 187 ? "44" : "45");
      const allLive = CAT.filter((p) => p.st && p.c !== "kids" && matchCat(p) && matchBudget(p));
      const TALL_IDS = new Set([70295080, 70301643, 44438413, 68950017, 70923642]);
      const matchLevel = (p) => {
        const zs = p.s || [];
        if (p.c === "shoes") {
          if (zs.includes(targetShoe)) return { tier: 2, badge: `سایز ${fmtSize(targetShoe)}` };
          const nearShoe = zs.find((z) => Math.abs(+z - +targetShoe) <= 1);
          return nearShoe ? { tier: 1, badge: `سایز ${fmtSize(nearShoe)}` } : { tier: 0, badge: "" };
        }
        if (p.c === "pants" && !zs.length) {
          if (H >= 186 && p.id === 70923642 && ["L", "XL", "2XL", "3XL", "4XL", "5XL"].includes(s)) return { tier: 2, badge: "قد ۱۱۰ کرکی" };
          return ["L", "XL", "2XL"].includes(s) ? { tier: 2, badge: "فری‌سایز" } : { tier: 0, badge: "" };
        }
        if (p.c === "sweat" && zs.length && zs.every((z) => /^\d+$/.test(z))) {
          const wantLen = knitMap[s];
          if (wantLen && zs.includes(wantLen)) return { tier: 2, badge: `قد ${fmtSize(wantLen)}` };
          const nearLen = wantLen ? zs.find((z) => Math.abs(+z - +wantLen) <= 5) : null;
          return nearLen ? { tier: 1, badge: `قد ${fmtSize(nearLen)}` } : { tier: 0, badge: "" };
        }
        if (zs.includes(s)) return { tier: 2, badge: s };
        const nearSz = zs.find((z) => nearSizes.includes(z));
        return nearSz ? { tier: 1, badge: nearSz } : { tier: 0, badge: "" };
      };
      const ranked = allLive
        .map((p) => ({ p, m: matchLevel(p) }))
        .filter((x) => x.m.tier > 0)
        .sort((a, b) => (b.m.tier - a.m.tier) || (H >= 186 ? (TALL_IDS.has(b.p.id) - TALL_IDS.has(a.p.id)) : 0) || ((b.p.sw || 0) - (a.p.sw || 0)) || (b.p.dp - a.p.dp) || ((b.p.sales || 0) - (a.p.sales || 0)) || (a.p.p - b.p.p))
        .slice(0, 3);
      const origin = location.origin.startsWith("http") ? location.origin : "https://ellmarrt.ir";
      const shareUrl = `${origin}${BASE}/size-guide/#gift-finder`;
      if (gfSizeLbl) {
        gfSizeLbl.textContent = gfCat === "shoes" ? `پیشنهاد کفش سایز ${fmtSize(targetShoe)}` : `پیشنهاد برای سایز ${s}`;
      }
      if (!ranked.length) {
        gfResults.innerHTML = `<p class="gf-empty">مدل موجودی دقیقاً با این فیلتر پیدا نشد؛ سقف بودجه یا دسته لباس را تغییر بدهید.</p>`;
        gfLastText = "";
        if (gfTg) gfTg.href = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`;
        if (gfWa) gfWa.href = `https://wa.me/?text=${encodeURIComponent(shareUrl)}`;
        return;
      }
      gfResults.innerHTML = ranked.map(({ p, m }) => {
        const badgeDir = /[\u0600-\u06FF]/.test(m.badge) ? "" : ' dir="ltr"';
        return `<a class="gf-card" href="${p.url}"><img src="${p.img}" width="72" height="90" alt="${escA(p.t)}" loading="lazy"><div class="gf-in"><b>${p.t}</b><div class="gf-meta"><span>${p.cn}</span>${m.badge ? `<span class="sz"${badgeDir}>${m.badge}</span>` : ""}</div><div class="gf-pr"><strong class="num">${fa(p.p)} تومان</strong>${p.dp ? `<span class="disc-badge num">${fa(p.dp)}٪ تخفیف</span>` : ""}</div></div></a>`;
      }).join("");
      const hwInfo = H ? `قد ${fa(H)} سانت${W ? ` · وزن ${fa(W)} کیلو` : ""}` : "";
      const headSize = gfCat === "shoes"
        ? `کفش سایز ${fmtSize(targetShoe)}${hwInfo ? ` (${hwInfo})` : ""}`
        : `سایز ${s}${hwInfo ? ` (${hwInfo})` : ""}`;
      const lines = ranked.map(({ p, m }, k) => {
        const save = p.dp && p.op > p.p ? p.op - p.p : 0;
        const discPart = p.dp ? ` (${fa(p.dp)}٪ تخفیف${save ? ` — ${fa(save)} تومان سود` : ""})` : "";
        return `${fa(k + 1)}) ${p.t}${m.badge ? ` [${m.badge}]` : ""} — ${fa(p.p)} تومان${discPart}\n${origin}${p.url.replace(BASE, "")}`;
      }).join("\n");
      gfLastText = `🎁 پیشنهاد کادوی شب یلدا و روز پدر (۲ دی ۱۴۰۵) از المارت\nدسته: ${catLabels[gfCat] || "پوشاک مردانه"} | مناسب ${headSize}\n\n${lines}\n\nارسال روز اول کاری از بازار سرپوشیده تبریز و پیک فوری تبریز\nسایزیاب آنلاین: ${shareUrl}`;
      if (gfTg) gfTg.href = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(gfLastText)}`;
      if (gfWa) gfWa.href = `https://wa.me/?text=${encodeURIComponent(gfLastText)}`;
    };
    $$("[data-gf-h]", gf).forEach((b) => b.addEventListener("click", () => {
      const hIn = $("#sz-h"), wIn = $("#sz-w");
      if (hIn && wIn) { hIn.value = b.dataset.gfH; wIn.value = b.dataset.gfW; hIn.dispatchEvent(new Event("input")); }
      $$("[data-gf-h]", gf).forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderGiftFinder();
    }));
    $$("[data-gf-b]", gf).forEach((b) => b.addEventListener("click", () => {
      gfBudget = b.dataset.gfB;
      $$("[data-gf-b]", gf).forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderGiftFinder();
    }));
    $$("[data-gf-c]", gf).forEach((b) => b.addEventListener("click", () => {
      gfCat = b.dataset.gfC;
      $$("[data-gf-c]", gf).forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderGiftFinder();
    }));
    $$("[data-gf-shoe]", gf).forEach((b) => b.addEventListener("click", () => {
      gfShoe = b.dataset.gfShoe;
      $$("[data-gf-shoe]", gf).forEach((x) => x.setAttribute("aria-pressed", x === b));
      renderGiftFinder();
    }));
    $("#sz-h")?.addEventListener("input", renderGiftFinder);
    $("#sz-w")?.addEventListener("input", renderGiftFinder);
    $$(".sizer .seg button, .sizer [data-preset-h]").forEach((b) => b.addEventListener("click", () => setTimeout(renderGiftFinder, 0)));
    gfCopy?.addEventListener("click", () => {
      if (!gfLastText) return;
      navigator.clipboard?.writeText(gfLastText).then(() => toast("پیشنهاد کپی شد — آماده ارسال در روبیکا و تلگرام")).catch(() => {});
    });
    renderGiftFinder();
  }

  /* live sync chip & real photos lightbox */
  $$(".live[data-synced]").forEach((el) => {
    const t = Date.parse(el.dataset.synced);
    if (!t) return;
    const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
    const txt = mins < 2 ? "موجودی همین الان از باسلام به‌روز شد"
      : mins < 60 ? `موجودی ${fa(mins)} دقیقه پیش از باسلام به‌روز شد`
      : mins < 1440 ? `موجودی ${fa(Math.round(mins / 60))} ساعت پیش از باسلام به‌روز شد`
      : `موجودی از باسلام · ${new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(t)}`;
    const sp = $("span", el);
    if (sp) sp.textContent = txt;
  });
  const reals = $$(".real-i img").map((i) => i.src);
  $$(".real-i").forEach((b) => b.addEventListener("click", () => { lbImgs = reals; openLb(+b.dataset.real); }));

  /* direct order with site tracking code (EL-XXXX) */
  const modal = $("#order-modal");
  const dob = $("#direct-order");
  if (modal && dob && pdp) {
    const P = JSON.parse($("#pdp-data").textContent);
    const title = $(".pinfo h1").textContent.trim();
    const close = () => { modal.classList.remove("on"); document.body.style.overflow = ""; };
    $(".modal-x", modal).addEventListener("click", close);
    modal.addEventListener("click", (e) => e.target === modal && close());
    addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("on")) close(); });
    let lastOrderBody = "", lastOrderCode = "";
    $("#om-copy", modal)?.addEventListener("click", () => {
      if (!lastOrderBody) return;
      navigator.clipboard?.writeText(lastOrderBody).then(() => toast(`متن سفارش با کد ${lastOrderCode} کپی شد — آماده ارسال در پیامک و روبیکا`)).catch(() => {});
    });
    $("#om-rubika", modal)?.addEventListener("click", () => {
      if (!lastOrderBody) return;
      navigator.clipboard?.writeText(lastOrderBody).then(() => toast(`متن سفارش با کد ${lastOrderCode} کپی شد؛ در روبیکا پیست کنید`)).catch(() => {});
    });
    const openDirectOrder = () => {
      const liveVars = (P.variants || []).filter((v) => (v.stock || 0) > 0);
      const singleColor = (() => {
        const cs = [...new Set(liveVars.map((v) => v.color).filter(Boolean))];
        return cs.length === 1 ? cs[0] : "";
      })();
      const hasColorBtns = $$("[data-color]", pdp).length > 0;
      const hasSizeBtns = $$("[data-size]", pdp).length > 0;
      const color = hasColorBtns ? ($("[data-color][aria-pressed=true]", pdp)?.dataset.color || null) : singleColor;
      const size = hasSizeBtns ? ($("[data-size][aria-pressed=true]", pdp)?.dataset.size || null) : "";
      if (size === null) { toast("اول سایز را انتخاب کنید"); $("#sel-size")?.closest(".opt")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      if (color === null) { toast("اول رنگ را انتخاب کنید"); $("#sel-color")?.closest(".opt")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      const matched = liveVars.filter((v) => (!color || v.color === color) && (!size || v.size === size) && v.price > 0);
      const finalPrice = matched.length ? Math.min(...matched.map((v) => v.price)) : (P.price || 0);
      const oldPrice = P.oldPrice && P.oldPrice > finalPrice ? P.oldPrice : 0;
      const discPct = oldPrice ? Math.round((1 - finalPrice / oldPrice) * 100) : 0;
      const saveAmt = oldPrice ? oldPrice - finalPrice : 0;
      const code = "EL-" + (Date.now() % 1679616).toString(36).toUpperCase().padStart(4, "0");
      const log = store.get("elm-orders", []); log.unshift({ code, id: P.id, size, color, price: finalPrice, t: Date.now() }); store.set("elm-orders", log.slice(0, 20));
      $("#om-code").textContent = code;
      $(".om-p", modal).textContent = title;
      const omMeta = $("#om-meta", modal);
      if (omMeta) {
        const chips = [
          color ? `<span class="om-chip">رنگ: <b>${escA(color)}</b></span>` : "",
          size ? `<span class="om-chip">سایز: <b dir="ltr">${escA(fmtSize(size))}</b></span>` : "",
        ].filter(Boolean).join("");
        const priceHtml = finalPrice > 0
          ? `<div class="om-price"><span>مبلغ نهایی:</span><strong class="num">${fa(finalPrice)} تومان</strong>${discPct ? `<s class="old-price num">${fa(oldPrice)}</s><span class="disc-badge num">${fa(discPct)}٪ تخفیف (${fa(saveAmt)} تومان سود)</span>` : ""}</div>`
          : "";
        omMeta.innerHTML = `${chips ? `<div class="om-chips">${chips}</div>` : ""}${priceHtml}`;
        omMeta.hidden = !(chips || priceHtml);
      }
      const priceLine = finalPrice > 0
        ? `\nمبلغ نهایی: ${fa(finalPrice)} تومان${discPct ? ` (با ${fa(discPct)}٪ تخفیف از ${fa(oldPrice)} تومان)` : ""}`
        : "";
      lastOrderCode = code;
      lastOrderBody = `سلام، سفارش از سایت المارت\nکد پیگیری: ${code}\nمحصول: ${title} (کد ${P.id})${size ? "\nسایز: " + fmtSize(size) : ""}${color ? "\nرنگ: " + color : ""}${priceLine}\nلینک: ${location.href.split("?")[0]}`;
      const copyBtn = $("#om-copy", modal);
      if (copyBtn) copyBtn.textContent = `کپی متن آماده سفارش با کد ${code} (پیامک و روبیکا)`;
      const phone = (window.__STORE__ || {}).phones?.[0] || "";
      const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
      $("#om-sms").href = `sms:${phone}${sep}body=${encodeURIComponent(lastOrderBody)}`;
      modal.classList.add("on"); document.body.style.overflow = "hidden";
      navigator.clipboard?.writeText(lastOrderBody).catch(() => {});
    };
    $$("[data-direct-order]").forEach((b) => b.addEventListener("click", openDirectOrder));
  }

  /* night mode toggle */
  const tBtns = $$("[data-theme-toggle]");
  if (tBtns.length) {
    const isNight = () => document.documentElement.getAttribute("data-theme") === "shab";
    const mark = () => tBtns.forEach((b) => { b.setAttribute("aria-pressed", isNight()); b.setAttribute("aria-label", isNight() ? "حالت روز" : "حالت شب"); const s = $("span", b); if (s) s.textContent = isNight() ? "حالت روز" : "حالت شب"; });
    mark();
    tBtns.forEach((b) => b.addEventListener("click", () => {
      const night = !isNight();
      night ? document.documentElement.setAttribute("data-theme", "shab") : document.documentElement.removeAttribute("data-theme");
      try { night ? localStorage.setItem("elm-theme", "shab") : localStorage.removeItem("elm-theme"); } catch {}
      mark(); toast(night ? "حالت شب فعال شد" : "حالت روز فعال شد");
    }));
  }

  /* copy promo code, favorite list & quick-copy templates (Offers / Wholesale / Rubika) */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]");
    if (b) { navigator.clipboard?.writeText(b.dataset.copy).then(() => toast("کد تخفیف کپی شد")).catch(() => toast(b.dataset.copy)); return; }
    const fc = e.target.closest("[data-fav-copy]");
    if (fc && favShareText) {
      navigator.clipboard?.writeText(favShareText).then(() => toast("فهرست علاقه‌مندی‌ها کپی شد — آماده ارسال در روبیکا و تلگرام")).catch(() => {});
      return;
    }
    const ct = e.target.closest("[data-copy-tpl]");
    if (ct) {
      const tpl = document.getElementById(ct.dataset.copyTpl);
      const txt = tpl ? (tpl.content ? tpl.content.textContent : tpl.textContent).trim() : "";
      if (txt) navigator.clipboard?.writeText(txt).then(() => toast("لیست قیمت و موجودی کپی شد — آماده ارسال در روبیکا و تلگرام")).catch(() => {});
    }
  });
})();
