# Field Notes: 12 Cognitive Traps Behind "Almost Implemented" AI Frontends

Even when a prompt explicitly names Design Tokens, Headless Primitives, `WCAG 2.2 AA`, and benchmark products (Linear, Vercel/Geist, Raycast), AI coding agents predictably stumble on **12 recurring failure modes**. Read this before writing or reviewing UI code.

---

## Trap 1 — Visual Mimicry Over Headless Wiring

- **What the agent thinks**: *"I can style `<select class="ui-select">` and `<input type="checkbox">` with CSS variables so it looks like Nuxt UI / shadcn without looking up the exact component API."*
- **What actually happens**: Closed controls look passable in a static thumbnail, but clicking `<select>` opens an OS-native popup window ignoring dark mode, fonts, and radii; native checkboxes lack indeterminate states and stroke motion.
- **Cure**: Zero raw `<select>`, `<textarea>`, `<input type="checkbox|radio|date|color|range|file">`, `<progress>`, or `<details>` outside `components/ui/*` (`components/skin/*`). Wire the real Reka UI / Radix / Base UI / React Aria primitive and root portal provider.

## Trap 2 — Residual Browser Sub-Controls Inside Component Wrappers

- **What the agent thinks**: *"I already switched to `<UTextarea>`, `<Textarea>`, and `<UInput type="number">`, so browser-native styles are 100% gone."*
- **What actually happens**: Component wrappers still render native `<textarea>` and `<input>` nodes underneath! `@nuxt/ui` v4 `<UTextarea>` omits `resize-none` unless `autoresize` is passed, and stock `shadcn/ui` `<Textarea>` leaves `resize` enabled—exposing the browser's 1990s diagonal `//` `::-webkit-resizer` handle slicing right through rounded corners and letting users drag-break modal widths. `<input type="number">` pops gray OS spinbuttons on hover and **mutates values when scrolling the page while focused**; `<input type="search">` renders WebKit's blue Aqua `×`; `:-webkit-autofill` flashes pale-blue/yellow backgrounds over dark inputs.
- **Cure**: Enforce `resize-none` + `autoresize` (`field-sizing: content`) on all textareas, apply the canonical `@layer base` sub-control reset (see [browser-native-hygiene.md](./browser-native-hygiene.md)), and guard number inputs against wheel-scroll mutation.

## Trap 3 — Tailwind CSS v4 `@layer` Cascade Inversion & Missing Button Pointer

- **What the agent thinks**: *"Adding `class="md:hidden"` to a button with `.toolbar-btn { display: inline-flex }` will hide it on desktop, and `<button>` automatically has `cursor: pointer`."*
- **What actually happens**: Two Tailwind v4 surprises strike at once: (1) all utilities live in native `@layer utilities`, so **any unlayered CSS rule beats `md:hidden` regardless of specificity**, leaving mobile buttons visible on `1440px` screens; (2) Tailwind v4 Preflight changed `<button>` to `cursor: default`, making custom buttons feel non-interactive.
- **Cure**: Put custom classes inside `@layer components` / `@utility` (never unlayered), and add `button:not(:disabled), [role="button"]:not([aria-disabled="true"]) { cursor: pointer; }` in `@layer base`.

## Trap 4 — Dynamic Class Interpolation Silently Purged by Tailwind

- **What the agent thinks**: *"I'll write ``className={`bg-${statusColor}-500/10 text-${statusColor}-400`}`` to keep my status badge concise."*
- **What actually happens**: Tailwind's static source scanner never evaluates JavaScript template expressions—those classes are never generated, leaving status badges completely transparent in production.
- **Cure**: Always map props to **complete, unbroken class strings** via `Tailwind Variants` (`tv`), `class-variance-authority` (`cva`), or explicit `Record<Status, string>` dictionaries.

## Trap 5 — Split-Brain Dark Mode & Blinding White Scrollbar Flashes

- **What the agent thinks**: *"Adding `@media (prefers-color-scheme: dark)` alongside `.dark` covers all cases."*
- **What actually happens**: When the OS is in Light mode and the app toggle is in Dark mode (or vice versa), half the tokens follow the OS while half follow `.dark`, producing unreadable dark-on-dark text; meanwhile, omitting `color-scheme: dark` on `.dark` causes modal/textarea scrollbars to render in blinding OS white.
- **Cure**: Single root selector (`html.dark` + `@variant dark (&:where(.dark, .dark *))`), paired with `:root { color-scheme: light }` and `.dark { color-scheme: dark }`.

## Trap 6 — `transition-all` Layout Thrash & Center-Origin Popover Scaling

- **What the agent thinks**: *"Adding `transition-all duration-300` makes everything smooth, and `scale-0 -> scale-100` makes popovers feel lively."*
- **What actually happens**: `transition-all` animates `width`, `height`, `padding`, and `font-size` during mount, resize, and theme toggles, causing layout thrash; scaling a dropdown from `center` or `scale(0)` makes menus look detached and rubbery.
- **Cure**: Ban `transition-all`—animate explicit properties (`transition-colors`, `transition-transform`) under `180ms` `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`). Scale popovers from `0.96 -> 1` anchored to `var(--reka-popover-content-transform-origin)` / `var(--radix-popover-content-transform-origin)`, and remove entrance delays on `100+/day` actions (`⌘K`, sibling tooltips).

## Trap 7 — The SSR Hydration `opacity: 0` Blank Screen & Render Mismatches

- **What the agent thinks**: *"Wrapping every page view in `<Motion :initial="{ opacity: 0, y: 4 }">` gives smooth page transitions."*
- **What actually happens**: SSR serializes `style="opacity: 0"` into initial HTML—the entire workspace flashes blank until JS downloads and hydrates. Similarly, rendering `new Date().toLocaleTimeString()` or `window.innerWidth` directly in SSR templates triggers hydration mismatches that reset input focus.
- **Cure**: Keep SSR page roots at `opacity: 1` with transform-only CSS `@keyframes` (`translateY(3px) -> 0`); defer client-only timestamps/viewport reads to `onMounted` / `useEffect` or `<ClientOnly>`.

## Trap 8 — Concentric Radius Pinching & Double-Stacked `2px` Borders

- **What the agent thinks**: *"Everything modern uses `rounded-xl`, so I'll put `rounded-xl` cards with `border` inside a `rounded-xl p-3 border` panel."*
- **What actually happens**: Equal inner and outer radii look optically pinched at the corners, and adjacent bordered containers create heavy `2px` seams or murky edges where background fills bleed under translucent dark borders.
- **Cure**: Apply concentric math (`R_inner = max(0, R_outer - Padding)`), use `background-clip: padding-box` with `rgba(255,255,255,0.08)` hairlines, and bind toolbars/tables inside one shared bordered `Panel` (`divide-y`) instead of stacking separate bordered boxes.

## Trap 9 — Flex `min-w-0` Omission, CJK Vertical Button Stacking & Synthetic Italics

- **What the agent thinks**: *"Adding `truncate` on the title span inside a flex row will ellipsis long names, and `italic uppercase tracking-widest` looks editorial on subtitles."*
- **What actually happens**: Flex children default to `min-width: auto`, so `truncate` does nothing—long titles expand the flex item, crush adjacent Chinese buttons (`新建歌单`) into vertical 4-line stacks (`新\n建\n歌\n单`), and cause horizontal page overflow! Meanwhile, `italic` synthesizes ugly slanted glyph shear on Chinese characters, and `tracking-widest` breaks CJK legibility.
- **Cure**: Put `min-w-0` on every truncating flex/grid ancestor, put `shrink-0 whitespace-nowrap` on every `Button`/`Badge`/`Tab`/`Kbd`, and ban `italic` and wide `letter-spacing` on CJK copy.

## Trap 10 — Naked `outline-none`, Pointer `:focus` Boxes & `<div onClick>` Fake Buttons

- **What the agent thinks**: *"Browser outlines look ugly, so I'll add `outline-none`, and I'll make this card row clickable with `<div @click="open(row)">`."*
- **What actually happens**: Keyboard users lose all focus visibility (or `focus:ring-2` leaves annoying boxes on mouse clicks), while `<div @click>` cannot be reached via `Tab` or triggered via `Enter`/`Space`.
- **Cure**: Always pair `outline-none` with `focus-visible:ring-2`, and use semantic `<button type="button">` or `<a>`/`<Link>` for every interactive target.

## Trap 11 — Temporal Dead Zone (TDZ) in Immediate Watchers

- **What the agent thinks**: *"I'll place `watch(channelId, () => { expanded.value = {} }, { immediate: true })` near props at the top, and declare `const expanded = ref({})` down near the table helpers."*
- **What actually happens**: `tsc` and `build` succeed with zero warnings, but `{ immediate: true }` runs synchronously before `const expanded` is initialized—crashing the view with `ReferenceError: Cannot access 'expanded' before initialization` on click!
- **Cure**: Declare all `ref` / `reactive` / `useState` state strictly at the top of setup before any `computed`, `watch`, or effect, and click through every route/tab in a real browser.

## Trap 12 — Structural Drift Across Themes & Double Affordances (`+ + Add`)

- **What the agent thinks**: *"I'll duplicate `OrdersView` into `v2/OrdersView` for the new skin, and pass `icon='i-lucide-plus'` to `<UButton>+ 添加入口</UButton>`."*
- **What actually happens**: Forked views drift in DOM structure and control coordinates when switching skins, while leading icon props combined with `+ ` text render `+ + 添加入口`.
- **Cure**: Enforce **L3–L5 Single Skeleton Invariance** (one view tree, swappable L0–L2 primitive adapters), and strip ASCII symbol prefixes whenever passing icon props.
