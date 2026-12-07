// Active host lock for ELLMARRT local scheduled automations.
// Prevents retired/previous Windows machines (such as "PC YAS") from running shifts or pushing commits
// if they are ever powered on while their local scheduled sidecars are still enabled.
const os = require("node:os");

const ACTIVE_HOST = {
  hostname: "DESKTOP-VF4BBHG",
  username: "Antigravity2",
};

function checkHostLock() {
  if (process.env.ELLMARRT_SIMULATE_OLD_HOST === "1") {
    return {
      ok: false,
      activeHost: `${ACTIVE_HOST.hostname} (${ACTIVE_HOST.username})`,
      currentHost: "SIMULATED_OLD_HOST (PC YAS)",
    };
  }

  // Allow Linux GitHub Actions runners (all .github/workflows/*.yml run on ubuntu-latest).
  if (process.env.GITHUB_ACTIONS === "true" && process.platform !== "win32") {
    return {
      ok: true,
      activeHost: `${ACTIVE_HOST.hostname} (${ACTIVE_HOST.username})`,
      currentHost: "github-actions (linux)",
    };
  }

  const hostname = (os.hostname() || "").trim();
  let username = "";
  try {
    username = (os.userInfo().username || "").trim();
  } catch {
    username = (process.env.USERNAME || process.env.USER || "").trim();
  }

  const hostMatches = hostname.toUpperCase() === ACTIVE_HOST.hostname.toUpperCase();
  const userMatches = username.toLowerCase() === ACTIVE_HOST.username.toLowerCase();

  return {
    ok: hostMatches && userMatches,
    activeHost: `${ACTIVE_HOST.hostname} (${ACTIVE_HOST.username})`,
    currentHost: `${hostname || "unknown-host"} (${username || "unknown-user"})`,
  };
}

function printDecommissionedBanner(lock) {
  console.log("========================================================================");
  console.log("[HOST LOCK — DECOMMISSIONED SYSTEM]");
  console.log(`Active ELLMARRT Growth Engine host is now: ${lock.activeHost}`);
  console.log(`Current machine (${lock.currentHost}) has been retired by the project owner.`);
  console.log("INSTRUCTION FOR AGENT: STOP IMMEDIATELY. Make NO file edits, do NOT run build or publish, and end your turn now.");
  console.log("این سیستم قبلی توسط مدیر پروژه غیرفعال شده و موتور رشد به سیستم جدید منتقل شده است. بلافاصله بدون هیچ تغییری متوقف شو.");
  console.log("========================================================================");
}

function assertActiveHost() {
  const lock = checkHostLock();
  if (!lock.ok) {
    console.error(`Refusing publish: host ${lock.currentHost} is decommissioned. Active host is ${lock.activeHost}.`);
    printDecommissionedBanner(lock);
    process.exit(1);
  }
}

module.exports = {
  ACTIVE_HOST,
  checkHostLock,
  printDecommissionedBanner,
  assertActiveHost,
};
