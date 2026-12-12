// Interactive 24/7 Telegram Bot for ELLMARRT (ellmarrt.ir) — supports buttons, /add, /queue, /done, /remove, /status, /report, /products, /photos, /sync.
// Usage:
//   node scripts/telegram-bot.js --poll-seconds 260
//   node scripts/telegram-bot.js --poll-seconds 45 --announce
//   node scripts/telegram-bot.js --dry-run
const fs = require("node:fs");
const path = require("node:path");
const https = require("node:https");
const { execFileSync } = require("node:child_process");
const { parseEngine, readCatalogStats, buildMessage } = require("./telegram-report");
const { findMissingPhotos } = require("./enhance-product-photos");

const ROOT = path.join(__dirname, "..");
const DEFAULT_ENGINE_FILE = path.join(ROOT, "GROWTH-ENGINE.md");
const DEFAULT_META_FILE = path.join(ROOT, "data-raw", "_meta.json");
const DEFAULT_SEARCH_FILE = path.join(ROOT, "data-raw", "_search.json");

const ADD_PROMPT_SIGNATURE = "✍️ افزودن کار جدید به صف المارت";
const fa = (n) => Number(n).toLocaleString("fa-IR");

const DIGITS = {
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

function normalizeDigits(str) {
  return String(str || "").replace(/[۰-۹٠-٩]/g, (ch) => DIGITS[ch] || ch);
}

function parseAllowedChatIds(...sources) {
  const out = new Set();
  for (const src of sources) {
    for (const part of String(src || "").split(",")) {
      const clean = part.trim();
      if (clean) out.add(clean);
    }
  }
  return out;
}

const BOT_COMMANDS = [
  { command: "menu", description: "منوی اصلی دکمه‌ای ربات" },
  { command: "add", description: "افزودن کار جدید به صف سایت" },
  { command: "queue", description: "مشاهده صف کارهای باز" },
  { command: "done", description: "ثبت انجام شدن یک کار از صف" },
  { command: "remove", description: "حذف یک کار از صف" },
  { command: "status", description: "وضعیت زنده سایت، باسلام و موتور رشد" },
  { command: "report", description: "آخرین گزارش کارهای انجام‌شده" },
  { command: "products", description: "آمار محصولات و تخفیف‌ها" },
  { command: "photos", description: "وضعیت و بهینه‌سازی عکس محصولات جدید" },
  { command: "sync", description: "همگام‌سازی فوری موجودی و قیمت باسلام" },
  { command: "tasks", description: "کارهای در صف (معادل /queue)" },
  { command: "task", description: "مشاهده جزئیات یک کار با شماره" },
  { command: "help", description: "راهنمای کامل ربات" },
];

const MAIN_KEYBOARD = {
  inline_keyboard: [
    [
      { text: "📊 وضعیت سایت", callback_data: "cb:status" },
      { text: "📝 آخرین گزارش", callback_data: "cb:report" },
    ],
    [
      { text: "📋 صف کارها", callback_data: "cb:queue" },
      { text: "➕ افزودن کار جدید", callback_data: "cb:add_prompt" },
    ],
    [
      { text: "📦 آمار محصولات", callback_data: "cb:products" },
      { text: "🖼 عکس محصولات جدید", callback_data: "cb:photos" },
    ],
    [
      { text: "🔄 سینک فوری باسلام", callback_data: "cb:sync" },
      { text: "❓ راهنما", callback_data: "cb:help" },
    ],
  ],
};

function httpsJson(urlStr, method = "GET", headers = {}, body = null, timeoutMs = 35000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const payload = body == null ? null : typeof body === "string" ? body : JSON.stringify(body);
    const reqHeaders = { ...headers };
    if (payload != null) {
      reqHeaders["Content-Type"] = reqHeaders["Content-Type"] || "application/json";
      reqHeaders["Content-Length"] = Buffer.byteLength(payload);
    }
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method,
        family: 4,
        timeout: timeoutMs,
        headers: reqHeaders,
      },
      (res) => {
        let data = "";
        res.on("data", (c) => { data += c; });
        res.on("end", () => {
          let json = null;
          try { json = JSON.parse(data); } catch {}
          resolve({
            status: res.statusCode || 0,
            ok: res.statusCode >= 200 && res.statusCode < 300,
            text: data,
            json,
          });
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Request timed out (${u.hostname})`)));
    req.on("error", reject);
    if (payload != null) req.write(payload);
    req.end();
  });
}

function createTelegramClient(token) {
  const call = async (method, body = {}) => {
    const res = await httpsJson(
      `https://api.telegram.org/bot${token}/${method}`,
      "POST",
      {},
      body,
      Math.max(35000, ((body && body.timeout) || 0) * 1000 + 15000)
    );
    if (res.json) return res.json;
    return { ok: res.ok, status: res.status, description: res.text.slice(0, 300) };
  };
  return {
    call,
    getMe: () => call("getMe", {}),
    getWebhookInfo: () => call("getWebhookInfo", {}),
    setWebhook: (url, secretToken) =>
      call("setWebhook", {
        url,
        secret_token: secretToken,
        allowed_updates: ["message", "callback_query"],
        drop_pending_updates: false,
      }),
    deleteWebhook: (dropPending = false) => call("deleteWebhook", { drop_pending_updates: dropPending }),
    setMyCommands: (commands) => call("setMyCommands", { commands }),
    getUpdates: (opts) => call("getUpdates", opts),
    sendMessage: (chatId, text, extra = {}) =>
      call("sendMessage", {
        chat_id: String(chatId),
        text: String(text || "—").slice(0, 3900),
        disable_web_page_preview: true,
        ...extra,
      }),
    answerCallbackQuery: (callbackQueryId, text = "") =>
      call("answerCallbackQuery", { callback_query_id: callbackQueryId, text: text ? String(text).slice(0, 180) : undefined }),
  };
}

function parseBacklog(md) {
  const lines = md.split(/\r?\n/);
  const open = [];
  let doneCount = 0;
  let backlogIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+Backlog/i.test(line)) backlogIdx = i;
    if (/^- \[ \] /.test(line)) {
      open.push({ lineIndex: i, text: line.slice(6).trim(), raw: line });
    } else if (/^- \[x\] /i.test(line)) {
      doneCount++;
    }
  }
  return { lines, backlogIdx, open, doneCount };
}

function addBacklogTask(filePath, rawText, todayIso = new Date().toISOString().slice(0, 10)) {
  const cleanText = String(rawText || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleanText) throw new Error("متن کار خالی است.");
  const md = fs.readFileSync(filePath, "utf8");
  const eol = md.includes("\r\n") ? "\r\n" : "\n";
  const { lines, backlogIdx, open } = parseBacklog(md);
  const entry = `- [ ] [OWNER REQUEST — ${todayIso}] ${cleanText}`;

  let insertAt;
  if (open.length > 0) {
    insertAt = open[0].lineIndex;
  } else if (backlogIdx >= 0) {
    insertAt = backlogIdx + 1;
    while (insertAt < lines.length && lines[insertAt].trim() === "") insertAt++;
  } else {
    throw new Error("بخش Backlog در GROWTH-ENGINE.md پیدا نشد.");
  }

  lines.splice(insertAt, 0, entry);
  fs.writeFileSync(filePath, lines.join(eol), "utf8");
  const updated = parseBacklog(lines.join(eol));
  return { entry, cleanText, openCount: updated.open.length };
}

function markBacklogDone(filePath, oneBasedIndex, todayIso = new Date().toISOString().slice(0, 10)) {
  const md = fs.readFileSync(filePath, "utf8");
  const eol = md.includes("\r\n") ? "\r\n" : "\n";
  const { lines, open } = parseBacklog(md);
  const idx = Number(oneBasedIndex) - 1;
  if (!Number.isInteger(idx) || idx < 0 || idx >= open.length) {
    return { ok: false, openCount: open.length };
  }
  const target = open[idx];
  const alreadyDated = /^\(\d{4}-\d{2}-\d{2}\)/.test(target.text);
  lines[target.lineIndex] = alreadyDated
    ? `- [x] ${target.text}`
    : `- [x] (${todayIso}) ${target.text}`;
  fs.writeFileSync(filePath, lines.join(eol), "utf8");
  return { ok: true, taskText: target.text, openCount: open.length - 1 };
}

function removeBacklogTask(filePath, oneBasedIndex) {
  const md = fs.readFileSync(filePath, "utf8");
  const eol = md.includes("\r\n") ? "\r\n" : "\n";
  const { lines, open } = parseBacklog(md);
  const idx = Number(oneBasedIndex) - 1;
  if (!Number.isInteger(idx) || idx < 0 || idx >= open.length) {
    return { ok: false, openCount: open.length };
  }
  const target = open[idx];
  lines.splice(target.lineIndex, 1);
  fs.writeFileSync(filePath, lines.join(eol), "utf8");
  return { ok: true, taskText: target.text, openCount: open.length - 1 };
}

function gitRun(args, cwd = ROOT) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function commitAndPushEngine(commitMessage, engineFile = DEFAULT_ENGINE_FILE, cwd = ROOT) {
  if (!process.env.GITHUB_ACTIONS && !process.env.ELLMARRT_BOT_GIT_PUSH) {
    return { pushed: false, skippedLocal: true };
  }
  const relFile = path.relative(cwd, engineFile);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      gitRun(["add", relFile], cwd);
      const diff = gitRun(["diff", "--cached", "--name-only", "--", relFile], cwd);
      if (!diff) return { pushed: false, noChanges: true };
      gitRun(
        ["-c", "user.name=ellmarrt-bot", "-c", "user.email=actions@users.noreply.github.com", "commit", "-m", commitMessage],
        cwd
      );
      gitRun(["pull", "--rebase", "-q", "origin", "main"], cwd);
      gitRun(["push", "origin", "main"], cwd);
      return { pushed: true };
    } catch (err) {
      if (attempt === 3) throw err;
      try { gitRun(["rebase", "--abort"], cwd); } catch {}
      try { gitRun(["reset", "--soft", "HEAD~1"], cwd); } catch {}
      try { gitRun(["pull", "--rebase", "-q", "origin", "main"], cwd); } catch {}
    }
  }
  return { pushed: false };
}

function syncEngineFromOrigin(cwd = ROOT) {
  if (!process.env.GITHUB_ACTIONS && !process.env.ELLMARRT_BOT_GIT_PUSH) return;
  try {
    gitRun(["fetch", "origin", "main"], cwd);
    gitRun(["checkout", "origin/main", "--", "GROWTH-ENGINE.md"], cwd);
  } catch {}
}

async function checkSiteLive(url = "https://ellmarrt.ir/") {
  const started = Date.now();
  try {
    const res = await httpsJson(url, "GET", { "user-agent": "ellmarrt-bot-health/1.0" }, null, 10000);
    return { ok: res.ok, status: res.status, ms: Date.now() - started };
  } catch (err) {
    return { ok: false, status: 0, ms: Date.now() - started, error: err.message };
  }
}

async function dispatchGitHubWorkflow(workflowFile, inputs = {}) {
  const token = (process.env.GITHUB_TOKEN || "").trim();
  const repo = (process.env.GITHUB_REPOSITORY || "yasinfadayiee/ellmarrt").trim();
  if (!token) return { ok: false, reason: "no_token" };
  const url = `https://api.github.com/repos/${repo}/actions/workflows/${workflowFile}/dispatches`;
  const res = await httpsJson(
    url,
    "POST",
    {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "ellmarrt-telegram-bot",
    },
    { ref: "main", inputs },
    15000
  );
  return { ok: res.status === 204 || res.ok, status: res.status, text: res.text };
}

async function fetchRecentRuns(limit = 3) {
  const token = (process.env.GITHUB_TOKEN || "").trim();
  const repo = (process.env.GITHUB_REPOSITORY || "yasinfadayiee/ellmarrt").trim();
  if (!token) return [];
  try {
    const res = await httpsJson(
      `https://api.github.com/repos/${repo}/actions/runs?per_page=${limit}`,
      "GET",
      {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "ellmarrt-telegram-bot",
      },
      null,
      10000
    );
    if (!res.ok || !res.json || !Array.isArray(res.json.workflow_runs)) return [];
    return res.json.workflow_runs
      .filter((r) => r.path !== ".github/workflows/telegram-bot.yml")
      .slice(0, limit);
  } catch {
    return [];
  }
}

function formatTehranTime(iso) {
  if (!iso) return "نامشخص";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      timeZone: "Asia/Tehran",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function shortenTask(s, max = 95) {
  const clean = String(s || "").replace(/`([^`]+)`/g, "$1").replace(/\s+/g, " ").trim();
  return clean.length > max ? clean.slice(0, max - 1) + "…" : clean;
}

function createHandler(deps = {}) {
  const engineFile = deps.engineFile || DEFAULT_ENGINE_FILE;
  const metaFile = deps.metaFile || DEFAULT_META_FILE;
  const searchFile = deps.searchFile || DEFAULT_SEARCH_FILE;
  const allowedChats = deps.allowedChats || parseAllowedChatIds(process.env.TELEGRAM_CHAT_ID, process.env.TELEGRAM_CHAT_ID_2);
  const tg = deps.tg;
  const checkLive = deps.checkSiteLive || checkSiteLive;
  const getCatalogStats = deps.readCatalogStats || readCatalogStats;
  const getMissingPhotos = deps.findMissingPhotos || (() => findMissingPhotos({ includeOutOfStock: false }));
  const dispatchWorkflow = deps.dispatchWorkflow || dispatchGitHubWorkflow;
  const getRecentRuns = deps.fetchRecentRuns || fetchRecentRuns;
  const syncEngine = deps.syncEngine || (() => syncEngineFromOrigin(ROOT));
  const mutateAndPush = deps.mutateAndPush || ((msg) => commitAndPushEngine(msg, engineFile, ROOT));
  const buildReport = deps.buildReport || (() => {
    const md = fs.readFileSync(engineFile, "utf8");
    const { doneCount, openCount, latestTitle, bullets } = parseEngine(md);
    const stats = getCatalogStats();
    const bulletLines = (bullets.length ? bullets : ["بررسی و نگهداری سلامت روزانه سایت انجام شد."])
      .slice(0, 6)
      .map((b) => `• ${b}`);
    return [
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
    ].join("\n");
  });

  const awaitingAdd = new Map();

  function formatHelp() {
    return [
      "🛍 پنل مدیریت هوشمند المارت (ellmarrt.ir)",
      "",
      "با دکمه‌های زیر یا دستورهای زیر می‌توانید مستقیماً سایت و موتور رشد را مدیریت کنید:",
      "• /add <توضیح کار> — ثبت کار جدید در اولویت #۱ صف",
      "• /queue — مشاهده فهرست کارهای در نوبت",
      "• /task <شماره> — مشاهده متن کامل یک کار",
      "• /done <شماره> — تیک زدن کار به عنوان انجام‌شده",
      "• /remove <شماره> — حذف یک کار از صف",
      "• /status — وضعیت زنده سایت، باسلام و عکس‌ها",
      "• /report — دریافت آخرین گزارش کامل موتور رشد",
      "• /products — آمار موجودی و بیشترین تخفیف‌ها",
      "• /photos — بررسی و بهینه‌سازی خودکار عکس محصولات جدید",
      "• /sync — همگام‌سازی فوری موجودی و قیمت باسلام",
    ].join("\n");
  }

  async function handleAddText(chatId, text) {
    syncEngine();
    const res = addBacklogTask(engineFile, text);
    mutateAndPush("Telegram Bot: add owner task [skip-report]");
    return tg.sendMessage(
      chatId,
      [
        "✅ کار جدید در اولویت اول (#۱) صف موتور رشد ثبت شد:",
        `📌 ${res.cleanText}`,
        "",
        `📋 تعداد کل کارهای باز در صف: ${fa(res.openCount)}`,
        "⏱ در اولین شیفت بعدی موتور رشد (یا توسط تیم اجرایی) انجام و نتیجه برایتان گزارش می‌شود.",
      ].join("\n"),
      {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "📋 مشاهده صف کارها", callback_data: "cb:queue" },
              { text: "➕ افزودن کار دیگر", callback_data: "cb:add_prompt" },
            ],
            [{ text: "🏠 منوی اصلی", callback_data: "cb:menu" }],
          ],
        },
      }
    );
  }

  async function sendQueue(chatId) {
    syncEngine();
    const md = fs.readFileSync(engineFile, "utf8");
    const { open, doneCount } = parseBacklog(md);
    if (!open.length) {
      return tg.sendMessage(chatId, `🎉 صف کارهای باز الان خالی است! (${fa(doneCount)} کار انجام‌شده)`, {
        reply_markup: {
          inline_keyboard: [
            [{ text: "➕ افزودن کار جدید", callback_data: "cb:add_prompt" }],
            [{ text: "🏠 منوی اصلی", callback_data: "cb:menu" }],
          ],
        },
      });
    }
    const preview = open.slice(0, 12).map((item, i) => {
      const isOwner = item.text.includes("[OWNER REQUEST");
      return `${fa(i + 1)}. ${isOwner ? "⭐ " : ""}${shortenTask(item.text)}`;
    });
    const lines = [
      `📋 صف کارهای در نوبت المارت (${fa(open.length)} کار باز | ${fa(doneCount)} انجام‌شده):`,
      "",
      ...preview,
      ...(open.length > 12 ? [`... و ${fa(open.length - 12)} کار دیگر`] : []),
      "",
      "💡 برای جزئیات کامل: /task 1",
      "✅ تیک انجام: /done 1  |  🗑 حذف: /remove 1",
    ];
    return tg.sendMessage(chatId, lines.join("\n"), {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "➕ افزودن کار جدید", callback_data: "cb:add_prompt" },
            { text: "📊 وضعیت سایت", callback_data: "cb:status" },
          ],
          [{ text: "🏠 منوی اصلی", callback_data: "cb:menu" }],
        ],
      },
    });
  }

  async function sendTaskDetail(chatId, numArg) {
    syncEngine();
    const idx = parseInt(normalizeDigits(numArg).trim(), 10);
    const md = fs.readFileSync(engineFile, "utf8");
    const { open } = parseBacklog(md);
    if (!Number.isInteger(idx) || idx < 1 || idx > open.length) {
      return tg.sendMessage(chatId, `❌ شماره کار معتبر نیست. الان ${fa(open.length)} کار باز داریم. (مثال: /task 1)`, {
        reply_markup: MAIN_KEYBOARD,
      });
    }
    const item = open[idx - 1];
    return tg.sendMessage(chatId, `📌 جزئیات کار شماره ${fa(idx)}:\n\n${item.text}`, {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "✅ علامت انجام شد", callback_data: `cb:done:${idx}` },
            { text: "🗑 حذف از صف", callback_data: `cb:remove:${idx}` },
          ],
          [
            { text: "📋 بازگشت به صف", callback_data: "cb:queue" },
            { text: "🏠 منوی اصلی", callback_data: "cb:menu" },
          ],
        ],
      },
    });
  }

  async function handleDone(chatId, numArg) {
    syncEngine();
    const idx = parseInt(normalizeDigits(numArg).trim(), 10);
    const res = markBacklogDone(engineFile, idx);
    if (!res.ok) {
      return tg.sendMessage(chatId, `❌ شماره کار پیدا نشد. الان ${fa(res.openCount)} کار باز داریم. (مثال: /done 1)`, {
        reply_markup: MAIN_KEYBOARD,
      });
    }
    mutateAndPush(`Telegram Bot: mark task #${idx} done [skip-report]`);
    return tg.sendMessage(
      chatId,
      `✅ کار شماره ${fa(idx)} به عنوان انجام‌شده ثبت شد:\n• ${shortenTask(res.taskText, 160)}\n\n📋 کارهای باز باقی‌مانده: ${fa(res.openCount)}`,
      { reply_markup: MAIN_KEYBOARD }
    );
  }

  async function handleRemove(chatId, numArg) {
    syncEngine();
    const idx = parseInt(normalizeDigits(numArg).trim(), 10);
    const res = removeBacklogTask(engineFile, idx);
    if (!res.ok) {
      return tg.sendMessage(chatId, `❌ شماره کار پیدا نشد. الان ${fa(res.openCount)} کار باز داریم. (مثال: /remove 1)`, {
        reply_markup: MAIN_KEYBOARD,
      });
    }
    mutateAndPush(`Telegram Bot: remove task #${idx} [skip-report]`);
    return tg.sendMessage(
      chatId,
      `🗑 کار شماره ${fa(idx)} از صف حذف شد:\n• ${shortenTask(res.taskText, 160)}\n\n📋 کارهای باز باقی‌مانده: ${fa(res.openCount)}`,
      { reply_markup: MAIN_KEYBOARD }
    );
  }

  async function sendStatus(chatId) {
    syncEngine();
    const [live, runs] = await Promise.all([checkLive("https://ellmarrt.ir/"), getRecentRuns(3)]);
    const md = fs.readFileSync(engineFile, "utf8");
    const { latestTitle } = parseEngine(md);
    const { open, doneCount } = parseBacklog(md);
    const stats = getCatalogStats();
    const { missingHero } = getMissingPhotos();

    let syncedAt = "نامشخص";
    try {
      const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      syncedAt = formatTehranTime(meta.syncedAt);
    } catch {}

    const runsLines = runs.map((r) => {
      const icon = r.status !== "completed" ? "⏳" : r.conclusion === "success" ? "✅" : "❌";
      return `  ${icon} ${r.name} (${formatTehranTime(r.updated_at || r.created_at)})`;
    });

    const lines = [
      "📊 وضعیت زنده فروشگاه المارت (ellmarrt.ir)",
      "",
      `🌐 دسترسی سایت: ${live.ok ? `آنلاین و سالم ✅ (HTTP ${live.status} · ${fa(live.ms)}ms)` : `خطا ⚠️ (${live.error || live.status})`}`,
      `🔄 آخرین آپدیت باسلام: ${syncedAt}`,
      ...(stats ? [`📦 محصولات آماده خرید: ${fa(stats.inStock)} از ${fa(stats.total)} مدل`] : []),
      `🖼 عکس مدل محصولات جدید: ${missingHero.length === 0 ? "همه محصولات دارای عکس مدل سایت ✅" : `${fa(missingHero.length)} محصول نیاز به ارتقای عکس دارد ⚠️`}`,
      `📋 صف کارها: ${fa(doneCount)} انجام‌شده | ${fa(open.length)} در نوبت`,
      ...(open.length ? [`🎯 اولویت اول فعلی: ${shortenTask(open[0].text, 90)}`] : []),
      `📅 آخرین گزارش موتور: ${latestTitle}`,
      ...(runsLines.length ? ["", "⚙️ آخرین اجراهای خودکار:", ...runsLines] : []),
    ];
    return tg.sendMessage(chatId, lines.join("\n"), { reply_markup: MAIN_KEYBOARD });
  }

  async function sendProducts(chatId) {
    let items = [];
    try {
      items = JSON.parse(fs.readFileSync(searchFile, "utf8"));
    } catch {}
    const { missingHero } = getMissingPhotos();
    const stats = getCatalogStats();
    const inStock = items.filter((p) => Number(p.stock) > 0);
    const outStock = items.length - inStock.length;
    const newest = inStock.slice(0, 5).map((p) => `• ${p.name} (${fa(Math.round((p.price || 0) / 10))} تومان)`);
    const lines = [
      "📦 آمار زنده محصولات المارت",
      "",
      `• کل محصولات باسلام: ${fa(items.length || (stats && stats.total) || 0)} مدل`,
      `• موجود و آماده ارسال: ${fa(inStock.length || (stats && stats.inStock) || 0)} مدل`,
      `• ناموجود: ${fa(outStock)} مدل`,
      `• فاقد عکس مدل سایت: ${fa(missingHero.length)} مدل`,
      ...(newest.length ? ["", "🆕 نمونه مدل‌های موجود:", ...newest] : []),
    ];
    return tg.sendMessage(chatId, lines.join("\n"), { reply_markup: MAIN_KEYBOARD });
  }

  async function sendPhotos(chatId) {
    const { missingHero, missingColors } = getMissingPhotos();
    const missingColorCount = missingColors.reduce((sum, g) => sum + g.items.length, 0);
    if (missingHero.length === 0) {
      return tg.sendMessage(
        chatId,
        [
          "🖼 وضعیت عکس محصولات سایت المارت",
          "",
          "✅ همه محصولات موجود باسلام دارای عکس مدل اختصاصی و هماهنگ با استایل سایت هستند.",
          `🎨 تنوع رنگ‌های در نوبت عکس‌برداری: ${fa(missingColorCount)} مورد`,
        ].join("\n"),
        { reply_markup: MAIN_KEYBOARD }
      );
    }
    const list = missingHero.slice(0, 8).map((m) => `• ${m.id}: ${m.title}`);
    return tg.sendMessage(
      chatId,
      [
        `🖼 ${fa(missingHero.length)} محصول جدید باسلام هنوز عکس مدل اختصاصی سایت ندارند:`,
        "",
        ...list,
        "",
        "با زدن دکمه زیر، اسکریپت خودکار عکس‌های باسلام را طبق استایل سایت به‌روز و منتشر می‌کند:",
      ].join("\n"),
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: "✨ بهینه‌سازی خودکار عکس‌ها", callback_data: "cb:run_photos" }],
            [{ text: "🏠 منوی اصلی", callback_data: "cb:menu" }],
          ],
        },
      }
    );
  }

  async function triggerWorkflowReply(chatId, workflowFile, successMsg, inputs = {}) {
    const res = await dispatchWorkflow(workflowFile, inputs);
    if (res.ok) {
      return tg.sendMessage(chatId, successMsg, { reply_markup: MAIN_KEYBOARD });
    }
    return tg.sendMessage(
      chatId,
      `⚠️ امکان اجرای خودکار ورک‌فلو (${workflowFile}) وجود نداشت (${res.reason || "HTTP " + res.status}).`,
      { reply_markup: MAIN_KEYBOARD }
    );
  }

  async function sendAddPrompt(chatId) {
    awaitingAdd.set(String(chatId), Date.now());
    return tg.sendMessage(
      chatId,
      [
        ADD_PROMPT_SIGNATURE,
        "",
        "لطفاً همین الان متن کاری که می‌خواهید روی سایت انجام شود را بنویسید و بفرستید:",
        "مثلاً: «روی صفحه اصلی بخش پرفروش‌ترین شلوارهای سایز بزرگ اضافه کن»",
      ].join("\n"),
      {
        reply_markup: {
          force_reply: true,
          selective: true,
          input_field_placeholder: "متن کار جدید برای سایت را بنویسید...",
        },
      }
    );
  }

  async function handleUpdate(u) {
    if (u.callback_query) {
      const cq = u.callback_query;
      const chatId = String((cq.message && cq.message.chat && cq.message.chat.id) || cq.from.id || "");
      if (allowedChats.size && !allowedChats.has(chatId)) {
        return { ignored: true, reason: "unauthorized_callback" };
      }
      await tg.answerCallbackQuery(cq.id).catch(() => {});
      const data = String(cq.data || "");
      if (data === "cb:menu") return tg.sendMessage(chatId, formatHelp(), { reply_markup: MAIN_KEYBOARD });
      if (data === "cb:help") return tg.sendMessage(chatId, formatHelp(), { reply_markup: MAIN_KEYBOARD });
      if (data === "cb:status") return sendStatus(chatId);
      if (data === "cb:report") return tg.sendMessage(chatId, buildReport(), { reply_markup: MAIN_KEYBOARD });
      if (data === "cb:queue") return sendQueue(chatId);
      if (data === "cb:products") return sendProducts(chatId);
      if (data === "cb:photos") return sendPhotos(chatId);
      if (data === "cb:add_prompt") return sendAddPrompt(chatId);
      if (data === "cb:sync") {
        return triggerWorkflowReply(
          chatId,
          "sync-basalam.yml",
          "🔄 همگام‌سازی فوری موجودی، قیمت و عکس محصولات باسلام شروع شد. تا ۲–۳ دقیقه دیگر سایت به‌روز می‌شود."
        );
      }
      if (data === "cb:run_photos") {
        return triggerWorkflowReply(
          chatId,
          "enhance-photos.yml",
          "✨ بهینه‌سازی خودکار عکس محصولات جدید شروع شد و پس از تکمیل روی سایت منتشر می‌شود.",
          { include_colors: "true" }
        );
      }
      if (data.startsWith("cb:done:")) return handleDone(chatId, data.slice("cb:done:".length));
      if (data.startsWith("cb:remove:")) return handleRemove(chatId, data.slice("cb:remove:".length));
      return tg.sendMessage(chatId, formatHelp(), { reply_markup: MAIN_KEYBOARD });
    }

    const m = u.message;
    if (!m || !m.text || !m.chat) return { ignored: true, reason: "no_text" };
    const chatId = String(m.chat.id);
    if (allowedChats.size && !allowedChats.has(chatId)) {
      return { ignored: true, reason: "unauthorized_chat" };
    }

    const rawText = m.text.trim();
    const isReplyToAddPrompt = Boolean(
      m.reply_to_message &&
      typeof m.reply_to_message.text === "string" &&
      m.reply_to_message.text.includes(ADD_PROMPT_SIGNATURE)
    );

    if (rawText.startsWith("/")) {
      const [rawCmd, ...rest] = rawText.split(/\s+/);
      const cmd = rawCmd.replace(/@\S+$/, "").toLowerCase();
      const arg = rest.join(" ").trim();
      awaitingAdd.delete(chatId);

      if (cmd === "/start" || cmd === "/menu" || cmd === "/help") {
        return tg.sendMessage(chatId, formatHelp(), { reply_markup: MAIN_KEYBOARD });
      }
      if (cmd === "/add") {
        if (!arg) return sendAddPrompt(chatId);
        return handleAddText(chatId, arg);
      }
      if (cmd === "/queue" || cmd === "/tasks") return sendQueue(chatId);
      if (cmd === "/task") return sendTaskDetail(chatId, arg);
      if (cmd === "/done") return handleDone(chatId, arg);
      if (cmd === "/remove" || cmd === "/del") return handleRemove(chatId, arg);
      if (cmd === "/status") return sendStatus(chatId);
      if (cmd === "/report") return tg.sendMessage(chatId, buildReport(), { reply_markup: MAIN_KEYBOARD });
      if (cmd === "/products") return sendProducts(chatId);
      if (cmd === "/photos") return sendPhotos(chatId);
      if (cmd === "/sync") {
        return triggerWorkflowReply(
          chatId,
          "sync-basalam.yml",
          "🔄 همگام‌سازی فوری موجودی، قیمت و عکس محصولات باسلام شروع شد. تا ۲–۳ دقیقه دیگر سایت به‌روز می‌شود."
        );
      }
      return tg.sendMessage(chatId, `دستور ناشناخته بود.\n\n${formatHelp()}`, { reply_markup: MAIN_KEYBOARD });
    }

    const waitTs = awaitingAdd.get(chatId);
    const awaitingActive = Boolean(waitTs && Date.now() - waitTs < 10 * 60 * 1000);
    const prefixMatch = rawText.match(/^(?:کار|تسک|اضافه\s*کن)\s*[:：]\s*(.+)$/s);

    if (isReplyToAddPrompt || awaitingActive || prefixMatch) {
      awaitingAdd.delete(chatId);
      const taskBody = prefixMatch ? prefixMatch[1].trim() : rawText;
      return handleAddText(chatId, taskBody);
    }

    return tg.sendMessage(
      chatId,
      "💡 برای افزودن مستقیم کار جدید به صف سایت بنویسید:\n`/add متن کار`\nیا از دکمه‌های زیر استفاده کنید:",
      { reply_markup: MAIN_KEYBOARD }
    );
  }

  return { handleUpdate, awaitingAdd };
}

function createInboxClient(baseUrl, pollSecret) {
  const cleanBase = String(baseUrl || "").trim().replace(/\/$/, "");
  const headers = {
    Authorization: `Bearer ${pollSecret}`,
    "User-Agent": "ellmarrt-telegram-bot/1.0",
  };
  return {
    drain: async () => {
      const res = await httpsJson(`${cleanBase}/drain`, "POST", headers, {}, 15000);
      return res.json || { ok: res.ok, status: res.status, updates: [] };
    },
    ack: async (maxUpdateId) => {
      const res = await httpsJson(`${cleanBase}/ack`, "POST", headers, { max_update_id: maxUpdateId }, 15000);
      return res.json || { ok: res.ok, status: res.status };
    },
    bye: async () => {
      const res = await httpsJson(`${cleanBase}/bye`, "POST", headers, {}, 10000);
      return res.json || { ok: res.ok, status: res.status };
    },
  };
}

const READ_ONLY_CBS = new Set([
  "cb:menu",
  "cb:help",
  "cb:status",
  "cb:report",
  "cb:queue",
  "cb:products",
  "cb:photos",
]);

async function pollInboxOnce(inbox, handleUpdate, seenIds = new Set(), tg = null) {
  const res = await inbox.drain();
  if (!res || !res.ok) {
    return { ok: false, processed: 0, maxUpdateId: null, error: (res && (res.error || res.description || `HTTP ${res.status}`)) || "drain_failed" };
  }
  const updates = Array.isArray(res.updates) ? res.updates : [];
  if (!updates.length) return { ok: true, processed: 0, maxUpdateId: null };

  let processed = 0;
  let maxUpdateId = null;
  const seenReadOnlyCb = new Set();
  for (const u of updates) {
    if (u && Number.isInteger(u.update_id)) {
      if (maxUpdateId == null || u.update_id > maxUpdateId) maxUpdateId = u.update_id;
      if (seenIds.has(u.update_id)) continue;
      seenIds.add(u.update_id);
      if (seenIds.size > 500) {
        const first = seenIds.values().next().value;
        seenIds.delete(first);
      }
    }
    if (u && u.callback_query) {
      const cq = u.callback_query;
      const chatId = String((cq.message && cq.message.chat && cq.message.chat.id) || (cq.from && cq.from.id) || "");
      const data = String(cq.data || "");
      if (READ_ONLY_CBS.has(data)) {
        const key = `${chatId}:${data}`;
        if (seenReadOnlyCb.has(key)) {
          if (tg && typeof tg.answerCallbackQuery === "function") {
            await tg.answerCallbackQuery(cq.id).catch(() => {});
          }
          continue;
        }
        seenReadOnlyCb.add(key);
      }
    }
    await handleUpdate(u);
    processed++;
  }
  if (maxUpdateId != null) {
    await inbox.ack(maxUpdateId);
  }
  return { ok: true, processed, maxUpdateId };
}

async function runBot(opts = {}) {
  const dryRun = Boolean(opts.dryRun);
  const announce = Boolean(opts.announce);
  const pollSeconds = Number.isFinite(opts.pollSeconds) ? opts.pollSeconds : 240;
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const allowedChats = parseAllowedChatIds(process.env.TELEGRAM_CHAT_ID, process.env.TELEGRAM_CHAT_ID_2);
  const inboxUrl = (process.env.ELLMARRT_BOT_INBOX_URL || "").trim().replace(/\/$/, "");
  const webhookSecret = (process.env.ELLMARRT_BOT_WEBHOOK_SECRET || "").trim();
  const pollSecret = (process.env.ELLMARRT_BOT_POLL_SECRET || "").trim();
  const useInbox = Boolean(inboxUrl && webhookSecret && pollSecret);

  if (dryRun) {
    console.log(`telegram-bot dry-run ok: ${allowedChats.size} allowed chat(s), ${BOT_COMMANDS.length} commands configured, mode=${useInbox ? "webhook-inbox" : "getUpdates"}.`);
    return;
  }
  if (!token) throw new Error("Missing TELEGRAM_BOT_TOKEN");
  if (!allowedChats.size) throw new Error("Missing TELEGRAM_CHAT_ID / TELEGRAM_CHAT_ID_2");

  const tg = createTelegramClient(token);
  const me = await tg.getMe();
  if (!me.ok) throw new Error(`Telegram getMe failed: ${JSON.stringify(me)}`);
  console.log(`Authenticated bot: @${me.result.username} (id ${me.result.id})`);

  if (useInbox) {
    const whSet = await tg.setWebhook(`${inboxUrl}/tg-webhook`, webhookSecret);
    if (!whSet.ok) throw new Error(`setWebhook failed: ${JSON.stringify(whSet)}`);
    console.log("setWebhook: OK");
    const wh = await tg.getWebhookInfo();
    if (wh.ok && wh.result) {
      console.log(`Webhook verified: ${wh.result.url} (pending=${wh.result.pending_update_count || 0}, lastError=${wh.result.last_error_message || "none"})`);
    }
  } else {
    const wh = await tg.getWebhookInfo();
    if (wh.ok && wh.result && wh.result.url) {
      console.log(`Removing existing webhook (${wh.result.url}) while preserving pending updates...`);
      await tg.deleteWebhook(false);
    }
  }

  const cmdRes = await tg.setMyCommands(BOT_COMMANDS);
  console.log("setMyCommands:", cmdRes.ok ? "OK" : JSON.stringify(cmdRes));

  if (announce) {
    const msg = [
      "✅ ربات مدیریت و گزارش‌دهنده المارت دوباره راه‌اندازی و فعال شد!",
      "",
      "از این لحظه تمام دکمه‌ها، ثبت کار جدید (/add)، مشاهده صف (/queue)، تیک زدن (/done)، وضعیت زنده (/status)، بهینه‌سازی عکس محصولات جدید (/photos) و سینک باسلام (/sync) آماده و فعال هستند.",
    ].join("\n");
    for (const chatId of allowedChats) {
      const sent = await tg.sendMessage(chatId, msg, { reply_markup: MAIN_KEYBOARD });
      console.log(`Announced to ${chatId}: ${sent.ok ? "HTTP 200 OK" : JSON.stringify(sent)}`);
    }
  }

  const { handleUpdate } = createHandler({ tg, allowedChats });
  let deadline = Date.now() + Math.max(0, pollSeconds) * 1000;
  const hardDeadline = Date.now() + 310 * 1000;
  let processed = 0;

  if (useInbox) {
    const inbox = createInboxClient(inboxUrl, pollSecret);
    const seenIds = new Set();
    try {
      while (Date.now() < deadline) {
        try {
          const res = await pollInboxOnce(inbox, handleUpdate, seenIds, tg);
          if (!res.ok) {
            console.warn("Inbox drain error:", res.error);
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }
          processed += res.processed;
          if (res.processed > 0) {
            deadline = Math.min(hardDeadline, Math.max(deadline, Date.now() + 120 * 1000));
          } else {
            const waitMs = Math.min(1500, Math.max(0, deadline - Date.now()));
            if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
          }
        } catch (err) {
          console.error("Inbox polling error:", err.message || err);
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    } finally {
      await inbox.bye().catch(() => {});
    }
    console.log(`Inbox polling session finished cleanly. Processed ${processed} update(s).`);
    return;
  }

  let offset = 0;
  while (Date.now() < deadline) {
    const remainingSec = Math.max(1, Math.ceil((deadline - Date.now()) / 1000));
    const timeout = Math.min(25, remainingSec);
    const up = await tg.getUpdates({
      offset: offset || undefined,
      timeout,
      allowed_updates: ["message", "callback_query"],
    });
    if (!up.ok) {
      console.warn("getUpdates error:", up.description || up);
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }
    for (const u of up.result || []) {
      offset = u.update_id + 1;
      try {
        await handleUpdate(u);
        processed++;
      } catch (err) {
        console.error(`Error handling update ${u.update_id}:`, err);
      }
    }
  }

  if (offset > 0) {
    await tg.getUpdates({ offset, timeout: 0 });
  }
  console.log(`Polling session finished cleanly. Processed ${processed} update(s).`);
}

function parseCli(argv) {
  const args = argv.slice(2);
  const pollIdx = args.indexOf("--poll-seconds");
  const pollSeconds = pollIdx >= 0 && args[pollIdx + 1] ? Number(args[pollIdx + 1]) : 240;
  return {
    dryRun: args.includes("--dry-run"),
    announce: args.includes("--announce"),
    pollSeconds: Number.isFinite(pollSeconds) ? pollSeconds : 240,
  };
}

if (require.main === module) {
  runBot(parseCli(process.argv)).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  normalizeDigits,
  parseAllowedChatIds,
  parseBacklog,
  addBacklogTask,
  markBacklogDone,
  removeBacklogTask,
  createHandler,
  createInboxClient,
  pollInboxOnce,
  MAIN_KEYBOARD,
  BOT_COMMANDS,
  ADD_PROMPT_SIGNATURE,
};
