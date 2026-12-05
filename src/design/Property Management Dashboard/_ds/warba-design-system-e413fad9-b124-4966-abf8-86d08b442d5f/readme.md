# Warba Design System

The branded, fully bilingual (English / Arabic, LTR + RTL) UI and transactional-email design system for **Warba United Co.** (وربة المتحدة العقارية) — a Kuwaiti property-management company serving tenants and owners across the country.

The system is **crisp, sharp, professional**: Raisin-Black navy + camel-gold on an off-white page, real Loew Next Arabic type, and a compact, data-dense product language built for invoices, contracts, meters and payments.

---

## Company & product context

Warba United manages residential, commercial and mixed-use properties in Kuwait. Its software splits into a few real surfaces:

| Surface | Audience | Form factor | What it does |
|---|---|---|---|
| **Admin Web** | WUC staff / owners | Desktop (1440px) | Dashboard, Properties → Units → Contracts → Invoices, Tenants, Payments, Meters |
| **Tenant App** | Tenants | Mobile (375px) | View & pay invoices (rent, water, electricity), see balance, receipts |
| **Transactional email** | Tenants / owners | 600px email | Invoice-due, payment-receipt, welcome — sent from the backend |

Money is **KWD with 3 decimal places** (fils). Everything is **bilingual en/ar end-to-end** — every component ships an LTR and an RTL story. Phone numbers are Kuwaiti 8-digit local format. Payments run through the **Hesabe / KNET** gateway.

### Sources this system was built from (store for reference; reader may not have access)

- **Figma** — *"Rental Collection System (Final)"* (mounted .fig). Pages: Prototypes-Admin/Tenant, UI-Admin/Tenant, RTL-Admin/Tenant, Components, Icons, Typography, Fonts, Drafts. The Figma renders with substitute faces (Noto Sans / Rosario stand in for the proprietary Loew Next Arabic) — token **values** were lifted from the file, type from the brand.
- **GitHub — [`devq8/renter-frontend`](https://github.com/devq8/renter-frontend)** — the React (CRA) web app. `tailwind.config.js` is the canonical token source: `primary #BD9A5F`, `secondary #1C1f2A`, `tertiary #C4BEB6`, `successGreen #58BB37`, `errorRed #E03123`, plus the cool-grey `rgb(60 72 88)` shadow stack reproduced in `tokens/spacing.css`. Talks to a Django REST API at `admin.wuc.com.kw`.
- **GitHub — [`devq8/warba_united`](https://github.com/devq8/warba-united)** *(private)* — the Django backend (apps: rentals, meters, users, accounting, chatbot); the API contract source of truth.
- **GitHub — [`devq8/email-templates`](https://github.com/devq8/email-templates)** — responsive HTML email references.
- **Uploads** — `Logo.zip` (full lockup kit, extracted to `assets/logos/`), the **Loew Next Arabic** OTF family (`assets/fonts/`), and the Warba Branding Guideline (palette + logo rules summarised below).

> Explore the GitHub repos above to build higher-fidelity, on-brand product work — they carry the real screens, API shapes and copy.

---

## Content fundamentals — how Warba writes

- **Tone:** professional, concise, factual. It is a utility people pay bills through — clarity beats personality. No exclamation-driven hype, no jokes.
- **Voice:** addresses the user directly as **"you" / "your"** ("Your March rent invoice is ready", "Please settle it before the due date"). Emails open with "Dear {name}," and sign off as the company.
- **Casing:** Sentence case for headings and buttons ("New invoice", "Record payment", "Pay with KNET") — *not* Title Case. UPPERCASE is reserved for small overlines / labels with wide letter-spacing ("INVOICE DUE", "OUTSTANDING BALANCE").
- **Numbers:** money always shows **3 decimals + "KD"** ("450.000 KD"). Tabular figures, right-aligned in tables.
- **Status language:** short, fixed vocabulary — *Paid · Due · Pending · Overdue · Draft · Active · Settled*. These map 1:1 to `Badge` tones.
- **Bilingual:** Arabic is a first-class peer, never an afterthought. Numerals stay Western; layout mirrors (RTL).
- **No emoji.** Icons carry meaning instead. Avoid filler/marketing copy inside product chrome.

Example microcopy: *"Showing 5 of 24"* · *"Invoice №1044 is overdue by 5 days."* · *"A receipt has been sent to your email."*

---

## Visual foundations

**Palette.** Three brand primitives — Raisin Black `#1C1F2A` (headers, body, the "W" mark), Camel `#BD9A5F` (the single accent: CTAs, links, active states, the email rule), Pale Silver `#C4BEB6` (quiet borders/tints). Page is off-white `#F7F6F2`; cards are white; hairlines `#E6E2DA`; muted text `#7A7D85`. Tints exist at 80/60/40/20% of each primary and are used **sparingly**. Camel is the *only* chromatic accent — resist introducing new hues; status colours (green/amber/red/teal) appear **only** as semantic feedback, never decoration. Full dark mode (`[data-theme="dark"]`): page `#0F1117`, card = navy, hairline `#3A3D47`.

**Type.** Loew Next Arabic across the board (bilingual Arabic + Roman glyphs) — Light 300 / Medium 500 / Bold 700 / ExtraBold 800 / Heavy 900. Big numerals and screen titles go Heavy/Bold with tight tracking; body is 15px (the product's native size); overlines are 11–12px Bold uppercase with `0.12em` tracking. Mail-safe fallback (Loew is stripped by mail clients): `'Loew Next Arabic','Poppins','Helvetica Neue',Helvetica,Arial,sans-serif`.

**Layout & spacing.** 4/8px base scale. Desktop content maxes at 1200px with a 40px gutter; top nav is 64px (mobile header 60px). Dense, table-first layouts — this is an operations tool, not a marketing site.

**Corners & cards.** The signature radius is **14px** (`--radius-lg`) on cards; controls are crisper (4–6px on buttons/inputs, **2px** on badges/chips/pagination — straight from the product). Cards are white, a 1px hairline border, and a low, **cool-grey** shadow (`rgb(60 72 88 / .15–.20)`) — never warm or heavy. Modals lift to `2xl`, popovers/toasts to `lg`.

**Borders & elevation.** Hairlines do most of the separating work (1px `#E6E2DA`); shadows are restrained and only signal layering (card < popover < modal). No glow, no neon, no coloured shadows.

**Motion.** Quick and unshowy: 120–280ms, standard easing `cubic-bezier(.2,0,0,1)`. Buttons darken on hover and nudge **down 1px** on press; cards lift 2px when `hoverable`; toasts/modals rise+fade in. No bounces, no infinite decorative loops. Respect `prefers-reduced-motion`.

**Hover / press.** Hover = darker fill (primary camel → `#A9863F`) or a soft tint for ghost/outline; press = darker still + 1px translate. Focus = a 3px camel ring (`--ring-focus`) plus a camel border. Icon buttons tint their background on hover.

**Imagery.** Photography is sparse — this is a data product. Where property imagery is needed, use restrained navy/camel-tinted blocks with the building glyph as honest placeholders (real photos to be supplied by WUC). Never auto-generate stock imagery. Logos go on white/light or the navy reverse only.

---

## Iconography

- **Style:** a single **Ionicons-style** line/solid set — the same family the product's Figma uses (home, business, document-text, receipt, stats-chart, person, water, flash, caret/chevron, cloud-up/download, reorder-three, swap-vertical, ellipsis-horizontal …). Extracted from the Figma as real path data into `components/icons/icon-data.js` (48 glyphs) and rendered with `<Icon name="…" size={…} />`. Single-colour, painted with `currentColor`.
- **Usage:** 16px in chips/table meta, 18–20px in buttons/inputs, 22–28px in nav/empty-states. Domain glyphs carry meaning — Receipt = invoice, Water/Flash = utility type, Business = property.
- **No emoji, no ad-hoc unicode.** If a needed glyph is missing, add it to the icon set rather than improvising.
- The brand **mark** (navy "W" + camel chevron diamond) is a real asset in `assets/logos/` — use `<Logo variant="mark" />`, never redraw it.

---

## What's in this folder (manifest)

**Foundations**
- `styles.css` — the single entry point consumers link (just `@import`s).
- `tokens/` — `colors.css` (+ dark mode), `typography.css`, `spacing.css` (radius/shadow/motion), `fonts.css` (@font-face → Loew Next Arabic), `base.css` (keyframes/resets).
- `guidelines/*.card.html` — foundation specimen cards (Colors, Type, Spacing) for the Design System tab.

**Components** (`components/<group>/` — React, consumed via the compiled `_ds_bundle.js` on `window.WarbaDesignSystem_e413fa`)
- `actions/` — Button, IconButton
- `forms/` — Input, Textarea, Select, Checkbox, Radio, Switch, SearchBox
- `display/` — Card, StatCard, Badge, Tag, Avatar, Divider, Table, Pagination, EmptyState
- `feedback/` — Alert, Toast, Modal, Tooltip, Spinner, ProgressBar
- `navigation/` — TopNav, Tabs, Breadcrumb
- `brand/` — Logo
- `icons/` — Icon + `icon-data.js` (48 glyphs)

**UI kits** (`ui_kits/<product>/` — full, interactive recreations)
- `admin-web/` — desktop property-management console (Dashboard · Invoices · Properties, with a live invoice modal)
- `tenant-app/` — mobile tenant flow (Invoices → detail → KNET payment → receipt, EN/AR toggle)
- `email/` — transactional emails (invoice-due, payment-receipt) — 600px, table-based, mail-safe

**Assets** (`assets/`)
- `logos/` — full Warba lockups: EN/AR, colour/reverse, horizontal/vertical, mark
- `fonts/` — Loew Next Arabic OTFs

`SKILL.md` makes this folder usable as a Claude Agent Skill.

---

## Using the system

```html
<!-- 1. tokens + fonts -->
<link rel="stylesheet" href="styles.css">
<!-- 2. the compiled component bundle -->
<script src="_ds_bundle.js"></script>
<script>
  const { Button, Card, Badge, Table, Icon } = window.WarbaDesignSystem_e413fa;
</script>
```

Reference colours, type and spacing through the CSS custom properties (`var(--accent)`, `var(--surface-card)`, `var(--radius-lg)`) rather than hard-coded hexes, so light/dark and any future re-tint flow through automatically. Every component takes `dir="rtl"` (and `lang="ar"` where relevant) for Arabic layouts.

> **Font note:** Loew Next Arabic is proprietary and shipped here as OTF. It is bundled for product use; emails fall back to the mail-safe stack by design.
