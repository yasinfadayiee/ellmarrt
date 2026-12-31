# DESIGN.md — Ellmarrt v2 (المارت)

## 1. Visual Theme & Aesthetic Direction
**Royal Cobalt & Midnight Navy (سرمه‌ای و آبی کبالت المارت)**  
A clean, product-first menswear storefront rooted in 23+ years of physical textile heritage at the Tabriz Covered Bazaar. Uses crisp cool-slate surfaces, Royal Cobalt (`#1D4ED8`) primary actions and active options, deep Midnight Navy (`#0A1432`) editorial accents, and refined crimson (`#DC2626`) strictly for discount labels — zero terracotta or orange on buttons/options.

- **Density:** Product-First Editorial — shoppers see real garment photos immediately above the fold on mobile (`390×844`) across home, shop, category, offers, color, style, price, and size pages, with `.qans` quick-answer summaries and comparison tables placed cleanly below the product grid.
- **Variance:** Controlled Asymmetric — clean header bar on mobile, open tonal bands (`--band` and `--dark`), no nested card-in-card cages.
- **Motion:** Brisk Calibrated CSS (`160ms–240ms` `cubic-bezier(0.22, 1, 0.36, 1)`), zero `transition: all`, full `@media (prefers-reduced-motion: reduce)` support, cross-document `@view-transition { navigation: auto; }`.

---

## 2. Color System & Semantic Tokens

### Daylight Mode (`:root`, `color-scheme: light`)
| Token | Hex / Value | Functional Role |
| :--- | :--- | :--- |
| `--bg` | `#F7F9FC` | Cool slate primary page canvas |
| `--surface` | `#FFFFFF` | Elevated cards, drawers, tables, interactive workbench |
| `--band` | `#EEF3FA` | Alternating tonal section band & subtle control fill |
| `--stone` | `#E5ECF6` | Hover fill & subtle divider surface |
| `--ink` | `#0B132B` | Primary headings & high-emphasis text |
| `--ink-2` | `#334155` | Body prose & secondary headings |
| `--muted` | `#64748B` | Captions, table labels & quiet metadata |
| `--brand` | `#1D4ED8` | Royal Cobalt — primary CTA, brand anchor, active filter/tab, big-size pill |
| `--brand-2` | `#1E40AF` | Hover Royal Cobalt state |
| `--brand-soft` | `#EAF1FF` | Subtle cobalt tint for `.qans` quick-answer & table headers |
| `--disc` | `#DC2626` | Crisp crimson — strictly for discount labels, wishlist heart & required fields |
| `--disc-soft` | `#FEF2F2` | Soft rose tint for offers pill & destructive hover |
| `--ok` | `#059669` | Verified stock & positive trust confirmation |
| `--warn` | `#B45309` | Low stock / star accent |
| `--dark` | `#0A1432` | Deep midnight navy stage & footer canvas |
| `--on-dark` | `#F8FAFC` | Crisp typography on dark stages |
| `--line` | `#E2E8F2` | `1px` architectural hairline borders |

### Night Mode (`[data-theme=shab]`, `color-scheme: dark`)
| Token | Hex / Value | Functional Role |
| :--- | :--- | :--- |
| `--bg` | `#080D1C` | Deep midnight navy canvas |
| `--surface` | `#101930` | Elevated card & table surface |
| `--band` | `#0D1528` | Alternating tonal section band |
| `--stone` | `#192542` | Hover & secondary surface |
| `--ink` | `#F8FAFC` | Primary headings |
| `--ink-2` | `#CBD5E1` | Body prose |
| `--muted` | `#94A3B8` | Metadata (WCAG AA on `#080D1C`) |
| `--brand` | `#3B82F6` | Luminous cobalt for links, borders & active tabs |
| `--brand-2` | `#60A5FA` | High-contrast night link hover |
| `--disc` | `#F87171` | Crisp dark-mode crimson for discount labels |
| `--line` | `rgba(248,250,252,0.13)` | Hairline borders in dark mode |

---

## 3. Typography Discipline (Strict 3-Size Body Hierarchy)
- **Single Versatile Font Family:** `"Vazirmatn"`, loaded via preloaded WOFF2 (`100–900` variable weight), with `font-variant-numeric: tabular-nums` (`.num`) for all prices, sizes, and counts.
- **Exempt Opening Display & Masthead:**
  - Hero Display `<h1>`: `clamp(2.25rem, 4.8vw, 4.15rem)` (`weight: 900`, `line-height: 1.16`, unbroken natural Persian headline — no `<br><em>` gradient splits).
  - Masthead Wordmark: `22px` (`weight: 900`).
- **3-Step Body Hierarchy Below the Hero:**
  1. `--text-heading`: `clamp(1.5rem, 2.3vw, 2.15rem)` (`weight: 850`, `line-height: 1.25`, `text-wrap: balance`)
  2. `--text-body`: `1rem` (`16px`, `line-height: 1.75`, max measure `65ch`, shared across all paragraphs, lists, buttons, and `<h3>` card titles)
  3. `--text-sm`: `0.875rem` (`14px`, `line-height: 1.55`, minimum visible text scale above the fold — zero `< 13px` micro-labels above the fold)

---

## 4. Site-Wide Components, Tables & Photo Gate
- **Opening Stage:** Full-bleed edge-to-edge hero bleeding to `y = 0` behind a transparent borderless header at `scrollY = 0` (`body.is-home`), transitioning cleanly to a solid `--surface` header on scroll. Compact visible CTA row on both desktop and mobile (`<= 760px`), desktop header search trigger button (`.hdr-search-btn`, `>= 1120px`), and full-width mobile search trigger (`.m-search-trigger`) right above the quick category strip.
- **One-Tap Weight Quick-Filter Bar (`.weight-bar`):** Directly inside `#best` on the homepage, letting shoppers filter in-stock models by weight/size bracket (`۶۵–۷۵ کیلو L` through `۱۲۰+ کیلو 5XL–6XL`) in a single tap with horizontal swipe on mobile.
- **Native `<dialog>` Filter Bottom Sheet (`#filter-sheet`):** On `/shop/` and category pages, powered by native `<dialog closedby="any">` with `overscroll-behavior: contain` (weight presets, letter sizes, live color swatches, price ceiling, sort, stock/discount/video toggles), anchored as a bottom sheet on `<= 760px`.
- **Streamlined PDP & Inline Lazy Video Watch Card:** Verified quick spec bar (`.pdp-facts-bar`), clear primary CTA (`افزودن به سبد خرید`), inline guarantee/Enamad strip, single-primary-CTA mobile sticky bar (`.mbar`), and a real semantic lazy-loaded `<video controls playsinline loading="lazy" preload="none">` watch card (`.pdp-inline-vid`) inside `.vid-note` matching `VideoObject` JSON-LD.
- **No Decorative Eyebrows or Cages:** Sections open directly with `<h2>` (`.kicker` suppressed). Editorial stages use open full-bleed tonal bands rather than rounded boxes inside boxes.
- **Clean Product Cards:** `4:5` portrait media, clean typographic body (`16px` bold title, `16px` black tabular price, interactive color dots, and plain typographic live sizes separated by `·`).
- **Responsive Comparison Tables (197 tables):** Wrapped in `.tbl-scroll` with clean non-overlapping horizontal scrolling on mobile viewports (`<= 760px`), compact cell padding, and single-line video buttons so adjacent columns are never clipped.
- **Zero Raw Basalam Storefront Policy:** Uncurated Basalam arrivals without `src-images/gemini/<id>.webp` are gated (`pendingStudioPhoto: true` in `scripts/catalog.js`) into `data/photo-queue.json` until a cohesive `4:5` lookbook model photo (`1024x1280` WebP) is generated, preserving original Basalam photos under "عکس واقعی".
- **Mobile (`< 980px`) & SEO/GEO Invariants:** Zero header `backdrop-filter` below `980px`; preserve `.qans`, `<table>`, JSON-LD schemas, `{MAX}` tokens, Basalam CTA, and `EL-XXXX` direct-order modal across all 205 pages.
