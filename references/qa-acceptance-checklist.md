# Pre-Handoff Browser & Accessibility QA Checklist

Never declare a frontend task complete based solely on `tsc` or `build` exit code `0`. Execute this verification loop against the running dev or preview server.

---

## 1. Static 22-Rule Hygiene Gate

Run the bundled zero-dependency auditor in strict mode and require **`0` errors and `0` warnings**:

```bash
node scripts/audit_ui_hygiene.mjs <project-root> --strict
```

---

## 2. 10-Point Live DOM & Computed-Style Assertion (`page.evaluate`)

Run this diagnostic inside your browser automation tool (`page.evaluate()`) across primary routes **and while a Modal / Drawer with form fields is open**:

```js
() => {
  const isVisible = (el) => {
    const s = getComputedStyle(el)
    return s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0" && el.offsetWidth > 0
  }

  // 1. Raw <select>, <progress>, <meter>, <details>
  const rawNativeElements = [...document.querySelectorAll("select, progress, meter, details")]
    .filter(isVisible).length

  // 2. Visible un-wrapped native checkbox / radio / date / color / range / file inputs
  const rawVisibleInputs = [...document.querySelectorAll(
    'input[type="checkbox"], input[type="radio"], input[type="date"], input[type="datetime-local"], input[type="time"], input[type="color"], input[type="range"], input[type="file"]'
  )].filter((el) => {
    const s = getComputedStyle(el)
    return s.opacity !== "0" && s.position !== "fixed" && el.offsetWidth > 4 && el.offsetHeight > 4
  }).length

  // 3. Textareas leaking browser '//' corner resize handle
  const resizableTextareas = [...document.querySelectorAll("textarea")]
    .filter((el) => isVisible(el) && getComputedStyle(el).resize !== "none").length

  // 4. Native yellow OS tooltips via title="..." on UI controls
  const nativeTitleTooltips = [...document.querySelectorAll("button[title], a[title], [role='button'][title], [role='tab'][title]")]
    .filter((el) => (el.getAttribute("title") || "").trim().length > 0).length

  // 5. Icon-only buttons missing accessible name
  const unlabeledButtons = [...document.querySelectorAll("button, [role='button']")]
    .filter((el) => isVisible(el) && !el.textContent.trim() && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby")).length

  // 6. Tailwind v4 missing pointer cursor on enabled buttons
  const defaultCursorButtons = [...document.querySelectorAll("button:not(:disabled)")]
    .filter((el) => isVisible(el) && getComputedStyle(el).cursor === "default").length

  // 7. Vertically wrapped CJK / multi-line compact buttons (height > 48px on single-line buttons)
  const wrappedButtons = [...document.querySelectorAll("button")]
    .filter((el) => isVisible(el) && getComputedStyle(el).whiteSpace !== "nowrap" && el.offsetHeight > 52 && (el.textContent || "").trim().length <= 8).length

  // 8. Synthetic italic shear on CJK characters
  const cjkItalicElements = [...document.querySelectorAll("*")]
    .filter((el) => el.children.length === 0 && /[\u4e00-\u9fff]/.test(el.textContent || "") && getComputedStyle(el).fontStyle === "italic").length

  // 9. Root color-scheme parity with active .dark class
  const isDark = document.documentElement.classList.contains("dark")
  const rootColorScheme = getComputedStyle(document.documentElement).colorScheme
  const colorSchemeMismatch = isDark ? !rootColorScheme.includes("dark") : rootColorScheme === "dark"

  // 10. Viewport horizontal overflow
  const horizontalOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth

  return {
    htmlClass: document.documentElement.className,
    rootColorScheme,
    rawNativeElements,
    rawVisibleInputs,
    resizableTextareas,
    nativeTitleTooltips,
    unlabeledButtons,
    defaultCursorButtons,
    wrappedButtons,
    cjkItalicElements,
    colorSchemeMismatch,
    horizontalOverflow,
  }
}
```

**Every numeric count above MUST equal `0`, and `colorSchemeMismatch` / `horizontalOverflow` MUST be `false`.**

---

## 3. Multi-Viewport, Theme & Interactive Overlay Walkthrough

Visually inspect rendered screenshots (never rely on source code alone) across:

1. **Responsive Viewports**: `1440×900` (desktop), `768×1024` (tablet / split-screen), `390×844` (mobile), and `320×568` (narrow stress test — confirm zero horizontal overflow and zero crushed CJK buttons).
2. **Every Primary Route & Sub-Tab**: Click every navigation item and sub-tab to catch runtime TDZ (`ReferenceError`) or SSR hydration warnings that static `tsc`/`build` miss.
3. **Open `Select` / `DropdownMenu` Popover**: Confirm origin-aware placement, `1px` surface ring, `background-clip: padding-box` crisp corners, and dark/light token inheritance.
4. **Open `Modal` / `Dialog` with `Textarea` & `Number` Inputs**:
   - Confirm **zero** `//` diagonal resize handle at the bottom-right corner of rounded `<textarea>` fields, smooth `autoresize` when typing multi-line content, and **zero** native spinbuttons on numeric inputs.
   - Confirm `Escape` closes only the topmost overlay and background scroll does not jump (`scrollbar-gutter` / scroll-lock parity).
5. **Keyboard `Tab` Pass**: Press `Tab` through header, rail, filter bar, and modal controls—confirm crisp `:focus-visible` rings appear on keyboard navigation and **never** linger after mouse clicks.
6. **Dark Mode <-> Light Mode & Multi-Skin Parity**:
   - Toggle Dark/Light on the same open view and open modal—confirm zero white scrollbars in dark mode and zero hardcoded hex leaks.
   - When multiple skins/themes exist, compare `getBoundingClientRect()` of the rail, scope switcher, `H1`, and primary data panel before and after switching skins to verify 100% structural invariance.
