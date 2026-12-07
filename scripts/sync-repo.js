// Syncs the local ELLMARRT repository cleanly with origin/main.
// Zero-argument CLI entry point so automated Windows runs match exact command grants:
//   node scripts/sync-repo.js
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { checkHostLock, printDecommissionedBanner } = require("./host-lock");

const ROOT = path.join(__dirname, "..");

const git = (args, opts = {}) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", ...opts });

function getDirtyPaths() {
  return git(["status", "--porcelain"])
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.slice(3).trim().replace(/^"|"$/g, ""));
}

function main() {
  git(["fetch", "origin", "main"], { stdio: "inherit" });

  const localHead = git(["rev-parse", "HEAD"]).trim();
  const remoteHead = git(["rev-parse", "origin/main"]).trim();

  if (localHead === remoteHead) {
    console.log(`Already up to date at ${localHead.slice(0, 8)}`);
    const lock = checkHostLock();
    if (!lock.ok) printDecommissionedBanner(lock);
    return;
  }

  const dirty = getDirtyPaths();
  const dirtyNonDocs = dirty.filter((p) => !p.startsWith("docs/"));

  if (dirtyNonDocs.length > 0) {
    console.warn("Skipping fast-forward reset because non-docs files have uncommitted edits:");
    for (const p of dirtyNonDocs) console.warn(" - " + p);
    return;
  }

  if (dirty.length > 0) {
    console.log("Resetting generated docs/ modifications before fast-forward pull...");
    git(["checkout", "--", "docs"], { stdio: "inherit" });
  }

  git(["pull", "--ff-only", "origin", "main"], { stdio: "inherit" });
  console.log("Synced:", git(["log", "-1", "--oneline"]).trim());
  const lock = checkHostLock();
  if (!lock.ok) printDecommissionedBanner(lock);
}

main();
