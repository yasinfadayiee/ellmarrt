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
      return json({ ok: true, service: "ellmarrt-bot-inbox", version: 2 });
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
