#!/usr/bin/env node
/**
 * craft-web-ui — Cross-Stack Frontend Hygiene & Anti-Slop Auditor
 *
 * Scans Vue/Nuxt (.vue) and React/Next.js (.tsx, .jsx) + CSS (.css) files for
 * common AI frontend regressions:
 *   1. RAW_NATIVE_SELECT          — <select> outside primitive wrapper directories
 *   2. RAW_NATIVE_CHECKBOX_RADIO  — <input type="checkbox|radio"> outside primitive wrappers
 *   3. RAW_NATIVE_TEXTAREA        — <textarea> outside primitive wrapper directories
 *   4. RESIZABLE_TEXTAREA_CHROME  — Native textarea resize grip enabled (resize-y/both or missing resize-none)
 *   5. AD_HOC_MODAL_BACKDROP      — Hand-rolled fixed inset-0 modal masks outside wrappers
 *   6. STATIC_SIDE_BORDER_ACTIVE  — Rigid inset 2px/3px left-border active boxes
 *   7. POINTER_FOCUS_RING         — focus:ring-* used without focus-visible:ring-*
 *   8. SSR_OPACITY_ZERO_ROOT      — Top-level <Motion :initial="{ opacity: 0"> blank-screen trap
 *   9. NON_4PX_GRID_SPACING       — Arbitrary magic spacing (p-[17px], gap-[13px])
 *  10. AI_CARD_SLOP               — rounded-2xl/3xl + shadow-lg/xl/2xl template combos
 *  11. DOUBLE_PLUS_LABEL          — Leading plus icon paired with literal "+ " text
 *  12. SPLIT_BRAIN_DARK_MODE      — @media (prefers-color-scheme: dark) mixed with .dark class
 *
 * Usage:
 *   node scripts/audit_ui_hygiene.mjs [target-dir] [--strict] [--json] [--allow-dir <segment>]
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { extname, join, relative, resolve } from "node:path"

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
])

const PRIMITIVE_WRAPPER_SEGMENTS = [
  "/components/ui/",
  "/components/skin/",
  "/primitives/",
  ...customAllowDirs,
]

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      walkFiles(full, out)
    } else if ([".vue", ".tsx", ".jsx", ".css"].includes(extname(full))) {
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
  const src = readFileSync(file, "utf8")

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
  }

  if ((ext === ".vue" || ext === ".tsx" || ext === ".jsx") && !isPrimitiveWrapper) {
    // 1. Raw <select>
    for (const match of src.matchAll(/<select[\s>]/g)) {
      findings.push({
        rule: "RAW_NATIVE_SELECT",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Raw <select> invokes OS-native menus; use headless Select (USelect / Radix Select / HeroUI Select).",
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

    // 3. Raw <textarea> outside primitive wrappers
    for (const match of src.matchAll(/<textarea[\s>]/g)) {
      findings.push({
        rule: "RAW_NATIVE_TEXTAREA",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Raw <textarea> exposes browser resize handles & unstyled borders; use UTextarea / shadcn Textarea with resize-none + autoresize.",
      })
    }

    // 3. Hand-rolled fixed inset-0 modal backdrop
    for (const match of src.matchAll(/class(?:Name)?=["'][^"']*\bfixed\s+inset-0\b[^"']*\bbg-black\//g)) {
      findings.push({
        rule: "AD_HOC_MODAL_BACKDROP",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Hand-rolled modal mask lacks focus trapping & Escape stacking; use UModal / USlideover / Radix Dialog.",
      })
    }

    // 6. SSR hydration opacity: 0 on top-level template/page root
    const ssrBlankVue = /<template>\s*<Motion\b[^>]*:initial=["']\{\s*opacity:\s*0\b/g
    for (const match of src.matchAll(ssrBlankVue)) {
      findings.push({
        rule: "SSR_OPACITY_ZERO_ROOT",
        severity: "error",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Top-level <Motion :initial=\"{ opacity: 0 }\"> causes blank SSR HTML before hydration; use CSS transform glide.",
      })
    }

    const ssrBlankReact = /return\s*\(\s*<motion\.(?:main|div|section)\b[^>]*initial=\{\{\s*opacity:\s*0\b/g
    for (const match of src.matchAll(ssrBlankReact)) {
      findings.push({
        rule: "SSR_OPACITY_ZERO_ROOT",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Page-root <motion.* initial={{ opacity: 0 }}> risks blank SSR paint before hydration; prefer CSS transform glide.",
      })
    }
  }

  // 4. Static side-border active indicator
  for (const match of src.matchAll(/box-shadow\s*:\s*inset\s+[234]px\s+0\s+0/g)) {
    findings.push({
      rule: "STATIC_SIDE_BORDER_ACTIVE",
      severity: "error",
      rel,
      line: lineOfIndex(src, match.index ?? 0),
      message: "Static inset left-border active indicator detected; use shared-layout spring pill (layoutId) instead.",
    })
  }

  // 5. Pointer-triggered focus:ring-* without focus-visible
  if (ext !== ".css") {
    for (const match of src.matchAll(/(?:^|[\s"'])focus:ring-/g)) {
      findings.push({
        rule: "POINTER_FOCUS_RING",
        severity: "warn",
        rel,
        line: lineOfIndex(src, match.index ?? 0),
        message: "Use outline-none focus-visible:ring-* instead of focus:ring-* so mouse clicks leave no focus box.",
      })
    }
  }

  // 7. Non-4px-grid arbitrary spacing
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

  // 8. AI template card slop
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

  // 9. Duplicate plus icon + literal "+ " text
  for (const match of src.matchAll(/icon=["'][^"']*plus[^"']*["'][^>]*>\s*\+\s+/gi)) {
    findings.push({
      rule: "DOUBLE_PLUS_LABEL",
      severity: "error",
      rel,
      line: lineOfIndex(src, match.index ?? 0),
      message: "Button already passes a leading plus icon; remove literal '+ ' prefix from label.",
    })
  }

  // 4. Explicit resizable textarea chrome (resize-y / resize-both / resize="vertical|both")
  if (ext !== ".css") {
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

// 10. Split-brain dark mode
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
  console.log(`[craft-web-ui] Scanned ${files.length} UI/CSS files in ${targetRoot}`)
  if (findings.length === 0) {
    console.log("✅ 0 errors, 0 warnings — UI hygiene checks passed.")
  } else {
    for (const f of findings) {
      const tag = f.severity === "error" ? "ERROR" : "WARN "
      console.log(`  [${tag}] ${f.rule} (${f.rel}:${f.line}) — ${f.message}`)
    }
    console.log(`\nSummary: ${errors.length} error(s), ${warnings.length} warning(s).`)
  }
}

process.exit(failed ? 1 : 0)
