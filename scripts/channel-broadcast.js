// Multi-channel editorial broadcaster for ELLMARRT (Telegram, Bale, Rubika).
// Reads channel tokens from environment variables or ~/.gemini/config/ellmarrt-channels.env.
// NEVER commit credentials into the repository.
//
// Usage:
//   node scripts/channel-broadcast.js --plan-next [--id 60937967] [--slot morning] [--out .cache/channel-looks/pending-plan.json]
//   node scripts/channel-broadcast.js --normalize-photo src.png --out .cache/channel-looks/60937967-2026-12-18-morning.webp
//   node scripts/channel-broadcast.js --id 60937967 --photo .cache/channel-looks/60937967-2026-12-18-morning.webp --combo "..." --require-fresh-photo
//   node scripts/channel-broadcast.js --retry-rubika
//   node scripts/channel-broadcast.js --dry-run --welcome --limit 4
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const https = require("node:https");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const sharp = require("sharp");
const { load } = require("./catalog");
const { measures } = require("./measures");
const { build: buildCopy } = require("./copy");
const { overrides } = require("./overrides");
const { priceBreakdown, WHOLESALE_MIN_QTY } = require("./pricing");

const ROOT = path.join(__dirname, "..");
const STATE_FILE = path.join(ROOT, "data", "channel-posted.json");
const LOOKS_DIR = path.join(ROOT, ".cache", "channel-looks");
const SITE_URL = "https://ellmarrt.ir";
const withUtm = (url, source, campaign = "lookbook") => {
  const sep = String(url).includes("?") ? "&" : "?";
  return `${url}${sep}utm_source=${encodeURIComponent(source)}&utm_medium=channel&utm_campaign=${encodeURIComponent(campaign)}`;
};
const ENV_FALLBACK = path.join(os.homedir(), ".gemini", "config", "ellmarrt-channels.env");
const TELEGRAM_ORDER_HANDLE = "@aliegball";
const RUBIKA_ORDER_HANDLE = "@aliegbal";
const CHANNEL_HANDLE = "@ellmarrt";
const PHONE_PRIMARY = "09228167268";
const PHONE_SECONDARY = "09935291942";

const SCENES = [
  { id: "valiasr-boutique-terrace", desc: "Minimalist walnut wood and travertine terrace outside a quiet menswear boutique in Tabriz Valiasr" },
  { id: "tabriz-brick-arch", desc: "Sunlit aged Persian brick archway courtyard in historic Tabriz with clean natural daylight" },
  { id: "travertine-gallery-steps", desc: "Modern cream travertine architectural gallery steps with soft shadows and calm neutral stone" },
  { id: "walnut-espresso-lounge", desc: "Refined indoor walnut and warm lime-plaster menswear lounge beside a tall north window" },
  { id: "concrete-loft-daylight", desc: "Clean architectural raw concrete loft balcony overlooking soft overcast city rooftops" },
  { id: "elgoli-stone-balustrade", desc: "Quiet morning carved stone balustrade beside a park reflection walkway with bare trees in soft bokeh" },
  { id: "atelier-cutting-window", desc: "Tailor atelier corner beside tall steel-mullioned windows with soft directional daylight" },
  { id: "autumn-boulevard-bench", desc: "Clean metropolitan stone promenade beside mature cypress and plane trees in crisp daylight" },
  { id: "warm-plaster-showroom", desc: "Understated menswear studio alcove with textured warm chalk plaster and brushed dark steel" },
  { id: "mountain-overlook-road", desc: "Scenic high-altitude mountain overlook asphalt pull-off overlooking misty ridges before dusk" },
  { id: "limestone-campus-stairs", desc: "Wide pale limestone architectural staircase with clean geometric shadow lines" },
  { id: "dark-slate-studio", desc: "Minimalist textured charcoal Venetian plaster corner lit softly from one side by natural daylight" },
  { id: "cedar-dressing-alcove", desc: "Modern cedar and dark bronze dressing corridor with soft indirect natural light" },
  { id: "rainy-granite-sidewalk", desc: "Clean dark granite city sidewalk after light rain with soft distant warm shopfront bokeh" },
  { id: "classic-sedan-garden-wall", desc: "Quiet residential stone garden wall beside a parked dark metallic sedan under soft overcast sky" },
  { id: "carpet-gallery-hall", desc: "Quiet Tabriz artisan showroom corner with travertine floor, pale plaster wall, and soft gallery light" },
  { id: "botanical-glass-corridor", desc: "Minimalist conservatory walkway with dark steel window mullions and muted green foliage behind" },
  { id: "brick-patio-winter-sun", desc: "Handmade Persian brick patio terrace catching low warm afternoon sunlight" },
  { id: "cobblestone-tabriz-alley", desc: "Clean historic cobblestone walkway beside a carved dark oak doorway in Tabriz" },
  { id: "library-atrium-stone", desc: "Modern cultural center granite atrium landing with tall glass facade daylight" },
  { id: "marble-stair-landing", desc: "Sleek vein-cut warm marble stair landing with bronze handrail and diffused skylight" },
  { id: "pine-grove-walkway", desc: "Clean stone park walkway bordered by dark pine trunks in crisp outdoor air" },
  { id: "terracotta-rooftop-corner", desc: "Calm terracotta-and-stone apartment balcony overlooking muted urban skyline" },
  { id: "espresso-bar-outdoor", desc: "Minimalist outdoor stone coffee counter with matte black steel accents in morning light" },
];

const FRAMINGS = [
  { id: "three-quarter-standing", desc: "Three-quarter length natural standing lookbook portrait showing fit, drape, collar/waist, and hem clearly" },
  { id: "candid-walking", desc: "Mid-stride candid lifestyle walking shot at a gentle three-quarter angle showing fabric movement and natural silhouette" },
  { id: "relaxed-seated", desc: "Relaxed seated or leaning architectural pose highlighting fabric weave, pocket/stitch details, and comfortable cut" },
  { id: "mid-shot-detail", desc: "Clean waist-up or knee-up editorial mid-shot emphasizing texture, stitching, cuffs/hem, and tailoring proportion" },
];

const LIGHTINGS = [
  { id: "crisp-morning-daylight", desc: "Crisp morning natural sunlight with soft clean shadows and accurate fabric color" },
  { id: "soft-overcast-diffused", desc: "Soft overcast diffused outdoor light bringing out rich true-to-life textile tone without harsh glare" },
  { id: "warm-late-afternoon", desc: "Warm golden late-afternoon side daylight with natural depth and gentle highlights" },
  { id: "north-window-editorial", desc: "Clean directional north-window editorial daylight with balanced contrast and fine texture clarity" },
];

const CAT_HASHTAGS = {
  sweat: "#سویشرت_مردانه #دورس_مردانه",
  pants: "#شلوار_مردانه #شلوار_کتان",
  polo: "#پولوشرت_مردانه #تیشرت_یقه_دار",
  tshirt: "#تیشرت_مردانه #تیشرت_نخی",
  shorts: "#شلوارک_مردانه",
  underwear: "#لباس_راحتی_مردانه",
};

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
    planNext: false,
    normalizePhoto: null,
    out: null,
    slot: null,
    photo: null,
    combo: null,
    captionFile: null,
    htmlCaptionFile: null,
    requireFreshPhoto: false,
    retryRubika: false,
    refreshCaptions: false,
    syncBios: false,
    autoPlan: false,
    autoPublish: false,
    cloudPublish: false,
    probeChannels: false,
    allowStudioFallback: false,
    push: false,
    ids: [],
    limit: 0,
    platform: "all",
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--welcome") args.welcome = true;
    else if (a === "--plan-next") args.planNext = true;
    else if (a === "--require-fresh-photo") args.requireFreshPhoto = true;
    else if (a === "--retry-rubika") args.retryRubika = true;
    else if (a === "--refresh-captions") args.refreshCaptions = true;
    else if (a === "--sync-bios") args.syncBios = true;
    else if (a === "--auto-plan") args.autoPlan = true;
    else if (a === "--auto-publish") args.autoPublish = true;
    else if (a === "--cloud-publish") args.cloudPublish = true;
    else if (a === "--probe-channels") args.probeChannels = true;
    else if (a === "--allow-studio-fallback") args.allowStudioFallback = true;
    else if (a === "--push") args.push = true;
    else if (a === "--normalize-photo" && argv[i + 1]) args.normalizePhoto = argv[++i];
    else if (a === "--out" && argv[i + 1]) args.out = argv[++i];
    else if (a === "--slot" && argv[i + 1]) args.slot = String(argv[++i]).toLowerCase();
    else if (a === "--photo" && argv[i + 1]) args.photo = argv[++i];
    else if (a === "--combo" && argv[i + 1]) args.combo = argv[++i];
    else if (a === "--caption-file" && argv[i + 1]) args.captionFile = argv[++i];
    else if (a === "--html-caption-file" && argv[i + 1]) args.htmlCaptionFile = argv[++i];
    else if (a === "--id" && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n > 0) args.ids.push(n);
    } else if (a === "--ids" && argv[i + 1]) {
      for (const part of argv[++i].split(",")) {
        const n = Number(part.trim());
        if (Number.isFinite(n) && n > 0) args.ids.push(n);
      }
    } else if (a === "--limit" && argv[i + 1]) {
      args.limit = Math.max(0, Number(argv[++i]) || 0);
    } else if (a === "--platform" && argv[i + 1]) {
      args.platform = String(argv[++i]).toLowerCase();
    }
  }
  return args;
}

const LRM = "\u200E";
const RLM = "\u200F";
const LETTER_ORDER = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fa = (n) => Number(n).toLocaleString("fa-IR");
const toFaDigits = (s) => String(s ?? "").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/([۰-۹])\.(?=[۰-۹])/g, "$1٫");
const escHtml = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const shortTitle = (p) => String(p.title || "").split(" | ")[0].trim();
const mainBase = (p) => (p.mainColor != null ? `${p.id}-k${p.mainColor}` : `${p.id}`);
const sha256File = (filePath) => crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");

function tehranDateAndSlot(explicitSlot) {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t) => (parts.find((x) => x.type === t) || {}).value || "";
  const dateStr = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = Number(get("hour")) || 12;
  const slot = explicitSlot || (hour < 15 ? "morning" : hour < 19 ? "afternoon" : "evening");
  return { dateStr, slot };
}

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

function catEmoji(p) {
  if (p.cat === "shorts" || /شلوارک/.test(String(p.title || ""))) return "🩳";
  if (p.cat === "pants" || /شلوار/.test(String(p.title || ""))) return "👖";
  if (p.cat === "polo") return "👔";
  if (p.cat === "tshirt") return "👕";
  return "🧥";
}

function compactMeasureLine(p) {
  const m = measures(p);
  if (!m || !Array.isArray(m.rows) || !m.rows.length) return null;
  const active = new Set(liveSizes(p));
  const candidates = active.size ? m.rows.filter(([sz]) => active.has(sz)) : m.rows;
  const rows = candidates.length ? candidates : m.rows;
  const picked = rows.length <= 2 ? rows : [rows[0], rows[rows.length - 1]];
  const colPriority = ["عرض سینه", "دور کمر", "قد", "عرض شانه", "قد آستین", "فاق", "عرض ران"];
  const cols = [...new Set([...colPriority, ...(m.cols || [])])];
  const shortCol = { "عرض سینه": "سینه", "دور کمر": "کمر", "عرض شانه": "شانه", "قد آستین": "آستین", "عرض ران": "ران" };

  return picked
    .map(([sz, obj]) => {
      const items = [];
      for (const c of cols) {
        if (obj[c] && items.length < 2) {
          items.push(`${shortCol[c] || c} ${toFaDigits(obj[c])}`);
        }
      }
      return items.length ? `${LRM}${sz}${RLM} (${items.join("، ")})` : null;
    })
    .filter(Boolean)
    .join(" | ");
}

function summarizeMeasures(p) {
  const m = measures(p);
  if (!m || !Array.isArray(m.rows) || !m.rows.length) return [];
  const active = new Set(liveSizes(p));
  const candidates = active.size ? m.rows.filter(([sz]) => active.has(sz)) : m.rows;
  const rows = candidates.length ? candidates : m.rows;
  const picked = rows.length <= 2 ? rows : [rows[0], rows[rows.length - 1]];
  const colPriority = ["عرض سینه", "دور کمر", "قد", "عرض شانه", "قد آستین", "فاق", "عرض ران"];
  const cols = [...new Set([...colPriority, ...(m.cols || [])])];

  return picked.map(([sz, obj]) => {
    const items = [];
    for (const c of cols) {
      if (obj[c] && items.length < 3) {
        items.push(`${c} ${toFaDigits(obj[c])}`);
      }
    }
    return { size: sz, summary: items.join("، ") };
  });
}

function isContiguousSizes(sizes) {
  if (sizes.length < 3) return false;
  if (sizes.every((s) => LETTER_ORDER.includes(s))) {
    return sizes.every((s, i) => i === 0 || LETTER_ORDER.indexOf(s) === LETTER_ORDER.indexOf(sizes[i - 1]) + 1);
  }
  const nums = sizes.map((s) => Number(s));
  if (nums.every((n) => Number.isFinite(n))) {
    const step = nums[1] - nums[0];
    if (step === 1 || step === 5) {
      return nums.every((n, i) => i === 0 || n - nums[i - 1] === step);
    }
  }
  return false;
}

function mobileTitle(p) {
  let t = shortTitle(p);
  if (t.length > 29) {
    t = t.replace(/\s+مردانه/g, "").replace(/\s+/g, " ").trim();
  }
  return t;
}

function formatSizeLabel(sizes, p) {
  if (!sizes.length) {
    const raw = ((p.attrs || []).find(([k]) => k === "ابعاد") || (p.attrs || []).find(([k]) => k === "سایز") || [])[1] || "";
    const waist = String(raw).match(/(?:عرض\s*کمر|دور\s*کمر)\s*:?\s*([0-9۰-۹]+\s*تا\s*[0-9۰-۹]+|[0-9۰-۹]+)/);
    const len = String(raw).match(/قد(?:\s*شلوار)?\s*:?\s*([0-9۰-۹]+)/);
    if (waist) return `فری‌سایز (کمر ${toFaDigits(waist[1]).replace(/\s+/g, " ")})`;
    if (len) return `فری‌سایز (قد ${toFaDigits(len[1])})`;
    return /کمر/.test(String(raw)) ? "فری‌سایز کمرکشی" : "فری‌سایز";
  }
  if (sizes.length === 1) return `${LRM}${sizes[0]}`;
  if (sizes.length === 2) return `${LRM}${sizes[0]}${RLM} و ${LRM}${sizes[1]}`;
  if (isContiguousSizes(sizes)) return `${LRM}${sizes[0]}${RLM} تا ${LRM}${sizes[sizes.length - 1]}`;
  return `${LRM}${sizes.join(`${RLM} و ${LRM}`)}`;
}

function cleanMaterialLabel(rawMat) {
  if (!rawMat) return "";
  let m = String(rawMat)
    .replace(/دونخ/g, "دو نخ")
    .replace(/سنگشور/g, "سنگ‌شور")
    .replace(/لاکرا\s+سنگ‌شور/g, "سنگ‌شور")
    .replace(/\s*و\s*کشسانی\s*بسیار\s*زیاد/g, "")
    .replace(/\s*با\s*کشسانی\s*(?:بسیار\s*)?(?:زیاد|بالا)/g, "")
    .replace(/\bاعلا\s+/g, "")
    .replace(/\bبا\s+داخل\s+کرکی/g, "داخل کرکی")
    .replace(/\s+/g, " ")
    .trim();
  if (m.length > 24) {
    const cut = m.split(/\s+(?:با|و|مناسب)\s+/)[0].trim();
    if (cut.length >= 4) m = cut;
  }
  if (m.length > 24) {
    m = m.replace(/\s+درجه\s*یک/g, "").trim();
  }
  return m;
}

function cleanEditorialHook(p, title, matLabel) {
  const copy = buildCopy(p);
  let hook = String(p.hook || copy.lead || "").trim();
  if (!hook) return "";

  hook = hook
    .replace(/\s+در\s+[۰-۹0-9]+\s+رنگ(?:\s+سنگ‌?شور|\s+متنوع|\s+جذاب)?/g, "")
    .replace(/\s+به\s+رنگ\s+(?:مشکی|سفید|طوسی|سرمه‌ای|کرم|کرمی|یشمی|نسکافه‌ای)/g, "");

  if (title.includes("سایز بزرگ")) {
    hook = hook.replace(/\s+آقایان\s+سایز\s+بزرگ([.؛!]?)$/u, "$1");
  }

  if (matLabel && hook.startsWith(matLabel + " با ")) {
    const rest = hook.slice((matLabel + " با ").length).trim();
    if (rest.length >= 20) {
      hook = rest.replace(/،\s+/, " با ");
    }
  }

  hook = hook.replace(/\s+/g, " ").trim();
  if (hook.length > 110) {
    const cut = hook.slice(0, 110);
    const sep = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("؛"), cut.lastIndexOf("!"));
    if (sep >= 55) {
      hook = cut.slice(0, sep + 1).trim();
    } else {
      const sp = cut.lastIndexOf(" ");
      hook = (sp >= 60 ? cut.slice(0, sp) : cut.slice(0, 107)).trim() + "…";
    }
  }
  return hook;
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

function httpsMultipart(urlStr, fields = {}, files = {}, timeoutMs = 25000) {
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
    const started = Date.now();
    let phase = "connect";
    let settled = false;
    const finish = (obj) => {
      if (settled) return;
      settled = true;
      resolve(obj);
    };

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
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "*/*",
          Connection: "close",
        },
      },
      (res) => {
        phase = "body";
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          try {
            finish({ status: res.statusCode, data: JSON.parse(text) });
          } catch {
            finish({ status: res.statusCode, raw: text.slice(0, 500) });
          }
        });
      }
    );
    req.on("socket", (sock) => {
      sock.on("secureConnect", () => {
        phase = "response";
      });
    });
    req.on("timeout", () => {
      req.destroy();
      finish({ status: 0, error: "TIMEOUT", phase, elapsedMs: Date.now() - started, host: u.hostname });
    });
    req.on("error", (err) =>
      finish({ status: 0, error: err.message, phase, elapsedMs: Date.now() - started, host: u.hostname })
    );
    req.write(body);
    req.end();
  });
}

function readState() {
  if (!fs.existsSync(STATE_FILE)) {
    return {
      updatedAt: null,
      welcome: {},
      products: {},
      postedImageHashes: [],
      usedCombos: [],
      recentPosts: [],
    };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    return {
      updatedAt: parsed.updatedAt || null,
      welcome: parsed.welcome || {},
      products: parsed.products || {},
      postedImageHashes: Array.isArray(parsed.postedImageHashes) ? parsed.postedImageHashes : [],
      usedCombos: Array.isArray(parsed.usedCombos) ? parsed.usedCombos : [],
      recentPosts: Array.isArray(parsed.recentPosts) ? parsed.recentPosts : [],
    };
  } catch {
    return {
      updatedAt: null,
      welcome: {},
      products: {},
      postedImageHashes: [],
      usedCombos: [],
      recentPosts: [],
    };
  }
}

function saveState(state) {
  state.updatedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n", "utf8");
}

function buildChannelBios(products, maxLetter) {
  const years = (overrides && overrides.site && Number(overrides.site.years)) || 23;
  const telegramChannelDesc = [
    `🏛 پخش عمده پوشاک مردانه المارت | ${fa(years)} سال سابقه بازار تبریز`,
    `📦 فقط فروش عمده: حداقل ${fa(WHOLESALE_MIN_QTY)} عدد (۱۰٪ زیر تک‌فروشی پایه)`,
    `📏 سایز ${LRM}L${RLM} تا ${LRM}${maxLetter} | ارسال با پست و باربری`,
    `🌐 ${SITE_URL}/wholesale/`,
    `💬 سفارش: ${TELEGRAM_ORDER_HANDLE} | 📞 ۰۹۲۲۸۱۶۷۲۶۸`,
  ].join("\n");

  const baleChannelDesc = [
    `🏛 پوشاک مردانه المارت | ${fa(years)} سال تولید و پخش بازار تبریز`,
    "👕 قیمت‌ها بر اساس لیست پایه سایت (بدون کارمزد باسلام)",
    `📏 سایز ${LRM}L${RLM} تا ${LRM}${maxLetter} با جدول سانتی‌متری | ارسال روز اول`,
    `🌐 سایت و سایزیاب: ${SITE_URL}`,
    `💬 سفارش: ${RUBIKA_ORDER_HANDLE} | 📞 ۰۹۲۲۸۱۶۷۲۶۸`,
  ].join("\n");

  const rubikaChannelDesc = [
    `🏛 پوشاک مردانه المارت | ${fa(years)} سال تولید و پخش بازار تبریز`,
    "💰 قیمت تک‌فروشی مستقیم بدون کارمزد باسلام",
    `📏 سایز ${LRM}L${RLM} تا ${LRM}${maxLetter} با جدول سانتی‌متری | ارسال روز اول`,
    `🌐 سایت و سایزیاب: ${SITE_URL}`,
    `💬 سفارش: ${RUBIKA_ORDER_HANDLE} | 📞 ۰۹۲۲۸۱۶۷۲۶۸`,
  ].join("\n");

  const telegramBotShortDesc = `🏛 المارت تبریز | پخش عمده (حداقل ${fa(WHOLESALE_MIN_QTY)} عدد) و سفارش مستقیم • سایز ${LRM}L${RLM} تا ${LRM}${maxLetter} • ellmarrt.ir`;
  const telegramBotDesc = [
    "✨ به دستیار رسمی تولیدی و پخش پوشاک مردانه «المارت» خوش آمدید",
    "",
    `🏛 ${fa(years)} سال تجربه تولید و پخش مستقیم از بازار سرپوشیده تبریز (راسته بازار، روبروی بانک سپه)`,
    "",
    `📦 شرایط عمده کانال تلگرام: حداقل خرید ${fa(WHOLESALE_MIN_QTY)} عدد با قیمت ۱۰٪ زیر تک‌فروشی پایه (سری یا جور)`,
    `📏 سایزبندی واقعی ${LRM}L${RLM} تا ${LRM}${maxLetter} با جدول دقیق سانتی‌متری`,
    "🚀 ارسال روز اول کاری با پست و باربری به سراسر کشور",
    "",
    `🌐 شرایط و کاتالوگ عمده: ${SITE_URL}/wholesale/`,
    `💬 مشاوره و سفارش عمده: ${TELEGRAM_ORDER_HANDLE} | 📞 ۰۹۲۲۸۱۶۷۲۶۸`,
  ].join("\n");

  return {
    telegramChannelDesc,
    baleChannelDesc,
    rubikaChannelDesc,
    telegramBotShortDesc,
    telegramBotDesc,
  };
}

function buildWelcomePayload(products, maxLetter) {
  const years = (overrides && overrides.site && Number(overrides.site.years)) || 23;
  const htmlCaption = [
    "🏛 <b>کانال پخش عمده پوشاک مردانه المارت | بازار تبریز</b>",
    `✨ ${fa(years)} سال تولید و پخش مستقیم پوشاک مردانه`,
    `📦 <b>شرایط همکاری:</b> حداقل خرید ${fa(WHOLESALE_MIN_QTY)} عدد · قیمت عمده ۱۰٪ زیر تک‌فروشی پایه · امکان انتخاب سری یا جور`,
    `📏 سایزبندی واقعی از ${LRM}L${RLM} تا <b>${LRM}${maxLetter}</b>`,
    "🚚 ارسال سریع با پست و باربری به سراسر کشور + پیک تبریز",
    `💬 سفارش عمده: ${TELEGRAM_ORDER_HANDLE}\n📞 تماس: ${PHONE_PRIMARY}`,
  ].join("\n\n");

  const baleCaption = [
    "🏛 پوشاک مردانه المارت | بازار تبریز",
    `✨ ${fa(years)} سال تولید و پخش مستقیم پوشاک مردانه`,
    "💰 قیمت‌ها بر اساس لیست پایه سایت (بدون کارمزد باسلام)",
    `📏 سایزبندی واقعی از ${LRM}L${RLM} تا ${LRM}${maxLetter}`,
    "🚚 ارسال سریع به سراسر کشور + پیک تبریز",
    `💬 سفارش: ${RUBIKA_ORDER_HANDLE}\n📞 تماس: ${PHONE_PRIMARY}`,
  ].join("\n\n");

  const baleHtmlCaption = [
    "🏛 <b>پوشاک مردانه المارت | بازار تبریز</b>",
    `✨ ${fa(years)} سال تولید و پخش مستقیم پوشاک مردانه`,
    "💰 قیمت‌ها بر اساس لیست پایه سایت (بدون کارمزد باسلام)",
    `📏 سایزبندی واقعی از ${LRM}L${RLM} تا <b>${LRM}${maxLetter}</b>`,
    "🚚 ارسال سریع به سراسر کشور + پیک تبریز",
    `💬 سفارش: <a href="https://ble.ir/aliegbal">${RUBIKA_ORDER_HANDLE}</a>\n📞 تماس: ${PHONE_PRIMARY}`,
  ].join("\n\n");

  const plainCaption = [
    "🏛 پوشاک مردانه المارت | بازار تبریز",
    `✨ ${fa(years)} سال تولید و پخش مستقیم پوشاک مردانه`,
    "💰 قیمت تک‌فروشی مستقیم بدون کارمزد باسلام",
    `📏 سایزبندی واقعی از ${LRM}L${RLM} تا ${LRM}${maxLetter}`,
    "🚚 ارسال سریع به سراسر کشور + پیک تبریز",
    `💬 سفارش: ${RUBIKA_ORDER_HANDLE}\n📞 تماس: ${PHONE_PRIMARY}`,
    `🌐 مشاهده محصولات و سایزیاب:\n${withUtm(SITE_URL + "/", "rubika", "welcome")}`,
  ].join("\n\n");

  return {
    photoPath: path.join(ROOT, "assets", "img", "hero-campaign-1600.webp"),
    htmlCaption,
    baleCaption,
    baleHtmlCaption,
    plainCaption,
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "📦 کاتالوگ و شرایط عمده", url: withUtm(`${SITE_URL}/wholesale/`, "telegram", "welcome") },
          { text: "📏 سایزیاب و جدول سایز", url: withUtm(`${SITE_URL}/size-guide/`, "telegram", "welcome") },
        ],
        [{ text: "💬 ثبت سفارش عمده (@aliegball)", url: "https://t.me/aliegball" }],
      ],
    },
    baleReplyMarkup: {
      inline_keyboard: [
        [
          { text: "🛍 مشاهده محصولات در سایت", url: withUtm(`${SITE_URL}/shop/`, "bale", "welcome") },
          { text: "📏 سایزیاب ۱۰ ثانیه‌ای", url: withUtm(`${SITE_URL}/size-guide/`, "bale", "welcome") },
        ],
        [
          { text: "💬 پیام مستقیم سفارش (@aliegbal)", url: "https://ble.ir/aliegbal" },
        ],
      ],
    },
    rubikaKeypad: {
      rows: [
        {
          buttons: [
            { id: "shop_btn", type: "Link", button_text: "مشاهده کلکسیون در سایت", url: withUtm(`${SITE_URL}/shop/`, "rubika", "welcome") },
            { id: "size_btn", type: "Link", button_text: "سایزیاب ۱۰ ثانیه‌ای", url: withUtm(`${SITE_URL}/size-guide/`, "rubika", "welcome") },
          ],
        },
      ],
    },
  };
}

function buildProductPayload(p, CATEGORIES, opts = {}) {
  const title = mobileTitle(p);
  const emoji = catEmoji(p);
  const matLabel = cleanMaterialLabel(p.material);

  const sizes = liveSizes(p);
  const sizeText = formatSizeLabel(sizes, p);

  const activeColors = (p.colors || []).filter((_, idx) => (p.colorInStock || []).includes(idx));
  const attrColor = ((p.attrs || []).find(([k]) => k === "رنگ") || [])[1];
  const parsedAttrColors = attrColor
    ? String(attrColor)
        .replace(/\d+\.\s*/g, "")
        .split(/\s*\.\s*|\s*،\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const colorList = activeColors.length ? activeColors : parsedAttrColors;
  const colorLine = colorList.length > 4 ? `${colorList.slice(0, 4).join("، ")} و…` : colorList.join("، ");

  const pr = priceBreakdown(p);
  const productUrl = `${SITE_URL}/p/${p.id}/`;

  let htmlCaption = [
    `${emoji} <b>${escHtml(title)}</b>`,
    matLabel ? `🧵 جنس: ${escHtml(matLabel)}` : null,
    `📏 سایز: ${escHtml(sizeText)}`,
    colorLine ? `🎨 رنگ: ${escHtml(colorLine)}` : null,
    `💰 <b>قیمت عمده: ${fa(pr.wholesale)} تومان</b>\n📦 حداقل خرید: ${fa(WHOLESALE_MIN_QTY)} عدد (۱۰٪ زیر تک‌فروشی پایه · سری یا جور)`,
    "🚚 ارسال عمده (پست و باربری) از بازار تبریز",
    `💬 سفارش عمده و همکاری: ${TELEGRAM_ORDER_HANDLE}\n📞 تماس: ${PHONE_PRIMARY}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  let baleCaption = [
    `${emoji} ${title}`,
    matLabel ? `🧵 جنس: ${matLabel}` : null,
    `📏 سایز: ${sizeText}`,
    colorLine ? `🎨 رنگ: ${colorLine}` : null,
    pr.retailOld
      ? `💰 قیمت با تخفیف (لیست پایه): ${fa(pr.retail)} تومان\n(قیمت قبل: ${fa(pr.retailOld)} تومان)`
      : `💰 قیمت (لیست پایه): ${fa(pr.retail)} تومان`,
    "🚚 ارسال سریع از بازار تبریز",
    `💬 سفارش: ${RUBIKA_ORDER_HANDLE}\n📞 تماس: ${PHONE_PRIMARY}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  let baleHtmlCaption = [
    `${emoji} <b>${escHtml(title)}</b>`,
    matLabel ? `🧵 جنس: ${escHtml(matLabel)}` : null,
    `📏 سایز: ${escHtml(sizeText)}`,
    colorLine ? `🎨 رنگ: ${escHtml(colorLine)}` : null,
    pr.retailOld
      ? `💰 <b>قیمت با تخفیف (لیست پایه): ${fa(pr.retail)} تومان</b>\n<s>قیمت قبل: ${fa(pr.retailOld)} تومان</s>`
      : `💰 <b>قیمت (لیست پایه): ${fa(pr.retail)} تومان</b>`,
    "🚚 ارسال سریع از بازار تبریز",
    `💬 سفارش: <a href="https://ble.ir/aliegbal">${RUBIKA_ORDER_HANDLE}</a>\n📞 تماس: ${PHONE_PRIMARY}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  let plainCaption = [
    `${emoji} ${title}`,
    matLabel ? `🧵 جنس: ${matLabel}` : null,
    `📏 سایز: ${sizeText}`,
    colorLine ? `🎨 رنگ: ${colorLine}` : null,
    pr.retailOld
      ? `💰 قیمت تک‌فروشی مستقیم: ${fa(pr.retail)} تومان\n(قیمت قبل: ${fa(pr.retailOld)} تومان · بدون کارمزد باسلام)`
      : `💰 قیمت تک‌فروشی مستقیم: ${fa(pr.retail)} تومان (بدون کارمزد باسلام)`,
    "🚚 ارسال سریع از بازار تبریز",
    `💬 سفارش: ${RUBIKA_ORDER_HANDLE}\n📞 تماس: ${PHONE_PRIMARY}`,
    `🌐 جدول سایز و جزئیات:\n${withUtm(productUrl, "rubika")}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  if (opts.captionPlain) {
    plainCaption = opts.captionPlain.trim();
    baleCaption = opts.captionPlain.trim();
    baleHtmlCaption = escHtml(plainCaption);
    htmlCaption = opts.captionHtml ? opts.captionHtml.trim() : escHtml(plainCaption);
  } else if (opts.captionHtml) {
    htmlCaption = opts.captionHtml.trim();
  }

  let photoPath = opts.photoPath ? path.resolve(ROOT, opts.photoPath) : null;
  if (!photoPath) {
    const candidates = [
      path.join(ROOT, "assets", "p", `${mainBase(p)}-960.webp`),
      path.join(ROOT, "assets", "p", `${mainBase(p)}-480.webp`),
      path.join(ROOT, "assets", "p", `${p.id}-960.webp`),
      path.join(ROOT, "assets", "p", `${p.id}-480.webp`),
    ];
    photoPath = candidates.find((c) => fs.existsSync(c)) || candidates[candidates.length - 1];
  }

  return {
    photoPath,
    htmlCaption,
    baleCaption,
    baleHtmlCaption,
    plainCaption,
    replyMarkup: {
      inline_keyboard: [
        [
          { text: "📏 جدول سایز و جزئیات مدل", url: withUtm(productUrl, "telegram") },
          { text: "📦 شرایط و کاتالوگ عمده", url: withUtm(`${SITE_URL}/wholesale/`, "telegram") },
        ],
        [
          { text: "💬 ثبت سفارش عمده (@aliegball)", url: "https://t.me/aliegball" },
        ],
      ],
    },
    baleReplyMarkup: {
      inline_keyboard: [
        [
          { text: "📏 جدول سایز و جزئیات مدل", url: withUtm(productUrl, "bale") },
          { text: "💬 پیام مستقیم سفارش (@aliegbal)", url: "https://ble.ir/aliegbal" },
        ],
      ],
    },
    rubikaKeypad: {
      rows: [
        {
          buttons: [
            { id: "size_btn", type: "Link", button_text: "جدول سایز و جزئیات مدل", url: withUtm(productUrl, "rubika") },
            { id: "shop_btn", type: "Link", button_text: "مشاهده همه مدل‌ها", url: withUtm(`${SITE_URL}/shop/`, "rubika") },
          ],
        },
      ],
    },
  };
}

function planNext(products, CATEGORIES, state, opts = {}) {
  const pool = products.filter((p) => p.inStock && p.hasStudioPhoto);
  if (!pool.length) throw new Error("No in-stock products with studio photos available.");

  const recent = state.recentPosts || [];
  const lastCat = recent.length ? recent[recent.length - 1].cat : null;
  const recentIds = new Set(recent.slice(-12).map((r) => Number(r.id)));
  const recentScenes = new Set(
    recent
      .slice(-5)
      .map((r) => (r.comboKey ? String(r.comboKey).split("|")[1] : null))
      .filter(Boolean)
  );

  const hasEverPosted = (p) => {
    const e = state.products[String(p.id)];
    if (!e) return false;
    return Boolean((e.telegram && e.telegram.ok) || (e.bale && e.bale.ok) || (Array.isArray(e.looks) && e.looks.length));
  };

  const lookCount = (p) => {
    const e = state.products[String(p.id)];
    if (!e) return 0;
    const looksLen = Array.isArray(e.looks) ? e.looks.length : 0;
    return looksLen > 0 ? looksLen : hasEverPosted(p) ? 1 : 0;
  };

  const lastPostedTime = (p) => {
    const e = state.products[String(p.id)];
    if (!e) return "";
    if (Array.isArray(e.looks) && e.looks.length) {
      return e.looks[e.looks.length - 1].at || e.postedAt || "";
    }
    return e.postedAt || "";
  };

  let chosen = null;
  if (opts.forcedId) {
    chosen = pool.find((p) => p.id === opts.forcedId);
    if (!chosen) throw new Error(`Product ${opts.forcedId} not found among in-stock studio products.`);
  } else {
    const scored = [...pool].sort((a, b) => {
      const aNever = hasEverPosted(a) ? 1 : 0;
      const bNever = hasEverPosted(b) ? 1 : 0;
      if (aNever !== bNever) return aNever - bNever;

      const aSameCat = a.cat === lastCat ? 1 : 0;
      const bSameCat = b.cat === lastCat ? 1 : 0;
      if (aSameCat !== bSameCat) return aSameCat - bSameCat;

      const aRec = recentIds.has(a.id) ? 1 : 0;
      const bRec = recentIds.has(b.id) ? 1 : 0;
      if (aRec !== bRec) return aRec - bRec;

      const aCnt = lookCount(a);
      const bCnt = lookCount(b);
      if (aCnt !== bCnt) return aCnt - bCnt;

      if (aNever === 0) {
        const aScore = (summarizeMeasures(a).length ? 15 : 0) + (discountPct(a) > 0 ? 10 : 0) + (a.sales || 0) * 3 + ((a.rating && a.rating.count) || 0) * 2;
        const bScore = (summarizeMeasures(b).length ? 15 : 0) + (discountPct(b) > 0 ? 10 : 0) + (b.sales || 0) * 3 + ((b.rating && b.rating.count) || 0) * 2;
        if (bScore !== aScore) return bScore - aScore;
        return String(b.created || "").localeCompare(String(a.created || ""));
      }
      return String(lastPostedTime(a)).localeCompare(String(lastPostedTime(b)));
    });
    chosen = scored[0];
  }

  const usedSet = new Set(state.usedCombos || []);
  const { dateStr, slot } = tehranDateAndSlot(opts.slot);
  const slotIdx = slot === "afternoon" ? 1 : slot === "evening" ? 2 : 0;
  const recentLen = (state.recentPosts || []).length;
  const hashA = ((chosen.id * 2654435761) ^ (recentLen * 2246822519) ^ (slotIdx * 3266489917)) >>> 0;
  const hashB = ((chosen.id * 1597334677) ^ (slotIdx * 668265263)) >>> 0;
  const hashC = ((chosen.id * 374761393) ^ (slotIdx * 1103515245)) >>> 0;
  let pickedScene = SCENES[hashA % SCENES.length];
  let pickedFraming = FRAMINGS[hashB % FRAMINGS.length];
  let pickedLighting = LIGHTINGS[hashC % LIGHTINGS.length];
  let comboKey = `${chosen.id}|${pickedScene.id}|${pickedFraming.id}|${pickedLighting.id}`;

  outer: for (let sIdx = 0; sIdx < SCENES.length; sIdx++) {
    const sc = SCENES[(hashA + sIdx * 7) % SCENES.length];
    if (recentScenes.has(sc.id) && sIdx < SCENES.length - 5) continue;
    for (let fIdx = 0; fIdx < FRAMINGS.length; fIdx++) {
      const fr = FRAMINGS[(hashB + fIdx) % FRAMINGS.length];
      for (let lIdx = 0; lIdx < LIGHTINGS.length; lIdx++) {
        const li = LIGHTINGS[(hashC + lIdx) % LIGHTINGS.length];
        const key = `${chosen.id}|${sc.id}|${fr.id}|${li.id}`;
        if (!usedSet.has(key)) {
          pickedScene = sc;
          pickedFraming = fr;
          pickedLighting = li;
          comboKey = key;
          break outer;
        }
      }
    }
  }

  const refPath = path.join(ROOT, "src-images", "gemini", `${chosen.id}.webp`);
  const refRel = fs.existsSync(refPath) ? `src-images/gemini/${chosen.id}.webp` : `assets/p/${mainBase(chosen)}-960.webp`;
  const suggestedRel = `.cache/channel-looks/${chosen.id}-${dateStr}-${slot}.webp`;
  const sizes = liveSizes(chosen);
  const isBigSize = sizes.some((s) => ["4XL", "5XL", "6XL"].includes(s));
  const activeColors = (chosen.colors || []).filter((_, idx) => (chosen.colorInStock || []).includes(idx));
  const buildNote = isBigSize
    ? "Broad-shouldered, tall athletic-heavy Iranian male build matching the garment's authentic big-size tailored cut and drape."
    : "Natural fit Iranian male build matching the exact garment cut.";

  const imagePrompt = [
    `Create a brand-new, natural 4:5 vertical DSLR lifestyle menswear lookbook photograph (85mm lens look, realistic fabric grain and skin texture) featuring the EXACT garment shown in the attached reference image (${refRel}).`,
    `Product: ${shortTitle(chosen)} (${chosen.material || "natural menswear fabric"}; available tones: ${activeColors.join(", ") || "as shown in reference"}).`,
    "CRITICAL FIDELITY: Preserve 100% of the exact garment design, exact color(s), collar/hood, zipper/buttons, pockets, seam lines, fabric weave, and any subtle prints/stripes from the reference photo. Do NOT copy the website hero pose or background — place him in a completely NEW real-world pose, camera angle, and setting.",
    `Setting: ${pickedScene.desc}.`,
    `Framing & Pose: ${pickedFraming.desc}. ${buildNote} Keep neutral understated lower garment/footwear that harmonize effortlessly without stealing focus from the featured piece.`,
    `Lighting: ${pickedLighting.desc}.`,
    "STRICT EXCLUSIONS: ZERO text overlays, ZERO Persian or English typography, ZERO watermarks, ZERO borders, ZERO collage grids, ZERO invented chest logos or extra pockets.",
  ].join(" ");

  const payload = buildProductPayload(chosen, CATEGORIES, {});
  return {
    id: chosen.id,
    title: shortTitle(chosen),
    cat: chosen.cat,
    slot,
    date: dateStr,
    price: chosen.price,
    oldPrice: chosen.oldPrice || null,
    discountPct: discountPct(chosen),
    pricing: priceBreakdown(chosen),
    sizes,
    colors: activeColors,
    material: chosen.material || null,
    hook: chosen.hook || null,
    rating: chosen.rating || null,
    measures: summarizeMeasures(chosen),
    referencePhoto: path.resolve(ROOT, refRel),
    referencePhotoRel: refRel,
    suggestedOutputPath: path.resolve(ROOT, suggestedRel),
    suggestedOutputPathRel: suggestedRel,
    comboKey,
    scene: pickedScene,
    framing: pickedFraming,
    lighting: pickedLighting,
    imagePrompt,
    previewHtmlCaption: payload.htmlCaption,
    previewBaleCaption: payload.baleCaption,
    previewPlainCaption: payload.plainCaption,
  };
}

async function normalizeLookPhoto(srcPath, outPath) {
  const absSrc = path.resolve(ROOT, srcPath);
  const absOut = path.resolve(ROOT, outPath);
  if (!fs.existsSync(absSrc)) throw new Error(`Source photo not found: ${absSrc}`);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  await sharp(absSrc)
    .rotate()
    .resize(1080, 1350, { fit: "cover", position: "top" })
    .webp({ quality: 90 })
    .toFile(absOut);
  const meta = await sharp(absOut).metadata();
  const hash = sha256File(absOut);
  return {
    ok: true,
    src: absSrc,
    out: absOut,
    outRel: path.relative(ROOT, absOut).replace(/\\/g, "/"),
    width: meta.width,
    height: meta.height,
    bytes: fs.statSync(absOut).size,
    sha256: hash,
  };
}

async function encodeJpeg(imgPath) {
  return sharp(imgPath)
    .rotate()
    .resize(1080, 1350, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

async function encodeRubikaJpeg(imgPath) {
  return sharp(imgPath)
    .rotate()
    .resize(1080, 1350, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}

async function generateLookbookViaGeminiApi(refPhotoPath, prompt) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) throw new Error("MISSING_GEMINI_API_KEY");
  const models = [
    ...new Set(
      [
        process.env.GEMINI_IMAGE_MODEL,
        "gemini-3-pro-image",
        "gemini-nano-banana-2.1",
        "gemini-3.1-flash-image",
        "gemini-2.5-flash-image",
      ].filter(Boolean)
    ),
  ];
  const refBuf = await sharp(refPhotoPath)
    .rotate()
    .resize(1080, 1350, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();
  const b64 = refBuf.toString("base64");
  const errors = [];

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [
        {
          role: "user",
          parts: [
            { inline_data: { mime_type: "image/jpeg", data: b64 } },
            { text: prompt },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
        imageConfig: { aspectRatio: "4:5" },
      },
    };
    for (let attempt = 1; attempt <= 2; attempt++) {
      const res = await httpsJson(endpoint, "POST", body, 120000);
      if (res.status >= 200 && res.status < 300 && res.data) {
        const parts = (((res.data.candidates || [])[0] || {}).content || {}).parts || [];
        const imgPart = parts.find(
          (p) => (p.inlineData && p.inlineData.data) || (p.inline_data && p.inline_data.data)
        );
        if (!imgPart) {
          errors.push({ model, attempt, error: "no_image_part" });
          break;
        }
        const outBuf = Buffer.from((imgPart.inlineData || imgPart.inline_data).data, "base64");
        const meta = await sharp(outBuf).metadata();
        if (!meta.width || !meta.height || meta.width < 400 || meta.height < 400) {
          errors.push({ model, attempt, error: `invalid_dims_${meta.width}x${meta.height}` });
          break;
        }
        return { buffer: outBuf, model, width: meta.width, height: meta.height };
      }
      errors.push({
        model,
        attempt,
        status: res.status,
        error: res.error || (res.data && res.data.error && res.data.error.message) || res.raw || "request_failed",
      });
      if ((res.status === 429 || res.status === 503) && attempt === 1) {
        await sleep(20000);
        continue;
      }
      break;
    }
  }
  const err = new Error(`All Gemini image models failed: ${JSON.stringify(errors)}`);
  err.details = errors;
  throw err;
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

function buildRubikaMetadata(text) {
  const parts = [];
  const firstNewline = text.indexOf("\n");
  const firstSpace = text.indexOf(" ");
  if (firstSpace > 0 && firstNewline > firstSpace + 1) {
    parts.push({
      type: "Bold",
      from_index: firstSpace + 1,
      length: firstNewline - (firstSpace + 1),
    });
  }
  const hIdx = text.indexOf(RUBIKA_ORDER_HANDLE);
  if (hIdx >= 0) {
    parts.push({
      type: "Link",
      from_index: hIdx,
      length: RUBIKA_ORDER_HANDLE.length,
      link_url: "https://rubika.ir/aliegbal",
    });
  }
  parts.sort((a, b) => a.from_index - b.from_index);
  return { meta_data_parts: parts };
}

async function sendBale(token, chatId, jpegBuf, payload, pin = false) {
  const plainCaption = payload.baleCaption || payload.plainCaption;
  const htmlCaption = payload.baleHtmlCaption || null;
  const markup = payload.baleReplyMarkup || payload.replyMarkup;
  let htmlModeOk = false;
  let res = null;
  if (htmlCaption) {
    res = await httpsMultipart(
      `https://tapi.bale.ai/bot${token}/sendPhoto`,
      {
        chat_id: chatId,
        caption: htmlCaption,
        parse_mode: "HTML",
        reply_markup: JSON.stringify(markup),
      },
      { photo: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } }
    );
    htmlModeOk = Boolean(res.data && res.data.ok);
  }
  if (!res || !res.data || !res.data.ok) {
    res = await httpsMultipart(
      `https://tapi.bale.ai/bot${token}/sendPhoto`,
      {
        chat_id: chatId,
        caption: plainCaption,
        reply_markup: JSON.stringify(markup),
      },
      { photo: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } }
    );
  }
  if (!res.data || !res.data.ok) {
    res = await httpsMultipart(
      `https://tapi.bale.ai/bot${token}/sendPhoto`,
      {
        chat_id: chatId,
        caption: plainCaption,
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
    htmlModeOk,
    messageId: ok ? res.data.result.message_id : null,
    pinned: Boolean(pinRes && pinRes.data && pinRes.data.ok),
    error: ok ? null : res,
  };
}

async function editTelegramCaption(token, chatId, messageId, payload) {
  const res = await httpsJson(`https://api.telegram.org/bot${token}/editMessageCaption`, "POST", {
    chat_id: chatId,
    message_id: messageId,
    caption: payload.htmlCaption,
    parse_mode: "HTML",
    reply_markup: payload.replyMarkup,
  });
  const ok = Boolean(res.data && res.data.ok);
  const desc = String((res.data && res.data.description) || "");
  if (!ok && /message is not modified/i.test(desc)) {
    return { ok: true, unchanged: true, messageId };
  }
  return {
    ok,
    messageId,
    error: ok ? null : res,
  };
}

async function editBaleCaption(token, chatId, messageId, payload) {
  const plainCaption = payload.baleCaption || payload.plainCaption;
  const htmlCaption = payload.baleHtmlCaption || null;
  const markup = payload.baleReplyMarkup || payload.replyMarkup;
  let htmlModeOk = false;
  let res = null;
  if (htmlCaption) {
    res = await httpsJson(`https://tapi.bale.ai/bot${token}/editMessageCaption`, "POST", {
      chat_id: chatId,
      message_id: messageId,
      caption: htmlCaption,
      parse_mode: "HTML",
      reply_markup: markup,
    });
    htmlModeOk = Boolean(res.data && res.data.ok);
  }
  if (!res || !res.data || !res.data.ok) {
    res = await httpsJson(`https://tapi.bale.ai/bot${token}/editMessageCaption`, "POST", {
      chat_id: chatId,
      message_id: messageId,
      caption: plainCaption,
      reply_markup: markup,
    });
  }
  if (!res.data || !res.data.ok) {
    res = await httpsJson(`https://tapi.bale.ai/bot${token}/editMessageCaption`, "POST", {
      chat_id: chatId,
      message_id: messageId,
      caption: plainCaption,
    });
  }
  const ok = Boolean(res.data && res.data.ok);
  return {
    ok,
    htmlModeOk,
    messageId,
    error: ok ? null : res,
  };
}

function uploadRubikaWithCurl(uploadUrl, jpegBuf, maxTimeSec = 45, connectTimeoutSec = 15) {
  const curlBin = process.platform === "win32" ? "curl.exe" : "curl";
  const tmpPath = path.join(os.tmpdir(), `ellmarrt-rubika-${process.pid}-${Date.now()}.jpg`);
  fs.writeFileSync(tmpPath, jpegBuf);
  try {
    const out = execFileSync(
      curlBin,
      [
        "-4",
        "-sS",
        "--connect-timeout",
        String(connectTimeoutSec),
        "--max-time",
        String(maxTimeSec),
        "-F",
        `file=@${tmpPath};type=image/jpeg`,
        uploadUrl,
      ],
      { encoding: "utf8", timeout: (maxTimeSec + 5) * 1000 }
    );
    try {
      return { status: 200, data: JSON.parse(out) };
    } catch {
      return { status: 200, raw: String(out).slice(0, 500) };
    }
  } catch (err) {
    return {
      status: 0,
      code: err.code || null,
      error: String(err.stderr || err.message || err).slice(0, 500),
    };
  } finally {
    try {
      fs.unlinkSync(tmpPath);
    } catch {}
  }
}

async function requestRubikaUploadUrl(base) {
  const reqUpload = await httpsJson(`${base}/requestSendFile`, "POST", { type: "Image" }, 20000);
  const uploadUrl = reqUpload.data && reqUpload.data.data && reqUpload.data.data.upload_url;
  const preFileId = reqUpload.data && reqUpload.data.data && reqUpload.data.data.file_id;
  return { reqUpload, uploadUrl, preFileId };
}

async function uploadRubikaImage(base, jpegBuf) {
  const uploadTimeoutMs = 45000;
  const first = await requestRubikaUploadUrl(base);
  if (!first.uploadUrl) {
    return { ok: false, step: "requestSendFile", error: first.reqUpload };
  }
  const upRes = await httpsMultipart(
    first.uploadUrl,
    {},
    { file: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } },
    uploadTimeoutMs
  );
  let fileId =
    (upRes.data && upRes.data.file_id) ||
    (upRes.data && upRes.data.data && upRes.data.data.file_id);
  if (fileId) {
    return { ok: true, fileId, attempt: 1, jpegBytes: jpegBuf.length, uploadHost: (() => { try { return new URL(first.uploadUrl).hostname; } catch { return null; } })() };
  }

  // Retry with a BRAND-NEW upload_url (never reuse an expired Rubika upload URL)
  await sleep(1500);
  const second = await requestRubikaUploadUrl(base);
  if (!second.uploadUrl) {
    return { ok: false, step: "requestSendFile_retry", error: second.reqUpload, firstError: upRes };
  }
  let retryRes = uploadRubikaWithCurl(second.uploadUrl, jpegBuf, 45, 15);
  if (retryRes.code === "ENOENT") {
    retryRes = await httpsMultipart(
      second.uploadUrl,
      {},
      { file: { buffer: jpegBuf, filename: "ellmarrt.jpg", contentType: "image/jpeg" } },
      uploadTimeoutMs
    );
  }
  fileId =
    (retryRes.data && retryRes.data.file_id) ||
    (retryRes.data && retryRes.data.data && retryRes.data.data.file_id) ||
    second.preFileId;
  let uploadHost = null;
  try {
    uploadHost = new URL(second.uploadUrl).hostname;
  } catch {}
  if (fileId) {
    return { ok: true, fileId, attempt: 2, jpegBytes: jpegBuf.length, uploadHost };
  }
  const vpnHint =
    (upRes.status === 0 && (upRes.error === "TIMEOUT" || /ETIMEDOUT|ECONN/i.test(upRes.error || ""))) ||
    (retryRes.status === 0 && /timed out|timeout|reset|refused/i.test(retryRes.error || ""));
  return {
    ok: false,
    step: "uploadFile",
    uploadHost,
    jpegBytes: jpegBuf.length,
    vpnHint,
    error: upRes,
    curlFallback: retryRes,
  };
}

async function sendRubika(token, chatId, jpegBuf, payload, opts = {}) {
  const base = `https://botapi.rubika.ir/v3/${token}`;
  const up = await uploadRubikaImage(base, jpegBuf, opts);
  if (!up.ok) return up;
  const fileId = up.fileId;
  const metadata = buildRubikaMetadata(payload.plainCaption);
  let metadataOk = false;
  let sendRes = await httpsJson(`${base}/sendFile`, "POST", {
    chat_id: chatId,
    file_id: fileId,
    text: payload.plainCaption,
    metadata,
  });
  if (sendRes.data && sendRes.data.status === "OK") {
    metadataOk = true;
  } else {
    sendRes = await httpsJson(`${base}/sendFile`, "POST", {
      chat_id: chatId,
      file_id: fileId,
      text: payload.plainCaption,
    });
    if (!(sendRes.data && sendRes.data.status === "OK")) {
      sendRes = await httpsJson(`${base}/sendMessage`, "POST", {
        chat_id: chatId,
        file_id: fileId,
        text: payload.plainCaption,
        metadata,
      });
      if (sendRes.data && sendRes.data.status === "OK") {
        metadataOk = true;
      } else {
        sendRes = await httpsJson(`${base}/sendMessage`, "POST", {
          chat_id: chatId,
          file_id: fileId,
          text: payload.plainCaption,
        });
      }
    }
  }
  const ok = Boolean(sendRes.data && sendRes.data.status === "OK");
  const messageId = (sendRes.data && sendRes.data.data && sendRes.data.data.message_id) || null;
  return {
    ok,
    metadataOk,
    messageId,
    fileId,
    error: ok ? null : sendRes,
  };
}

async function editRubikaMessage(token, chatId, messageId, payload) {
  const base = `https://botapi.rubika.ir/v3/${token}`;
  const metadata = buildRubikaMetadata(payload.plainCaption);
  let metadataOk = false;
  let txtRes = await httpsJson(`${base}/editMessageText`, "POST", {
    chat_id: chatId,
    message_id: String(messageId),
    text: payload.plainCaption,
    metadata,
  });
  if (txtRes.data && txtRes.data.status === "OK") {
    metadataOk = true;
  } else {
    txtRes = await httpsJson(`${base}/editMessageText`, "POST", {
      chat_id: chatId,
      message_id: String(messageId),
      text: payload.plainCaption,
    });
  }
  const ok = Boolean(txtRes.data && txtRes.data.status === "OK");
  return {
    ok,
    metadataOk,
    messageId,
    error: ok ? null : txtRes,
  };
}

function syncRepoForChannels() {
  const git = (args, opts = {}) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", ...opts });
  git(["fetch", "origin", "main"]);
  const localHead = git(["rev-parse", "HEAD"]).trim();
  const remoteHead = git(["rev-parse", "origin/main"]).trim();
  if (localHead === remoteHead) return { synced: true, action: "up_to_date", head: localHead.slice(0, 8) };
  const dirty = git(["status", "--porcelain"])
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => l.slice(3).trim().replace(/^"|"$/g, ""));
  const nonDocs = dirty.filter((p) => !p.startsWith("docs/"));
  if (nonDocs.length > 0) {
    return { synced: false, action: "skipped_dirty_non_docs", dirty: nonDocs };
  }
  if (dirty.length > 0) {
    git(["checkout", "--", "docs"]);
  }
  git(["pull", "--ff-only", "origin", "main"]);
  return { synced: true, action: "pulled", head: git(["rev-parse", "HEAD"]).trim().slice(0, 8) };
}

function commitAndPushChannelState(productId) {
  const git = (args, opts = {}) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", ...opts });
  const changed = git(["status", "--porcelain", "--", "data/channel-posted.json"]).trim();
  if (!changed) return { committed: false, pushed: false };
  git(["add", "data/channel-posted.json"]);
  git([
    "-c",
    "user.name=yasinfadayiee",
    "-c",
    "user.email=yasinfadayiee@users.noreply.github.com",
    "commit",
    "-m",
    `chore(channels): post daily fresh lookbook ${productId}`,
  ]);
  let rebased = false;
  const remainingDirty = git(["status", "--porcelain"]).trim();
  if (!remainingDirty) {
    git(["fetch", "origin", "main"]);
    git(["pull", "--rebase", "origin", "main"]);
    rebased = true;
  }
  git(["push", "origin", "main"]);
  return { committed: true, rebased, pushed: true, head: git(["rev-parse", "HEAD"]).trim().slice(0, 8) };
}

async function flushRubikaRetries(cfg, state, products, CATEGORIES, maxLetter, dryRun = false) {
  const retryReport = { action: "retry-rubika", dryRun, attempted: [] };
  if (!(state.welcome.rubika && state.welcome.rubika.ok)) {
    const wp = buildWelcomePayload(products, maxLetter);
    if (fs.existsSync(wp.photoPath)) {
      const res = dryRun
        ? { ok: true, dryRun: true }
        : await sendRubika(cfg.rubika.token, cfg.rubika.chatId, await encodeRubikaJpeg(wp.photoPath), wp, { retryMode: true });
      retryReport.attempted.push({ kind: "welcome", result: res });
      if (res.ok && !dryRun) {
        state.welcome.rubika = { ok: true, messageId: res.messageId || null, at: new Date().toISOString() };
        saveState(state);
      }
      if (res.vpnHint) {
        return { ...retryReport, abortedEarly: "rubika_upload_timeout_vpn" };
      }
    }
  }
  for (const [idStr, entry] of Object.entries(state.products)) {
    const p = products.find((x) => x.id === Number(idStr));
    if (!p || !p.inStock) continue;
    const looks = Array.isArray(entry.looks) && entry.looks.length ? entry.looks : [entry];
    for (const look of looks) {
      if (look.rubika && look.rubika.ok) continue;
      const pp = buildProductPayload(p, CATEGORIES, { photoPath: look.photoFile || null });
      if (!fs.existsSync(pp.photoPath)) continue;
      const res = dryRun
        ? { ok: true, dryRun: true, photo: pp.photoPath }
        : await sendRubika(cfg.rubika.token, cfg.rubika.chatId, await encodeRubikaJpeg(pp.photoPath), pp, { retryMode: true });
      retryReport.attempted.push({ id: p.id, comboKey: look.comboKey || null, result: res });
      if (res.ok && !dryRun) {
        look.rubika = { ok: true, messageId: res.messageId || null, at: new Date().toISOString() };
        if (look !== entry) entry.rubika = look.rubika;
        saveState(state);
      }
      if (res.vpnHint) {
        return { ...retryReport, abortedEarly: "rubika_upload_timeout_vpn" };
      }
      await sleep(1200);
    }
  }
  return retryReport;
}

function validateFreshPhoto(p, photoPath, state, requireFresh) {
  if (!photoPath || !fs.existsSync(photoPath)) {
    throw new Error(`Missing photo file: ${photoPath}`);
  }
  const absPhoto = path.resolve(photoPath);
  const hash = sha256File(absPhoto);
  if (!requireFresh) return hash;

  const geminiRef = path.join(ROOT, "src-images", "gemini", `${p.id}.webp`);
  const webHero = path.join(ROOT, "assets", "p", `${mainBase(p)}-960.webp`);
  for (const existing of [geminiRef, webHero]) {
    if (absPhoto.toLowerCase() === path.resolve(existing).toLowerCase()) {
      throw new Error(`FRESH_PHOTO_VIOLATION: --photo cannot point directly to website hero image (${existing}).`);
    }
    if (fs.existsSync(existing) && sha256File(existing) === hash) {
      throw new Error(`FRESH_PHOTO_VIOLATION: Image sha256 matches existing website hero image (${existing}).`);
    }
  }
  if ((state.postedImageHashes || []).includes(hash)) {
    throw new Error(`DUPLICATE_IMAGE_HASH: Image sha256 ${hash.slice(0, 12)} was already posted to channels.`);
  }
  return hash;
}

(async () => {
  loadExternalEnv();
  const args = parseArgs(process.argv.slice(2));

  if (args.autoPlan) {
    let syncRes = null;
    try {
      syncRes = syncRepoForChannels();
    } catch (err) {
      syncRes = { synced: false, error: err.message };
    }
    const { products, CATEGORIES } = load();
    const state = readState();
    const plan = planNext(products, CATEGORIES, state, { forcedId: args.ids.length ? args.ids[0] : null, slot: args.slot });
    plan.pendingImageJsonRel = ".cache/channel-looks/pending-image.json";
    plan.sync = syncRes;
    const outPath = path.resolve(ROOT, args.out || ".cache/channel-looks/pending-plan.json");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(plan, null, 2) + "\n", "utf8");
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

  const { products, CATEGORIES } = load();
  const maxLetter = maxLetterOf(products);
  const state = readState();

  if (args.autoPublish) {
    const planFile = path.join(LOOKS_DIR, "pending-plan.json");
    const imgFile = path.join(LOOKS_DIR, "pending-image.json");
    if (!fs.existsSync(planFile) || !fs.existsSync(imgFile)) {
      throw new Error("Missing .cache/channel-looks/pending-plan.json or pending-image.json");
    }
    const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
    const imgInfo = JSON.parse(fs.readFileSync(imgFile, "utf8"));
    const genPath = imgInfo.generatedImagePath;
    if (!genPath || !fs.existsSync(genPath)) {
      throw new Error(`Generated image not found: ${genPath}`);
    }
    await normalizeLookPhoto(genPath, plan.suggestedOutputPathRel);
    args.ids = [Number(plan.id)];
    args.photo = plan.suggestedOutputPathRel;
    args.combo = plan.comboKey;
    args.requireFreshPhoto = true;
    args.platform = "all";
  }

  if (args.normalizePhoto) {
    if (!args.out) {
      console.error("--normalize-photo requires --out <path>");
      process.exit(1);
    }
    const res = await normalizeLookPhoto(args.normalizePhoto, args.out);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (args.planNext) {
    const forcedId = args.ids.length ? args.ids[0] : null;
    const plan = planNext(products, CATEGORIES, state, { forcedId, slot: args.slot });
    if (args.out) {
      const absOut = path.resolve(ROOT, args.out);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, JSON.stringify(plan, null, 2) + "\n", "utf8");
    }
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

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

  if (!args.dryRun && !args.probeChannels) {
    for (const t of targets) {
      if (!cfg[t].token) {
        console.error(`Missing token for platform "${t}". Set env vars or ${ENV_FALLBACK}`);
        process.exit(1);
      }
    }
  }

  if (args.probeChannels) {
    const probe = { action: "probe-channels", at: new Date().toISOString(), telegram: {}, bale: {}, rubika: {} };
    const timed = async (fn) => {
      const t0 = Date.now();
      const res = await fn();
      return { elapsedMs: Date.now() - t0, ...res };
    };

    if (cfg.telegram.token) {
      probe.telegram = await timed(async () => {
        const me = await httpsJson(`https://api.telegram.org/bot${cfg.telegram.token}/getMe`, "GET", null, 15000);
        const chat = await httpsJson(`https://api.telegram.org/bot${cfg.telegram.token}/getChat`, "POST", { chat_id: cfg.telegram.chatId }, 15000);
        const ok = Boolean(me.data && me.data.ok && chat.data && chat.data.ok);
        return {
          ok,
          meStatus: me.status,
          meOk: Boolean(me.data && me.data.ok),
          botUsername: (me.data && me.data.result && me.data.result.username) || null,
          chatStatus: chat.status,
          chatOk: Boolean(chat.data && chat.data.ok),
          chatUsername: (chat.data && chat.data.result && chat.data.result.username) || null,
          error: ok ? null : { me: me.error || (me.data && me.data.description), chat: chat.error || (chat.data && chat.data.description) },
        };
      });
    } else {
      probe.telegram = { ok: false, error: "MISSING_TOKEN" };
    }

    if (cfg.bale.token) {
      probe.bale = await timed(async () => {
        const me = await httpsJson(`https://tapi.bale.ai/bot${cfg.bale.token}/getMe`, "GET", null, 15000);
        const chat = await httpsJson(`https://tapi.bale.ai/bot${cfg.bale.token}/getChat`, "POST", { chat_id: cfg.bale.chatId }, 15000);
        const cnt = await httpsJson(`https://tapi.bale.ai/bot${cfg.bale.token}/getChatMemberCount`, "POST", { chat_id: cfg.bale.chatId }, 15000);
        const ok = Boolean(me.data && me.data.ok && chat.data && chat.data.ok);
        return {
          ok,
          meStatus: me.status,
          meOk: Boolean(me.data && me.data.ok),
          botUsername: (me.data && me.data.result && me.data.result.username) || null,
          chatStatus: chat.status,
          chatOk: Boolean(chat.data && chat.data.ok),
          chatUsername: (chat.data && chat.data.result && chat.data.result.username) || null,
          memberCount: (cnt.data && cnt.data.ok && cnt.data.result) || null,
          error: ok ? null : { me: me.error || (me.data && me.data.description), chat: chat.error || (chat.data && chat.data.description) },
        };
      });
    } else {
      probe.bale = { ok: false, error: "MISSING_TOKEN" };
    }

    if (cfg.rubika.token) {
      probe.rubika = await timed(async () => {
        const base = `https://botapi.rubika.ir/v3/${cfg.rubika.token}`;
        const me = await httpsJson(`${base}/getMe`, "POST", {}, 20000);
        const chat = await httpsJson(`${base}/getChat`, "POST", { chat_id: cfg.rubika.chatId }, 20000);
        const heroPath = path.join(ROOT, "assets", "img", "hero-campaign-1600.webp");
        let uploadProbe = { ok: false, error: "MISSING_HERO_IMAGE" };
        if (fs.existsSync(heroPath)) {
          const jpg = await encodeRubikaJpeg(heroPath);
          uploadProbe = await uploadRubikaImage(base, jpg);
        }
        const ok = Boolean(
          me.data && me.data.status === "OK" &&
          chat.data && chat.data.status === "OK" &&
          uploadProbe.ok
        );
        return {
          ok,
          meStatus: me.status,
          meOk: Boolean(me.data && me.data.status === "OK"),
          botUsername: (me.data && me.data.data && me.data.data.bot && me.data.data.bot.username) || null,
          chatStatus: chat.status,
          chatOk: Boolean(chat.data && chat.data.status === "OK"),
          chatUsername: (chat.data && chat.data.data && chat.data.data.chat && chat.data.data.chat.username) || null,
          uploadOk: Boolean(uploadProbe.ok),
          uploadAttempt: uploadProbe.attempt || null,
          uploadHost: uploadProbe.uploadHost || null,
          jpegBytes: uploadProbe.jpegBytes || null,
          uploadError: uploadProbe.ok ? null : { step: uploadProbe.step, vpnHint: Boolean(uploadProbe.vpnHint), error: uploadProbe.error, curlFallback: uploadProbe.curlFallback || null },
        };
      });
    } else {
      probe.rubika = { ok: false, error: "MISSING_TOKEN" };
    }

    console.log(JSON.stringify(probe, null, 2));
    if (!probe.telegram.ok || !probe.bale.ok) process.exitCode = 1;
    return;
  }

  let cloudMeta = null;
  if (args.cloudPublish) {
    const plan = planNext(products, CATEGORIES, state, {
      forcedId: args.ids.length ? args.ids[0] : null,
      slot: args.slot,
    });
    const hasGeminiKey = Boolean((process.env.GEMINI_API_KEY || "").trim());
    if (hasGeminiKey) {
      let gen;
      try {
        gen = await generateLookbookViaGeminiApi(plan.referencePhoto, plan.imagePrompt);
      } catch (err) {
        console.log(
          JSON.stringify(
            {
              ok: false,
              action: "cloud-publish",
              id: plan.id,
              comboKey: plan.comboKey,
              error: err.message,
              details: err.details || null,
            },
            null,
            2
          )
        );
        process.exit(1);
      }
      const tmpRaw = path.join(os.tmpdir(), `ellmarrt-cloud-gen-${process.pid}-${Date.now()}.bin`);
      fs.writeFileSync(tmpRaw, gen.buffer);
      try {
        await normalizeLookPhoto(tmpRaw, plan.suggestedOutputPathRel);
      } finally {
        try {
          fs.unlinkSync(tmpRaw);
        } catch {}
      }
      args.ids = [Number(plan.id)];
      args.photo = plan.suggestedOutputPathRel;
      args.combo = plan.comboKey;
      args.requireFreshPhoto = true;
      args.platform = "all";
      cloudMeta = { mode: "gemini_generated", model: gen.model, comboKey: plan.comboKey, id: plan.id };
    } else if (args.allowStudioFallback) {
      const entry = state.products[String(plan.id)] || {};
      const alreadyAll = targets.every((t) => entry[t] && entry[t].ok);
      if (alreadyAll) {
        console.log(
          JSON.stringify(
            {
              ok: true,
              skipped: true,
              reason: "ALL_STUDIO_PRODUCTS_ALREADY_POSTED",
              id: plan.id,
            },
            null,
            2
          )
        );
        return;
      }
      args.ids = [Number(plan.id)];
      args.photo = plan.referencePhotoRel;
      args.combo = null;
      args.requireFreshPhoto = false;
      args.platform = "all";
      cloudMeta = { mode: "studio_fallback", id: plan.id };
    } else {
      console.log(
        JSON.stringify(
          {
            ok: false,
            skipped: true,
            reason: "MISSING_GEMINI_API_KEY",
            message: "Set GEMINI_API_KEY secret to generate Nano Banana Pro lookbook photos in the cloud without lowering quality.",
          },
          null,
          2
        )
      );
      return;
    }
  }

  if (args.syncBios) {
    const bios = buildChannelBios(products, maxLetter);
    const lengths = {
      telegramChannelDesc: bios.telegramChannelDesc.length,
      baleChannelDesc: bios.baleChannelDesc.length,
      rubikaChannelDesc: bios.rubikaChannelDesc.length,
      telegramBotShortDesc: bios.telegramBotShortDesc.length,
      telegramBotDesc: bios.telegramBotDesc.length,
    };
    if (args.dryRun) {
      console.log(JSON.stringify({ action: "sync-bios", dryRun: true, lengths, bios }, null, 2));
      return;
    }
    const results = {};
    if (targets.includes("telegram")) {
      results.telegramChannel = await httpsJson(
        `https://api.telegram.org/bot${cfg.telegram.token}/setChatDescription`,
        "POST",
        { chat_id: cfg.telegram.chatId, description: bios.telegramChannelDesc }
      );
      results.telegramBotShort = await httpsJson(
        `https://api.telegram.org/bot${cfg.telegram.token}/setMyShortDescription`,
        "POST",
        { short_description: bios.telegramBotShortDesc }
      );
      results.telegramBotDesc = await httpsJson(
        `https://api.telegram.org/bot${cfg.telegram.token}/setMyDescription`,
        "POST",
        { description: bios.telegramBotDesc }
      );
    }
    if (targets.includes("bale")) {
      results.baleChannel = await httpsJson(
        `https://tapi.bale.ai/bot${cfg.bale.token}/setChatDescription`,
        "POST",
        { chat_id: cfg.bale.chatId, description: bios.baleChannelDesc }
      );
    }
    if (targets.includes("rubika")) {
      results.rubikaNote = "manual_in_app_required (Rubika Bot API v3 does not expose setChatDescription)";
    }
    console.log(JSON.stringify({ action: "sync-bios", dryRun: false, lengths, results, rubikaChannelDesc: bios.rubikaChannelDesc }, null, 2));
    return;
  }

  if (args.refreshCaptions) {
    const refreshReport = { action: "refresh-captions", dryRun: args.dryRun, platforms: targets, welcome: {}, products: [] };
    const wp = buildWelcomePayload(products, maxLetter);
    for (const t of targets) {
      if (t !== "telegram" && t !== "bale" && t !== "rubika") continue;
      const wEntry = state.welcome[t];
      if (!wEntry || !wEntry.ok || !wEntry.messageId) continue;
      if (args.dryRun) {
        refreshReport.welcome[t] = {
          messageId: wEntry.messageId,
          length: t === "telegram" ? wp.htmlCaption.length : t === "bale" ? wp.baleCaption.length : wp.plainCaption.length,
          caption: t === "telegram" ? wp.htmlCaption : t === "bale" ? wp.baleCaption : wp.plainCaption,
        };
      } else {
        const res =
          t === "telegram"
            ? await editTelegramCaption(cfg.telegram.token, cfg.telegram.chatId, wEntry.messageId, wp)
            : t === "bale"
              ? await editBaleCaption(cfg.bale.token, cfg.bale.chatId, wEntry.messageId, wp)
              : await editRubikaMessage(cfg.rubika.token, cfg.rubika.chatId, wEntry.messageId, wp);
        refreshReport.welcome[t] = res;
        await sleep(500);
      }
    }

    for (const [idStr, entry] of Object.entries(state.products)) {
      const p = products.find((x) => x.id === Number(idStr));
      if (!p) {
        refreshReport.products.push({ id: Number(idStr), error: "missing_product" });
        continue;
      }
      const pp = buildProductPayload(p, CATEGORIES, {});
      const row = { id: p.id, title: shortTitle(p), results: {} };
      for (const t of targets) {
        if (t !== "telegram" && t !== "bale" && t !== "rubika") continue;
        const msgIds = new Set();
        const looks = Array.isArray(entry.looks) ? entry.looks : [];
        for (const look of looks) {
          if (look && look[t] && look[t].ok && look[t].messageId) msgIds.add(look[t].messageId);
        }
        if (entry[t] && entry[t].ok && entry[t].messageId) msgIds.add(entry[t].messageId);
        if (!msgIds.size) continue;

        if (args.dryRun) {
          row.results[t] = {
            messageIds: [...msgIds],
            length: t === "telegram" ? pp.htmlCaption.length : t === "bale" ? pp.baleCaption.length : pp.plainCaption.length,
            caption: t === "telegram" ? pp.htmlCaption : t === "bale" ? pp.baleCaption : pp.plainCaption,
          };
        } else {
          row.results[t] = [];
          for (const msgId of msgIds) {
            const res =
              t === "telegram"
                ? await editTelegramCaption(cfg.telegram.token, cfg.telegram.chatId, msgId, pp)
                : t === "bale"
                  ? await editBaleCaption(cfg.bale.token, cfg.bale.chatId, msgId, pp)
                  : await editRubikaMessage(cfg.rubika.token, cfg.rubika.chatId, msgId, pp);
            row.results[t].push(res);
            await sleep(500);
          }
        }
      }
      refreshReport.products.push(row);
    }
    console.log(JSON.stringify(refreshReport, null, 2));
    return;
  }

  if (args.retryRubika) {
    if (!cfg.rubika.token && !args.dryRun) {
      console.error("Missing RUBIKA_BOT_TOKEN");
      process.exit(1);
    }
    const retryReport = await flushRubikaRetries(cfg, state, products, CATEGORIES, maxLetter, args.dryRun);
    if (args.push && !args.dryRun) {
      try {
        retryReport.git = commitAndPushChannelState("rubika-flush");
      } catch (err) {
        retryReport.git = { committed: false, error: err.message };
      }
    }
    console.log(JSON.stringify(retryReport, null, 2));
    if (
      retryReport.abortedEarly ||
      (retryReport.attempted.length > 0 && !retryReport.attempted.some((a) => a.result && a.result.ok))
    ) {
      process.exitCode = 1;
    }
    return;
  }

  const report = { dryRun: args.dryRun, cloudMeta, welcome: null, products: [] };

  if (args.welcome) {
    const wp = buildWelcomePayload(products, maxLetter);
    const jpegBuf = await encodeJpeg(wp.photoPath);
    const rubikaBuf = targets.includes("rubika") ? await encodeRubikaJpeg(wp.photoPath) : jpegBuf;
    const row = { action: "welcome", photoPath: path.relative(ROOT, wp.photoPath), results: {} };
    if (args.dryRun) {
      row.previewCaption = wp.plainCaption;
      for (const t of targets) row.results[t] = state.welcome[t] && state.welcome[t].ok ? "already_posted" : "would_post";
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
              : await sendRubika(cfg.rubika.token, cfg.rubika.chatId, rubikaBuf, wp);
        row.results[t] = r;
        if (r.ok) state.welcome[t] = { ok: true, messageId: r.messageId || null, at: new Date().toISOString() };
      }
      saveState(state);
    }
    report.welcome = row;
  }

  const customPlain = args.captionFile ? fs.readFileSync(path.resolve(ROOT, args.captionFile), "utf8") : null;
  const customHtml = args.htmlCaptionFile ? fs.readFileSync(path.resolve(ROOT, args.htmlCaptionFile), "utf8") : null;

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

  if (args.requireFreshPhoto && selected.length > 1) {
    console.error("--require-fresh-photo with --photo only supports 1 product per invocation.");
    process.exit(1);
  }

  for (let idx = 0; idx < selected.length; idx++) {
    const p = selected[idx];
    const pp = buildProductPayload(p, CATEGORIES, {
      photoPath: args.photo,
      captionPlain: customPlain,
      captionHtml: customHtml,
    });
    if (!fs.existsSync(pp.photoPath)) {
      report.products.push({ id: p.id, title: shortTitle(p), error: "photo_missing", photoPath: pp.photoPath });
      continue;
    }

    let photoSha256;
    try {
      photoSha256 = validateFreshPhoto(p, pp.photoPath, state, args.requireFreshPhoto);
    } catch (err) {
      report.products.push({ id: p.id, title: shortTitle(p), error: err.message });
      if (args.requireFreshPhoto) {
        console.log(JSON.stringify(report, null, 2));
        process.exit(2);
      }
      continue;
    }

    const isFreshCustomLook = Boolean(args.photo && !(state.postedImageHashes || []).includes(photoSha256));
    const jpegBuf = await encodeJpeg(pp.photoPath);
    const rubikaBuf = targets.includes("rubika") ? await encodeRubikaJpeg(pp.photoPath) : jpegBuf;
    const entry = state.products[String(p.id)] || { title: shortTitle(p), looks: [] };
    if (!Array.isArray(entry.looks)) entry.looks = [];
    const relPhoto = path.relative(ROOT, pp.photoPath).replace(/\\/g, "/");
    const row = {
      id: p.id,
      title: shortTitle(p),
      photoPath: relPhoto,
      sha256: photoSha256,
      htmlLength: pp.htmlCaption.length,
      plainLength: pp.plainCaption.length,
      results: {},
    };

    if (args.dryRun) {
      row.previewHtmlCaption = pp.htmlCaption;
      row.previewPlainCaption = pp.plainCaption;
      for (const t of targets) {
        row.results[t] = !isFreshCustomLook && entry[t] && entry[t].ok ? "already_posted" : "would_post";
      }
    } else {
      const lookRecord = {
        at: new Date().toISOString(),
        comboKey: args.combo || null,
        sha256: photoSha256,
        photoFile: relPhoto,
      };
      let anySuccess = false;
      for (const t of targets) {
        if (!isFreshCustomLook && entry[t] && entry[t].ok) {
          row.results[t] = { skipped: true, reason: "already_posted", existing: entry[t] };
          continue;
        }
        const r =
          t === "telegram"
            ? await sendTelegram(cfg.telegram.token, cfg.telegram.chatId, jpegBuf, pp, false)
            : t === "bale"
              ? await sendBale(cfg.bale.token, cfg.bale.chatId, jpegBuf, pp, false)
              : await sendRubika(cfg.rubika.token, cfg.rubika.chatId, rubikaBuf, pp);
        row.results[t] = r;
        lookRecord[t] = r.ok
          ? { ok: true, messageId: r.messageId || null, at: new Date().toISOString() }
          : { ok: false, step: r.step || null, vpnHint: Boolean(r.vpnHint) };
        if (r.ok) {
          anySuccess = true;
          entry[t] = lookRecord[t];
        }
      }
      entry.title = shortTitle(p);
      entry.postedAt = new Date().toISOString();
      if (anySuccess) {
        entry.looks.push(lookRecord);
        if (!state.postedImageHashes.includes(photoSha256)) {
          state.postedImageHashes.push(photoSha256);
        }
        if (args.combo && !state.usedCombos.includes(args.combo)) {
          state.usedCombos.push(args.combo);
        }
        state.recentPosts.push({
          at: lookRecord.at,
          id: p.id,
          cat: p.cat,
          comboKey: args.combo || null,
          sha256: photoSha256,
        });
        if (state.recentPosts.length > 30) state.recentPosts = state.recentPosts.slice(-30);
      }
      state.products[String(p.id)] = entry;
      saveState(state);
      if (idx < selected.length - 1) await sleep(1800);
    }
    report.products.push(row);
  }

  if ((args.autoPublish || args.cloudPublish) && !args.dryRun) {
    report.rubikaFlush = await flushRubikaRetries(cfg, state, products, CATEGORIES, maxLetter, false);
    if (args.autoPublish || args.push) {
      try {
        report.git = commitAndPushChannelState(args.ids[0]);
      } catch (err) {
        report.git = { committed: false, error: err.message };
      }
    }
  }

  console.log(JSON.stringify(report, null, 2));
})();
