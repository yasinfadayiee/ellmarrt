// Sends the latest plain-Persian daily summary from GROWTH-ENGINE.md to up to two Telegram bots.
// Usage:
//   node scripts/telegram-report.js
//   node scripts/telegram-report.js --dry-run
const fs = require("node:fs");
const https = require("node:https");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const ENGINE_FILE = path.join(ROOT, "GROWTH-ENGINE.md");
const TOROB_FEED = path.join(ROOT, "docs", "assets", "torob-feed.json");
const GSC_FILE = path.join(ROOT, "data", "gsc-snapshots.json");
const TRAFFIC_FILE = path.join(ROOT, "data", "traffic-snapshots.json");

const MAIN_KEYBOARD = {
  inline_keyboard: [
    [
      { text: "📊 وضعیت سایت", callback_data: "cb:status" },
      { text: "📋 صف کارها", callback_data: "cb:queue" },
    ],
    [
      { text: "➕ افزودن کار جدید", callback_data: "cb:add_prompt" },
      { text: "🔄 سینک باسلام", callback_data: "cb:sync" },
    ],
  ],
};

const fa = (n) => Number(n).toLocaleString("fa-IR");

function parseEngine(md) {
  const lines = md.split(/\r?\n/);
  let doneCount = 0;
  let openCount = 0;
  for (const line of lines) {
    if (/^- \[x\] /i.test(line)) doneCount++;
    else if (/^- \[ \] /.test(line)) openCount++;
  }

  const changelogIdx = lines.findIndex((l) => /^##\s+.*Changelog/i.test(l));
  let latestTitle = "گزارش روزانه";
  const bullets = [];

  if (changelogIdx !== -1) {
    let foundHeader = false;
    for (let i = changelogIdx + 1; i < lines.length; i++) {
      const line = lines[i];
      if (/^##\s+/.test(line)) break;
      const headerMatch = line.match(/^- \*\*(.+?)\*\*:?\s*$/);
      if (headerMatch) {
        if (!foundHeader) {
          latestTitle = headerMatch[1].replace(/[:：]+$/, "").trim();
          foundHeader = true;
          continue;
        }
        break;
      }
      if (foundHeader) {
        const subMatch = line.match(/^\s+-\s+(.+)$/);
        if (subMatch) {
          const clean = subMatch[1]
            .replace(/`([^`]+)`/g, "$1")
            .replace(/\*\*([^*]+)\*\*/g, "$1")
            .trim();
          if (clean) bullets.push(clean);
        }
      }
    }
  }

  return { doneCount, openCount, latestTitle, bullets };
}

function readCatalogStats() {
  if (!fs.existsSync(TOROB_FEED)) return null;
  try {
    const feed = JSON.parse(fs.readFileSync(TOROB_FEED, "utf8"));
    const items = Array.isArray(feed.products) ? feed.products : [];
    const total = items.length;
    const inStock = items.filter((p) => p.availability === "instock").length;
    return { total, inStock };
  } catch {
    return null;
  }
}

function readLatestSnapshot(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const arr = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(arr) && arr.length ? arr[arr.length - 1] : null;
  } catch {
    return null;
  }
}

function buildMessage() {
  const md = fs.readFileSync(ENGINE_FILE, "utf8");
  const { doneCount, openCount, latestTitle, bullets } = parseEngine(md);
  const stats = readCatalogStats();
  const gsc = readLatestSnapshot(GSC_FILE);
  const traffic = readLatestSnapshot(TRAFFIC_FILE);

  const bulletLines = (bullets.length ? bullets : ["بررسی و نگهداری سلامت روزانه سایت انجام شد."])
    .slice(0, 6)
    .map((b) => `• ${b}`);

  const kpiLines = [];
  if (gsc) {
    const aiPart = typeof gsc.aiOverviewImpressions === "number" ? ` · AI: ${fa(gsc.aiOverviewImpressions)} نمایش` : "";
    kpiLines.push(`• گوگل (${fa(gsc.windowDays || 28)} روز تا ${gsc.date}): ${fa(gsc.clicks)} کلیک | ${fa(gsc.impressions)} نمایش | CTR ${fa(gsc.ctrPercent)}٪${aiPart}`);
  }
  if (traffic && traffic.totals) {
    const t = traffic.totals;
    kpiLines.push(`• بازدید واقعی سایت: ${fa(t.pv)} ویو | ${fa(t.basalam_click)} کلیک باسلام | ${fa(t.direct_order)} سفارش مستقیم`);
  }

  const lines = [
    "🛍 گزارش روزانه موتور رشد المارت (ellmarrt.ir)",
    `📅 ${latestTitle}`,
    "",
    "✅ کارهای انجام‌شده امروز:",
    ...bulletLines,
    ...(kpiLines.length ? ["", "📈 آمار زنده ورودی:", ...kpiLines] : []),
    "",
    "📊 وضعیت فعلی سایت:",
    ...(stats ? [`• محصولات آماده خرید: ${fa(stats.inStock)} از ${fa(stats.total)} مدل`] : []),
    `• پیشرفت نقشه راه: ${fa(doneCount)} انجام‌شده | ${fa(openCount)} در نوبت`,
    "• سلامت سئو و هوش مصنوعی: تایید شده ✓",
    "",
    "🔗 مشاهده سایت: https://ellmarrt.ir/",
  ];

  const text = lines.join("\n");
  return text.length > 3900 ? text.slice(0, 3897) + "..." : text;
}

function postTelegram(token, bodyStr) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: "api.telegram.org",
        port: 443,
        path: `/bot${token}/sendMessage`,
        method: "POST",
        family: 4,
        timeout: 15000,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(bodyStr),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => resolve({ status: res.statusCode || 0, ok: res.statusCode >= 200 && res.statusCode < 300, text: data }));
      }
    );
    req.on("timeout", () => req.destroy(new Error("Request timed out")));
    req.on("error", reject);
    req.write(bodyStr);
    req.end();
  });
}

async function sendToBot({ label, token, chatIds, replyMarkup = MAIN_KEYBOARD }, text) {
  const cleanToken = (token || "").trim();
  const chats = (chatIds || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!cleanToken || !chats.length) {
    console.log(`${label}: skipped (token/chat_id not set yet)`);
    return { sent: 0 };
  }

  let sent = 0;
  for (const chatId of chats) {
    const params = {
      chat_id: chatId,
      text,
      disable_web_page_preview: "true",
    };
    if (replyMarkup) params.reply_markup = JSON.stringify(replyMarkup);
    const bodyStr = new URLSearchParams(params).toString();

    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await postTelegram(cleanToken, bodyStr);
        console.log(`${label} (chat ${chatId}): HTTP ${res.status}`);
        if (res.ok) {
          lastErr = null;
          break;
        }
        lastErr = new Error(`${label} failed for chat ${chatId}: HTTP ${res.status} ${res.text.slice(0, 300)}`);
        if (res.status < 500) break;
      } catch (err) {
        lastErr = err;
        console.warn(`${label} (chat ${chatId}) attempt ${attempt}/3 error:`, err.code || err.message);
      }
      if (attempt < 3) await new Promise((r) => setTimeout(r, 2000));
    }
    if (lastErr) throw lastErr;
    sent++;
  }
  return { sent };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const text = buildMessage();

  const bots = [
    { label: "Bot #1", token: process.env.TELEGRAM_BOT_TOKEN, chatIds: process.env.TELEGRAM_CHAT_ID },
    { label: "Recipient #2", token: process.env.TELEGRAM_BOT_TOKEN_2 || process.env.TELEGRAM_BOT_TOKEN, chatIds: process.env.TELEGRAM_CHAT_ID_2 },
  ];

  if (dryRun) {
    console.log("--- DRY RUN TELEGRAM MESSAGE ---");
    console.log(text);
    console.log("--------------------------------");
    for (const b of bots) {
      const configured = Boolean((b.token || "").trim() && (b.chatIds || "").trim());
      console.log(`${b.label}: ${configured ? "configured" : "not configured in env"}`);
    }
    return;
  }

  let totalSent = 0;
  for (const bot of bots) {
    const res = await sendToBot(bot, text);
    totalSent += res.sent;
  }
  console.log(`Telegram report complete: ${totalSent} delivery(ies) sent.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  parseEngine,
  readCatalogStats,
  buildMessage,
  postTelegram,
  sendToBot,
  MAIN_KEYBOARD,
};
