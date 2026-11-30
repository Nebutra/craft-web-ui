# Browser-Native Chrome & Sub-Control Hygiene Manual

Replacing raw `<select>` and `<input type="checkbox">` with component-library tags (`<USelect>`, `<USwitch>`, `<Textarea>`) solves **outer** componentization, yet leaves **16 residual browser User-Agent (UA) chrome leaks** across Blink (Chrome/Edge), WebKit (Safari/iOS), and Gecko (Firefox).

Use this reference to achieve **zero browser-native visual or behavioral leakage**.

---

## 1. Complete 16-Item Native Leak Inventory & Headless Replacements

| # | Native HTML / UA Mechanism | Why It Breaks 2026 UI Craft | Production Replacement (Vue/Nuxt & React/Next.js) |
| :- | :--- | :--- | :--- |
| 1 | `<select>` / `<option>` / `<optgroup>` | Invokes OS windowing menus outside browser CSS; ignores dark mode, custom fonts, radii, and rich item slots. | `USelect` / `USelectMenu` (`reka-ui`); Radix / Base UI / HeroUI `Select`. |
| 2 | `<input type="checkbox">` / `<input type="radio">` | OS accent-color boxes lack spring/SVG stroke transitions, indeterminate states, and unified label hit targets. | `USwitch` / `UCheckbox` / `URadioGroup`; Radix / Base UI `Switch` / `Checkbox` / `RadioGroup`. |
| 3 | `<textarea>` corner resize grip (`resize: both\|vertical` + `::-webkit-resizer`) | Renders a 1990s diagonal `//` handle slicing across rounded bottom-right corners and lets users drag-overflow modal widths. **Note**: `@nuxt/ui` v4 `<UTextarea>` omits `resize-none` unless `autoresize` is passed; stock `shadcn/ui` `<Textarea>` also leaves `resize` enabled unless `resize-none` is set. | Enforce `resize-none` (`resize: none`) + `autoresize` (`maxrows`) or CSS `field-sizing: content` with `min-h-* max-h-* overflow-y-auto`. |
| 4 | `<input type="number">` spinbuttons & mouse-wheel mutation | Chrome/Safari pop tiny gray OS up/down arrows (`::-webkit-inner-spin-button`) on hover; scrolling the page while an `<input type="number">` is focused **silently increments/decrements the number**! | Prefer headless `NumberField` (`UInputNumber` / Reka UI / Base UI / React Aria) or `inputmode="numeric"`; strip spinbuttons in `@layer base` and blur/ignore `wheel` on number inputs. |
| 5 | `<input type="search">` cancel & decoration icons | WebKit renders a hardcoded macOS Aqua blue `×` circle (`::-webkit-search-cancel-button`) inside dark inputs. | Strip `::-webkit-search-cancel-button` & `::-webkit-search-decoration`; render a headless trailing clear `Button` when needed. |
| 6 | `<input type="date\|time\|datetime-local\|month\|week">` | Renders `::-webkit-calendar-picker-indicator` and opens an OS-native calendar popup that clashes with app tokens and locale formatting. | `UCalendar` + `UPopover` / `UInputDate` (`reka-ui`); `shadcn/ui` `Calendar` + `Popover` or React Aria `DatePicker`. |
| 7 | `<input type="color">` | Renders a recessed gray OS bevel swatch (`::-webkit-color-swatch-wrapper`) and opens the OS color dialog. | `UColorPicker` inside `UPopover`; `react-colorful` / React Aria `ColorPicker` inside `Popover`. |
| 8 | `<input type="range">` | Renders OS blue track & circular thumb (`::-webkit-slider-thumb` / `::-moz-range-thumb`) without tick/tooltip support. | `USlider` (`reka-ui`); Radix / Base UI / React Aria `Slider`. |
| 9 | `<input type="file">` (`::file-selector-button`) | Renders a browser-localized gray button (`Choose File` / `选择文件`) + `"No file chosen"` text that ignores UI language and styling. | `UFileUpload` or visually-hidden `<input type="file" class="sr-only">` triggered by a headless `Button` / dropzone surface. |
| 10 | `<progress>` & `<meter>` | Renders glossy OS progress bars that ignore semantic brand/status tokens. | `UProgress` (`reka-ui`); Radix / Base UI `Progress`. |
| 11 | `<details>` & `<summary>` (`::-webkit-details-marker`) | Renders a rigid black disclosure triangle without height transition or roving keyboard control. | `UAccordion` / `UCollapsible`; Radix / Base UI `Accordion` / `Collapsible`. |
| 12 | `<dialog>` native `::backdrop` | Abrupt unmount prevents exit animations and conflicts with nested portal focus/scroll-lock stacks. | `UModal` / `USlideover`; Radix / Base UI `Dialog` / `Sheet`. |
| 13 | Native `title="..."` attribute on UI controls | Triggers a 1-second delayed OS yellow/gray system tooltip that cannot be styled, positioned, or dismissed cleanly. | `UTooltip` / Radix / Base UI `Tooltip` (`delayDuration: 200ms`, `skipDelayDuration: 300ms` for instant sibling handoff). |
| 14 | Browser `:-webkit-autofill` / `:autofill` | Injects hardcoded yellow or `#E8F0FE` pale-blue backgrounds and black text right over dark-mode inputs. | Neutralize via `transition: background-color 99999s ease-out 0s` and `-webkit-text-fill-color: inherit` in `@layer base`. |
| 15 | iOS Safari auto-zoom (`< 16px` input font) & touch tap flash | Mobile Safari zooms the entire viewport on focus whenever `<input>`/`<textarea>` has `font-size < 16px`; mobile WebKit flashes a gray box on tap. | Use `text-base md:text-sm` (`16px` mobile, `14px` desktop) on inputs, `-webkit-tap-highlight-color: transparent`, and `touch-action: manipulation`. |
| 16 | Unpaired `color-scheme`, overscroll & scrollbar shift | Missing `color-scheme: dark` flashes blinding white OS scrollbars and white rubber-band overscroll in dark mode; modal scroll-lock shifts layout by `15px`. | Declare `color-scheme: light` on `:root` and `color-scheme: dark` on `.dark`; set `overscroll-behavior: contain` on overlays and `scrollbar-gutter: stable` where scrollbars toggle. |

---

## 2. Canonical `@layer base` Reset (Tailwind CSS v4)

Drop this once into your root stylesheet (`main.css` / `globals.css`) right after `@import "tailwindcss";`:

```css
:root {
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}

@layer base {
  html {
    -webkit-tap-highlight-color: transparent;
  }

  /* Tailwind CSS v4 Preflight defaults button cursor to `default`; restore pointer affordance */
  button:not(:disabled),
  [role="button"]:not([aria-disabled="true"]) {
    cursor: pointer;
    touch-action: manipulation;
  }

  /* 1. Kill native textarea '//' corner resize handle everywhere.
   * Note: Do NOT set bare `field-sizing: content` globally without `min-height`,
   * because CSS `field-sizing: content` overrides HTML `rows="4"` and collapses
   * empty textareas to 1 line! Pair `field-sizing-content` with `min-h-20` on the
   * component, or use framework `autoresize` (`UTextarea autoresize`). */
  textarea {
    resize: none;
  }
  textarea::-webkit-resizer {
    display: none;
  }

  /* 2. Kill native number input up/down spinbuttons & enforce tabular alignment */
  input[type="number"] {
    -moz-appearance: textfield;
    appearance: textfield;
    font-variant-numeric: tabular-nums;
  }
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    appearance: none;
    margin: 0;
  }

  /* 3. Kill native WebKit Aqua search cancel & decoration icons */
  input[type="search"]::-webkit-search-cancel-button,
  input[type="search"]::-webkit-search-decoration,
  input[type="search"]::-webkit-search-results-button,
  input[type="search"]::-webkit-search-results-decoration {
    -webkit-appearance: none;
    appearance: none;
  }

  /* 4. Prevent pale-blue / yellow browser autofill background flash */
  input:-webkit-autofill,
  textarea:-webkit-autofill,
  select:-webkit-autofill {
    -webkit-text-fill-color: inherit;
    transition: background-color 99999s ease-out 0s;
  }
}
```

---

## 3. Guarding Number Inputs Against Accidental Scroll Mutation

When a user scrolls down a long form or modal while an `<input type="number">` happens to hold focus, browsers fire native wheel-step increments and silently corrupt form data (`displayOrder: 1` becomes `displayOrder: 14`).

- **Preferred**: Use a headless `NumberField` (`<UInputNumber>` in Nuxt UI v4; `NumberField` in Base UI / React Aria) or `<input type="text" inputmode="numeric" pattern="[0-9]*">` for IDs, sort orders, ports, and quotas.
- **Fallback on `<input type="number">`**: Blur or ignore wheel events on focused number inputs:
  ```ts
  // Global listener mounted once on client
  window.addEventListener("wheel", () => {
    const active = document.activeElement
    if (active instanceof HTMLInputElement && active.type === "number") {
      active.blur()
    }
  }, { passive: true })
  ```
