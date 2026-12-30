// Cloudflare Worker + D1 webhook inbox & instant GitHub Actions dispatcher for @ELLMARRTAutopilotbot.

function timingSafeEqual(a, b) {
  const sa = new TextEncoder().encode(String(a || ""));
  const sb = new TextEncoder().encode(String(b || ""));
  let diff = sa.length ^ sb.length;
  const max = Math.max(sa.length, sb.length);
  for (let i = 0; i < max; i++) {
    diff |= (sa[i] || 0) ^ (sb[i] || 0);
  }
  return diff === 0;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function isAuthorizedBearer(request, secret) {
  if (!secret) return false;
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  return timingSafeEqual(auth.slice(7).trim(), secret);
}

const ALLOWED_ORIGINS = new Set(["https://ellmarrt.ir", "http://localhost:4173", "http://127.0.0.1:4173"]);
const ALLOWED_EVENTS = new Set(["pv", "basalam_click", "direct_order", "video_play"]);
const BOT_UA_RE = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|facebookexternalhit|whatsapp|telegrambot/i;

function corsHeaders(request) {
  const origin = request.headers.get("origin") || "";
  if (!ALLOWED_ORIGINS.has(origin)) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

function cleanPath(p) {
  const s = String(p || "/").split(/[?#]/)[0].trim();
  if (!s.startsWith("/")) return "/";
  return s.slice(0, 120);
}

function cleanSource(s) {
  const v = String(s || "direct").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
  return v || "direct";
}

async function getMeta(db, key) {
  const row = await db.prepare("SELECT v FROM bot_meta WHERE k = ?").bind(key).first();
  return row && Number.isFinite(Number(row.v)) ? Number(row.v) : 0;
}

async function setMeta(db, key, val) {
  await db
    .prepare("INSERT INTO bot_meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v")
    .bind(key, Math.trunc(Number(val) || 0))
    .run();
}

async function dispatchGitHubRunner(env) {
  const token = (env.GITHUB_DISPATCH_TOKEN || "").trim();
  if (!token) return { ok: false, status: 0, error: "missing_github_dispatch_token" };
  const repo = (env.GITHUB_REPO || "yasinfadayiee/ellmarrt").trim();
  const workflow = (env.GITHUB_WORKFLOW || "telegram-bot.yml").trim();
  const res = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "ellmarrt-bot-inbox/2.0",
      },
      body: JSON.stringify({
        ref: "main",
        inputs: { poll_seconds: "240", announce: "false" },
      }),
    }
  );
  return { ok: res.status === 204 || res.ok, status: res.status };
}

async function ensureRunnerAwake(env, { force = false } = {}) {
  const now = Date.now();
  const [lastDrain, lastDispatch] = await Promise.all([
    getMeta(env.DB, "last_drain_at"),
    getMeta(env.DB, "last_dispatch_at"),
  ]);
  if (!force && (now - lastDrain < 6000 || now - lastDispatch < 12000)) {
    return { skipped: true };
  }
  await setMeta(env.DB, "last_dispatch_at", now);
  return await dispatchGitHubRunner(env);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "ellmarrt-bot-inbox", version: 3 });
    }

    if (request.method === "OPTIONS" && url.pathname === "/t") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (request.method === "POST" && url.pathname === "/t") {
      const headers = corsHeaders(request);
      const ua = request.headers.get("user-agent") || "";
      if (BOT_UA_RE.test(ua)) return new Response(null, { status: 204, headers });
      let body;
      try {
        body = await request.json();
      } catch {
        return new Response(null, { status: 400, headers });
      }
      const ev = String((body && body.ev) || "").trim();
      if (!ALLOWED_EVENTS.has(ev)) return new Response(null, { status: 400, headers });
      const evPath = cleanPath(body && body.path);
      const src = cleanSource(body && body.src);
      const day = new Date().toISOString().slice(0, 10);
      await env.DB.prepare(
        "INSERT INTO site_events_daily (day, path, event_type, source, cnt) VALUES (?, ?, ?, ?, 1) ON CONFLICT(day, path, event_type, source) DO UPDATE SET cnt = cnt + 1"
      )
        .bind(day, evPath, ev, src)
        .run();
      return new Response(null, { status: 204, headers });
    }

    if (request.method === "GET" && url.pathname === "/analytics") {
      if (!isAuthorizedBearer(request, env.POLL_SECRET)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
      const rawDays = Number(url.searchParams.get("days") || 28);
      const days = Number.isFinite(rawDays) ? Math.min(90, Math.max(1, Math.round(rawDays))) : 28;
      const sinceDate = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);

      const [totalsRes, sourceRes, pagesRes, dailyRes] = await Promise.all([
        env.DB.prepare("SELECT event_type, SUM(cnt) AS total FROM site_events_daily WHERE day >= ? GROUP BY event_type").bind(sinceDate).all(),
        env.DB.prepare("SELECT source, SUM(cnt) AS total FROM site_events_daily WHERE day >= ? AND event_type = 'pv' GROUP BY source ORDER BY total DESC LIMIT 20").bind(sinceDate).all(),
        env.DB.prepare("SELECT path, SUM(cnt) AS total FROM site_events_daily WHERE day >= ? AND event_type = 'pv' GROUP BY path ORDER BY total DESC LIMIT 25").bind(sinceDate).all(),
        env.DB.prepare("SELECT day, event_type, SUM(cnt) AS total FROM site_events_daily WHERE day >= ? GROUP BY day, event_type ORDER BY day ASC").bind(sinceDate).all(),
      ]);

      const totals = { pv: 0, basalam_click: 0, direct_order: 0, video_play: 0 };
      for (const r of totalsRes.results || []) {
        if (Object.prototype.hasOwnProperty.call(totals, r.event_type)) {
          totals[r.event_type] = Number(r.total) || 0;
        }
      }
      const dailyMap = new Map();
      for (const r of dailyRes.results || []) {
        if (!dailyMap.has(r.day)) dailyMap.set(r.day, { day: r.day, pv: 0, basalam_click: 0, direct_order: 0, video_play: 0 });
        const row = dailyMap.get(r.day);
        if (Object.prototype.hasOwnProperty.call(row, r.event_type)) row[r.event_type] = Number(r.total) || 0;
      }
      return json({
        ok: true,
        windowDays: days,
        since: sinceDate,
        totals,
        bySource: (sourceRes.results || []).map((r) => ({ source: r.source, pv: Number(r.total) || 0 })),
        topPages: (pagesRes.results || []).map((r) => ({ path: r.path, pv: Number(r.total) || 0 })),
        daily: [...dailyMap.values()],
      });
    }

    if (request.method === "POST" && url.pathname === "/tg-webhook") {
      const token = request.headers.get("x-telegram-bot-api-secret-token") || "";
      if (!env.WEBHOOK_SECRET || !timingSafeEqual(token, env.WEBHOOK_SECRET)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
      let update;
      try {
        update = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_json" }, 400);
      }
      if (update && typeof update === "object" && Number.isInteger(update.update_id)) {
        await env.DB.prepare(
          "INSERT OR IGNORE INTO tg_updates (update_id, payload, received_at) VALUES (?, ?, ?)"
        )
          .bind(update.update_id, JSON.stringify(update), Date.now())
          .run();
        ctx.waitUntil(ensureRunnerAwake(env).catch(() => {}));
      }
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/drain") {
      if (!isAuthorizedBearer(request, env.POLL_SECRET)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
      await setMeta(env.DB, "last_drain_at", Date.now());
      const res = await env.DB.prepare(
        "SELECT update_id, payload FROM tg_updates ORDER BY update_id ASC LIMIT 25"
      ).all();
      const updates = [];
      for (const row of res.results || []) {
        try {
          updates.push(JSON.parse(row.payload));
        } catch {}
      }
      return json({ ok: true, updates });
    }

    if (request.method === "POST" && url.pathname === "/ack") {
      if (!isAuthorizedBearer(request, env.POLL_SECRET)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_json" }, 400);
      }
      const maxId = body && body.max_update_id;
      if (Number.isInteger(maxId)) {
        await env.DB.prepare("DELETE FROM tg_updates WHERE update_id <= ?").bind(maxId).run();
      }
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/bye") {
      if (!isAuthorizedBearer(request, env.POLL_SECRET)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
      await setMeta(env.DB, "last_drain_at", 0);
      const row = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM tg_updates").first();
      if ((row && Number(row.cnt)) > 0) {
        ctx.waitUntil(ensureRunnerAwake(env, { force: true }).catch(() => {}));
      }
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/wake") {
      if (!isAuthorizedBearer(request, env.GITHUB_DISPATCH_TOKEN)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
      const row = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM tg_updates").first();
      const cnt = (row && Number(row.cnt)) || 0;
      if (cnt > 0) {
        const dispatched = await ensureRunnerAwake(env, { force: true });
        return json({ ok: true, pending: cnt, dispatched });
      }
      return json({ ok: true, pending: 0 });
    }

    return json({ ok: false, error: "not_found" }, 404);
  },

  async scheduled(event, env, ctx) {
    const row = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM tg_updates").first();
    const cnt = (row && Number(row.cnt)) || 0;
    if (cnt <= 0) return;
    const now = Date.now();
    const [lastDrain, lastDispatch] = await Promise.all([
      getMeta(env.DB, "last_drain_at"),
      getMeta(env.DB, "last_dispatch_at"),
    ]);
    if (now - lastDrain >= 10000 && now - lastDispatch >= 25000) {
      ctx.waitUntil(ensureRunnerAwake(env, { force: true }).catch(() => {}));
    }
  },
};
