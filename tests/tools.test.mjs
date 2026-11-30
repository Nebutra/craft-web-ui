import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { describe, it } from "node:test"

const SKILL_ROOT = resolve(import.meta.dirname, "..")
const SCAN_SCRIPT = join(SKILL_ROOT, "scripts", "scan_ui_stack.mjs")
const AUDIT_SCRIPT = join(SKILL_ROOT, "scripts", "audit_ui_hygiene.mjs")

describe("craft-web-ui skill repository integrity & CLI tools", () => {
  it("contains valid SKILL.md frontmatter, openai.yaml, and all 5 reference manuals", () => {
    const skillMd = readFileSync(join(SKILL_ROOT, "SKILL.md"), "utf8")
    assert.match(skillMd, /^---\nname:\s*craft-web-ui\ndescription:/, "SKILL.md missing valid frontmatter")

    const openaiYaml = readFileSync(join(SKILL_ROOT, "agents", "openai.yaml"), "utf8")
    assert.ok(openaiYaml.includes('display_name: "Craft Web UI"'))
    assert.ok(openaiYaml.includes("$craft-web-ui"))

    const relLinks = [...new Set([...skillMd.matchAll(/\]\((\.\/references\/[^)]+)\)/g)].map(m => m[1]))]
    assert.equal(relLinks.length, 5, "SKILL.md should link to all 5 reference manuals")
    for (const rel of relLinks) {
      assert.ok(existsSync(join(SKILL_ROOT, rel)), `broken link in SKILL.md: ${rel}`)
    }
  })

  it("detects Nuxt UI v4 + Tailwind v4 + motion-v accurately in scan_ui_stack.mjs", () => {
    const fixture = mkdtempSync(join(tmpdir(), "craft-ui-scan-"))
    try {
      writeFileSync(
        join(fixture, "package.json"),
        JSON.stringify({
          dependencies: {
            nuxt: "^4.7.0",
            "@nuxt/ui": "^4.13.1",
            tailwindcss: "^4.3.5",
            "motion-v": "^2.13.0",
            "@iconify-json/lucide": "^1.2.161",
          },
        }),
      )
      mkdirSync(join(fixture, "app/assets/css"), { recursive: true })
      writeFileSync(join(fixture, "app/assets/css/main.css"), '@import "tailwindcss";\n.dark { --bg: #0c0c0f; }\n')

      const raw = execFileSync(process.execPath, [SCAN_SCRIPT, fixture, "--json"], { encoding: "utf8" })
      const report = JSON.parse(raw)
      assert.equal(report.framework, "nuxt")
      assert.equal(report.tailwind, "v4")
      assert.ok(report.headlessKits.some(k => k.startsWith("@nuxt/ui")))
      assert.ok(report.motionEngines.some(m => m.startsWith("motion-v")))
      assert.equal(report.risks.length, 0)
    } finally {
      rmSync(fixture, { recursive: true, force: true })
    }
  })

  it("passes clean headless Vue & React components while allowing primitives inside components/ui/", () => {
    const fixture = mkdtempSync(join(tmpdir(), "craft-ui-clean-"))
    try {
      mkdirSync(join(fixture, "components/ui"), { recursive: true })
      mkdirSync(join(fixture, "app/views"), { recursive: true })

      // Allowed inside components/ui/ wrapper and hidden file input
      writeFileSync(
        join(fixture, "components/ui/NativeCheckboxProxy.tsx"),
        'export const Proxy = () => <input type="checkbox" className="sr-only" />\n',
      )

      // Clean business view + PascalCase Modal title prop (must NOT trigger NATIVE_TITLE_TOOLTIP)
      writeFileSync(
        join(fixture, "app/views/CleanView.vue"),
        `<template>
  <div class="view-enter p-6 gap-4">
    <UButton icon="i-lucide-plus" class="outline-none focus-visible:ring-2 transition-colors">新建项目</UButton>
    <USelect :items="['A', 'B']" />
    <USwitch label="启用" />
    <UTextarea autoresize :maxrows="6" />
    <input type="file" class="sr-only" />
    <UModal title="新建歌单" />
  </div>
</template>
`,
      )

      const res = spawnSync(process.execPath, [AUDIT_SCRIPT, fixture, "--strict", "--json"], { encoding: "utf8" })
      assert.equal(res.status, 0, res.stdout)
      const parsed = JSON.parse(res.stdout)
      assert.equal(parsed.errorCount, 0)
      assert.equal(parsed.warningCount, 0)
    } finally {
      rmSync(fixture, { recursive: true, force: true })
    }
  })

  it("catches all systematic anti-patterns across native chrome, focus, motion, Tailwind v4, CJK type, and ergonomics", () => {
    const fixture = mkdtempSync(join(tmpdir(), "craft-ui-dirty-"))
    try {
      mkdirSync(join(fixture, "src/pages"), { recursive: true })
      writeFileSync(
        join(fixture, "src/index.html"),
        '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">\n',
      )
      writeFileSync(
        join(fixture, "src/theme.css"),
        `:root { --a: 1; }
html.dark { --a: 2; }
@media (prefers-color-scheme: dark) { :root { --a: 3; } }
.nav.active { box-shadow: inset 2px 0 0 #00dc82; transition: all 0.3s ease; }
`,
      )
      writeFileSync(
        join(fixture, "src/pages/SlopPage.vue"),
        `<template>
  <Motion :initial="{ opacity: 0, y: 8 }">
    <div class="p-[17px] rounded-2xl shadow-xl transition-all" :class="\`bg-\${tone}-500\`">
      <select class="my-select"><option>A</option></select>
      <input type="checkbox" />
      <input type="date" />
      <progress value="40" max="100" />
      <textarea class="resize-y" @paste.prevent />
      <UTextarea placeholder="unguarded" />
      <div @click="openRow">点我打开</div>
      <button class="outline-none" title="系统黄底提示">按钮</button>
      <span class="italic">中文斜体伪造切变</span>
      <UButton icon="i-lucide-plus" class="focus:ring-2">+ 添加条目</UButton>
    </div>
  </Motion>
</template>
`,
      )

      const res = spawnSync(process.execPath, [AUDIT_SCRIPT, fixture, "--strict", "--json"], { encoding: "utf8" })
      assert.equal(res.status, 1)
      const parsed = JSON.parse(res.stdout)
      const rules = new Set(parsed.findings.map(f => f.rule))
      for (const expectedRule of [
        "RAW_NATIVE_SELECT",
        "RAW_NATIVE_CHECKBOX_RADIO",
        "RAW_NATIVE_TEXTAREA",
        "RAW_NATIVE_PICKER_RANGE_FILE",
        "RAW_NATIVE_PROGRESS_DETAILS",
        "RESIZABLE_TEXTAREA_CHROME",
        "NATIVE_TITLE_TOOLTIP",
        "NON_SEMANTIC_CLICKABLE",
        "NAKED_OUTLINE_NONE",
        "POINTER_FOCUS_RING",
        "STATIC_SIDE_BORDER_ACTIVE",
        "LAZY_TRANSITION_ALL",
        "SSR_OPACITY_ZERO_ROOT",
        "BLOCKED_PASTE_HANDLER",
        "VIEWPORT_ZOOM_DISABLED",
        "DYNAMIC_TAILWIND_CLASS",
        "CJK_SYNTHETIC_ITALIC",
        "NON_4PX_GRID_SPACING",
        "AI_CARD_SLOP",
        "DOUBLE_PLUS_LABEL",
        "SPLIT_BRAIN_DARK_MODE",
      ]) {
        assert.ok(rules.has(expectedRule), `expected rule ${expectedRule} to be triggered`)
      }
    } finally {
      rmSync(fixture, { recursive: true, force: true })
    }
  })
})
