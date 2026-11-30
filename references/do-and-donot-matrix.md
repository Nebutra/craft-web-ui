# Do & Do Not Matrix — Complete 2026 Frontend Craft Taxonomy

Use this 8-domain matrix during planning, implementation, and code review to systematically eliminate browser-native leaks, optical clumsiness, CJK/Latin typography glitches, motion jank, and "almost implemented" AI frontend slop across Vue/Nuxt and React/Next.js.

---

## 1. Headless Primitives & Browser-Native Sub-Control Hygiene

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Wire real headless-backed primitives (`USelect`, `USwitch`, `UCheckbox`, `URadioGroup`, `UTextarea`, `USlider`, `UProgress`, `UCalendar`, `UAccordion`; Radix / Base UI / HeroUI / React Aria equivalents) for **100%** of controls. | Never write raw `<select>`, `<textarea>`, `<input type="checkbox\|radio\|date\|time\|color\|range\|file">`, `<progress>`, or `<details>` in business views. | Native controls delegate rendering to OS windowing / UA stylesheets that ignore dark mode, custom fonts, radii, animations, and rich item slots. |
| Enforce `resize-none` (`resize: none`) + `autoresize` (`maxrows` / `field-sizing: content` + `max-h-* overflow-y-auto`) on every `<UTextarea>` / `<Textarea>` globally. | Never leave default `resize: both` or `resize: vertical` on rounded `<textarea>` fields. | Browser `::-webkit-resizer` (`//` diagonal grip) slices right through rounded bottom-right corners and lets users drag-overflow modal bounds. |
| Use headless `NumberField` (`UInputNumber` / Reka / Base UI / React Aria) or strip `::-webkit-inner-spin-button`, `::-webkit-search-cancel-button`, and `:-webkit-autofill` in `@layer base`, and guard `wheel` on focused number inputs. | Never leave Chrome/Safari `<input type="number">` gray arrows, WebKit Aqua `×` search icons, pale-blue autofill fills, or wheel-scroll mutation active. | Hovering or scrolling over unguarded inputs pops legacy OS chrome or silently mutates numeric values during page scroll. |
| Mount root portal providers once (`<UApp>` in Nuxt UI v4; `ThemeProvider` + `TooltipProvider` + `Toaster` in Next.js) and use headless `Tooltip` (`delayDuration: 200ms`, instant group handoff). | Never hand-roll `fixed inset-0 bg-black/50` modal masks, and never put native `title="..."` attributes on buttons, badges, or table cells. | Hand-rolled overlays clip inside `overflow-hidden`, fail focus trapping & `Escape` stacking; `title="..."` summons delayed 1998 yellow OS tooltips. |
| Use `text-base md:text-sm` (`16px` mobile, `14px` desktop) on inputs, `-webkit-tap-highlight-color: transparent`, and `overscroll-behavior: contain` on modals/sheets. | Never serve `< 16px` font size on mobile inputs, disable viewport zoom (`user-scalable=no`), or allow modal scroll chaining to scroll the background page. | Mobile Safari auto-zooms the viewport on `< 16px` input focus; disabling zoom violates `WCAG 2.2 AA`. |

---

## 2. Focus, Hit Targets, Semantic Controls & Form Ergonomics

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Pair `outline-none` with an explicit `focus-visible:ring-2 focus-visible:ring-primary/50` (and `:focus-within` on composite input wrappers). | Never strip `outline-none` without a `:focus-visible` replacement, and never use `focus:ring-*` (which fires on mouse click). | Pointer clicks stay quiet; keyboard (`Tab`) users get an unmistakable high-contrast ring (`WCAG 2.2 AA`). |
| Use native `<button type="button">` for actions and `<a>` / `<NuxtLink>` / `<Link>` for navigation; restore `cursor: pointer` on `button:not(:disabled)` in Tailwind v4 `@layer base`. | Never attach `@click` / `onClick` to `<div>` or `<span>`, and never navigate via `router.push` on a `<div onClick>` instead of a real link. | Fake `<div>` buttons break `Tab` order, `Enter`/`Space` activation, screen readers, and `⌘+Click` open-in-new-tab; Tailwind v4 Preflight defaults `<button>` to `cursor: default`. |
| Expand compact desktop controls (`24–28px`) to `>= 24×24px` (`>= 44×44px` on touch) via invisible `relative after:absolute after:-inset-2` hit areas, and bind `<Checkbox>` + `<label>` as one click target. | Never leave `14–16px` bare icon buttons without hit padding, `aria-label`, and `Tooltip`, or leave dead zones between checkboxes and labels. | Satisfies `WCAG 2.2 SC 2.5.8` (Target Size) without inflating visual chrome density. |
| Wrap forms in a real `<form @submit.prevent>` (`Enter` / `⌘Enter` submits), validate inline via `aria-invalid` on `blur`/`submit`, focus the first invalid field, and keep submit button width stable while loading. | Never block paste (`@paste.prevent` / `onPaste` `preventDefault`), scream red errors on keystroke 1, rely solely on top-right toasts for field errors, or swap `"保存"` to `"正在提交数据中..."` shifting sibling buttons. | Preserves password-manager compatibility, keyboard flow, and spatial stability. |

---

## 3. Micro-Motion Laws, Origin-Aware Overlays & SSR Hydration

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Transition explicit GPU/paint properties (`transition-colors`, `transition-transform`, `transition-[color,background-color,border-color,box-shadow,transform]`) at `120–180ms` `cubic-bezier(0.23, 1, 0.32, 1)` (`ease-out`) + subtle `active:scale-[0.98]`. | **Never** use `transition-all` (`transition: all`), `ease-in` on user-triggered entrances, animations `> 300ms`, or exaggerated `active:scale-90`. | `transition-all` animates layout properties (`width`, `padding`, `font-size`) during mount/resize/theme switch, causing layout thrash; `ease-in` feels laggy at start. |
| Anchor popover, select, and menu scaling (`0.96 -> 1`, never `scale(0)`) to the trigger via `transform-origin: var(--reka-popover-content-transform-origin)` / `var(--radix-popover-content-transform-origin)`, with faster exits (`100–130ms`). | Never scale dropdowns from `center` or `scale(0)`, and never put flashy entrance animations on `100+/day` high-frequency actions (`⌘K`, context menus). | Origin-aware motion connects overlays physically to their trigger; repeated slow entrances become cognitive friction (Rauno's High-Frequency Rule). |
| Render a **shared-layout spring pill** (`layoutId` in `motion/react` or `motion-v`, `{ type: 'spring', stiffness: 520, damping: 38 }`) behind active nav/rail items, and guard hover styles with `@media (hover: hover)` where touch devices stick. | Never mark active sidebar items with static `box-shadow: inset 2px 0 0` or `border-l-2` boxes. | Replaces 2016 template borders with continuous spatial identity. |
| Keep SSR page roots at `opacity: 1` (use transform-only CSS `@keyframes` `translateY(3px) -> 0`); honor `@media (prefers-reduced-motion: reduce)` globally. | **Never** put `<Motion :initial="{ opacity: 0 }">` or `<motion.main initial={{ opacity: 0 }}>` on SSR page roots, nor render `new Date()` / `Math.random()` unguarded in SSR markup. | SSR serializes `style="opacity: 0"` into HTML, flashing a blank workspace before hydration; non-deterministic values trigger hydration mismatches. |

---

## 4. 2026 Spatial Architecture, Optical Geometry & Concentric Radii

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| **Recessed 3-Tier Luminance Shell**: Matte outer frame (`#08080a` dark / `zinc-100/80` light) -> borderless `224px` left rail (housing scope switcher + `⌘K`) -> inset rounded workspace sheet (`md:my-2 md:mr-2 md:rounded-xl bg-default ring-1 ring-default`). | Never build flat full-bleed multi-border grids, scatter scope switchers across topbars, or wrap every section in `rounded-2xl shadow-xl` cards. | Creates calm depth and a single predictable navigation anchor without visual noise. |
| **Concentric Border Radius Math**: Compute nested radii as `R_inner = max(0px, R_outer - Padding)` (e.g. `12px` outer card with `6px` padding -> `6px` inner item). | Never put a `rounded-xl` (`12px`) button or banner inside a `rounded-xl` (`12px`) padded container, or mix `999px` pill inputs directly above `8px` square textareas in the same form stack without intent. | Equal nested radii look pinched and optically misaligned at the corners. |
| **Hairline Border Physics**: Pair translucent borders (`rgba(255,255,255,0.08)` dark / `rgba(0,0,0,0.08)` light) with `background-clip: padding-box` (or `0 0 0 1px` ring shadows) + subtle top inner highlight (`inset 0 1px 0 rgba(255,255,255,0.05)`). | Never double-stack borders (`border` parent + `border` child = `2px` seam), and never rely on dark drop shadows alone to separate dark-mode cards. | `background-clip: padding-box` prevents fill bleed under translucent borders; hairlines define crisp edges on `#0c0c0f` where shadows vanish. |
| **Two-Row Precision Header**: Row 1 = single `H1` (`18–20px`) + optional `SubTabs` + **at most 1** solid primary CTA; Row 2 = always-visible `tabular-nums` KPI strip. | Never put 2–3 competing solid brand buttons in one toolbar, use `36px` marketing headers in consoles, or hide KPIs behind `hidden xl:flex`. | Immediate visual hierarchy across desktop and split-screen viewports. |

---

## 5. Typography, CJK/Latin Rhythm, Numerals & Flex Overflow Physics

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to **every** KPI, table number, badge count, timestamp, quota, and sort order. | Never render numeric columns or live counters in proportional glyph widths. | Prevents ragged decimal alignment in tables and horizontal layout jitter when numbers update. |
| Put `min-w-0` on **every** Flex/Grid child holding variable text paired with `truncate` / `line-clamp-*`, and put `shrink-0 whitespace-nowrap` on **every** `Button`, `Badge`, `Tab`, and `Kbd`. | Never omit `min-w-0` inside flex rows, and never allow CJK button labels (`新建歌单`, `保存修改`) to wrap vertically into stacked characters (`新\n建`). | Flex items default to `min-width: auto`, silently defeating `truncate` and crushing sibling CJK buttons into vertical stacks. |
| **CJK + Latin Harmony**: Use `font-medium` (`500`) / `font-semibold` (`600`) ceiling on CJK UI, `text-wrap: balance` on headings, `text-wrap: pretty` on descriptions (`<= 65–75ch`), and proper ellipsis `…`. | **Never** apply `italic` or wide `uppercase tracking-widest` (`0.1em+`) to Chinese/Japanese/Korean text. | CJK fonts lack true italic glyphs—browsers synthesize ugly slanted shear; wide letter-spacing shatters CJK word recognition. |
| Standardize on one vector icon family (`Lucide` `16px`/`20px`, uniform stroke), and strip ASCII prefixes (`+`, `×`, `→`) when passing leading/trailing icon props. | Never use Emoji (`🚀`, `📊`, `⚙️`) as production UI icons, and never write `<UButton icon="i-lucide-plus">+ 新建</UButton>`. | Eliminates cross-OS emoji baseline shifts and `+ + 新建` double-affordance bugs. |

---

## 6. Color Science (`OKLCH`), Dark/Light Parity & Quiet UI

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Use 3-tier semantic tokens (`Primitive -> Semantic -> Component`) in perceptually uniform `OKLCH` / calibrated scales; use `#08080a–#0f1014` dark canvas with `#f4f4f5` primary ink. | Never scatter raw hex classes (`bg-[#1e293b]`), and never pair pure `#000000` canvas with pure `#FFFFFF` body text. | Pure `#000` + `#FFF` causes OLED halation blur and eye strain during prolonged console sessions. |
| Drive dark/light mode from **one** root class (`html.dark`) + `@variant dark (&:where(.dark, .dark *))` + matching `color-scheme`. | Never mix `@media (prefers-color-scheme: dark)` token blocks with `.dark` class toggles. | Prevents split-brain theming where OS Light mode overrides half the CSS variables while the app is set to Dark. |
| Reserve saturated hues (`primary`, `success`, `warning`, `error`) strictly for semantic state (`Icon + Color + Label`) and the single primary action. | Never color every category badge in 6 rainbow hues or add decorative purple/cyan neon blur blobs behind B2B tables. | Quiet neutral chrome ensures anomalies and warnings command instant attention. |

---

## 7. Data-Dense Tables, URL State & The 5-State Async Matrix

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| **Cohesive Panel**: Bind `FilterToolbar` (`Segmented` + `Select` + `Search` + contextual `Batch Bar`) as the `#bar` top strip of the **same** `Panel` that owns the `DataTable` / `EmptyState`, with inline `#expanded` row editing. | Never float a detached filter card above an empty gap above a separate table card, or open full-screen modals for routine 2-field row edits. | Visually couples filters to their dataset and preserves surrounding row context while editing. |
| Align text columns left, numeric/timestamp columns right (`tabular-nums`), sticky header on scroll, and persist active tab/filter/search/page in **URL query params**. | Never center-align data table columns, render 1,000+ rows unpaginated/unvirtualized, or lose filter/tab state on browser refresh / Back button. | Scannable column alignment and shareable, refresh-resilient operational URLs. |
| Implement all **5 Async View States**: geometry-matched `Skeleton` · `Populated` · `Filtered-Empty` (`Reset filters` CTA) · `Zero-Data Empty` (`Create first X` CTA) · `Error / Partial Failure` (retry + honest `—` for `null` metrics). | Never show a tiny centered spinner inside a `600px` blank white box, conflate "no search hits" with "zero records", or invent fake mock numbers. | Eliminates layout shift on data arrival and preserves strict operational data integrity. |

---

## 8. Tailwind CSS v4 Cascade & Multi-Theme Governance

| Do (2026 Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Place custom CSS inside `@layer components` or `@utility` in Tailwind CSS v4, and use complete static class strings mapped via `Tailwind Variants` / `CVA` lookup objects. | Never load unlayered `.btn { display: inline-flex }` stylesheets alongside `@layer utilities`, and never construct dynamic classes like `` `bg-${color}-500` ``. | Unlayered CSS outranks **all** `@layer utilities` (`hidden`, `md:hidden`); Tailwind's static scanner never emits interpolated class names. |
| Declare all reactive state (`ref`, `reactive`, `useState`) at the top of setup **before** any `computed` or `{ immediate: true }` watcher. | Never place `{ immediate: true }` watchers above the `const` state declarations they mutate. | TypeScript compilation passes, but synchronous immediate execution throws runtime `ReferenceError` (TDZ) on route switch. |
| **L3–L5 Single Structural Skeleton**: Keep **one** canonical shell and view tree across themes/skins; isolate visual differences inside L0–L2 tokens and primitive adapters (`components/ui/*` or `components/skin/*`). | Never fork `ReleasesView` into `ModernReleasesView` and `LegacyReleasesView` when supporting multiple visual styles. | Guarantees 100% identical DOM topology, feature parity, and spatial coordinates across themes. |
