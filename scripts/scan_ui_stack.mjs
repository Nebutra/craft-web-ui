#!/usr/bin/env node
/**
 * craft-web-ui — Stack & Cascade Reconnaissance Scanner
 *
 * Inspects a Vue/Nuxt or React/Next.js repository before UI implementation to detect
 * installed headless primitives, Tailwind CSS version, motion runtime, icon packs,
 * theme providers, and CSS cascade risks.
 *
 * Usage:
 *   node scripts/scan_ui_stack.mjs [project-root] [--json]
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { extname, join, relative, resolve } from "node:path"

const args = process.argv.slice(2)
const jsonMode = args.includes("--json")
const positional = args.find(a => !a.startsWith("--"))
const root = resolve(positional || process.cwd())

const pkgPath = join(root, "package.json")
const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, "utf8")) : {}
const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) }

function hasDep(prefixOrExact) {
  return Object.keys(allDeps).some(k =>
    prefixOrExact.endsWith("*") ? k.startsWith(prefixOrExact.slice(0, -1)) : k === prefixOrExact,
  )
}

function versionOf(name) {
  return allDeps[name] || null
}

let framework = "unknown"
if (hasDep("nuxt")) framework = "nuxt"
else if (hasDep("next")) framework = "next"
else if (hasDep("vue")) framework = "vite-vue"
else if (hasDep("react")) framework = "vite-react"

const headlessKits = []
if (hasDep("@nuxt/ui")) headlessKits.push(`@nuxt/ui (${versionOf("@nuxt/ui")})`)
if (hasDep("reka-ui")) headlessKits.push(`reka-ui (${versionOf("reka-ui")})`)
if (hasDep("@radix-ui/*") || hasDep("radix-ui")) headlessKits.push("radix-ui")
if (hasDep("@base-ui-components/*") || hasDep("@base-ui/react")) headlessKits.push("base-ui")
if (hasDep("@heroui/*") || hasDep("@nextui-org/*")) headlessKits.push("heroui/nextui")
if (hasDep("react-aria-components")) headlessKits.push("react-aria-components")
if (existsSync(join(root, "components.json"))) headlessKits.push("shadcn/ui")

const tableEngines = []
if (hasDep("@tanstack/vue-table")) tableEngines.push("@tanstack/vue-table")
if (hasDep("@tanstack/react-table")) tableEngines.push("@tanstack/react-table")

const motionEngines = []
if (hasDep("motion-v")) motionEngines.push(`motion-v (${versionOf("motion-v")})`)
if (hasDep("motion")) motionEngines.push(`motion (${versionOf("motion")})`)
if (hasDep("framer-motion")) motionEngines.push(`framer-motion (${versionOf("framer-motion")})`)

let tailwind = "none"
const twVer = versionOf("tailwindcss") || versionOf("@tailwindcss/vite") || versionOf("@tailwindcss/postcss")
if (twVer) {
  tailwind = /(\^|~)?4\./.test(twVer) || hasDep("@tailwindcss/vite") ? "v4" : "v3"
} else if (hasDep("@nuxt/ui")) {
  tailwind = "v4 (bundled via @nuxt/ui)"
}

const iconPacks = ["lucide-react", "@lucide/vue", "@iconify-json/lucide", "lucide-vue-next"].filter(hasDep)
const themeControllers = ["@nuxtjs/color-mode", "next-themes"].filter(hasDep)
if (hasDep("@nuxt/ui") && !themeControllers.includes("@nuxtjs/color-mode")) {
  themeControllers.push("@nuxtjs/color-mode (via @nuxt/ui)")
}

// Walk CSS files to detect Tailwind v4 @theme and cascade risks
const IGNORE = new Set(["node_modules", ".git", ".nuxt", ".next", ".output", "dist", "build"])
function walkCss(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const name of readdirSync(dir)) {
    if (IGNORE.has(name)) continue
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) walkCss(full, acc)
    else if (extname(full) === ".css") acc.push(full)
  }
  return acc
}

const cssFiles = walkCss(root)
const risks = []

if (hasDep("lucide-vue-next")) {
  risks.push("Deprecated package 'lucide-vue-next' detected; prefer '@lucide/vue' or '@iconify-json/lucide'.")
}
if (motionEngines.length === 0 && framework !== "unknown") {
  risks.push(
    framework.includes("vue") || framework === "nuxt"
      ? "No motion runtime detected; install 'motion-v' for shared-layout spring indicators (layoutId)."
      : "No motion runtime detected; install 'motion' (motion/react) for shared-layout spring indicators (layoutId).",
  )
}
if (headlessKits.length === 0 && framework !== "unknown") {
  risks.push("No headless UI library detected; install @nuxt/ui (Vue/Nuxt) or shadcn/ui + Radix/Base UI (React/Next).")
}

for (const cf of cssFiles) {
  const rel = relative(root, cf).replaceAll("\\", "/")
  const content = readFileSync(cf, "utf8")
  if (/@media\s*\(\s*prefers-color-scheme:\s*dark\s*\)/.test(content) && themeControllers.length > 0) {
    risks.push(`Split-brain dark mode risk in ${rel}: '@media (prefers-color-scheme: dark)' conflicts with class-based theme controller.`)
  }
}

const report = {
  root,
  framework,
  tailwind,
  headlessKits,
  tableEngines,
  motionEngines,
  iconPacks,
  themeControllers,
  cssFiles: cssFiles.map(f => relative(root, f).replaceAll("\\", "/")),
  risks,
}

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log(`[craft-web-ui] Stack Reconnaissance: ${root}`)
  console.log(`  Framework       : ${report.framework}`)
  console.log(`  Tailwind CSS    : ${report.tailwind}`)
  console.log(`  Headless Kits   : ${report.headlessKits.join(", ") || "none"}`)
  console.log(`  Table Engines   : ${report.tableEngines.join(", ") || "none"}`)
  console.log(`  Motion Engines  : ${report.motionEngines.join(", ") || "none"}`)
  console.log(`  Icon Packs      : ${report.iconPacks.join(", ") || "none"}`)
  console.log(`  Theme Control   : ${report.themeControllers.join(", ") || "none"}`)
  console.log(`  CSS Entrypoints : ${report.cssFiles.join(", ") || "none"}`)
  if (report.risks.length === 0) {
    console.log("  Risks           : none detected")
  } else {
    console.log("  Risks:")
    for (const r of report.risks) console.log(`    - ${r}`)
  }
}
