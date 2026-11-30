---
name: craft-web-ui
description: >-
  Execute, audit, and refactor production Web UIs to 2026 unicorn-grade craft across Vue/Nuxt
  (Nuxt UI v4, Reka UI) and React/Next.js (shadcn/ui, Radix UI, Base UI, HeroUI/NextUI,
  React Aria) with Tailwind CSS v4 and Motion. Enforces complete browser-native sub-control
  eradication, concentric optical geometry, CJK/Latin typographic discipline, accessible
  focus-visible & hit-target ergonomics, origin-aware & SSR-safe micro-motion, recessed
  workspace shells, cohesive 5-state data panels, and single-skeleton multi-theme governance.
  Activate when building dashboards, SaaS workbenches, admin consoles, or fixing "almost
  implemented" AI frontend slop.
---

# Craft Web UI

## Core Principle

**Specs in. Craft out.**

Even when given thorough Design System prompts naming tokens, component libraries, accessibility, and modern references (Linear, Vercel/Geist, Raycast, Nuxt UI, shadcn/ui), AI coding agents routinely stall in the **Uncanny Valley of AI Frontend**:
- **Outer Visual Mimicry**: Styling raw `<select>` and `<input type="checkbox">` with CSS instead of wiring headless primitives and portal providers.
- **Inner Browser Sub-Control Leaks**: Leaving native `<textarea>` `//` corner resize grips, `<input type="number">` spinbuttons & scroll-wheel mutations, WebKit search `×` icons, `title="..."` yellow OS tooltips, and pale-blue `:-webkit-autofill` flashes inside wrapped components.
- **Optical, Typographic & Motion Slop**: Equal nested border radii (`rounded-xl` inside `rounded-xl p-3`), `transition-all` layout thrash, center-origin popovers, SSR `opacity: 0` blank screens, missing `min-w-0` crushing CJK buttons into vertical character stacks, and Tailwind v4 `@layer` cascade inversions.

This skill turns those failure modes into a **systematic 7-gate engineering loop**, progressive-disclosure reference manuals, and a 22-rule zero-dependency static/DOM auditor.

---

## Composition with Upstream Design Skills

| Mode | Condition | Behavior |
| :--- | :--- | :--- |
| **Consume** | Repository or sibling `generate-design-system` / `generate-brand-vi` deliverables already exist | Consume approved DTCG tokens, `DESIGN.md`, and brand assets directly; map them into semantic CSS variables / Tailwind v4 `@theme` and headless component variants. |
| **Compose** | User requests full brand identity creation or formal cross-platform Design System specification first | Resolve and run installed `generate-brand-vi` / `generate-design-system` first, then execute production Web UI via `craft-web-ui`. |
| **Standalone** | Building or refactoring a web app directly without formal upstream specs | Establish clean 3-tier tokens (`Primitive -> Semantic -> Component`) in calibrated `OKLCH`/neutral scales on a `4px` grid and `4/6/8/12px` radius ramp, then execute all 7 gates below. |

---

## Progressive-Disclosure Reference Index

Load the matching reference manual before editing components or stylesheets:

| Manual | When to Load |
| :--- | :--- |
| [references/browser-native-hygiene.md](./references/browser-native-hygiene.md) | **Before building forms, inputs, modals, or global CSS** — complete 16-item browser UA & pseudo-element eradication guide + canonical `@layer base` reset. |
| [references/do-and-donot-matrix.md](./references/do-and-donot-matrix.md) | **During layout, styling, and code review** — 8-domain, 45+ rule Do vs. Do Not taxonomy (primitives, focus/forms, motion, optical geometry, CJK/Latin type, color, tables, cascade). |
| [references/cognitive-traps-field-notes.md](./references/cognitive-traps-field-notes.md) | **Before refactoring existing apps or debugging UI regressions** — post-mortem analysis of the 12 subtle traps behind "almost implemented" AI frontends. |
| [references/stack-recipes.md](./references/stack-recipes.md) | **When wiring Nuxt 4 (`@nuxt/ui` v4) or Next.js (`shadcn/ui` + `motion/react`)** — production-ready shell, global variants, concentric hairlines, and cohesive data-panel code. |
| [references/qa-acceptance-checklist.md](./references/qa-acceptance-checklist.md) | **Before declaring any UI task done** — 22-rule CLI gate + 10-point live browser `page.evaluate()` assertion script and multi-viewport walkthrough. |

---

## The 7-Gate Closed-Loop Workflow

### Gate 1 — Reconnoiter Stack, Tailwind v4 Cascade & Theme Authority

- Run `node scripts/scan_ui_stack.mjs <project-root>` first on existing repositories.
- Identify framework (`Nuxt 4`, `Next.js App Router`, `Vite`), headless kit (`@nuxt/ui` + `reka-ui`, `shadcn/ui` + `@radix-ui/*` / `@base-ui-components/react`, `@heroui/react` + `react-aria`), table engine (`@tanstack/*`), motion library (`motion-v` / `motion/react`), CSS version (`Tailwind v4` vs `v3`), and theme controller (`@nuxtjs/color-mode` / `next-themes`).
- **Neutralize Tailwind v4 & Theme Hazards Upfront**:
  - **Cascade Layer Inversion**: In Tailwind CSS v4, utilities live inside native `@layer utilities`. Any unlayered legacy CSS (`.btn { display: inline-flex }`) beats `hidden` and `md:hidden` regardless of specificity. Move custom rules into `@layer components` / `@utility` or scope them.
  - **Single-Source Dark Mode**: Configure `@variant dark (&:where(.dark, .dark *));` with `:root { color-scheme: light }` and `.dark { color-scheme: dark }`. **Never** mix `@media (prefers-color-scheme: dark)` token blocks with `.dark` class toggles.
  - **No Dynamic Class Interpolation**: Never write `` `bg-${color}-500` ``—map props to complete static class strings via `Tailwind Variants` (`tv`) or `CVA`.

### Gate 2 — Mount Root Providers, Base Hygiene Reset & Global Variants

- **Root Portal Context**: Wrap Nuxt in `<UApp :toaster="{ position: 'bottom-right' }">`; wrap Next.js in `ThemeProvider` (`attribute="class"`), `TooltipProvider` (`delayDuration={200}`), and `Toaster`.
- **Mandatory `@layer base` Reset** (see [references/browser-native-hygiene.md](./references/browser-native-hygiene.md)):
  - Restore `cursor: pointer` + `touch-action: manipulation` on `button:not(:disabled), [role="button"]:not([aria-disabled="true"])` (Tailwind v4 Preflight defaults buttons to `cursor: default`).
  - Set `-webkit-tap-highlight-color: transparent`, `textarea { resize: none }`, strip `::-webkit-resizer`, `::-webkit-inner-spin-button`, `::-webkit-search-cancel-button`, and neutralize `:-webkit-autofill` color flashes. *(Never set bare `field-sizing: content` without `min-h-20`, or empty `rows="4"` textareas collapse to 1 line!)*
- **Centralized Variants**: Configure press feedback (`active:scale-[0.98]`), explicit property transitions (**ban `transition-all`**), `resize-none` on textareas, and compact cell density once in `app.config.ts` or `components/ui/*`.

### Gate 3 — Eradicate All 16 Browser-Native Element & Sub-Control Leaks

Read [references/browser-native-hygiene.md](./references/browser-native-hygiene.md) and enforce:
1. **Zero Raw Controls Outside Primitive Wrappers**: Ban raw `<select>`, `<textarea>`, `<input type="checkbox|radio|date|time|color|range|file">`, `<progress>`, `<meter>`, `<details>`, and hand-rolled `fixed inset-0` modal masks in business views.
2. **Zero Residual Sub-Control Chrome**:
   - Every `<UTextarea>` / `<Textarea>` MUST combine `resize-none` with `autoresize` (`maxrows` / `field-sizing: content` + bounded `max-h overflow-y-auto`)—never expose the `//` corner drag handle across rounded borders.
   - Numeric fields MUST use headless `NumberField` (`UInputNumber`) or `inputmode="numeric"` with spinbuttons stripped and focused `wheel` mutation guarded.
   - Replace every native `title="..."` attribute with headless `Tooltip`; use `text-base md:text-sm` on inputs so iOS Safari never auto-zooms on focus; set `overscroll-behavior: contain` on overlays.
3. **Icon Discipline**: Standardize on one vector family (`Lucide` `16px`/`20px`). Ban Emoji icons in production UI, and never combine a leading `plus` icon prop with literal `"+ "` label text (`+ + Add`).

### Gate 4 — Engineer Focus, Hit Targets, Semantic Controls & Form Ergonomics

- **Keyboard vs. Pointer Focus (`WCAG 2.2 AA`)**: Pair `outline-none` with `focus-visible:ring-2 focus-visible:ring-primary/50` (and `:focus-within` on composite wrappers). Never strip outlines nakedly, and never use pointer-triggered `focus:ring-*`.
- **Semantic Interactive Elements**: Use `<button type="button">` for actions and `<a>` / `<NuxtLink>` / `<Link>` for navigation (preserving `⌘+Click`). Never attach `@click` / `onClick` to bare `<div>` or `<span>` elements.
- **Hit Target Sizing (`WCAG 2.2 SC 2.5.8`)**: Ensure `>= 24×24px` desktop targets (`>= 44×44px` touch), expanding compact icon buttons via invisible `relative after:absolute after:-inset-2` pseudo-areas, mandatory `aria-label`, and `Tooltip`.
- **Form Ergonomics**: Wrap inputs in `<form @submit.prevent>` with explicit `<label>` bindings; never block paste (`@paste.prevent` / `onPaste`); surface inline `aria-invalid` errors on `blur`/`submit` (focusing the first invalid field); keep submit button widths stable while loading; support `⌘Enter` / `Ctrl+Enter` for modal/textarea submission.

### Gate 5 — Choreograph Motion Laws, Origin-Aware Overlays & SSR Safety

Read [references/cognitive-traps-field-notes.md](./references/cognitive-traps-field-notes.md) before adding animations:
- **Explicit Properties & Asymmetric Timing**: Transition only `transform`, `opacity`, or explicit color/shadow properties (**never `transition-all`**). Use `120–180ms` `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) on enter and faster `100–130ms` on exit—never `ease-in` on user-triggered entrances and never `> 300ms`.
- **Origin-Aware Scaling (Never `scale(0)`)**: Scale popovers, selects, and menus from `0.96 -> 1` anchored to `var(--reka-popover-content-transform-origin)` / `var(--radix-popover-content-transform-origin)`. Remove opening delays on `100+/day` actions (`⌘K`, context menus, sibling tooltips).
- **Shared-Layout Active Pills (`layoutId`)**: Replace static `box-shadow: inset 2px 0 0` / `border-l-2` active bars with a `layoutId` spring pill (`{ type: "spring", stiffness: 520, damping: 38 }`). Guard hover styles with `@media (hover: hover)` where touch devices stick.
- **SSR Hydration & TDZ Safety**: Never put `initial={{ opacity: 0 }}` on SSR page roots (use `opacity: 1` CSS `translateY(3px) -> 0` keyframes); guard client-only `Date`/`Math.random()` during SSR; declare all `ref`/`reactive`/`useState` state **above** `{ immediate: true }` watchers; include `@media (prefers-reduced-motion: reduce)`.

### Gate 6 — Apply 2026 Spatial Geometry, CJK/Latin Typography & 5-State Panels

Read [references/do-and-donot-matrix.md](./references/do-and-donot-matrix.md) and [references/stack-recipes.md](./references/stack-recipes.md):
1. **Recessed 3-Tier Shell & Header Discipline**: Matte outer frame (`#08080a` dark, never pure `#000000` OLED halation) + calm `224px` left rail (scope switcher + `⌘K`) + inset rounded workspace sheet (`md:my-2 md:mr-2 md:rounded-xl bg-default ring-1 ring-default`). Two-row page header with **at most 1** solid primary CTA and an always-visible `tabular-nums` KPI strip.
2. **Concentric Optical Geometry & Hairline Physics**: Compute nested radii via `R_inner = max(0px, R_outer - Padding)`. Pair translucent dark borders (`rgba(255,255,255,0.08)`) with `background-clip: padding-box` + subtle `inset 0 1px 0` top catchlights; never double-stack `2px` borders or `rounded-2xl shadow-xl` AI card slop.
3. **Typography, CJK/Latin Harmony & Flex Overflow**:
   - Enforce `tabular-nums` on every metric, table number, badge, and timestamp; `text-wrap: balance` on headings and `text-wrap: pretty` on body copy.
   - Put `min-w-0` on **every** truncating flex/grid ancestor, and `shrink-0 whitespace-nowrap` on **every** `Button`, `Badge`, `Tab`, and `Kbd` so CJK labels (`新建歌单`) never wrap into vertical stacks (`新\n建`).
   - **Never** apply `italic` or wide `uppercase tracking-widest` to CJK characters; cap CJK UI weights at `500`/`600`.
4. **Cohesive 5-State Data Panels & Single Skeleton**: Bind `FilterToolbar + DataTable + Inline #expanded Edit` inside one bordered `Panel`; persist tab/filter/search/page in URL query params; implement all **5 states** (geometry-matched `Skeleton`, `Populated`, `Filtered-Empty`, `Zero-Data Empty`, `Error/Degraded` with honest `—` for `null`). Keep **one** canonical L3–L5 view skeleton across themes/skins.

### Gate 7 — Verify with 22-Rule Static Linter & 10-Point Live Browser Proof

1. Run the bundled hygiene linter in strict mode and resolve **all** errors and warnings:
   ```bash
   node scripts/audit_ui_hygiene.mjs <project-root> --strict
   ```
2. Execute the full live DOM & multi-viewport inspection in [references/qa-acceptance-checklist.md](./references/qa-acceptance-checklist.md) (`1440px`, `768px`, `390px`, `320px`, Dark & Light modes, open Select/Modal/Command Palette screenshots, `0` console/page errors).
