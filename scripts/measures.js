// Per-size measurements read from the product's own Basalam text («XL عرض سینه: 52 قد: 70 ...»).
// p.sizeText = [description, ...attribute values]; the seller often writes a size chart in one of them.
// Returns { cols, rows: [[size, {col: value}]] } or null. Only sizes the product really has, only numbers
// written in the text; a table needs ≥2 sizes so a stray line is never shown as a chart.
const LABELS = [
  ["عرض سینه", /^عرض\s*سینه$/], ["عرض شانه", /^((عرض\s*)?سر\s*شانه|عرض\s*شانه|سرشانه)$/], ["قد آستین", /^(قد\s*)?آستین$/],
  ["قد", /^قد(\s*(لباس|کار|تیشرت|بلوز|شلوار))?$/], ["دور کمر", /^((دور\s*)?کمر(\s*کشی)?|کمر)$/], ["فاق", /^فاق$/],
  ["عرض ران", /^عرض\s*ران$/], ["عرض دمپا", /^عرض\s*دمپا$/], ["طول پا", /^طول\s*پا$/],];
const FA = "؀-ۿ";
const norm = (s) => String(s).toUpperCase().replace(/\s+/g, "").replace(/^XXXL$/, "3XL").replace(/^XXL$/, "2XL");
const digits = (s) => s.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

function parse(raw, want) {
  const text = digits(raw)
    .replace(/[*•▪📏✅✔|_️]/g, " ").replace(/‌/g, " ")
    .replace(/(1[0-3]\d|[2-9]\d)(?=(?:[2-6]\s*XL|X{1,3}L|XS)\b)/gi, "$1 ")
    .replace(/(\d)(?=[؀-ۿ])/g, "$1 ")
    .replace(/سانتی\s*متر|سانتیمتر|سانت|cm/gi, " ");
  // Segments start at a size token («سایز XL», «XL:», «41:»); record unlisted size headers too as segment stop boundaries.
  const tok = /(سایز\s*)?(?<![A-Za-z0-9])(\d?X{0,3}L|XS|S|M|\d{2,3})(?![A-Za-z0-9])\s*[:：]?/gi;
  const hits = [];
  for (let m; (m = tok.exec(text));) {
    const key = norm(m[2]);
    const isLetterSize = /^(?:\d?X{0,3}L|XS|S|M)$/.test(key);
    if (!want.has(key) && !isLetterSize) continue;
    if (!m[1] && /^\d+$/.test(m[2])) {
      const pw = text.slice(Math.max(0, m.index - 24), m.index).split(/[:：\s]+/).filter(Boolean);
      const cand = [pw.slice(-2).join(" "), pw.slice(-1).join(" ")];
      if (LABELS.some(([, rx]) => cand.some((c) => rx.test(c)))) continue;
    }
    hits.push({ size: want.get(key) || null, at: m.index, end: tok.lastIndex });
  }
  const rows = new Map();
  const re = new RegExp(`([${FA}][${FA}\\s]{0,14}?)\\s*[:：]?\\s*(\\d{2,3}(?:\\.\\d+)?)(?:\\s*تا\\s*(\\d{2,3}))?`, "g");
  for (let i = 0; i < hits.length; i++) {
    if (!hits[i].size) continue;
    const seg = text.slice(hits[i].end, i + 1 < hits.length ? hits[i + 1].at : hits[i].end + 160).slice(0, 160);
    const vals = {};
    for (let m; (m = re.exec(seg));) {
      const words = m[1].trim().split(/\s+/);
      // label = last 1–2 words before the number («... قد آستین: 63» → «قد آستین»)
      const cand = [words.slice(-2).join(" "), words.slice(-1).join(" ")];
      const hit = LABELS.find(([, rx]) => cand.some((c) => rx.test(c)));
      if (hit && !vals[hit[0]]) vals[hit[0]] = m[3] ? `${m[2]} تا ${m[3]}` : m[2];
    }
    if (Object.keys(vals).length && !rows.has(hits[i].size)) rows.set(hits[i].size, vals);
  }
  // «عرض ران به ترتیب: 50، 52، 54، 56» — one label, values in size order; only when the count matches
  const seq = new RegExp(`([${FA}][${FA}\\s]{1,14}?)\\s*به ترتیب\\s*[:：]?\\s*((?:\\d{2,3}(?:\\.\\d+)?\\s*[،,]\\s*)+\\d{2,3}(?:\\.\\d+)?)`, "g");
  const sizes = [...new Set(want.values())];
  for (let m; (m = seq.exec(text));) {
    const hit = LABELS.find(([, rx]) => rx.test(m[1].trim().split(/\s+/).slice(-2).join(" ")));
    const nums = m[2].split(/[،,]/).map((x) => x.trim());
    if (!hit || nums.length !== sizes.length) continue;
    sizes.forEach((z, k) => { const v = rows.get(z) || {}; if (!v[hit[0]]) v[hit[0]] = nums[k]; rows.set(z, v); });
  }
  // Tabular rows preceded by «سایز <col1> <col2> ...» (e.g. tab/space separated header and rows)
  for (const hdr of text.matchAll(/(?:^|\s)سایز\s+([؀-ۿ\s]{3,90}?)(?=(?<![A-Za-z0-9])(?:\d?X{0,3}L|XS|S|M|\d{2,3})(?![A-Za-z0-9]))/gi)) {
    const tokens = hdr[1].trim().split(/\s+/);
    const cols = [];
    for (let i = 0; i < tokens.length;) {
      const two = i + 1 < tokens.length ? `${tokens[i]} ${tokens[i + 1]}` : "";
      const hit2 = two && LABELS.find(([, rx]) => rx.test(two));
      if (hit2) { cols.push(hit2[0]); i += 2; continue; }
      const hit1 = LABELS.find(([, rx]) => rx.test(tokens[i]));
      if (hit1) cols.push(hit1[0]);
      i += 1;
    }
    if (cols.length < 2) continue;
    const body = text.slice(hdr.index + hdr[0].length, hdr.index + hdr[0].length + 280);
    const rowTok = new RegExp(`(?<![A-Za-z0-9])(\\d?X{0,3}L|XS|S|M|\\d{2,3})(?![A-Za-z0-9])((?:\\s+\\d{2,3}(?:\\.\\d+)?){${cols.length}})`, "gi");
    for (let rm; (rm = rowTok.exec(body));) {
      const szKey = norm(rm[1]);
      if (!want.has(szKey)) continue;
      const z = want.get(szKey);
      const nums = rm[2].trim().split(/\s+/);
      const vals = rows.get(z) || {};
      cols.forEach((colName, idx) => { if (!vals[colName]) vals[colName] = nums[idx]; });
      if (Object.keys(vals).length) rows.set(z, vals);
    }
  }
  return rows;
}

function measures(p) {
  if (!p.sizes || p.sizes.length < 2 || !p.sizeText) return null;
  const want = new Map(p.sizes.map((s) => [norm(s), s]));
  // The fullest chart wins (sellers sometimes paste a short and a long one; never mix them).
  let best = null, score = 0;
  for (const raw of p.sizeText) {
    const rows = parse(raw, want);
    const cols = LABELS.map(([k]) => k).filter((k) => [...rows.values()].filter((v) => v[k]).length >= 2);
    const order = p.sizes.filter((s) => rows.has(s) && cols.some((k) => rows.get(s)[k]));
    const n = order.reduce((a, s) => a + cols.filter((k) => rows.get(s)[k]).length, 0);
    if (order.length >= 2 && n > score) { score = n; best = { cols, rows: order.map((s) => [s, rows.get(s)]) }; }
  }
  return best;
}

module.exports = { measures };
