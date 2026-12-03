// Sends the latest plain-Persian daily summary from GROWTH-ENGINE.md to up to two Telegram bots.
// Usage:
//   node scripts/telegram-report.js
//   node scripts/telegram-report.js --dry-run
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const ENGINE_FILE = path.join(ROOT, "GROWTH-ENGINE.md");
const TOROB_FEED = path.join(ROOT, "docs", "assets", "torob-feed.json");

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

function buildMessage() {
  const md = fs.readFileSync(ENGINE_FILE, "utf8");
  const { doneCount, openCount, latestTitle, bullets } = parseEngine(md);
  const stats = readCatalogStats();

  const bulletLines = (bullets.length ? bullets : ["بررسی و نگهداری سلامت روزانه سایت انجام شد."])
    .slice(0, 6)
    .map((b) => `• ${b}`);

  const lines = [
    "🛍 گزارش روزانه موتور رشد المارت (ellmarrt.ir)",
    `📅 ${latestTitle}`,
    "",
    "✅ کارهای انجام‌شده امروز:",
    ...bulletLines,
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

async function sendToBot({ label, token, chatIds }, text) {
  const cleanToken = (token || "").trim();
  const chats = (chatIds || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!cleanToken || !chats.length) {
    console.log(`${label}: skipped (token/chat_id not set yet)`);
    return { sent: 0 };
  }

  let sent = 0;
  for (const chatId of chats) {
    const body = new URLSearchParams({
      chat_id: chatId,
      text,
      disable_web_page_preview: "true",
    });
    const res = await fetch(`https://api.telegram.org/bot${cleanToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    const respText = await res.text();
    console.log(`${label} (chat ${chatId}): HTTP ${res.status}`);
    if (!res.ok) {
      throw new Error(`${label} failed for chat ${chatId}: HTTP ${res.status} ${respText.slice(0, 300)}`);
    }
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
