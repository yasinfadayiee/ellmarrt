// Submit sitemap URLs (or only changed indexable HTML URLs with --changed) to IndexNow (Bing / ChatGPT Search / Yandex).
// Usage:
//   node scripts/indexnow.js             (POST full sitemap)
//   node scripts/indexnow.js --changed   (POST only indexable HTML pages changed in HEAD~1..HEAD)
//   node scripts/indexnow.js --dry-run   (validate key file & payload without sending)
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const https = require("node:https");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const DOCS = path.join(ROOT, "docs");
const KEY = "5553601b0a9b596a60aaaad7a46fb679";
const HOST = "ellmarrt.ir";
const KEY_LOC = `https://${HOST}/${KEY}.txt`;

const keyPath = path.join(DOCS, `${KEY}.txt`);
assert(fs.existsSync(keyPath), `Missing IndexNow key file: ${keyPath}`);
assert.equal(fs.readFileSync(keyPath, "utf8").trim(), KEY, "IndexNow key file content mismatch");

const sm = fs.readFileSync(path.join(DOCS, "sitemap.xml"), "utf8");
const allUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert(allUrls.length > 0, "No URLs found in docs/sitemap.xml");
const sitemapSet = new Set(allUrls);

const changedOnly = process.argv.includes("--changed");
const dryRun = process.argv.includes("--dry-run");

function getChangedUrls() {
  let diff = "";
  try {
    diff = execFileSync("git", ["diff", "--name-only", "HEAD~1", "HEAD", "--", "docs"], { cwd: ROOT, encoding: "utf8" });
  } catch {
    return allUrls;
  }
  const out = [];
  for (const raw of diff.split(/\r?\n/)) {
    const file = raw.trim().replace(/\\/g, "/");
    if (!file || !file.endsWith("/index.html") && file !== "docs/index.html") continue;
    if (file.startsWith("docs/admin/")) continue;
    const rel = file === "docs/index.html" ? "/" : "/" + file.slice("docs/".length, -"index.html".length);
    const full = `https://${HOST}${rel}`;
    if (sitemapSet.has(full)) out.push(full);
  }
  return [...new Set(out)];
}

function postJson(urlStr, bodyStr) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const req = https.request(
      {
        hostname: u.hostname,
        port: 443,
        path: u.pathname,
        method: "POST",
        family: 4,
        timeout: 15000,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Length": Buffer.byteLength(bodyStr),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => resolve({ status: res.statusCode || 0, ok: res.statusCode >= 200 && res.statusCode < 300, body: data }));
      }
    );
    req.on("timeout", () => req.destroy(new Error("Request timed out")));
    req.on("error", reject);
    req.write(bodyStr);
    req.end();
  });
}

async function main() {
  const urlList = changedOnly ? getChangedUrls() : allUrls;
  if (changedOnly && urlList.length === 0) {
    console.log("IndexNow skipped: 0 indexable HTML pages changed in latest commit.");
    return;
  }

  const payload = { host: HOST, key: KEY, keyLocation: KEY_LOC, urlList };
  if (dryRun) {
    console.log(`DRY RUN: IndexNow payload ready (${urlList.length} URLs, changedOnly=${changedOnly}, keyLocation=${KEY_LOC})`);
    return;
  }

  const res = await postJson("https://api.indexnow.org/indexnow", JSON.stringify(payload));
  console.log(`IndexNow response: HTTP ${res.status} (${urlList.length} URLs${changedOnly ? ", changed-only" : ""})${res.body ? ` — ${res.body}` : ""}`);
  if (!res.ok) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
