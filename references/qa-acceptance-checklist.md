# Pre-Handoff Browser & Accessibility QA Checklist

Never declare a frontend task complete based solely on `tsc` or `build` exit code `0`. Execute this verification loop against the running dev or preview server.

---

## 1. Static Hygiene Gate

Run the bundled auditor and require `0` errors and `0` warnings:

```bash
node scripts/audit_ui_hygiene.mjs <project-root> --strict
```

---

## 2. Live DOM & Computed-Style Assertions

Run this check inside your browser automation tool (`page.evaluate()`) on every primary route:

```js
() => {
  const rawSelects = document.querySelectorAll("select").length
  const rawVisibleChecks = [...document.querySelectorAll('input[type="checkbox"], input[type="radio"]')]
    .filter((el) => {
      const s = getComputedStyle(el)
      return s.opacity !== "0" && s.position !== "fixed" && el.offsetWidth > 4
    }).length
  const resizableTextareas = [...document.querySelectorAll("textarea")]
    .filter((el) => getComputedStyle(el).resize !== "none").length

  return {
    htmlClass: document.documentElement.className,
    rawSelects,
    rawVisibleChecks,
    resizableTextareas,
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }
}
```

- `rawSelects` MUST be `0`.
- `rawVisibleChecks` MUST be `0` (headless libraries either render `<button role="checkbox|switch">` or visually-hidden `opacity: 0` form proxies).
- `resizableTextareas` MUST be `0` (zero browser-native `//` diagonal corner resize handles slicing through rounded corners or breaking modal bounds; use `resize-none` + `autoresize`).
- `horizontalOverflow` MUST be `false` at `1440px`, `768px`, `390px`, and `320px`.

---

## 3. Interactive Overlay & Motion Walkthrough

Click through and visually inspect screenshots of:

1. **Every primary navigation route/tab** (catches runtime TDZ errors that static builds miss).
2. **At least one open `Select` / `DropdownMenu` popover** (proves portal z-index, surface ring, and dark/light token inheritance).
3. **At least one `Modal` / `Dialog` and `⌘K` Command Palette** (proves focus trap and `Escape` dismissal).
4. **At least one inline `#expanded` table row** (proves smooth expansion without horizontal clipping).
5. **Dark Mode <-> Light Mode toggle** on the same screen (proves zero hardcoded hex leaks or split-brain `prefers-color-scheme` conflicts).
6. **Multi-Skin / Multi-Theme toggle** (when applicable): measure `getBoundingClientRect()` of the sidebar rail, scope switcher, `H1`, and primary panel before and after switching themes to confirm structural invariance.
