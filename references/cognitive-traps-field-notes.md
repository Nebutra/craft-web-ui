# Field Notes: 8 Cognitive Traps That Cause "Almost Implemented" AI Frontends

Even when a prompt explicitly specifies Design Tokens, Headless UI, Accessibility, and 2026 visual references, AI agents predictably stumble on eight subtle failure modes. Read this before refactoring or reviewing UI code.

---

## Trap 1 — Visual Mimicry Over Headless Wiring

- **What the agent thinks**: *"I can quickly style `<select class="ui-select">` and `<input type="checkbox">` with CSS variables so it looks like Nuxt UI / shadcn without looking up the exact Select/Switch API."*
- **What actually happens**: Closed controls look passable in a static thumbnail, but clicking `<select>` opens an OS-native popup window that ignores dark mode, custom typography, and border radii; native checkboxes lack indeterminate states and SVG stroke transitions.
- **Cure**: Zero raw form tags outside `components/ui/*` or `components/skin/*`. Always wire the real Reka UI / Radix / Base UI / React Aria primitive and root portal provider.

## Trap 2 — Tailwind CSS v4 `@layer` Cascade Inversion

- **What the agent thinks**: *"Adding `class="md:hidden"` to a button with a legacy `.btn-ghost { display: inline-flex }` class will hide it on desktop."*
- **What actually happens**: Tailwind CSS v4 places all utilities inside `@layer utilities`. According to the CSS Cascade Layers specification, **any unlayered CSS rule beats every `@layer` rule regardless of selector specificity**! The mobile hamburger button stays visible on `1440px` desktop screens.
- **Cure**: Never keep unlayered display/spacing classes in global CSS alongside Tailwind v4. Put custom classes inside `@layer components`, scope them cleanly, or wrap responsive visibility (`<div class="md:hidden">`).

## Trap 3 — Split-Brain Dark Mode

- **What the agent thinks**: *"Adding `window.matchMedia('(prefers-color-scheme: dark)')` or `@media (prefers-color-scheme: dark)` ensures automatic dark mode."*
- **What actually happens**: When the app also uses `@nuxtjs/color-mode` or `next-themes` (`html.dark`), an OS set to Light mode strips `.dark` or overrides half the CSS variables while the app's theme state says Dark—producing unreadable dark text on dark surfaces.
- **Cure**: Single source of truth. Let `@nuxtjs/color-mode` or `next-themes` own `html.dark` exclusively, and bind every dark token block to `html.dark` / `.dark`.

## Trap 4 — The SSR Hydration `opacity: 0` Blank Screen

- **What the agent thinks**: *"Wrapping every page view in `<Motion :initial="{ opacity: 0, y: 4 }" :animate="{ opacity: 1, y: 0 }">` adds smooth page entrance micro-motion."*
- **What actually happens**: During Nuxt / Next.js SSR, `initial={{ opacity: 0 }}` renders `style="opacity: 0"` directly into the server HTML! Until client bundles download, parse, and hydrate, the main workspace renders completely blank.
- **Cure**: Keep SSR page roots at `opacity: 1` and use a subtle transform-only CSS `@keyframes` (`translateY(3px) -> translateY(0)`). Reserve `initial={{ opacity: 0 }}` + `AnimatePresence` for client-mounted dynamic UI (contextual batch bars, inline `#expanded` rows, toasts).

## Trap 5 — Temporal Dead Zone (TDZ) in Immediate Watchers

- **What the agent thinks**: *"I'll group `watch(scopeId, () => { expandedRows.value = {} }, { immediate: true })` near the top with props, and declare `const expandedRows = ref({})` down near the table section."*
- **What actually happens**: `pnpm build` and TypeScript pass with zero warnings, because `const` hoisting is legal at the type level—but `{ immediate: true }` executes synchronously at setup time before `expandedRows` is initialized, throwing `ReferenceError: Cannot access 'expandedRows' before initialization` the instant the user clicks that tab!
- **Cure**: Declare all reactive state (`ref`, `reactive`, `useState`) strictly at the top of `<script setup>` / component body before any `computed` or `{ immediate: true }` watcher, and click every route/tab in a real browser during QA.

## Trap 6 — Double Affordance Collisions (`+ + Add`)

- **What the agent thinks**: *"I'll pass `icon="i-lucide-plus"` to `UButton` and keep the button label `+ 添加入口`."*
- **What actually happens**: The rendered button shows two plus signs side by side (`+ + 添加入口`).
- **Cure**: Leading icon props replace ASCII punctuation prefixes (`+`, `→`, `×`). Inspect rendered screenshots—never trust source code reading alone.

## Trap 7 — Structural Drift from Forked Theme Views

- **What the agent thinks**: *"To add a new visual style cleanly without breaking the old one, I'll create `v2/DashboardView.vue` alongside `v1/DashboardView.vue`."*
- **What actually happens**: While writing the second template, the agent moves the scope switcher from topbar to sidebar, detaches the filter toolbar from the table card, and changes empty-state button order. Toggling themes mutates the entire information architecture.
- **Cure**: **L3–L5 Single Skeleton Invariance**. Keep one canonical view tree for layout, slots, and workflows; isolate visual differences inside L0–L2 tokens and primitive adapters (`components/ui/*` or `components/skin/*`).

## Trap 8 — Residual Browser Sub-Control Chrome Inside Component Wrappers

- **What the agent thinks**: *"I already replaced `<textarea>` and `<input>` with `<UTextarea>` / `shadcn` `<Textarea>` and `<UInput type="number">`, so browser-native styles are 100% gone."*
- **What actually happens**: Component wrappers still render native `<textarea>` and `<input>` nodes underneath! By default, `@nuxt/ui` v4 `<UTextarea>` only adds `resize-none` when `autoresize` is passed, and stock `shadcn/ui` `<Textarea>` leaves `resize: both` untouched—exposing the browser's 1990s diagonal `//` `::-webkit-resizer` handle slicing right across the bottom-right rounded corner and allowing users to drag-break modal widths. Similarly, `<UInput type="number">` pops OS-native gray spinbuttons on hover, `<input type="search">` renders WebKit's blue Aqua `×` icon, and Chrome `:-webkit-autofill` flashes pale-blue backgrounds over dark inputs.
- **Cure**: Configure `resize-none` + `autoresize` (`maxrows` / `field-sizing: content`) on all textarea variants, and include a global `@layer base` sub-control reset stripping `textarea::-webkit-resizer`, `input[type="number"]::-webkit-inner-spin-button` (`appearance: textfield`), `input[type="search"]::-webkit-search-cancel-button`, and `:-webkit-autofill` background flashes alongside explicit `:root` / `.dark` `color-scheme`.
