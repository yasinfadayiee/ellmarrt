// Cloudflare Worker + D1 webhook inbox for @ELLMARRTAutopilotbot.
// Setting Telegram's webhook here permanently prevents stale getUpdates pollers on other PCs from stealing updates.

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "ellmarrt-bot-inbox" });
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
      }
      return json({ ok: true });
    }

    if (request.method === "POST" && url.pathname === "/drain") {
      if (!isAuthorizedBearer(request, env.POLL_SECRET)) {
        return json({ ok: false, error: "unauthorized" }, 401);
      }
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

    return json({ ok: false, error: "not_found" }, 404);
  },
};
