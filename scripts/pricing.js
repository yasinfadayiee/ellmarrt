// Shared multi-channel pricing rules for ELLMARRT (until Enamad & full site launch).
// Source prices in data-raw/ (p.price, p.oldPrice) are live Basalam prices in Toman,
// which include ~15% Basalam commission & platform costs.
const BASALAM_MARKUP = 1.15;
const WHOLESALE_DISCOUNT = 0.10;
const WHOLESALE_MIN_QTY = 6;
const ROUND_STEP = 10000;

function roundToman(n, step = ROUND_STEP) {
  const num = Number(n);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.max(step, Math.round(num / step) * step);
}

function baseRetailPrice(basalamPrice) {
  const num = Number(basalamPrice);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return roundToman(num / BASALAM_MARKUP);
}

function wholesalePriceFromBase(basePrice) {
  const num = Number(basePrice);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return roundToman(num * (1 - WHOLESALE_DISCOUNT));
}

function priceBreakdown(p) {
  const basalam = Number(p && p.price) || 0;
  const rawOld = Number(p && p.oldPrice) || 0;
  const basalamOld = rawOld > basalam ? rawOld : null;
  const retail = baseRetailPrice(basalam);
  const rawRetailOld = basalamOld ? baseRetailPrice(basalamOld) : null;
  const retailOld = rawRetailOld && rawRetailOld > retail ? rawRetailOld : null;
  const retailDiscountPct =
    retailOld && retail > 0 ? Math.round((1 - retail / retailOld) * 100) : 0;
  const wholesale = wholesalePriceFromBase(retail);
  return {
    basalam,
    basalamOld,
    retail,
    retailOld,
    retailDiscountPct,
    wholesale,
    wholesaleMinQty: WHOLESALE_MIN_QTY,
  };
}

module.exports = {
  BASALAM_MARKUP,
  WHOLESALE_DISCOUNT,
  WHOLESALE_MIN_QTY,
  ROUND_STEP,
  roundToman,
  baseRetailPrice,
  wholesalePriceFromBase,
  priceBreakdown,
};
