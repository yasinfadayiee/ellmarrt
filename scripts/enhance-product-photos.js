// Automated Basalam-to-ELLMARRT studio lookbook photo detector, prompt builder & Gemini enhancer.
// Usage:
//   node scripts/enhance-product-photos.js --dry-run
//   node scripts/enhance-product-photos.js --queue-only
//   node scripts/enhance-product-photos.js --colors --limit 4
//   node scripts/enhance-product-photos.js --id 70301643 --colors
const fs = require("node:fs");
const path = require("node:path");
const https = require("node:https");
const crypto = require("node:crypto");
const { load, colorsOf, parseVariant } = require("./catalog");
const { overrides } = require("./overrides");
const COLOR_NAMES = require("../data/color-names");

let _sharp = null;
const getSharp = () => (_sharp || (_sharp = require("sharp")));

const ROOT = path.join(__dirname, "..");
const RAW = path.join(ROOT, "data-raw");
const GEM = path.join(ROOT, "src-images", "gemini");
const GEM_COLORS = path.join(GEM, "colors");
const ORIG = path.join(ROOT, "src-images", "orig");
const QUEUE_FILE = path.join(ROOT, "data", "photo-queue.json");
const COLOR_PHOTOS_FILE = path.join(ROOT, "data", "color-photos.json");

function readColorPhotos() {
  if (!fs.existsSync(COLOR_PHOTOS_FILE)) return { hero: {}, colors: {} };
  try {
    const parsed = JSON.parse(fs.readFileSync(COLOR_PHOTOS_FILE, "utf8"));
    return { hero: parsed.hero || {}, colors: parsed.colors || {} };
  } catch {
    return { hero: {}, colors: {} };
  }
}

function writeColorPhotos(cp) {
  fs.mkdirSync(path.dirname(COLOR_PHOTOS_FILE), { recursive: true });
  fs.writeFileSync(COLOR_PHOTOS_FILE, JSON.stringify(cp, null, 2) + "\n");
}
const UA = { "user-agent": "Mozilla/5.0 (compatible; ellmarrt-photo-enhancer/1.0; +https://ellmarrt.ir)" };

const BACKDROPS = [
  "a historic sunlit cobblestone street with warm stone facades and soft pedestrian bokeh in the background",
  "sunlit dark grey architectural stone steps surrounded by lush soft-focus greenery",
  "a warm Persian brick courtyard archway bathed in golden afternoon sunlight",
  "a dappled sunlit natural stone garden walkway with soft warm shadows",
  "minimalist warm architectural concrete outdoor stairs in soft morning daylight",
  "a sunlit wooden park boardwalk framed by soft out-of-focus green foliage",
];

const GARMENT_LABEL = {
  tshirt: "T-shirt",
  polo: "polo shirt",
  shirt: "shirt",
  sweat: "sweatshirt/hoodie",
  pants: "trousers",
  shorts: "shorts",
  shoes: "sneakers",
  kids: "garment",
};

function isBigSizeProduct(p) {
  const big = new Set(["4XL", "5XL", "6XL"]);
  if (Array.isArray(p.sizes) && p.sizes.some((s) => big.has(s))) return true;
  return /سایز\s*بزرگ/.test(`${p.title || ""} ${p.basalamTitle || ""}`);
}

function buildHeroPrompt(p) {
  const backdrop = BACKDROPS[Math.abs(Number(p.id) || 0) % BACKDROPS.length];
  const bigSize = isBigSizeProduct(p);
  const buildNote = bigSize
    ? "sturdy, broad-shouldered realistic Iranian male model build so the big-size relaxed fit drapes authentically"
    : "natural, well-proportioned Iranian male model build";

  let framing;
  if (p.cat === "pants" || p.cat === "shorts") {
    framing =
      `Editorial waist-down 4:5 vertical menswear lookbook photograph of a ${buildNote} stepping naturally outdoors on ${backdrop}. ` +
      `He wears a clean plain warm cream/off-white top tucked or neatly layered at the waist and clean crisp white minimalist leather sneakers. ` +
      `The ${p.cat === "shorts" ? "shorts" : "trousers"} from the attached reference photo are the central hero focus.`;
  } else if (p.cat === "shoes") {
    framing =
      `Editorial low-angle 4:5 vertical footwear lookbook photograph outdoors on ${backdrop}, showing the sneakers worn with clean dark neutral tailored trousers. ` +
      `The sneakers from the attached reference photo are the sharp central hero focus.`;
  } else if (p.cat === "kids") {
    framing =
      `Editorial 4:5 vertical outdoor daylight lookbook photograph of a natural, age-appropriate Iranian teenage boy outdoors on ${backdrop}, styled neatly with clean neutral basics. ` +
      `The garment from the attached reference photo is the central hero focus.`;
  } else {
    framing =
      `Editorial mid-thigh-up 4:5 vertical menswear lookbook portrait of a well-groomed ${buildNote} standing naturally outdoors on ${backdrop}, paired with clean dark charcoal trousers. ` +
      `The ${GARMENT_LABEL[p.cat] || "top"} from the attached reference photo is the central hero focus.`;
  }

  return (
    `Generate an image. ${framing} ` +
    `CRITICAL GARMENT FIDELITY: Preserve 100% of the exact garment from the attached Basalam product photo — ` +
    `keep the exact color shade, fabric weave/texture, cut, waistband, drawstrings, pockets, zippers, cuffs, stripes, stitching, and any prints or logos completely faithful without inventing or removing details. ` +
    `Photorealistic 85mm editorial menswear photography, vertical 4:5 aspect ratio, warm natural daylight, shallow depth of field, no text, no watermark, no studio white backdrop.`
  );
}

function buildColorPrompt(p, colorName) {
  const enColor = COLOR_NAMES[colorName] || colorName;
  const target = GARMENT_LABEL[p.cat] || "garment";
  return (
    `Generate an image. Edit the attached studio photo: recolor ONLY the ${target} to ${enColor}. ` +
    `Keep EVERYTHING else exactly identical - same model, face, pose, framing, background, lighting, shadows, fabric texture, stitching, logos/prints (keep logo colors natural), cut and fit. ` +
    `Photorealistic, vertical 4:5, no text, no watermark.`
  );
}

function readProductRaw(id) {
  const rawFile = path.join(RAW, `${id}.json`);
  if (!fs.existsSync(rawFile)) return null;
  try {
    return JSON.parse(fs.readFileSync(rawFile, "utf8"));
  } catch {
    return null;
  }
}

function findMissingPhotos({ includeOutOfStock = false, idFilter = null } = {}) {
  const { products, all } = load();
  const scanList = (all || products).filter((p) => !p.hidden);
  const ovProducts = (overrides && overrides.products) || {};
  const colorPhotos = readColorPhotos();
  const missingHero = [];
  const missingColors = [];

  for (const p of scanList) {
    if (idFilter && Number(p.id) !== Number(idFilter)) continue;
    if (!includeOutOfStock && !p.inStock) continue;

    const O = ovProducts[p.id] || {};
    const OI = O.images || {};
    const raw = readProductRaw(p.id);
    const origUrl = raw && raw.photo && raw.photo.original ? raw.photo.original : null;

    const hasMainOverride = Boolean(OI.main && fs.existsSync(path.join(ROOT, OI.main)));
    const heroCfg = colorPhotos.hero && colorPhotos.hero[String(p.id)];
    const hasHeroManifest = Boolean(heroCfg && heroCfg.src && fs.existsSync(path.join(ROOT, heroCfg.src)));
    const hasGeminiHero = fs.existsSync(path.join(GEM, `${p.id}.webp`));

    const cols = raw ? colorsOf(raw) : p.colors || [];
    const inStockColors = new Set(
      raw
        ? (raw.variants || []).map(parseVariant).filter((v) => v.color && v.stock > 0).map((v) => v.color)
        : (p.variants || []).filter((v) => v.color && v.stock > 0).map((v) => v.color)
    );
    const cpCols = (colorPhotos.colors && colorPhotos.colors[String(p.id)]) || {};
    const prodMissingColors = [];
    if (cols.length >= 2) {
      cols.forEach((colorName, idx) => {
        if (!inStockColors.has(colorName)) return;
        const upRel = OI.colors && OI.colors[colorName];
        const hasColOverride = Boolean(upRel && fs.existsSync(path.join(ROOT, upRel)));
        const mappedRel = cpCols[colorName];
        const hasColMapped = Boolean(mappedRel && fs.existsSync(path.join(ROOT, mappedRel)));
        if (!hasColOverride && !hasColMapped) {
          prodMissingColors.push({ index: idx, color: colorName, prompt: buildColorPrompt(p, colorName) });
        }
      });
    }

    if (!hasMainOverride && !hasHeroManifest && !hasGeminiHero) {
      missingHero.push({
        id: p.id,
        title: p.title,
        cat: p.cat,
        inStock: p.inStock,
        origUrl,
        origPath: path.join("src-images", "orig", `${p.id}-0.jpg`).replace(/\\/g, "/"),
        targetPath: path.join("src-images", "gemini", `${p.id}.webp`).replace(/\\/g, "/"),
        prompt: buildHeroPrompt(p),
        missingColors: prodMissingColors.map((c) => ({ index: c.index, color: c.color })),
      });
    }

    if (prodMissingColors.length) {
      missingColors.push({
        id: p.id,
        title: p.title,
        cat: p.cat,
        items: prodMissingColors,
      });
    }
  }

  return { missingHero, missingColors };
}

function httpsRequestJson(urlStr, method = "GET", headers = {}, body = null, timeoutMs = 90000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const payload = body == null ? null : typeof body === "string" ? body : JSON.stringify(body);
    const reqHeaders = { ...headers };
    if (payload != null) {
      reqHeaders["Content-Type"] = reqHeaders["Content-Type"] || "application/json";
      reqHeaders["Content-Length"] = Buffer.byteLength(payload);
    }
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method,
        family: 4,
        timeout: timeoutMs,
        headers: reqHeaders,
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          resolve({
            status: res.statusCode || 0,
            ok: res.statusCode >= 200 && res.statusCode < 300,
            buffer: buf,
            text: buf.toString("utf8"),
          });
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Request timed out (${u.hostname})`)));
    req.on("error", reject);
    if (payload != null) req.write(payload);
    req.end();
  });
}

async function downloadWithRetry(url, outFile, tries = 4) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  let lastErr;
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await httpsRequestJson(url, "GET", UA, null, 30000);
      if (!res.ok || !res.buffer.length) throw new Error(`HTTP ${res.status} for ${url}`);
      fs.writeFileSync(outFile, res.buffer);
      return outFile;
    } catch (e) {
      lastErr = e;
      if (i < tries) await new Promise((r) => setTimeout(r, 1200 * i));
    }
  }
  throw lastErr;
}

async function ensureBasalamOriginal(id) {
  fs.mkdirSync(ORIG, { recursive: true });
  const dst = path.join(ORIG, `${id}-0.jpg`);
  if (fs.existsSync(dst) && fs.statSync(dst).size > 1000) return dst;
  const raw = readProductRaw(id);
  const photos = raw ? [raw.photo, ...(raw.photos || [])].filter((x) => x && x.original) : [];
  if (!photos.length) throw new Error(`No Basalam original photo URL in data-raw/${id}.json`);
  return downloadWithRetry(photos[0].original, dst);
}

async function callGeminiImage(apiKey, refImagePath, prompt) {
  const models = [
    process.env.GEMINI_IMAGE_MODEL,
    "gemini-2.5-flash-image",
    "gemini-3.1-flash-image-preview",
  ].filter(Boolean);

  const imgBuf = await getSharp()(refImagePath).jpeg({ quality: 90 }).toBuffer();
  const b64 = imgBuf.toString("base64");
  let lastErr = null;

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [
        {
          role: "user",
          parts: [
            { inline_data: { mime_type: "image/jpeg", data: b64 } },
            { text: prompt },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
        imageConfig: { aspectRatio: "4:5" },
      },
    };
    try {
      const res = await httpsRequestJson(endpoint, "POST", {}, body, 90000);
      if (!res.ok) {
        lastErr = new Error(`Gemini ${model} HTTP ${res.status}: ${res.text.slice(0, 300)}`);
        continue;
      }
      const json = JSON.parse(res.text);
      const parts = (((json.candidates || [])[0] || {}).content || {}).parts || [];
      const imgPart = parts.find((p) => (p.inlineData && p.inlineData.data) || (p.inline_data && p.inline_data.data));
      if (!imgPart) {
        lastErr = new Error(`Gemini ${model} returned no image part`);
        continue;
      }
      const rawB64 = (imgPart.inlineData || imgPart.inline_data).data;
      const outBuf = Buffer.from(rawB64, "base64");
      const meta = await getSharp()(outBuf).metadata();
      if (!meta.width || !meta.height || meta.width < 400 || meta.height < 400) {
        lastErr = new Error(`Gemini ${model} returned invalid dimensions (${meta.width}x${meta.height})`);
        continue;
      }
      return { buffer: outBuf, model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("All Gemini image models failed");
}

async function saveNormalizedWebp(buf, outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await getSharp()(buf)
    .resize(1024, 1280, { fit: "cover", position: "attention" })
    .webp({ quality: 88, effort: 5 })
    .toFile(outPath);
  return outPath;
}

function writePhotoQueue(missingHero) {
  const sorted = [...missingHero].sort((a, b) => Number(a.id) - Number(b.id));
  fs.mkdirSync(path.dirname(QUEUE_FILE), { recursive: true });
  fs.writeFileSync(
    QUEUE_FILE,
    JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        pendingCount: sorted.length,
        items: sorted,
      },
      null,
      2
    ) + "\n"
  );
  return sorted;
}

async function runEnhance(opts = {}) {
  const {
    dryRun = false,
    queueOnly = false,
    includeColors = false,
    includeOutOfStock = false,
    idFilter = null,
    limit = 6,
  } = opts;

  fs.mkdirSync(GEM, { recursive: true });
  fs.mkdirSync(GEM_COLORS, { recursive: true });

  const initial = findMissingPhotos({ includeOutOfStock, idFilter });
  writePhotoQueue(initial.missingHero);

  if (dryRun || queueOnly) {
    console.log(
      `enhance-product-photos (${dryRun ? "dry-run" : "queue-only"}): ${initial.missingHero.length} missing hero(s), ${initial.missingColors.length} product(s) with missing color shots.`
    );
    for (const item of initial.missingHero) {
      console.log(` - HERO ${item.id}: ${item.title} (${item.cat})`);
    }
    return { generatedHeros: 0, generatedColors: 0, remainingHeros: initial.missingHero.length };
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    console.log(
      `GEMINI_API_KEY not set — wrote data/photo-queue.json (${initial.missingHero.length} pending); visual fallback in scripts/images.js and Antigravity Ultra shifts will handle these.`
    );
    return { generatedHeros: 0, generatedColors: 0, remainingHeros: initial.missingHero.length, skippedApi: true };
  }

  let generatedHeros = 0;
  let generatedColors = 0;

  for (const item of initial.missingHero.slice(0, limit)) {
    try {
      const origPath = await ensureBasalamOriginal(item.id);
      const { buffer, model } = await callGeminiImage(apiKey, origPath, item.prompt);
      const dst = path.join(GEM, `${item.id}.webp`);
      await saveNormalizedWebp(buffer, dst);
      generatedHeros++;
      console.log(`Generated hero lookbook for ${item.id} via ${model} -> ${path.relative(ROOT, dst)}`);
    } catch (err) {
      console.warn(`Skipped hero ${item.id}:`, err.message);
    }
  }

  if (includeColors) {
    const afterHeros = findMissingPhotos({ includeOutOfStock, idFilter });
    let colorBudget = limit * 3;
    for (const group of afterHeros.missingColors) {
      if (colorBudget <= 0) break;
      const baseHero = path.join(GEM, `${group.id}.webp`);
      if (!fs.existsSync(baseHero)) continue;
      for (const c of group.items) {
        if (colorBudget <= 0) break;
        try {
          const { buffer, model } = await callGeminiImage(apiKey, baseHero, c.prompt);
          const colorHash = crypto.createHash("md5").update(c.color).digest("hex").slice(0, 6);
          const dst = path.join(GEM_COLORS, `${group.id}-c-${colorHash}.webp`);
          await saveNormalizedWebp(buffer, dst);
          const cp = readColorPhotos();
          cp.colors[String(group.id)] = cp.colors[String(group.id)] || {};
          cp.colors[String(group.id)][c.color] = path.relative(ROOT, dst).replace(/\\/g, "/");
          writeColorPhotos(cp);
          generatedColors++;
          colorBudget--;
          console.log(`Generated color ${group.id} (${c.color}) -> ${path.relative(ROOT, dst)} via ${model}`);
        } catch (err) {
          console.warn(`Skipped color ${group.id}-k${c.index} (${c.color}):`, err.message);
        }
      }
    }
  }

  const finalState = findMissingPhotos({ includeOutOfStock, idFilter });
  writePhotoQueue(finalState.missingHero);
  console.log(
    `enhance-product-photos complete: +${generatedHeros} hero(s), +${generatedColors} color(s), ${finalState.missingHero.length} hero(s) remaining in queue.`
  );
  return { generatedHeros, generatedColors, remainingHeros: finalState.missingHero.length };
}

function parseCli(argv) {
  const args = argv.slice(2);
  const flag = (name) => args.includes(name);
  const val = (name) => {
    const idx = args.indexOf(name);
    return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
  };
  const limitRaw = Number(val("--limit"));
  return {
    dryRun: flag("--dry-run"),
    queueOnly: flag("--queue-only"),
    includeColors: flag("--colors"),
    includeOutOfStock: flag("--all"),
    idFilter: val("--id"),
    limit: Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : 6,
  };
}

if (require.main === module) {
  runEnhance(parseCli(process.argv)).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  findMissingPhotos,
  buildHeroPrompt,
  buildColorPrompt,
  ensureBasalamOriginal,
  saveNormalizedWebp,
  writePhotoQueue,
  runEnhance,
};
