# DESIGN.md — Ellmarrt v2 (المارت)

## 1. Visual Theme & Aesthetic Direction
**Tabriz Architectural Tailoring (سنگ و سرمه‌دان بازار تبریز)**  
A menswear editorial storefront rooted in 60 years of physical textile heritage at the Tabriz Covered Bazaar. Replaces generic cobalt SaaS chrome and decorative micro-badges with crisp architectural limestone surfaces, deep Tabriz indigo serge, deliberate kiln-brick terracotta CTAs, and generous breathable proportion across all 205 storefront pages.

- **Density:** Balanced Editorial (5/10) — spacious image-led merchandising with scannable 4-column desktop / 2-column mobile grids.
- **Variance:** Controlled Asymmetric (5/10) — full-bleed horizon opening stage, open tonal bands (`--band` and `--dark`), no nested card-in-card cages.
- **Motion:** Brisk Calibrated CSS (`160ms–240ms` `cubic-bezier(0.22, 1, 0.36, 1)`), zero `transition: all`, full `@media (prefers-reduced-motion: reduce)` support, cross-document `@view-transition { navigation: auto; }`.

---

## 2. Color System & Semantic Tokens

### Daylight Mode (`:root`, `color-scheme: light`)
| Token | Hex / Value | Functional Role |
| :--- | :--- | :--- |
| `--bg` | `#F4F5F7` | Architectural limestone primary page canvas |
| `--surface` | `#FFFFFF` | Elevated cards, drawers, tables, interactive workbench |
| `--band` | `#EAECEF` | Alternating tonal section band & subtle control fill |
| `--stone` | `#DFE3E8` | Hover fill & subtle stone divider surface |
| `--ink` | `#0E1726` | Primary headings & high-emphasis text (15.8:1 on `--bg`) |
| `--ink-2` | `#2B3648` | Body prose & secondary headings (10.7:1 on `--bg`) |
| `--muted` | `#526075` | Captions, table labels & quiet metadata (5.7:1 on `--bg`, WCAG AA) |
| `--brand` | `#162B4D` | Deep Tabriz Indigo — primary brand anchor, active tab border, links |
| `--brand-2` | `#0F203B` | Hover indigo state |
| `--brand-soft` | `#E6ECF5` | Subtle indigo tint for `.qans` quick-answer & table headers |
| `--accent` | `#B8432A` | Kiln-Brick Terracotta — single deliberate CTA accent (`<72%` sat, 5.3:1 w/ white) |
| `--accent-2` | `#993520` | Terracotta hover state |
| `--accent-soft` | `#FAEDE9` | Soft terracotta tint for discount indicators |
| `--ok` | `#16794F` | Verified stock & positive trust confirmation |
| `--warn` | `#B45309` | Low stock / star accent |
| `--dark` | `#0B1324` | Deep midnight serge editorial stage & footer canvas |
| `--on-dark` | `#F8FAFC` | Crisp typography on dark stages |
| `--line` | `#D7DCE3` | `1px` architectural hairline borders |

### Night Mode (`[data-theme=shab]`, `color-scheme: dark`)
| Token | Hex / Value | Functional Role |
| :--- | :--- | :--- |
| `--bg` | `#0A0F1A` | Deep midnight slate canvas |
| `--surface` | `#11192B` | Elevated card & table surface |
| `--band` | `#0E1626` | Alternating tonal section band |
| `--stone` | `#1A253D` | Hover & secondary surface |
| `--ink` | `#F8FAFC` | Primary headings |
| `--ink-2` | `#CBD5E1` | Body prose |
| `--muted` | `#94A3B8` | Metadata (WCAG AA on `#0A0F1A`) |
| `--brand` | `#7AA2E3` | Luminous indigo for links, borders & active tabs |
| `--brand-2` | `#9BBBF0` | High-contrast night link hover |
| `--accent` | `#D95B3F` | Warm ember CTA accent |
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
- **Opening Stage:** Full-bleed edge-to-edge hero bleeding to `y = 0` behind a transparent borderless header at `scrollY = 0` (`body.is-home`), transitioning cleanly to a solid `--surface` header on scroll. One concise sub-line + primary terracotta CTA. No `.topbar`, no fake `.live-dot`, no bottom `.hero-kpis` bar, no floating mini-cards.
- **No Decorative Eyebrows or Cages:** Sections open directly with `<h2>` (`.kicker` suppressed). Editorial stages use open full-bleed tonal bands rather than rounded boxes inside boxes.
- **Clean Product Cards:** `4:5` portrait media, clean typographic body (`16px` bold title, `16px` black tabular price, interactive color dots, and plain typographic live sizes separated by `·`).
- **Responsive Comparison Tables (197 tables):** Wrapped in `.tbl-scroll` with sticky opaque first column (`position: sticky; inset-inline-start: 0`) on mobile viewports (`<= 760px`) so model names remain pinned while scrolling measurements and prices horizontally.
- **Zero Raw Basalam Storefront Policy:** Uncurated Basalam arrivals without `src-images/gemini/<id>.webp` are gated (`pendingStudioPhoto: true` in `scripts/catalog.js`) into `data/photo-queue.json` until a cohesive `4:5` lookbook model photo (`1024x1280` WebP) is generated, preserving original Basalam photos under "عکس واقعی".
- **Mobile (`< 980px`) & SEO/GEO Invariants:** Zero header `backdrop-filter` below `980px`; preserve `.qans`, `<table>`, JSON-LD schemas, `{MAX}` tokens, Basalam CTA, and `EL-XXXX` direct-order modal across all 205 pages.
