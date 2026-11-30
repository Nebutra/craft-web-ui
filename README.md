<div align="center">

<img src="docs/assets/hero.png" alt="craft-web-ui — Specs in. Craft out." width="100%">

# craft-web-ui

**Specs in. Craft out.**

Eliminate "almost implemented" AI frontend slop across **Vue / Nuxt** (`@nuxt/ui` v4, `reka-ui`) and **React / Next.js** (`shadcn/ui`, `Radix UI`, `Base UI`, `HeroUI / NextUI`, `React Aria`) with **Tailwind CSS v4** and **Motion**.

[![Agent Skill](https://img.shields.io/badge/agent%20skill-Codex%20%7C%20Claude%20Code%20%7C%20Antigravity-00A155?style=flat-square)](#install)
[![Stacks](https://img.shields.io/badge/stacks-Nuxt%204%20%7C%20Next.js%2015%2B-18181B?style=flat-square)](references/stack-recipes.md)
[![Tools](https://img.shields.io/badge/CLI-Node.js%20stdlib%20only-27272A?style=flat-square)](scripts/)
[![License](https://img.shields.io/badge/license-MIT-00DC82?style=flat-square)](LICENSE)

**English** · [简体中文](README.zh-CN.md)

</div>

---

## Why this exists

Even when you give an AI coding agent a thorough prompt naming Design Tokens, Headless Primitives, Accessibility (`WCAG 2.2 AA`), and modern visual references (Linear, Vercel/Geist, Raycast), the first pass routinely lands in the **Uncanny Valley of AI Frontend**:

- ❌ **Visual Mimicry & 16 Native Sub-Control Leaks**: Hand-rolled CSS around `<select>` / `<input type="checkbox">`, or wrapped `<UTextarea>` / `<Textarea>` and `<input type="number">` controls that still leak browser-native `//` corner resize grips, gray spinbuttons, wheel-scroll value mutations, WebKit search `×` icons, `title="..."` 1998 yellow OS tooltips, and pale-blue `:-webkit-autofill` flashes.
- ❌ **Boxy Focus, Fake `<div>` Buttons & 2016 Active Bars**: Mouse clicks leaving `:focus` rectangles, naked `outline-none` stripping keyboard rings, `<div onClick>` breaking `Tab` navigation, Tailwind v4 `<button>` missing `cursor: pointer`, or static `inset 2px` left borders instead of `layoutId` spring pills.
- ❌ **Motion Jank & SSR Blank-Screen Traps**: Lazy `transition-all` causing layout thrash, center-origin dropdown scaling instead of trigger-anchored `transform-origin`, or wrapping SSR pages in `<Motion :initial="{ opacity: 0 }">` so the workspace flashes blank before hydration.
- ❌ **Optical, CJK Typographic & Cascade Glitches**: Equal nested radii (`rounded-xl` inside `rounded-xl p-3`) pinching corners instead of concentric math (`R_inner = R_outer - Padding`), missing `min-w-0` crushing CJK buttons into vertical stacks (`新\n建`), synthetic slanted `italic` on CJK characters, unlayered CSS beating Tailwind v4 `@layer utilities` (`md:hidden`), or forked theme views mutating page structure.

`craft-web-ui` turns these lessons into a **7-gate closed-loop workflow**, 5 progressive-disclosure reference manuals, and a **22-rule zero-dependency static/DOM auditor**.

---

## How the 7-gate loop works

```mermaid
flowchart LR
    A["1. Stack & Cascade<br/>Reconnaissance"] --> B["2. Root Providers &<br/>Global Variants"]
    B --> C["3. 100% Headless<br/>Primitives"]
    C --> D["4. focus-visible &<br/>layoutId Spring Pill"]
    D --> E["5. SSR-Safe<br/>Micro-Motion"]
    E --> F["6. Recessed Sheet &<br/>Cohesive Panels"]
    F --> G["7. Hygiene CLI &<br/>Live Browser QA"]
    G -->|violations| C
```

---

## Design-to-Code Trilogy

`craft-web-ui` works standalone on any web repo, or composes cleanly as the downstream production execution layer alongside its sibling skills:

| Stage | Skill Repository | Core Responsibility |
| :--- | :--- | :--- |
| **1. Brand Identity** | [`Nebutra/generate-brand-vi`](https://github.com/Nebutra/generate-brand-vi) | Brand strategy, VI shape grammar, approved vector/raster asset DAGs |
| **2. Design System** | [`Nebutra/generate-design-system`](https://github.com/Nebutra/generate-design-system) | Evidence-backed design thesis, canonical DTCG tokens, interactive Explorer |
| **3. Production Web UI** | **`Nebutra/craft-web-ui`** | Headless component wiring, micro-motion, 2026 spatial layout, anti-slop QA gates |

---

## Supported Unicorn Component Ecosystems

| Capability | Vue 3 / Nuxt 4 Stack | React 19 / Next.js 15+ Stack |
| :--- | :--- | :--- |
| **Component System** | `@nuxt/ui` v4 | `shadcn/ui` · `HeroUI / NextUI` |
| **Headless Primitives** | `reka-ui` | `@radix-ui/*` · `@base-ui-components/react` · `react-aria` |
| **CSS & Variants** | `tailwindcss` v4 + `tailwind-variants` | `tailwindcss` v4 + `class-variance-authority` / `tailwind-variants` |
| **Micro-Motion** | `motion-v` (`Motion`, `AnimatePresence`) | `motion/react` (`motion`, `AnimatePresence`) |
| **Data Grid** | `UTable` (`@tanstack/vue-table`) | `DataTable` (`@tanstack/react-table`) |
| **Icons & Theme** | `@nuxt/icon` (`@iconify-json/lucide`) + `@nuxtjs/color-mode` | `lucide-react` + `next-themes` |

---

## Repository Contents

| Path | Purpose |
| :--- | :--- |
| [`SKILL.md`](SKILL.md) | Progressive-disclosure agent instructions & 7-gate execution workflow |
| [`agents/openai.yaml`](agents/openai.yaml) | Agent UI metadata and default invocation prompt |
| [`references/browser-native-hygiene.md`](references/browser-native-hygiene.md) | Complete 16-item browser UA & pseudo-element eradication guide + canonical `@layer base` reset |
| [`references/do-and-donot-matrix.md`](references/do-and-donot-matrix.md) | 8-domain, 45+ rule Do vs. Do Not taxonomy (primitives, focus/forms, motion, optical geometry, CJK/Latin type, color, tables, cascade) |
| [`references/cognitive-traps-field-notes.md`](references/cognitive-traps-field-notes.md) | Post-mortem field notes on the 12 subtle traps behind "almost implemented" AI frontends |
| [`references/stack-recipes.md`](references/stack-recipes.md) | Nuxt 4 (`@nuxt/ui` v4) & Next.js (`shadcn/ui` + `motion/react`) shell, concentric hairline, & variant recipes |
| [`references/qa-acceptance-checklist.md`](references/qa-acceptance-checklist.md) | 10-point live DOM `page.evaluate()` assertion script & multi-viewport/theme QA protocol |
| [`scripts/scan_ui_stack.mjs`](scripts/scan_ui_stack.mjs) | Zero-dependency CLI scanner for frameworks, headless kits, Tailwind v4, and CSS risks |
| [`scripts/audit_ui_hygiene.mjs`](scripts/audit_ui_hygiene.mjs) | 22-rule zero-dependency static linter catching native chrome, focus, motion, CJK type, & Tailwind v4 traps |
| [`tests/tools.test.mjs`](tests/tools.test.mjs) | `node:test` automated test suite validated in CI |

---

## Install

### Shared cross-agent install (`~/.agents/skills`)

```bash
git clone https://github.com/Nebutra/craft-web-ui.git ~/workspace/share/skills/craft-web-ui
ln -s ~/workspace/share/skills/craft-web-ui ~/.agents/skills/craft-web-ui
```

### Codex

```bash
git clone https://github.com/Nebutra/craft-web-ui.git ~/.codex/skills/craft-web-ui
```

### Claude Code

```bash
git clone https://github.com/Nebutra/craft-web-ui.git ~/.claude/skills/craft-web-ui
```

---

## 60-Second Start

### Inside an AI coding session

```text
Use $craft-web-ui to refactor this console: eliminate all raw browser form controls,
wire real headless primitives, replace static active borders with shared-layout spring
pills, unify toolbars into cohesive data panels, and verify in a live browser.
```

### Run the bundled CLI auditors directly

```bash
# 1. Inspect framework, headless packages, Tailwind v4, and cascade risks
node scripts/scan_ui_stack.mjs /path/to/your-webapp

# 2. Enforce zero native form leaks & anti-slop rules (CI-ready exit code)
node scripts/audit_ui_hygiene.mjs /path/to/your-webapp --strict
```

---

## License

[MIT](LICENSE) © Nebutra
