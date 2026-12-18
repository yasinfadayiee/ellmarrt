// Multi-channel editorial broadcaster for ELLMARRT (Telegram, Bale, Rubika).
// Reads channel tokens from environment variables or ~/.gemini/config/ellmarrt-channels.env.
// NEVER commit credentials into the repository.
//
// Usage:
//   node scripts/channel-broadcast.js --dry-run --welcome --limit 4
//   node scripts/channel-broadcast.js --welcome
//   node scripts/channel-broadcast.js --ids 70914889,70908714,70923642,70925545
//   node scripts/channel-broadcast.js --limit 2 --platform all
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const https = require("node:https");
const sharp = require("sharp");
const { load } = require("./catalog");

const ROOT = path.join(__dirname, "..");
const STATE_FILE = path.join(ROOT, "data", "channel-posted.json");
const SITE_URL = "https://ellmarrt.ir";
const ENV_FALLBACK = path.join(os.homedir(), ".gemini", "config", "ellmarrt-channels.env");

function loadExternalEnv() {
  if (!fs.existsSync(ENV_FALLBACK)) return;
  const lines = fs.readFileSync(ENV_FALLBACK, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    if (key && !process.env[key]) process.env[key] = val;
  }
}

function parseArgs(argv) {
  const args = {
    dryRun: false,
    welcome: false,
    ids: [],
    limit: 0,
    platform: "all",
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--welcome") args.welcome = true;
    else if (a === "--ids" && argv[i + 1]) {
      args.ids = argv[++i]
        .split(",")
        .map((x) => Number(x.trim()))
        .filter((x) => Number.isFinite(x) && x > 0);
    } else if (a === "--limit" && argv[i + 1]) {
      args.limit = Math.max(0, Number(argv[++i]) || 0);
    } else if (a === "--platform" && argv[i + 1]) {
      args.platform = String(argv[++i]).toLowerCase();
    }
  }
  return args;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fa = (n) => Number(n).toLocaleString("fa-IR");
const escHtml = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const shortTitle = (p) => String(p.title || "").split(" | ")[0].trim();
const mainBase = (p) => (p.mainColor != null ? `${p.id}-k${p.mainColor}` : `${p.id}`);

function liveSizes(p) {
  if (!p.inStock) return p.sizes || [];
  const ok = new Set((p.variants || []).filter((v) => v.stock > 0).map((v) => v.size));
  return (p.sizes || []).filter((z) => ok.has(z));
}

function discountPct(p) {
  if (!p || !p.inStock || !p.oldPrice || p.oldPrice <= p.price) return 0;
  return Math.round((1 - p.price / p.oldPrice) * 100);
}

function maxLetterOf(products) {
  const ORDER = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
  return (
    products
      .filter((p) => p.inStock)
      .flatMap((p) => (p.variants || []).filter((v) => v.stock > 0).map((v) => v.size))
      .filter((s) => ORDER.includes(s))
      .sort((a, b) => ORDER.indexOf(b) - ORDER.indexOf(a))[0] || "6XL"
  );
}

function httpsJson(urlStr, method = "POST", bodyObj = null, timeoutMs = 20000) {
  return new Promise((resolve) => {
    const u = new URL(urlStr);
    const data = bodyObj == null ? null : JSON.stringify(bodyObj);
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method,
        family: 4,
        timeout: timeoutMs,
        headers: data
          ? {
              "Content-Type": "application/json",
              "Content-Length": Buffer.byteLength(data),
            }
          : {},
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          try {
            resolve({ status: res.statusCode, data: JSON.parse(text) });
          } catch {
            resolve({ status: res.statusCode, raw: text.slice(0, 500) });
          }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy();
      resolve({ status: 0, error: "TIMEOUT" });
    });
    req.on("error", (err) => resolve({ status: 0, error: err.message }));
    if (data) req.write(data);
    req.end();
  });
}

function httpsMultipart(urlStr, fields = {}, files = {}, timeoutMs = 30000) {
  return new Promise((resolve) => {
    const u = new URL(urlStr);
    const boundary = "----EllmarrtCast" + Math.random().toString(16).slice(2);
    const parts = [];
    for (const [k, v] of Object.entries(fields)) {
      if (v === undefined || v === null) continue;
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`,
          "utf8"
        )
      );
    }
    for (const [field, f] of Object.entries(files)) {
      const buf = f.buffer || fs.readFileSync(f.path);
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="${f.filename}"\r\nContent-Type: ${f.contentType}\r\n\r\n`,
          "utf8"
        )
      );
      parts.push(buf);
      parts.push(Buffer.from("\r\n", "utf8"));
    }
    parts.push(Buffer.from(`--${boundary}--\r\n`, "utf8"));
    const body = Buffer.concat(parts);

    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method: "POST",
        family: 4,
        timeout: timeoutMs,
        headers: {
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          "Content-Length": body.length,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          try {
            resolve({ status: res.statusCode, data: JSON.parse(text) });
          } catch {
            resolve({ status: res.statusCode, raw: text.slice(0, 500) });
          }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy();
      resolve({ status: 0, error: "TIMEOUT" });
    });
    req.on("error", (err) => resolve({ status: 0, error: err.message }));
    req.write(body);
    req.end();
  });
}

function readState() {
  if (!fs.existsSync(STATE_FILE)) {
    return { updatedAt: null, welcome: {}, products: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    return {
      updatedAt: parsed.updatedAt || null,
      welcome: parsed.welcome || {},
      products: parsed.products || {},
    };
  } catch {
    return { updatedAt: null, welcome: {}, products: {} };
  }
}

function saveState(state) {
  state.updatedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n", "utf8");
}

function buildWelcomePayload(products, maxLetter) {
  const inStockCount = products.filter((p) => p.inStock).length;
  const htmlCaption = [
    "🧥 <b>به کانال رسمی پوشاک مردانه المارت خوش آمدید</b>",
    "",
    "۶۰ سال تجربه تولید و عرضه مستقیم از <b>بازار سرپوشیده تبریز</b> (راسته بازار، روبروی بانک سپه).",
    `✅ بیش از ${fa(inStockCount)} مدل آماده ارسال: تیشرت، پولوشرت، هودی، دورس، شلوار اسلش و کتان`,
    `📏 سایزبندی واقعی از L تا <b>${maxLetter}</b> همراه با سایزیاب ۱۰ ثانیه‌ای در سایت`,
    "🚚 ارسال روز اول کاری به سراسر ایران + پیک فوری داخل تبریز",
    "🛡 خرید آنلاین امن با ضمانت باسلام و اینماد (کد ۲۵۳۹۴۵۷۵)",
    "",
    `🌐 سایت و سایزیاب: ${SITE_URL}/size-guide/`,
    "💬 سفارش مستقیم در روبیکا: @aliegbal",
    "📞 تماس و مشاوره: ۰۹۲۲۸۱۶۷۲۶۸ | ۰۹۹۳۵۲۹۱۹۴۲",
  ].join("\n");

  const plainCaption = [
    "🧥 به کانال رسمی پوشاک مردانه المارت خوش آمدید",
    "",
    "۶۰ سال تجربه تولید و عرضه مستقیم از بازار سرپوشیده تبریز (راسته بازار، روبروی بانک سپه).",
    `✅ ${fa(inStockCount)} مدل آماده ارسال: تیشرت، پولوشرت، هودی، دورس و شلوار اسلش و کتان`,
    `📏 سایزبندی واقعی از L تا ${maxLetter} همراه با سایزیاب ۱۰ ثانیه‌ای در سایت`,
    "🚚 ارسال روز اول کاری به سراسر ایران + پیک فوری داخل تبریز",
    "🛡 خرید آنلاین امن با ضمانت باسلام و اینماد",
    "",
    `🌐 سایت و سایزیاب ۱۰ ثانیه‌ای:\n${SITE_URL}/size-guide/`,
    `🛒 غرفه رسمی در باسلام:\nhttps://basalam.com/piraysh`,
    "💬 سفارش مستقیم: @aliegbal",
    "📞 تماس: ۰۹۲۲۸۱۶۷۲۶۸ | ۰۹۹۳۵۲۹۱۹۴۲",
  ].join("\n");

  return {
    photoPath: path.join(ROOT, "assets", "img", "hero-campaign-1600.webp"),
    htmlCaption,
    plainCaption,
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "🛍 مشاهده کلکسیون در سایت", url: `${SITE_URL}/shop/` },
          { text: "📏 سایزیاب ۱۰ ثانیه‌ای", url: `${SITE_URL}/size-guide/` },
        ],
        [{ text: "🛒 خرید امن از غرفه باسلام", url: "https://basalam.com/piraysh" }],
      ],
    },
  };
}

function buildProductPayload(p, CATEGORIES) {
  const title = shortTitle(p);
  const catName = (CATEGORIES[p.cat] && CATEGORIES[p.cat].name) || "پوشاک مردانه";
  const sizes = liveSizes(p);
  const attrSize = ((p.attrs || []).find(([k]) => k === "ابعاد") || (p.attrs || []).find(([k]) => k === "سایز") || [])[1];
  const sizeLine = sizes.length
    ? sizes.join(" · ")
    : attrSize
      ? `تک‌سایز کمرکشی (${attrSize.slice(0, 120)}${attrSize.length > 120 ? "…" : ""})`
      : "تک‌سایز (جزئیات سانتی‌متری در سایت)";
  const sizeIsLtr = sizes.length > 0 && !/[\u0600-\u06FF]/.test(sizeLine);
  const activeColors = (p.colors || []).filter((_, idx) => (p.colorInStock || []).includes(idx));
  const attrColor = ((p.attrs || []).find(([k]) => k === "رنگ") || [])[1];
  const colorLine = activeColors.length ? activeColors.join("، ") : attrColor || "مطابق تصویر";
  const dp = discountPct(p);
  const productUrl = `${SITE_URL}/p/${p.id}/`;
  const priceText = dp
    ? `${fa(p.price)} تومان (${fa(dp)}٪ تخفیف — قیمت قبل: ${fa(p.oldPrice)} تومان)`
    : `${fa(p.price)} تومان`;

  const htmlSize = sizeIsLtr ? `<code>${escHtml(sizeLine)}</code>` : escHtml(sizeLine);
  const lines = [
    `🧥 <b>${escHtml(title)}</b>`,
    `دسته: ${escHtml(catName)}${p.material ? ` · جنس: ${escHtml(p.material)}` : ""}`,
    "",
    `💰 قیمت: <b>${escHtml(priceText)}</b>`,
    `📏 سایز موجود: ${htmlSize}`,
    `🎨 رنگ‌های آماده ارسال: ${escHtml(colorLine)}`,
    "",
    "🚚 ارسال روز اول کاری از بازار سرپوشیده تبریز به سراسر ایران",
  ];

  const htmlCaption = [
    ...lines,
    `🌐 جدول سایز و خرید: ${productUrl}`,
    "💬 سفارش مستقیم: @aliegbal | ۰۹۲۲۸۱۶۷۲۶۸",
  ].join("\n");

  const plainCaption = [
    `🧥 ${title}`,
    `دسته: ${catName}${p.material ? ` · جنس: ${p.material}` : ""}`,
    "",
    `💰 قیمت: ${priceText}`,
    `📏 سایز موجود: ${sizeLine}`,
    `🎨 رنگ‌های آماده ارسال: ${colorLine}`,
    "",
    "🚚 ارسال روز اول کاری از بازار سرپوشیده تبریز به سراسر ایران",
    `🌐 جدول سایز دقیق و خرید:\n${productUrl}`,
    `🛒 خرید امن در باسلام:\n${p.buyUrl}`,
    "💬 سفارش مستقیم: @aliegbal | ۰۹۲۲۸۱۶۷۲۶۸",
  ].join("\n");

  const img960 = path.join(ROOT, "assets", "p", `${mainBase(p)}-960.webp`);
  const img480 = path.join(ROOT, "assets", "p", `${mainBase(p)}-480.webp`);
  const photoPath = fs.existsSync(img960) ? img960 : img480;

  return {
    photoPath,
    htmlCaption,
    plainCaption,
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "📏 جدول سایز و جزئیات", url: productUrl },
          { text: "🛒 خرید امن از باسلام", url: p.buyUrl },
        ],
      ],
    },
  };
}

async function encodeJpeg(webpPath) {
  return sharp(webpPath)
    .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

async function sendTelegram(token, chatId, jpegBuf, payload, pin = false) {
  const res = await httpsMultipart(
    `https://api.telegram.org/bot${token}/sendPhoto`,
    {
      chat_id: chatId,
      caption: payload.htmlCaption,
      parse_mode: "HTML",
      reply_markup: JSON.stringify(payload.replyMarkup),
    },
    { photo: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } }
  );
  const ok = Boolean(res.data && res.data.ok);
  let pinRes = null;
  if (ok && pin && res.data.result && res.data.result.message_id) {
    pinRes = await httpsJson(`https://api.telegram.org/bot${token}/pinChatMessage`, "POST", {
      chat_id: chatId,
      message_id: res.data.result.message_id,
      disable_notification: true,
    });
  }
  return {
    ok,
    messageId: ok ? res.data.result.message_id : null,
    pinned: Boolean(pinRes && pinRes.data && pinRes.data.ok),
    error: ok ? null : res,
  };
}

async function sendBale(token, chatId, jpegBuf, payload, pin = false) {
  let res = await httpsMultipart(
    `https://tapi.bale.ai/bot${token}/sendPhoto`,
    {
      chat_id: chatId,
      caption: payload.plainCaption,
      reply_markup: JSON.stringify(payload.replyMarkup),
    },
    { photo: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } }
  );
  if (!res.data || !res.data.ok) {
    res = await httpsMultipart(
      `https://tapi.bale.ai/bot${token}/sendPhoto`,
      {
        chat_id: chatId,
        caption: payload.plainCaption,
      },
      { photo: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } }
    );
  }
  const ok = Boolean(res.data && res.data.ok);
  let pinRes = null;
  if (ok && pin && res.data.result && res.data.result.message_id) {
    pinRes = await httpsJson(`https://tapi.bale.ai/bot${token}/pinChatMessage`, "POST", {
      chat_id: chatId,
      message_id: res.data.result.message_id,
      disable_notification: true,
    });
  }
  return {
    ok,
    messageId: ok ? res.data.result.message_id : null,
    pinned: Boolean(pinRes && pinRes.data && pinRes.data.ok),
    error: ok ? null : res,
  };
}

async function sendRubika(token, chatId, jpegBuf, payload) {
  const base = `https://botapi.rubika.ir/v3/${token}`;
  const reqUpload = await httpsJson(`${base}/requestSendFile`, "POST", { type: "Image" });
  const uploadUrl = reqUpload.data && reqUpload.data.data && reqUpload.data.data.upload_url;
  if (!uploadUrl) {
    return { ok: false, step: "requestSendFile", error: reqUpload };
  }
  const upRes = await httpsMultipart(
    uploadUrl,
    {},
    { file: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } }
  );
  const fileId =
    (upRes.data && upRes.data.file_id) ||
    (upRes.data && upRes.data.data && upRes.data.data.file_id);
  if (!fileId) {
    return { ok: false, step: "uploadFile", error: upRes };
  }
  const sendRes = await httpsJson(`${base}/sendFile`, "POST", {
    chat_id: chatId,
    file_id: fileId,
    text: payload.plainCaption,
  });
  const ok = Boolean(sendRes.data && sendRes.data.status === "OK");
  return {
    ok,
    messageId: (sendRes.data && sendRes.data.data && sendRes.data.data.message_id) || null,
    fileId,
    error: ok ? null : sendRes,
  };
}

(async () => {
  loadExternalEnv();
  const args = parseArgs(process.argv.slice(2));
  const { products, CATEGORIES } = load();
  const maxLetter = maxLetterOf(products);
  const state = readState();

  const targets =
    args.platform === "all"
      ? ["telegram", "bale", "rubika"]
      : ["telegram", "bale", "rubika"].filter((x) => x === args.platform);
  if (!targets.length) {
    console.error(`Unknown --platform: ${args.platform}`);
    process.exit(1);
  }

  const cfg = {
    telegram: {
      token: process.env.TELEGRAM_CHANNEL_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN,
      chatId: process.env.TELEGRAM_CHANNEL_ID || "-1002154393014",
    },
    bale: {
      token: process.env.BALE_BOT_TOKEN,
      chatId: process.env.BALE_CHANNEL_ID || "6352964603",
    },
    rubika: {
      token: process.env.RUBIKA_BOT_TOKEN,
      chatId: process.env.RUBIKA_CHANNEL_ID || "c0C4vS20c630f096953fe2876877defe",
    },
  };

  if (!args.dryRun) {
    for (const t of targets) {
      if (!cfg[t].token) {
        console.error(`Missing token for platform "${t}". Set env vars or ${ENV_FALLBACK}`);
        process.exit(1);
      }
    }
  }

  const report = { dryRun: args.dryRun, welcome: null, products: [] };

  if (args.welcome) {
    const wp = buildWelcomePayload(products, maxLetter);
    const jpegBuf = await encodeJpeg(wp.photoPath);
    const row = { action: "welcome", photoPath: path.relative(ROOT, wp.photoPath), results: {} };
    if (args.dryRun) {
      row.previewCaption = wp.plainCaption;
      for (const t of targets) row.results[t] = state.welcome[t] ? "already_posted" : "would_post";
    } else {
      for (const t of targets) {
        if (state.welcome[t] && state.welcome[t].ok) {
          row.results[t] = { skipped: true, reason: "already_posted", existing: state.welcome[t] };
          continue;
        }
        const r =
          t === "telegram"
            ? await sendTelegram(cfg.telegram.token, cfg.telegram.chatId, jpegBuf, wp, true)
            : t === "bale"
              ? await sendBale(cfg.bale.token, cfg.bale.chatId, jpegBuf, wp, true)
              : await sendRubika(cfg.rubika.token, cfg.rubika.chatId, jpegBuf, wp);
        row.results[t] = r;
        if (r.ok) state.welcome[t] = { ok: true, messageId: r.messageId || null, at: new Date().toISOString() };
      }
      saveState(state);
    }
    report.welcome = row;
  }

  let selected = [];
  if (args.ids.length) {
    selected = args.ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p) => p && p.inStock && p.hasStudioPhoto);
  } else if (args.limit > 0) {
    selected = products
      .filter((p) => {
        if (!p.inStock || !p.hasStudioPhoto) return false;
        const entry = state.products[String(p.id)] || {};
        return targets.some((t) => !(entry[t] && entry[t].ok));
      })
      .sort(
        (a, b) =>
          String(b.created || "").localeCompare(String(a.created || "")) ||
          (b.featured - a.featured) ||
          ((b.salesWeek || 0) - (a.salesWeek || 0))
      )
      .slice(0, args.limit);
  }

  for (let idx = 0; idx < selected.length; idx++) {
    const p = selected[idx];
    const pp = buildProductPayload(p, CATEGORIES, maxLetter);
    if (!fs.existsSync(pp.photoPath)) {
      report.products.push({ id: p.id, title: shortTitle(p), error: "photo_missing" });
      continue;
    }
    const jpegBuf = await encodeJpeg(pp.photoPath);
    const entry = state.products[String(p.id)] || { title: shortTitle(p) };
    const row = { id: p.id, title: shortTitle(p), photoPath: path.relative(ROOT, pp.photoPath), results: {} };

    if (args.dryRun) {
      row.previewCaption = pp.plainCaption;
      for (const t of targets) row.results[t] = entry[t] && entry[t].ok ? "already_posted" : "would_post";
    } else {
      for (const t of targets) {
        if (entry[t] && entry[t].ok) {
          row.results[t] = { skipped: true, reason: "already_posted", existing: entry[t] };
          continue;
        }
        const r =
          t === "telegram"
            ? await sendTelegram(cfg.telegram.token, cfg.telegram.chatId, jpegBuf, pp, false)
            : t === "bale"
              ? await sendBale(cfg.bale.token, cfg.bale.chatId, jpegBuf, pp, false)
              : await sendRubika(cfg.rubika.token, cfg.rubika.chatId, jpegBuf, pp);
        row.results[t] = r;
        if (r.ok) {
          entry[t] = { ok: true, messageId: r.messageId || null, at: new Date().toISOString() };
        }
      }
      entry.title = shortTitle(p);
      entry.postedAt = entry.postedAt || new Date().toISOString();
      state.products[String(p.id)] = entry;
      saveState(state);
      if (idx < selected.length - 1) await sleep(1800);
    }
    report.products.push(row);
  }

  console.log(JSON.stringify(report, null, 2));
})();
