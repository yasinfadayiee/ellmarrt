// Builds optimized web images from src-images/ + uploads/ into assets/p/ (product photos) and assets/og/ (social cards).
//   studio shot  -> <id>-480.webp / <id>-960.webp (4:5)      (src-images/gemini/<id>.webp, or an admin upload)
//   colour shot  -> <id>-k<i>-480/960.webp                    (src-images/gemini/colors/<id>-k<i>.webp, or an admin upload)
//   Basalam originals -> <id>-g<n>.webp (real-photo gallery)
// "Fresh" is decided by the content hash of the source (assets/p/.srcmap.json), so replacing a photo from the
// admin panel always regenerates it, locally and in CI.
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { overrides } = require("./overrides");
const { colorsOf, parseVariant } = require("./catalog");

const ROOT = path.join(__dirname, "..");
const GEM = path.join(ROOT, "src-images/gemini");
const ORIG = path.join(ROOT, "src-images/orig");
const OUT = path.join(ROOT, "assets/p");
const OG = path.join(ROOT, "assets/og");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(OG, { recursive: true });

const ids = JSON.parse(fs.readFileSync(path.join(ROOT, "data-raw/_search.json"))).map((p) => p.id);
const liveIdSet = new Set(ids.map(String));
const COLOR_PHOTOS_FILE = path.join(ROOT, "data/color-photos.json");
const colorPhotos = fs.existsSync(COLOR_PHOTOS_FILE)
  ? JSON.parse(fs.readFileSync(COLOR_PHOTOS_FILE, "utf8"))
  : { hero: {}, colors: {} };
const resolveRel = (rel) => {
  if (!rel) return null;
  const f = path.join(ROOT, rel);
  return fs.existsSync(f) ? f : null;
};
const prevMeta = fs.existsSync(path.join(ROOT, "data/images.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, "data/images.json"))) : {};
const logo = fs.readFileSync(path.join(ROOT, "assets/img/logo.svg"));

const SRCMAP_FILE = path.join(OUT, ".srcmap.json");
const srcmap = fs.existsSync(SRCMAP_FILE) ? JSON.parse(fs.readFileSync(SRCMAP_FILE, "utf8")) : {};
const hashCache = new Map();
const hashOf = (file) => {
  if (!hashCache.has(file)) hashCache.set(file, crypto.createHash("md5").update(fs.readFileSync(file)).digest("hex"));
  return hashCache.get(file);
};
// true when dst exists and was built from exactly this source (+ recipe version/mode)
const RECIPE = "r4";
const recipeKey = (src, mode) => `${mode ? `${RECIPE}:${mode}` : RECIPE}:${hashOf(src)}`;
const fresh = (src, dst, mode) => fs.existsSync(dst) && srcmap[path.relative(ROOT, dst)] === recipeKey(src, mode);
const mark = (src, dst, mode) => { srcmap[path.relative(ROOT, dst)] = recipeKey(src, mode); };
async function build(src, dst, fn, mode) {
  if (fresh(src, dst, mode)) return false;
  await fn();
  mark(src, dst, mode);
  return true;
}
const upload = (rel) => { const f = rel && path.join(ROOT, rel); return f && fs.existsSync(f) ? f : null; };

(async () => {
  const meta = {};
  const logoPng = await sharp(logo, { density: 300 }).resize({ width: 520, height: 220, fit: "inside" }).png().toBuffer();
  const logoMeta = await sharp(logoPng).metadata();
  const logoLeft = Math.round((696 - logoMeta.width) / 2);
  const logoTop = Math.round((630 - logoMeta.height) / 2);
  const stats = { built: 0, skipped: 0, pruned: 0 };
  const count = (b) => (b ? stats.built++ : stats.skipped++);

  for (const id of ids) {
    const O = overrides.products[id] || {};
    const OI = O.images || {};
    let heroFit = "cover";
    let src = upload(OI.main) || (fs.existsSync(path.join(GEM, `${id}.webp`)) ? path.join(GEM, `${id}.webp`) : null);
    if (!src) {
      const heroCfg = colorPhotos.hero && colorPhotos.hero[String(id)];
      const cfgFile = heroCfg && resolveRel(heroCfg.src);
      if (cfgFile) {
        src = cfgFile;
        heroFit = heroCfg.fit === "contain" ? "contain" : "cover";
      }
    }
    // new product without a studio shot yet: trim excessive white borders and normalize to site lookbook ratio/tone
    const firstOrig = path.join(ORIG, `${id}-0.jpg`);
    if (!src && fs.existsSync(firstOrig)) {
      src = path.join(ROOT, ".cache", `${id}.webp`);
      fs.mkdirSync(path.dirname(src), { recursive: true });
      const origMeta = await sharp(firstOrig).metadata();
      let pipelineInput = firstOrig;
      try {
        const trimmed = await sharp(firstOrig).trim({ threshold: 16 }).toBuffer({ resolveWithObject: true });
        if (
          trimmed.info &&
          origMeta.width &&
          origMeta.height &&
          trimmed.info.width >= origMeta.width * 0.6 &&
          trimmed.info.height >= origMeta.height * 0.6
        ) {
          pipelineInput = trimmed.data;
        }
      } catch {}
      await sharp(pipelineInput)
        .resize(1280, 1600, { fit: "cover", position: "attention" })
        .modulate({ brightness: 1.02, saturation: 1.04 })
        .sharpen({ sigma: 0.75 })
        .webp({ quality: 88 })
        .toFile(src);
    }
    if (!src) {
      const firstG = path.join(OUT, `${id}-g0.webp`);
      if (fs.existsSync(firstG)) src = firstG;
    }
    const heroMode = heroFit === "contain" ? "contain" : undefined;
    const m = { hero: null, gallery: [] };
    if (src && fs.existsSync(src)) {
      for (const w of [480, 960]) {
        const dst = path.join(OUT, `${id}-${w}.webp`);
        const resizeOpts = heroFit === "contain"
          ? { fit: "contain", background: "#F4F5F7" }
          : { fit: "cover", position: "attention" };
        count(await build(src, dst, () => sharp(src).resize(w, Math.round(w * 1.25), resizeOpts).webp({ quality: 78, effort: 5 }).toFile(dst), heroMode));
      }
      const { dominant } = await sharp(src).stats();
      m.hero = { w: 960, h: 1200, bg: heroFit === "contain" ? "rgb(244,245,247)" : `rgb(${dominant.r},${dominant.g},${dominant.b})` };
      const og = path.join(OG, `${id}.jpg`);
      count(await build(src, og, async () => {
        const photo = heroFit === "contain"
          ? await sharp(src).resize(504, 630, { fit: "contain", background: "#F4F7FB" }).toBuffer()
          : await sharp(src).resize(504, 630, { fit: "cover" }).toBuffer();
        await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#F4F7FB" } })
          .composite([{ input: photo, left: 696, top: 0 }, { input: logoPng, left: logoLeft, top: logoTop }])
          .jpeg({ quality: 82, mozjpeg: true }).toFile(og);
      }, heroMode));
    }

    // per-colour shots: strictly keyed by exact Persian colour name and emitted only while in stock
    let raw = null;
    try { raw = JSON.parse(fs.readFileSync(path.join(ROOT, "data-raw", `${id}.json`), "utf8")); } catch {}
    const cols = raw ? colorsOf(raw) : [];
    const inStockColors = new Set(
      raw ? (raw.variants || []).map(parseVariant).filter((v) => v.color && v.stock > 0).map((v) => v.color) : []
    );
    const cpMap = (colorPhotos.colors && colorPhotos.colors[String(id)]) || {};
    cols.forEach((name, i) => {
      const up = upload((OI.colors || {})[name]);
      const mapped = resolveRel(cpMap[name]);
      const csrc = inStockColors.has(name) ? (up || mapped) : null;
      m[`k${i}`] = !!csrc;
      if (!csrc) {
        // out of stock, unmapped, or override removed: drop the stale output so the site falls back cleanly
        for (const w of [480, 960]) {
          const d = path.join(OUT, `${id}-k${i}-${w}.webp`);
          if (fs.existsSync(d)) { fs.unlinkSync(d); delete srcmap[path.relative(ROOT, d)]; stats.pruned++; }
        }
        return;
      }
      m._c = m._c || [];
      m._c.push({ src: csrc, i });
    });
    // remove any stale colour shots whose index is now >= cols.length
    for (const f of fs.readdirSync(OUT)) {
      const km = f.match(/^(\d+)-k(\d+)-(?:480|960)\.webp$/);
      if (km && km[1] === String(id) && Number(km[2]) >= cols.length) {
        const d = path.join(OUT, f);
        fs.unlinkSync(d);
        delete srcmap[path.relative(ROOT, d)];
        stats.pruned++;
      }
    }
    for (const { src: csrc, i } of m._c || []) {
      for (const w of [480, 960]) {
        const dst = path.join(OUT, `${id}-k${i}-${w}.webp`);
        count(await build(csrc, dst, () => sharp(csrc).resize(w, Math.round(w * 1.25), { fit: "cover", position: "attention" }).webp({ quality: 78, effort: 5 }).toFile(dst)));
      }
    }
    for (const k of Object.keys(m)) if (/^k\d+$/.test(k) || k === "_c") delete m[k];

    const origs = !fs.existsSync(ORIG) ? [] : fs.readdirSync(ORIG).filter((f) => f.startsWith(`${id}-`)).sort((a, b) => parseInt(a.split("-")[1]) - parseInt(b.split("-")[1]));
    for (const [n, f] of origs.slice(0, 6).entries()) {
      const osrc = path.join(ORIG, f), dst = path.join(OUT, `${id}-g${n}.webp`);
      count(await build(osrc, dst, () => sharp(osrc).resize(900, 900, { fit: "inside", withoutEnlargement: true }).webp({ quality: 74, effort: 5 }).toFile(dst)));
      const md = await sharp(dst).metadata();
      m.gallery.push({ file: `${id}-g${n}.webp`, w: md.width, h: md.height });
    }
    // originals are not in git: keep the gallery we built before when they are absent
    if (!origs.length && prevMeta[id]) m.gallery = prevMeta[id].gallery;
    if (!m.hero && prevMeta[id]) m.hero = prevMeta[id].hero;
    meta[id] = m;
  }

  // prune orphan product assets removed from Basalam (_search.json)
  for (const f of fs.readdirSync(OUT)) {
    const pm = f.match(/^(\d+)-.*\.webp$/);
    if (pm && !liveIdSet.has(pm[1])) {
      fs.unlinkSync(path.join(OUT, f));
      delete srcmap[path.relative(ROOT, path.join(OUT, f))];
      stats.pruned++;
    }
  }
  for (const f of fs.readdirSync(OG)) {
    const om = f.match(/^(\d+)\.jpg$/);
    if (om && !liveIdSet.has(om[1])) {
      fs.unlinkSync(path.join(OG, f));
      delete srcmap[path.relative(ROOT, path.join(OG, f))];
      stats.pruned++;
    }
  }

  const ED_SRC = path.join(ROOT, "src-images/editorial");
  const IMG_OUT = path.join(ROOT, "assets/img");
  if (fs.existsSync(ED_SRC)) {
    fs.mkdirSync(IMG_OUT, { recursive: true });
    for (const file of fs.readdirSync(ED_SRC).sort()) {
      if (!/\.(webp|png|jpe?g)$/i.test(file)) continue;
      const esrc = path.join(ED_SRC, file);
      const edst = path.join(IMG_OUT, `${file.replace(/\.[^.]+$/, "")}.webp`);
      count(await build(esrc, edst, () => sharp(esrc).resize(1200, 675, { fit: "cover", position: "centre" }).webp({ quality: 80, effort: 5 }).toFile(edst)));
    }
  }

  // site-wide OG card
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#F4F7FB" } })
    .composite([{ input: await sharp(logo, { density: 300 }).resize({ width: 960, height: 380, fit: "inside" }).png().toBuffer(), gravity: "center" }])
    .jpeg({ quality: 85 }).toFile(path.join(OG, "site.jpg"));

  // drop map entries whose output no longer exists, keep the file stable (sorted)
  for (const k of Object.keys(srcmap)) if (!fs.existsSync(path.join(ROOT, k))) delete srcmap[k];
  const sorted = Object.fromEntries(Object.entries(srcmap).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(SRCMAP_FILE, JSON.stringify(sorted, null, 1));
  fs.writeFileSync(path.join(ROOT, "data/images.json"), JSON.stringify(meta, null, 1));
  console.log(`images ok: ${Object.keys(meta).length} products, ${stats.built} built, ${stats.skipped} up to date, ${stats.pruned} pruned`);
})();
