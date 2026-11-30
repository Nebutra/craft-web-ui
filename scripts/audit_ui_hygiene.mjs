#!/usr/bin/env node
/**
 * craft-web-ui — 22-Rule Cross-Stack Frontend Hygiene & Anti-Slop Auditor
 *
 * Scans Vue/Nuxt (.vue), React/Next.js (.tsx, .jsx), TypeScript UI configs (.ts),
 * HTML (.html), and CSS (.css) files across 22 deterministic rules:
 *
 *   1. RAW_NATIVE_SELECT            — <select> outside primitive wrapper directories
 *   2. RAW_NATIVE_CHECKBOX_RADIO    — <input type="checkbox|radio"> outside wrappers
 *   3. RAW_NATIVE_TEXTAREA          — <textarea> outside primitive wrapper directories
 *   4. RAW_NATIVE_PICKER_RANGE_FILE — <input type="date|time|color|range|file"> outside wrappers
 *   5. RAW_NATIVE_PROGRESS_DETAILS  — <progress>, <meter>, or <details> outside wrappers
 *   6. RESIZABLE_TEXTAREA_CHROME    — Native '//' textarea resize grip enabled or unguarded
 *   7. NATIVE_TITLE_TOOLTIP         — Native OS yellow tooltip via title="..." on lowercase HTML controls
 *   8. AD_HOC_MODAL_BACKDROP        — Hand-rolled fixed inset-0 modal masks outside wrappers
 *   9. NON_SEMANTIC_CLICKABLE       — <div|span @click|onClick> missing semantic button/role
 *  10. NAKED_OUTLINE_NONE           — outline-none on <button|a|input> without focus-visible:*
 *  11. POINTER_FOCUS_RING           — focus:ring-* used without focus-visible:ring-*
 *  12. STATIC_SIDE_BORDER_ACTIVE    — Rigid inset 2px/3px left-border active boxes
 *  13. LAZY_TRANSITION_ALL          — transition-all / transition: all layout-thrash anti-pattern
 *  14. SSR_OPACITY_ZERO_ROOT        — Top-level <Motion :initial="{ opacity: 0 }"> blank-screen trap
 *  15. BLOCKED_PASTE_HANDLER        — @paste.prevent / onPaste preventDefault() blocking paste
 *  16. VIEWPORT_ZOOM_DISABLED       — user-scalable=no or maximum-scale=1 disabling a11y zoom
 *  17. DYNAMIC_TAILWIND_CLASS       — bg-${color}-500 dynamic interpolation purged by Tailwind
 *  18. CJK_SYNTHETIC_ITALIC         — italic class applied directly to CJK characters
 *  19. NON_4PX_GRID_SPACING         — Arbitrary magic spacing (p-[17px], gap-[13px])
 *  20. AI_CARD_SLOP                 — rounded-2xl/3xl + shadow-lg/xl/2xl template card combos
 *  21. DOUBLE_PLUS_LABEL            — Leading plus icon paired with literal "+ " text
 *  22. SPLIT_BRAIN_DARK_MODE        — @media (prefers-color-scheme: dark) mixed with .dark class
 *
 * Usage:
 *   node scripts/audit_ui_hygiene.mjs [target-dir] [--strict] [--json] [--allow-dir <segment>]
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { basename, extname, join, relative, resolve } from "node:path"

const args = process.argv.slice(2)
const strictMode = args.includes("--strict")
const jsonMode = args.includes("--json")

const customAllowDirs = []
let targetArg = null
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === "--allow-dir" && args[i + 1]) {
    customAllowDirs.push(args[++i])
  } else if (!arg.startsWith("--") && !targetArg) {
    targetArg = arg
  }
}

const targetRoot = resolve(targetArg || process.cwd())

const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  ".nuxt",
  ".next",
  ".output",
  "dist",
  "build",
  "coverage",
  ".turbo",
  "tests",
  "__tests__",
])

const PRIMITIVE_WRAPPER_SEGMENTS = [
  "/components/ui/",
  "/components/skin/",
  "/primitives/",
  ...customAllowDirs,
]

const SCANNED_EXTENSIONS = new Set([".vue", ".tsx", ".jsx", ".css", ".html", ".ts"])

function shouldScanFile(fullPath) {
  const ext = extname(fullPath)
  if (!SCANNED_EXTENSIONS.has(ext)) return false
  if (ext === ".ts") {
    const base = basename(fullPath)
    return base === "app.config.ts" || base === "nuxt.config.ts" || fullPath.includes("/theme") || fullPath.includes("/ui")
  }
  return true
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      walkFiles(full, out)
    } else if (shouldScanFile(full)) {
      out.push(full)
    }
  }
  return out
}

function lineOfIndex(content, idx) {
  return content.slice(0, idx).split("\n").length
}

const files = walkFiles(targetRoot)
const findings = []
let hasClassDarkCss = false
let hasGlobalTextareaResizeReset = false
const mediaDarkFiles = []
const unguardedTextareas = []

for (const file of files) {
  const rel = relative(targetRoot, file).replaceAll("\\", "/")
  const normalized = `/${rel}`
  const isPrimitiveWrapper = PRIMITIVE_WRAPPER_SEGMENTS.some(seg => normalized.includes(seg))
  const ext = extname(file)
  const isTemplateFile = ext === ".vue" || ext === ".tsx" || ext === ".jsx"
  const src = readFileSync(file, "utf8")

  // CSS-specific checks
  if (ext === ".css") {
    if (/\.dark\s*\{|html\.dark\s*\{|\[data-theme=["']dark["']\]/.test(src)) {
      hasClassDarkCss = true
    }
    if (/textarea\s*\{[^}]*\bresize\s*:\s*none\b/.test(src)) {
      hasGlobalTextareaResizeReset = true
    }
    const m = src.match(/@media\s*\(\s*prefers-color-scheme:\s*dark\s*\)/)
    if (m && m.index !== undefined) {
      mediaDarkFiles.push({ rel, line: lineOfIndex(src, m.index) })
    }
    for (const match of src.matchAll(/\btransition\s*:\s*all\b/g)) {
      findings.push({
        rule: "LAZY_TRANSITION_ALL",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Avoid 'transition: all' (causes layout thrash); transition explicit properties (transform, opacity, color, box-shadow).",
      })
    }
    for (const match of src.matchAll(/textarea[^{]*\{[^}]*\bresize\s*:\s*(?:vertical|horizontal|both)\b/g)) {
      findings.push({
        rule: "RESIZABLE_TEXTAREA_CHROME",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "CSS enables browser textarea resize grip ('//'); use 'resize: none' + autoresize / field-sizing: content.",
      })
    }
  }

  // 16. Viewport zoom disabled (any file)
  for (const match of src.matchAll(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:\.0)?(?=[,\s"'])/gi)) {
    findings.push({
      rule: "VIEWPORT_ZOOM_DISABLED",
      severity: "error",
      rel,
      line: lineOfIndex(src, match.index ?? 0),
      message: "Never disable viewport zoom (user-scalable=no / maximum-scale=1); violates WCAG 2.2 AA pinch-to-zoom.",
    })
  }

  // 13. Lazy transition-all in class strings / UI configs
  if (ext !== ".css") {
    for (const match of src.matchAll(/(?:^|[\s"'])transition-all(?=[\s"'])/g)) {
      findings.push({
        rule: "LAZY_TRANSITION_ALL",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Avoid 'transition-all' (animates width/padding/font-size); use 'transition-colors', 'transition-transform', or explicit property list.",
      })
    }
  }

  // 17. Dynamic Tailwind utility interpolation (e.g. `bg-${color}-500`)
  if (ext !== ".css" && ext !== ".html") {
    const dynTw = /\b(?:bg|text|border|ring|from|to|via)-\$\{[^}]+\}-(?:\d{2,3}|primary|muted)/g
    for (const match of src.matchAll(dynTw)) {
      findings.push({
        rule: "DYNAMIC_TAILWIND_CLASS",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: `Dynamic Tailwind class "${match[0]}" is invisible to Tailwind's static scanner; map complete class strings via CVA/tv.`,
      })
    }
  }

  // Business-view primitive checks (skipped inside components/ui/* and components/skin/*)
  if (isTemplateFile && !isPrimitiveWrapper) {
    // 1. Raw <select>
    for (const match of src.matchAll(/<select[\s>]/g)) {
      findings.push({
        rule: "RAW_NATIVE_SELECT",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Raw <select> invokes OS-native menus; use headless Select (USelect / Radix Select / Base UI Select).",
      })
    }

    // 2. Raw <input type="checkbox|radio">
    for (const match of src.matchAll(/<input\b[^>]*\btype\s*=\s*["'](?:checkbox|radio)["']/g)) {
      findings.push({
        rule: "RAW_NATIVE_CHECKBOX_RADIO",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Raw checkbox/radio lacks headless state & stroke motion; use USwitch / UCheckbox / Radix Switch / Checkbox.",
      })
    }

    // 3. Raw <textarea>
    for (const match of src.matchAll(/<textarea[\s>]/g)) {
      findings.push({
        rule: "RAW_NATIVE_TEXTAREA",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Raw <textarea> exposes browser '//' resize handles & unstyled borders; use UTextarea / shadcn Textarea with resize-none + autoresize.",
      })
    }

    // 4. Raw native date/time/color/range/file inputs
    for (const match of src.matchAll(/<input\b([^>]*\btype\s*=\s*["'](date|datetime-local|time|month|week|color|range|file)["'][^>]*)>/g)) {
      const attrs = match[1] || ""
      const inputType = match[2]
      if (inputType === "file" && /\bsr-only\b|\bhidden\b/.test(attrs)) continue
      findings.push({
        rule: "RAW_NATIVE_PICKER_RANGE_FILE",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: `Raw <input type="${inputType}"> renders OS-native picker/slider/button chrome; use headless Calendar / ColorPicker / Slider / hidden file trigger.`,
      })
    }

    // 5. Raw <progress>, <meter>, <details>
    for (const match of src.matchAll(/<(progress|meter|details)[\s>]/g)) {
      findings.push({
        rule: "RAW_NATIVE_PROGRESS_DETAILS",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: `Raw <${match[1]}> uses OS UA chrome without token or motion support; use headless Progress / Collapsible / Accordion.`,
      })
    }

    // 8. Hand-rolled fixed inset-0 modal backdrop
    for (const match of src.matchAll(/class(?:Name)?=["'][^"']*\bfixed\s+inset-0\b[^"']*\bbg-black\//g)) {
      findings.push({
        rule: "AD_HOC_MODAL_BACKDROP",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Hand-rolled modal mask lacks focus trapping & Escape stacking; use UModal / USlideover / Radix Dialog.",
      })
    }

    // 14. SSR hydration opacity: 0 on top-level template/page root
    for (const match of src.matchAll(/<template>\s*<Motion\b[^>]*:initial=["']\{\s*opacity:\s*0\b/g)) {
      findings.push({
        rule: "SSR_OPACITY_ZERO_ROOT",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Top-level <Motion :initial=\"{ opacity: 0 }\"> causes blank SSR HTML before hydration; use CSS transform glide.",
      })
    }
    for (const match of src.matchAll(/return\s*\(\s*<motion\.(?:main|div|section)\b[^>]*initial=\{\{\s*opacity:\s*0\b/g)) {
      findings.push({
        rule: "SSR_OPACITY_ZERO_ROOT",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Page-root <motion.* initial={{ opacity: 0 }}> risks blank SSR paint before hydration; prefer CSS transform glide.",
      })
    }
  }

  if (isTemplateFile) {
    // 6. Explicit resizable textarea chrome
    const explicitResize = /(?:\bresize-(?:y|x|both)\b|\bresize\s*=\s*["'](?:vertical|horizontal|both)["'])/g
    for (const match of src.matchAll(explicitResize)) {
      findings.push({
        rule: "RESIZABLE_TEXTAREA_CHROME",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Browser textarea resize grip ('//') slices through rounded corners; enforce resize-none + autoresize / field-sizing: content.",
      })
    }
    for (const match of src.matchAll(/<(?:UTextarea|Textarea)\b([\s\S]*?)>/g)) {
      const tagAttrs = match[1] || ""
      if (!/\bautoresize\b|\bresize-none\b|\bfield-sizing-content\b/.test(tagAttrs)) {
        unguardedTextareas.push({ rel, line: lineOfIndex(src, match.index ?? 0) })
      }
    }

    // 7. Native yellow OS tooltip via title="..." on lowercase HTML interactive/text elements
    for (const match of src.matchAll(/<(?:button|a|span|div|th|td|label)\b[^>]*\s(?::)?title\s*=\s*["'][^"']+["'][^>]*>/g)) {
      findings.push({
        rule: "NATIVE_TITLE_TOOLTIP",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Native HTML title='...' summons delayed 1998 OS yellow tooltips; use headless UTooltip / Radix Tooltip.",
      })
    }

    // 9. Non-semantic clickable <div|span @click|onClick> without role/tabindex (ignoring .stop propagation guards)
    for (const match of src.matchAll(/<(?:div|span)\b([^>]*?(?:\s@click(?![.\w]*stop)|\sv-on:click(?![.\w]*stop)|\sonClick)\s*=\s*["'{][^>]*?)>/g)) {
      const attrs = match[1] || ""
      if (/\brole\s*=/.test(attrs) || /stopPropagation/.test(attrs) || /\baria-hidden\s*=\s*["']true["']/.test(attrs)) continue
      findings.push({
        rule: "NON_SEMANTIC_CLICKABLE",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Clickable <div>/<span> breaks keyboard Tab & Enter/Space; use <button type='button'> or <a>/<Link>.",
      })
    }

    // 10. Naked outline-none on lowercase interactive tags without focus-visible replacement
    for (const match of src.matchAll(/<(?:button|a)\b([^>]*?\b(?:outline-none|focus:outline-none)\b[^>]*?)>/g)) {
      const attrs = match[1] || ""
      if (!/\bfocus-visible:/.test(attrs)) {
        findings.push({
          rule: "NAKED_OUTLINE_NONE",
          severity: "warn",
          rel,
          line: lineOfIndex(src, match.index ?? 0),
          message: "Never strip outline-none on <button>/<a> without an explicit focus-visible:ring-* replacement.",
        })
      }
    }

    // 11. Pointer-triggered focus:ring-* without focus-visible
    for (const match of src.matchAll(/(?:^|[\s"'])focus:ring-/g)) {
      findings.push({
        rule: "POINTER_FOCUS_RING",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Use outline-none focus-visible:ring-* instead of focus:ring-* so mouse clicks leave no focus box.",
      })
    }

    // 15. Blocked paste handler
    for (const match of src.matchAll(/@paste\.prevent\b|onPaste\s*=\s*\{[^}]*preventDefault\s*\(/g)) {
      findings.push({
        rule: "BLOCKED_PASTE_HANDLER",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Never block paste on inputs (@paste.prevent / onPaste preventDefault); breaks password managers and user workflows.",
      })
    }

    // 18. CJK synthetic italic shear
    for (const match of src.matchAll(/<[a-zA-Z0-9_-]+\b[^>]*\bclass(?:Name)?=["'][^"']*\bitalic\b[^"']*["'][^>]*>[^<]*[\u4e00-\u9fff]/g)) {
      findings.push({
        rule: "CJK_SYNTHETIC_ITALIC",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "CJK fonts lack true italic glyphs (browsers synthesize slanted shear); remove 'italic' on CJK text.",
      })
    }

    // 21. Duplicate plus icon + literal "+ " text
    for (const match of src.matchAll(/icon=["'][^"']*plus[^"']*["'][^>]*>\s*\+\s+/gi)) {
      findings.push({
        rule: "DOUBLE_PLUS_LABEL",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Button already passes a leading plus icon; remove literal '+ ' prefix from label.",
      })
    }
  }

  // 12. Static side-border active indicator (any file)
  for (const match of src.matchAll(/box-shadow\s*:\s*inset\s+[234]px\s+0\s+0/g)) {
    findings.push({
      rule: "STATIC_SIDE_BORDER_ACTIVE",
      severity: "error",
      rel,
      line: lineOfIndex(src, match.index ?? 0),
      message: "Static inset left-border active indicator detected; use shared-layout spring pill (layoutId) instead.",
    })
  }

  // 19. Non-4px-grid arbitrary spacing
  const arbSpacing = /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap)-\[(\d+)px\]/g
  for (const match of src.matchAll(arbSpacing)) {
    const px = Number(match[1])
    if (px > 2 && px % 4 !== 0) {
      findings.push({
        rule: "NON_4PX_GRID_SPACING",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: `Arbitrary spacing "${match[0]}" violates the 4px spacing grid.`,
      })
    }
  }

  // 20. AI template card slop
  const cardSlop = /class(?:Name)?=["'][^"']*rounded-(?:2xl|3xl)[^"']*shadow-(?:lg|xl|2xl)[^"']*["']/g
  for (const match of src.matchAll(cardSlop)) {
    findings.push({
      rule: "AI_CARD_SLOP",
      severity: "warn",
      rel,
      line: lineOfIndex(src, match.index ?? 0),
      message: "Avoid rounded-2xl/3xl + heavy shadow template cards; use 8px panel radius + 1px hairline border.",
    })
  }
}

if (!hasGlobalTextareaResizeReset && unguardedTextareas.length > 0) {
  for (const item of unguardedTextareas) {
    findings.push({
      rule: "RESIZABLE_TEXTAREA_CHROME",
      severity: "warn",
      rel: item.rel,
      line: item.line,
      message: "<UTextarea> / <Textarea> without autoresize or resize-none exposes the native '//' corner resize handle unless reset in base CSS.",
    })
  }
}

// 22. Split-brain dark mode
if (hasClassDarkCss && mediaDarkFiles.length > 0) {
  for (const item of mediaDarkFiles) {
    findings.push({
      rule: "SPLIT_BRAIN_DARK_MODE",
      severity: "error",
      rel: item.rel,
      line: item.line,
      message: "@media (prefers-color-scheme: dark) conflicts with class-based (.dark) theme switching.",
    })
  }
}

const errors = findings.filter(f => f.severity === "error")
const warnings = findings.filter(f => f.severity === "warn")
const failed = errors.length > 0 || (strictMode && warnings.length > 0)

if (jsonMode) {
  console.log(
    JSON.stringify(
      {
        targetRoot,
        scannedFiles: files.length,
        errorCount: errors.length,
        warningCount: warnings.length,
        passed: !failed,
        findings,
      },
      null,
      2,
    ),
  )
} else {
  console.log(`[craft-web-ui] Scanned ${files.length} UI/CSS/config files in ${targetRoot}`)
  if (findings.length === 0) {
    console.log("✅ 0 errors, 0 warnings — all 22 UI hygiene rules passed.")
  } else {
    for (const f of findings) {
      const badge = f.severity === "error" ? "ERROR" : "WARN "
      console.log(`  [${badge}] ${f.rule}  ${f.rel}:${f.line} — ${f.message}`)
    }
    console.log(`\nSummary: ${errors.length} error(s), ${warnings.length} warning(s).`)
  }
}

process.exit(failed ? 1 : 0)
