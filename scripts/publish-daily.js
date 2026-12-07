// Validates guardrails, syncs onto origin/main, builds & checks SEO, commits, pushes, and pings IndexNow.
// Zero-argument CLI entry point so automated Windows runs match exact command grants:
//   node scripts/publish-daily.js
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { assertActiveHost } = require("./host-lock");

const ROOT = path.join(__dirname, "..");

const FORBIDDEN = [
  "data/overrides.json",
  "data/orders.json",
  "uploads/",
  "data-raw/",
  "admin/",
  ".github/",
  "scripts/host-lock.js",
];

const git = (args, opts = {}) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", ...opts });

const nodeScript = (rel) =>
  execFileSync(process.execPath, [path.join(ROOT, rel)], { cwd: ROOT, stdio: "inherit" });

function getDirtyPaths() {
  return git(["status", "--porcelain"])
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.slice(3).trim().replace(/^"|"$/g, ""));
}

function buildCommitMessage() {
  const diff = git(["diff", "--cached", "--", "GROWTH-ENGINE.md"]);
  const items = [];
  for (const line of diff.split(/\r?\n/)) {
    const m = line.match(/^\+- \[x\] \(\d{4}-\d{2}-\d{2}\)\s*(.+)$/);
    if (m) {
      const clean = m[1]
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/^\[[^\]]+\]\s*/, "")
        .replace(/\s+/g, " ")
        .trim();
      if (clean) items.push(clean);
    }
  }
  if (items.length === 1) return `Growth Engine: ${items[0].slice(0, 72)}`;
  if (items.length >= 2) {
    const joined = items.map((x) => x.slice(0, 28)).join(" + ");
    return `Growth Engine (${items.length} upgrades): ${joined.slice(0, 62)}`;
  }
  return "Growth Engine: Multi-section growth update";
}

function main() {
  assertActiveHost();
  const dirty = getDirtyPaths();
  const forbiddenHits = dirty.filter((p) =>
    FORBIDDEN.some((rule) => (rule.endsWith("/") ? p.startsWith(rule) : p === rule))
  );
  if (forbiddenHits.length > 0) {
    console.error("Refusing publish: forbidden paths modified:");
    for (const f of forbiddenHits) console.error(" - " + f);
    process.exit(1);
  }

  git(["fetch", "origin", "main"], { stdio: "inherit" });
  const localHead = git(["rev-parse", "HEAD"]).trim();
  const remoteHead = git(["rev-parse", "origin/main"]).trim();

  if (localHead !== remoteHead) {
    console.log(`Origin main advanced (${localHead.slice(0, 8)} -> ${remoteHead.slice(0, 8)}); rebasing cleanly...`);
    const hasDocsDirty = dirty.some((p) => p.startsWith("docs/"));
    if (hasDocsDirty) {
      git(["checkout", "--", "docs"], { stdio: "inherit" });
    }
    const remaining = getDirtyPaths();
    let stashed = false;
    if (remaining.length > 0) {
      git(["stash", "push", "-u", "-m", "daily-publish-temp"], { stdio: "inherit" });
      stashed = true;
    }
    git(["pull", "--ff-only", "origin", "main"], { stdio: "inherit" });
    if (stashed) {
      git(["stash", "pop"], { stdio: "inherit" });
    }
  }

  assertActiveHost();
  nodeScript("scripts/build.js");
  nodeScript("scripts/check-seo.js");

  const prevSitemap = (() => {
    try { return git(["show", "HEAD:docs/sitemap.xml"]); } catch { return ""; }
  })();
  const prevUrlCount = (prevSitemap.match(/<url>/g) || []).length;
  const newSitemap = fs.existsSync(path.join(ROOT, "docs", "sitemap.xml"))
    ? fs.readFileSync(path.join(ROOT, "docs", "sitemap.xml"), "utf8")
    : "";
  const newUrlCount = (newSitemap.match(/<url>/g) || []).length;
  if (prevUrlCount > 0 && newUrlCount - prevUrlCount > 3) {
    console.error(`Refusing publish: safety lock prevents adding >3 new sitemap URLs in a single shift (${prevUrlCount} -> ${newUrlCount}, anti-doorway safeguard).`);
    process.exit(1);
  }

  git(["add", "-A"], { stdio: "inherit" });
  const staged = git(["diff", "--cached", "--name-only"])
    .split(/\r?\n/)
    .filter(Boolean);

  if (staged.length === 0) {
    console.log("No changes to publish.");
    return;
  }

  const commitMsg = buildCommitMessage();
  git(
    ["-c", "user.name=yasinfadayiee", "-c", "user.email=yasinfadayiee@users.noreply.github.com", "commit", "-m", commitMsg],
    { stdio: "inherit" }
  );

  // Refresh build once after commit so sitemap <lastmod> gitDate() includes the new commit timestamp.
  nodeScript("scripts/build.js");
  const postDocs = git(["status", "--porcelain", "--", "docs"]).trim();
  if (postDocs) {
    nodeScript("scripts/check-seo.js");
    git(["add", "docs"], { stdio: "inherit" });
    git(
      ["-c", "user.name=yasinfadayiee", "-c", "user.email=yasinfadayiee@users.noreply.github.com", "commit", "--amend", "--no-edit"],
      { stdio: "inherit" }
    );
  }

  git(["push", "origin", "main"], { stdio: "inherit" });

  try {
    execFileSync(process.execPath, [path.join(ROOT, "scripts/indexnow.js"), "--changed"], { cwd: ROOT, stdio: "inherit" });
  } catch (err) {
    console.warn("IndexNow warning (non-fatal):", err.message || err);
  }
}

main();
