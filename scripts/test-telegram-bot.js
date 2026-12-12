// Comprehensive unit tests for scripts/telegram-bot.js (all commands, inline buttons, ForceReply, Persian digits, auth).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {
  normalizeDigits,
  parseAllowedChatIds,
  parseBacklog,
  createHandler,
  createInboxClient,
  pollInboxOnce,
  ADD_PROMPT_SIGNATURE,
} = require("./telegram-bot");

function makeTempEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "elm-bot-test-"));
  const engineFile = path.join(dir, "GROWTH-ENGINE.md");
  const metaFile = path.join(dir, "_meta.json");
  const searchFile = path.join(dir, "_search.json");

  fs.writeFileSync(
    engineFile,
    [
      "# ELLMARRT",
      "## Backlog (برنامه اولویت‌بندی‌شده)",
      "",
      "- [x] (2026-12-08) کار قبلی انجام‌شده",
      "- [ ] [SEO] کار اول باز موجود",
      "- [ ] [UX] کار دوم باز موجود",
      "",
      "## گزارش روزانه مدیر پروژه (Changelog)",
      "",
      "- **2026-12-09 (شیفت عصر):**",
      "  - تست یک کار گزارش‌شده",
      "",
    ].join("\n"),
    "utf8"
  );
  fs.writeFileSync(metaFile, JSON.stringify({ syncedAt: "2026-12-12T09:35:00.000Z" }), "utf8");
  fs.writeFileSync(
    searchFile,
    JSON.stringify([
      { id: 70301643, name: "شلوار کتان زیتونی", price: 14500000, stock: 9 },
      { id: 60094668, name: "دورس تمام‌شده", price: 9000000, stock: 0 },
    ]),
    "utf8"
  );

  const sent = [];
  const callbacks = [];
  const dispatched = [];
  const pushedCommits = [];

  const tg = {
    sendMessage: async (chatId, text, extra = {}) => {
      sent.push({ chatId: String(chatId), text, extra });
      return { ok: true };
    },
    answerCallbackQuery: async (id, text = "") => {
      callbacks.push({ id, text });
      return { ok: true };
    },
  };

  const handler = createHandler({
    engineFile,
    metaFile,
    searchFile,
    allowedChats: parseAllowedChatIds("111", "222, 333"),
    tg,
    checkSiteLive: async () => ({ ok: true, status: 200, ms: 42 }),
    readCatalogStats: () => ({ total: 51, inStock: 47 }),
    findMissingPhotos: () => ({ missingHero: [{ id: 70301643, title: "شلوار نمونه" }], missingColors: [] }),
    dispatchWorkflow: async (wf, inputs) => {
      dispatched.push({ wf, inputs });
      return { ok: true, status: 204 };
    },
    fetchRecentRuns: async () => [{ name: "Sync Basalam stock", status: "completed", conclusion: "success", updated_at: "2026-12-12T09:35:00Z" }],
    syncEngine: () => {},
    mutateAndPush: (msg) => { pushedCommits.push(msg); },
  });

  return { dir, engineFile, sent, callbacks, dispatched, pushedCommits, handler };
}

test("normalizeDigits & parseAllowedChatIds", () => {
  assert.equal(normalizeDigits("۱۲۳٤٥"), "12345");
  const ids = parseAllowedChatIds("111, 222", "222, 464123938");
  assert.deepEqual([...ids].sort(), ["111", "222", "464123938"]);
});

test("ignores unauthorized users and handles /start /menu /help", async () => {
  const ctx = makeTempEnv();
  const resBad = await ctx.handler.handleUpdate({ message: { chat: { id: 999 }, text: "/start" } });
  assert.equal(resBad.ignored, true);
  assert.equal(ctx.sent.length, 0);

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/start" } });
  await ctx.handler.handleUpdate({ message: { chat: { id: 222 }, text: "/menu@ellmarrt_bot" } });
  await ctx.handler.handleUpdate({ message: { chat: { id: 333 }, text: "/help" } });
  assert.equal(ctx.sent.length, 3);
  assert.ok(ctx.sent[0].extra.reply_markup.inline_keyboard.length >= 4);
});

test("/add direct, stateless ForceReply, cb:add_prompt follow-up, /queue, /task, /done, /remove with Persian digits", async () => {
  const ctx = makeTempEnv();

  // Direct /add
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/add به فوتر لینک تلگرام اضافه کن" } });
  let parsed = parseBacklog(fs.readFileSync(ctx.engineFile, "utf8"));
  assert.equal(parsed.open.length, 3);
  assert.match(parsed.open[0].text, /OWNER REQUEST.*به فوتر لینک تلگرام اضافه کن/);
  assert.match(ctx.pushedCommits.at(-1), /\[skip-report\]/);

  // Stateless ForceReply follow-up (without awaitingAdd state)
  await ctx.handler.handleUpdate({
    message: {
      chat: { id: 222 },
      text: "بنر روز پدر را برجسته‌تر کن",
      reply_to_message: { text: `${ADD_PROMPT_SIGNATURE}\nمتن را بفرستید` },
    },
  });
  parsed = parseBacklog(fs.readFileSync(ctx.engineFile, "utf8"));
  assert.equal(parsed.open.length, 4);
  assert.match(parsed.open[0].text, /بنر روز پدر را برجسته‌تر کن/);

  // cb:add_prompt -> next plain message
  await ctx.handler.handleUpdate({ callback_query: { id: "cq1", data: "cb:add_prompt", from: { id: 111 }, message: { chat: { id: 111 } } } });
  assert.equal(ctx.callbacks.length, 1);
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "جدول سایز تیشرت را به‌روز کن" } });
  parsed = parseBacklog(fs.readFileSync(ctx.engineFile, "utf8"));
  assert.equal(parsed.open.length, 5);
  assert.match(parsed.open[0].text, /جدول سایز تیشرت را به‌روز کن/);

  // /queue and /tasks and /task ۱
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/queue" } });
  assert.match(ctx.sent.at(-1).text, /۵ کار باز/);
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/tasks" } });
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/task ۱" } });
  assert.match(ctx.sent.at(-1).text, /جدول سایز تیشرت را به‌روز کن/);

  // /done ۱ and /remove ۱
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/done ۱" } });
  parsed = parseBacklog(fs.readFileSync(ctx.engineFile, "utf8"));
  assert.equal(parsed.open.length, 4);
  assert.equal(parsed.doneCount, 2);

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/remove ۱" } });
  parsed = parseBacklog(fs.readFileSync(ctx.engineFile, "utf8"));
  assert.equal(parsed.open.length, 3);

  // Invalid task index handled gracefully
  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/done 999" } });
  assert.match(ctx.sent.at(-1).text, /پیدا نشد/);
});

test("/status, /report, /products, /photos, cb:run_photos, /sync, and plain text fallback", async () => {
  const ctx = makeTempEnv();

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/status" } });
  assert.match(ctx.sent.at(-1).text, /آنلاین و سالم/);

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/report" } });
  assert.match(ctx.sent.at(-1).text, /گزارش روزانه موتور رشد المارت/);

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/products" } });
  assert.match(ctx.sent.at(-1).text, /شلوار کتان زیتونی/);

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/photos" } });
  assert.match(ctx.sent.at(-1).text, /70301643/);

  await ctx.handler.handleUpdate({ callback_query: { id: "cq2", data: "cb:run_photos", from: { id: 111 }, message: { chat: { id: 111 } } } });
  assert.equal(ctx.dispatched.at(-1).wf, "enhance-photos.yml");

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "/sync" } });
  assert.equal(ctx.dispatched.at(-1).wf, "sync-basalam.yml");

  await ctx.handler.handleUpdate({ message: { chat: { id: 111 }, text: "سلام ربات" } });
  assert.match(ctx.sent.at(-1).text, /\/add متن کار/);
});

test("pollInboxOnce drains updates, deduplicates seenIds, and acks max_update_id", async () => {
  const ctx = makeTempEnv();
  const seenIds = new Set([100]);
  const acked = [];
  const mockInbox = {
    drain: async () => ({
      ok: true,
      updates: [
        { update_id: 100, message: { chat: { id: 111 }, text: "/status" } },
        { update_id: 101, message: { chat: { id: 111 }, text: "/status" } },
        { update_id: 102, message: { chat: { id: 111 }, text: "/report" } },
      ],
    }),
    ack: async (id) => {
      acked.push(id);
      return { ok: true };
    },
  };

  const res = await pollInboxOnce(mockInbox, ctx.handler.handleUpdate, seenIds);
  assert.equal(res.ok, true);
  assert.equal(res.processed, 2);
  assert.equal(res.maxUpdateId, 102);
  assert.deepEqual(acked, [102]);
  assert.equal(ctx.sent.length, 2);
});

test("pollInboxOnce coalesces duplicate read-only callback queries in one batch and createInboxClient exposes bye", async () => {
  const ctx = makeTempEnv();
  let answeredDuplicates = 0;
  const mockTg = {
    answerCallbackQuery: async () => { answeredDuplicates++; return { ok: true }; },
  };
  const mockInbox = {
    drain: async () => ({
      ok: true,
      updates: [
        { update_id: 201, callback_query: { id: "c1", data: "cb:photos", from: { id: 111 }, message: { chat: { id: 111 } } } },
        { update_id: 202, callback_query: { id: "c2", data: "cb:photos", from: { id: 111 }, message: { chat: { id: 111 } } } },
      ],
    }),
    ack: async () => ({ ok: true }),
  };

  const res = await pollInboxOnce(mockInbox, ctx.handler.handleUpdate, new Set(), mockTg);
  assert.equal(res.ok, true);
  assert.equal(res.processed, 1);
  assert.equal(res.maxUpdateId, 202);
  assert.equal(answeredDuplicates, 1);
  assert.equal(ctx.sent.length, 1);

  const client = createInboxClient("https://example.workers.dev", "secret");
  assert.equal(typeof client.bye, "function");
});
