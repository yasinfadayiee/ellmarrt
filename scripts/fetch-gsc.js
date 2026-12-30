// Zero-dependency Google Search Console + First-Party Traffic snapshot fetcher for ELLMARRT.
// Usage:
//   node scripts/fetch-gsc.js [--days 28] [--dry-run] [--traffic-only] [--help]
//
// Environment variables:
//   GSC_SERVICE_ACCOUNT_JSON  Raw JSON string of a Google Service Account with Restricted access to ellmarrt.ir
//   GSC_CREDENTIALS_PATH      Path to the Service Account JSON file (alternative to GSC_SERVICE_ACCOUNT_JSON)
//   GSC_SITE_URL              Optional override (default: https://ellmarrt.ir/)
//   ANALYTICS_WORKER_URL      Optional Cloudflare Worker base URL (e.g. https://ellmarrt-bot-inbox.<sub >.workers.dev)
//   POLL_SECRET               Bearer token used by GET /analytics on the Cloudflare Worker
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const GSC_FILE = path.join(ROOT, "data", "gsc-snapshots.json");
const TRAFFIC_FILE = path.join(ROOT, "data", "traffic-snapshots.json");
const SITE_URL = process.env.GSC_SITE_URL || "https://ellmarrt.ir/";
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

function parseArgs(argv) {
  const out = { days: 28, dryRun: false, trafficOnly: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") out.help = true;
    else if (a === "--dry-run") out.dryRun = true;
    else if (a === "--traffic-only") out.trafficOnly = true;
    else if (a === "--days" && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 1 && n <= 90) out.days = Math.round(n);
    }
  }
  return out;
}

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function loadServiceAccount() {
  const raw = (process.env.GSC_SERVICE_ACCOUNT_JSON || "").trim();
  if (raw) return JSON.parse(raw);
  const credPath = (process.env.GSC_CREDENTIALS_PATH || "").trim();
  if (credPath && fs.existsSync(credPath)) {
    return JSON.parse(fs.readFileSync(credPath, "utf8"));
  }
  return null;
}

async function getAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: SCOPE,
      aud: sa.token_uri || "https://oauth2.googleapis.com/token",
      exp: now + 3600,
      iat: now,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsigned);
  const sig = signer.sign(sa.private_key, "base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const jwt = `${unsigned}.${sig}`;

  const res = await fetch(sa.token_uri || "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  if (!res.ok) {
    throw new Error(`OAuth token exchange failed: HTTP ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

async function gscQuery(token, body) {
  const encoded = encodeURIComponent(SITE_URL);
  const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encoded}/searchAnalytics/query`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`GSC query failed: HTTP ${res.status} ${await res.text()}`);
  }
  return await res.json();
}

function isoDaysAgo(n) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

function mergeSnapshot(filePath, snap) {
  let list = [];
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (Array.isArray(parsed)) list = parsed;
    } catch {}
  }
  const idx = list.findIndex((x) => x && x.date === snap.date);
  if (idx >= 0) list[idx] = { ...list[idx], ...snap };
  else list.push(snap);
  list.sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2) + "\n", "utf8");
  return list.length;
}

async function fetchGscSnapshot(days) {
  const sa = loadServiceAccount();
  if (!sa) {
    console.log(
      "GSC credentials not configured. Set GSC_SERVICE_ACCOUNT_JSON or GSC_CREDENTIALS_PATH " +
        "(grant the service account Restricted access to https://ellmarrt.ir/ in Search Console)."
    );
    return null;
  }
  const token = await getAccessToken(sa);
  // GSC data has a ~2 day lag.
  const endDate = isoDaysAgo(2);
  const startDate = isoDaysAgo(days + 1);

  const [totalsRes, pagesRes, queriesRes, imageRes] = await Promise.all([
    gscQuery(token, { startDate, endDate, type: "web" }),
    gscQuery(token, { startDate, endDate, type: "web", dimensions: ["page"], rowLimit: 100 }),
    gscQuery(token, { startDate, endDate, type: "web", dimensions: ["query"], rowLimit: 100 }),
    gscQuery(token, { startDate, endDate, type: "image" }),
  ]);

  const tot = (totalsRes.rows && totalsRes.rows[0]) || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const imgTot = (imageRes.rows && imageRes.rows[0]) || { clicks: 0, impressions: 0 };

  const pages = (pagesRes.rows || []).map((r) => ({
    route: String(r.keys[0] || "").replace(/^https?:\/\/[^/]+/, "") || "/",
    clicks: Math.round(r.clicks || 0),
    impressions: Math.round(r.impressions || 0),
    ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
    pos: Number((r.position || 0).toFixed(1)),
  }));
  const queries = (queriesRes.rows || []).map((r) => ({
    query: String(r.keys[0] || ""),
    clicks: Math.round(r.clicks || 0),
    impressions: Math.round(r.impressions || 0),
    ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
    pos: Number((r.position || 0).toFixed(1)),
  }));

  const topWinners = [...pages]
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, 8);
  const lowCtrOpportunities = [...pages]
    .filter((p) => p.impressions >= 50 && p.ctr < 4 && p.pos <= 15)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10);
  const strikingDistanceQueries = [...queries]
    .filter((q) => q.impressions >= 15 && q.pos >= 2 && q.pos <= 20)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 12);

  return {
    date: endDate,
    windowDays: days,
    clicks: Math.round(tot.clicks || 0),
    impressions: Math.round(tot.impressions || 0),
    ctrPercent: Number(((tot.ctr || 0) * 100).toFixed(1)),
    avgPosition: Number((tot.position || 0).toFixed(1)),
    imageSearchClicks: Math.round(imgTot.clicks || 0),
    imageSearchImpressions: Math.round(imgTot.impressions || 0),
    topWinners,
    lowCtrOpportunities,
    strikingDistanceQueries,
  };
}

async function fetchTrafficSnapshot(days) {
  const base = (process.env.ANALYTICS_WORKER_URL || process.env.ELLMARRT_BOT_INBOX_URL || "").trim().replace(/\/+$/, "");
  const secret = (process.env.POLL_SECRET || process.env.ELLMARRT_BOT_POLL_SECRET || "").trim();
  if (!base || !secret) {
    console.log("First-party analytics skipped (set ANALYTICS_WORKER_URL and POLL_SECRET to pull Worker /analytics).");
    return null;
  }
  const res = await fetch(`${base}/analytics?days=${encodeURIComponent(days)}`, {
    headers: { authorization: `Bearer ${secret}` },
  });
  if (!res.ok) {
    throw new Error(`Traffic worker /analytics failed: HTTP ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return {
    date: new Date().toISOString().slice(0, 10),
    windowDays: data.windowDays || days,
    totals: data.totals || { pv: 0, basalam_click: 0, direct_order: 0, video_play: 0 },
    bySource: data.bySource || [],
    topPages: data.topPages || [],
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log("Usage: node scripts/fetch-gsc.js [--days 28] [--dry-run] [--traffic-only] [--help]");
    console.log("Env: GSC_SERVICE_ACCOUNT_JSON or GSC_CREDENTIALS_PATH, optional GSC_SITE_URL, ANALYTICS_WORKER_URL, POLL_SECRET");
    return;
  }

  let updated = 0;
  if (!args.trafficOnly) {
    const gscSnap = await fetchGscSnapshot(args.days);
    if (gscSnap) {
      if (args.dryRun) {
        console.log("DRY RUN GSC snapshot:", JSON.stringify(gscSnap, null, 2));
      } else {
        const count = mergeSnapshot(GSC_FILE, gscSnap);
        console.log(`Saved GSC snapshot (${gscSnap.date}: ${gscSnap.clicks} clicks / ${gscSnap.impressions} impr). Total snapshots: ${count}`);
      }
      updated++;
    }
  }

  const trafficSnap = await fetchTrafficSnapshot(args.days);
  if (trafficSnap) {
    if (args.dryRun) {
      console.log("DRY RUN traffic snapshot:", JSON.stringify(trafficSnap, null, 2));
    } else {
      const count = mergeSnapshot(TRAFFIC_FILE, trafficSnap);
      console.log(`Saved traffic snapshot (${trafficSnap.date}: ${trafficSnap.totals.pv} pv / ${trafficSnap.totals.basalam_click} basalam clicks). Total: ${count}`);
    }
    updated++;
  }

  if (!updated) {
    console.log("Nothing fetched (no credentials configured). Exiting cleanly.");
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
