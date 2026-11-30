# Do & Do Not Matrix — Eliminating AI Frontend Slop

Use this matrix during planning, implementation, and code review to eliminate the "looks half-implemented" uncanny valley in Vue/Nuxt and React/Next.js applications.

---

## 1. Headless Componentization & Overlay Portals

| Do (Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Use real headless-backed components (`USelect`, `USwitch`, `UCheckbox`, `UTextarea`, Radix / Base UI `Select`/`Switch`/`Checkbox`, HeroUI `Select`/`Switch`) for 100% of form controls. | Never write `<select class="my-select">`, `<textarea class="my-textarea">`, or `<input type="checkbox" class="my-switch">` in business views. | Native `<select>` menus are painted by OS windowing APIs outside browser CSS—ignoring dark mode, custom fonts, border radii, and rich item slots. |
| Enforce `resize-none` (`resize: none`) + `autoresize` (`maxrows` / `field-sizing: content`) on every `<UTextarea>` / `<Textarea>` globally. | Never leave browser default `resize: both` or `resize: vertical` on rounded `<textarea>` fields. | The browser's diagonal `//` `::-webkit-resizer` corner grip slices straight through rounded corners and lets users drag-overflow modal geometry. |
| Use headless `NumberField` (`UInputNumber`) or strip `::-webkit-inner-spin-button`, `::-webkit-search-cancel-button`, and `:-webkit-autofill` in `@layer base`, plus set `color-scheme` on `:root`/`.dark`. | Never leave native Chrome/Safari `<input type="number">` up/down arrows, WebKit Aqua `×` search icons, or pale-blue autofill fills unreset. | Residual browser sub-controls pop in on hover/autofill and immediately betray otherwise polished dark/light component surfaces. |
| Mount root portal & overlay providers (`<UApp>` in Nuxt UI v4; `ThemeProvider` + `TooltipProvider` + `Toaster` in Next.js) once at the root. | Never build ad-hoc `v-if="open"` / `{open && <div className="fixed inset-0 bg-black/50">}` modal masks or absolute-positioned dropdowns by hand. | Hand-rolled overlays clip inside `overflow-hidden` panels, break `Escape` stacking, leak body scroll locks, and fail WAI-ARIA focus trapping. |
| Consume semantic 3-tier tokens (`bg-default`, `bg-elevated`, `text-highlighted`, `text-muted`, `border-default`, `primary`) mapped via CSS variables / Tailwind v4 `@theme`. | Never scatter raw hex values (`bg-[#1e293b]`, `text-[#64748b]`) or non-grid magic spacing (`p-[17px]`, `gap-[13px]`) across pages. | Hardcoded values fracture dark/light parity and destroy spatial rhythm across modules. |
| Pass vector icon props (`icon="i-lucide-plus"` or `<Plus className="size-4" />`) paired with clean verb-noun labels (`新建歌单` / `Create Project`). | Never write `+ Create` when a leading `plus` icon is already attached, and never use Emoji (`🚀`, `⚙️`, `✅`) as production UI icons. | Prevents visual duplication bugs (`+ + Create`) and inconsistent cross-OS emoji baselines. Standardize on `Lucide` (`16px` / `20px`). |

---

## 2. Focus Architecture & Active Selection Physics

| Do (Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Apply `outline-none focus-visible:ring-2 focus-visible:ring-primary/50` on all buttons, tabs, and nav items. | Never leave browser default `:focus` outlines unstyled, and never apply `focus:ring-2` (which fires on mouse click). | Pointer clicks should feel quiet and immediate; visible focus rings belong exclusively to keyboard (`Tab`) navigation (`WCAG 2.2 AA`). |
| Render a **shared-layout spring pill** (`layoutId` in `motion/react` or `motion-v`) behind active sidebar/rail/tree items (`rounded-md bg-elevated ring-1 ring-default shadow-2xs`). | Never style active sidebar items with a rigid `box-shadow: inset 2px 0 0 var(--primary)` or `border-l-2 border-primary` bar. | Static `2px` sidebars look like 2016 admin templates and jump abruptly; shared-layout pills convey spatial continuity. |
| Use built-in headless indicator primitives (`TabsIndicator` in Reka UI / Radix / Base UI Tabs) for segmented pills and underline sub-tabs. | Never toggle static `border-b-2` classes across sibling `<button>` elements without a sliding indicator and `tablist` semantics. | Headless `TabsIndicator` measures `--reka-tabs-indicator-size` / `--radix-tabs-indicator-size` automatically and provides arrow-key roving focus. |

---

## 3. Micro-Motion & SSR Hydration Safety

| Do (Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Use `cubic-bezier(0.23, 1, 0.32, 1)` (`120–180ms`) for hover/press transitions and `active:scale-[0.98]` configured globally in `Tailwind Variants` / `CVA`. | Never use sluggish `transition-all duration-500`, floating idle animations, or decorative neon blur orbs in operational consoles. | High-frequency consoles demand crisp, immediate tactile feedback—not marketing-site theatrics. |
| Use `opacity: 1` transform-only CSS `@keyframes` (`translateY(3px) -> 0`) on SSR page containers; use `AnimatePresence` on client-triggered bars and `#expanded` rows. | **Never** wrap top-level SSR pages in `<Motion :initial="{ opacity: 0 }">` or `<motion.main initial={{ opacity: 0 }}>`. | SSR emits `style="opacity: 0"` into initial HTML, leaving the entire screen blank until client JS downloads and hydrates. |
| Honor `@media (prefers-reduced-motion: reduce)` globally in base CSS. | Never force spring or slide motion on users who enabled OS reduced-motion preferences. | Essential for vestibular accessibility and enterprise compliance. |

---

## 4. 2026 Spatial Hierarchy & Page Layout

| Do (Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| **Recessed Workspace Sheet**: Matte outer frame (`#08080a` dark / `zinc-100/80` light) + calm `224px` left rail + inset rounded workspace sheet (`md:my-2 md:mr-2 md:rounded-xl bg-default ring-1 ring-default`). | Never build flat 2018 full-bleed grids with heavy intersecting borders, nor wrap every widget in `rounded-2xl shadow-lg` cards. | Three-step luminance elevation (`#08080a` frame -> `#0c0c0f` sheet -> `#16161b` control) + `1px` specular hairlines creates depth without clutter. |
| **Left-Rail Context Aggregation**: Anchor scope/tenant switcher + `⌘K` search launcher at the top of the left rail; keep the topbar quiet. | Never scatter primary scope switchers, search boxes, and global tools randomly across stacked topbars. | Establishes one predictable spatial anchor across all modules. |
| **Two-Row Precision Header**: Row 1 = single `H1` + inline `SubTabs` + `<= 1` solid primary CTA; Row 2 = `tabular-nums` KPI strip visible at all widths. | Never place multiple competing solid primary buttons in one header, use `36px` marketing titles, or hide KPIs with `hidden xl:flex`. | Preserves visual hierarchy and keeps operational metrics visible on laptops and split-screen viewports. |
| **Cohesive Panel (`Toolbar + DataGrid + Inline Expand`)**: Bind `FilterToolbar` as the `#bar` top strip of the same `Panel` that holds the `DataTable` / `EmptyState`, and expand edits inline (`#expanded`). | Never detach the filter bar above empty canvas separate from the table card, and never open full-screen modals for routine single-row edits. | Visually binds filters to their data target and preserves surrounding row context during editing. |
| **Single Structural Skeleton (L3–L5)**: Keep **one** canonical shell and page tree across themes/skins; swap only L0–L2 tokens and primitive wrappers. | Never fork `OrdersView` into `ModernOrdersView` and `ClassicOrdersView` when supporting multiple visual styles. | Forked view trees inevitably diverge in DOM hierarchy, feature behavior, and element coordinates. |

---

## 5. CSS Cascade, Color Mode & Honest State Representation

| Do (Unicorn Standard) | Do Not (AI Shortcut / Anti-Pattern) | Root Cause & Impact |
| :--- | :--- | :--- |
| Place custom CSS inside `@layer components` or scoped component styles when using Tailwind CSS v4. | Never load unlayered global rules (`.btn { display: inline-flex }`) alongside Tailwind v4 `@layer utilities`. | Unlayered CSS always outranks `@layer utilities`, silently breaking `hidden`, `md:hidden`, and layout utilities. |
| Drive dark/light mode from one root class (`html.dark`) via `@nuxtjs/color-mode` or `next-themes`. | Never mix `@media (prefers-color-scheme: dark)` token blocks with `.dark` class toggles. | Prevents split-brain theming where half the UI follows OS settings and half follows the app toggle. |
| Represent every status via **Lucide Icon + Semantic Color + Label** (`[✓ Online]`, `[⏱ Pending]`, `[⚠ Degraded]`), and implement `Empty`, `Skeleton`, and `Partial Failure` states explicitly. | Never rely on color dots alone, and never fabricate mock numbers when upstream metrics are `null` (render `—` honestly). | Meets `WCAG 2.2 AA` color-independence and protects operational data trust. |
