<div align="center">

<img src="docs/assets/hero.png" alt="craft-web-ui — 输入设计规范，交付独角兽级前端工艺" width="100%">

# craft-web-ui

**输入设计规范，交付独角兽级前端工艺。**

消除 AI 前端开发中「感觉实现了，但没完全实现」的半成品感——面向 **Vue / Nuxt**（`@nuxt/ui` v4、`reka-ui`）与 **React / Next.js**（`shadcn/ui`、`Radix UI`、`Base UI`、`HeroUI / NextUI`、`React Aria`）+ **Tailwind CSS v4** + **Motion** 的生产级前端执行与反模板化治理技能。

[![Agent Skill](https://img.shields.io/badge/agent%20skill-Codex%20%7C%20Claude%20Code%20%7C%20Antigravity-00A155?style=flat-square)](#安装)
[![Stacks](https://img.shields.io/badge/stacks-Nuxt%204%20%7C%20Next.js%2015%2B-18181B?style=flat-square)](references/stack-recipes.md)
[![Tools](https://img.shields.io/badge/CLI-Node.js%20零依赖标准库-27272A?style=flat-square)](scripts/)
[![License](https://img.shields.io/badge/license-MIT-00DC82?style=flat-square)](LICENSE)

[English](README.md) · **简体中文**

</div>

---

## 为什么需要它

即便你在提示词中明确给出了 Design Tokens、Component Gallery、Application Shell、无障碍（`WCAG 2.2 AA`）以及 Linear / Vercel / Raycast 等高标准参考，AI 生成的前端代码依然极易掉进**「AI 前端恐怖谷」**：

- ❌ **视觉模仿惰性与内层原生残留**：手写 `.my-select` CSS 去包裹原生 `<select>` 和 `<input type="checkbox">` 导致点开弹出系统白底菜单；或即便换了 `<UTextarea>` / `<Textarea>` 与 `type="number"`，右下角仍残留浏览器原生 `//` 斜向拖拽柄切穿圆角、悬浮仍冒出系统灰色微调箭头。
- ❌ **生硬侧边框与焦点残留**：鼠标点击按钮留下突兀外框（滥用 `:focus` 而非 `:focus-visible`）；侧栏选中态用 `inset 2px` 左边框硬切，缺乏共享布局弹簧胶囊（`layoutId`）的空间连续性。
- ❌ **SSR 水合空白陷阱**：在 SSR 页面根节点套 `<Motion :initial="{ opacity: 0 }">`，导致服务端直出 HTML 带上 `style="opacity: 0"`，水合前整屏空白闪烁。
- ❌ **Tailwind CSS v4 级联层倒挂**：未分层的遗留 CSS 优先级天然压过 `@layer utilities`（导致 `md:hidden` 在桌面端失效），或 `@media (prefers-color-scheme: dark)` 与 `.dark` 类切换器冲突。
- ❌ **多主题复制模板导致结构漂移**：换风格时把业务页面复制成两套视图树，导致切换风格后页面骨架与控件坐标跳变。

`craft-web-ui` 将这些去伪存真的实战规律收敛为 **7 道闭环执行门禁**、跨栈标准代码配方与零依赖自动化巡检工具。

---

## 7 道闭环工作流

```mermaid
flowchart LR
    A["1. 技术栈与级联层<br/>前置侦察"] --> B["2. 根 Provider 与<br/>全局变体配置"]
    B --> C["3. 100% 无头原语化<br/>清零原生表单泄漏"]
    C --> D["4. focus-visible 与<br/>layoutId 弹簧胶囊"]
    D --> E["5. SSR 安全<br/>功能性微动效"]
    E --> F["6. 内嵌工作区画布与<br/>一体化内聚面板"]
    F --> G["7. 静态巡检门禁与<br/>真机浏览器验证"]
    G -->|发现违规| C
```

---

## 设计到代码三件套协同

`craft-web-ui` 既可独立用于任意 Web 项目，也可作为下游生产落地层与同级技能无缝组合：

| 阶段 | 技能仓库 | 职责边界 |
| :--- | :--- | :--- |
| **1. 品牌视觉识别** | [`Nebutra/generate-brand-vi`](https://github.com/Nebutra/generate-brand-vi) | 品牌策略、图形语法、获批矢量与位图生产资产 DAG |
| **2. 设计系统规范** | [`Nebutra/generate-design-system`](https://github.com/Nebutra/generate-design-system) | 设计论点、唯一 DTCG Token 数据源、可交互 Design System Explorer |
| **3. 生产级前端精工** | **`Nebutra/craft-web-ui`** | 无头组件库落地、微动效物理、2026 空间布局范式、去模板感自动化门禁 |

---

## 覆盖的主流独角兽组件生态

| 能力维度 | Vue 3 / Nuxt 4 技术栈 | React 19 / Next.js 15+ 技术栈 |
| :--- | :--- | :--- |
| **组件体系** | `@nuxt/ui` v4 | `shadcn/ui` · `HeroUI / NextUI` |
| **无头原语 (Headless)** | `reka-ui` | `@radix-ui/*` · `@base-ui-components/react` · `react-aria` |
| **样式与变体引擎** | `tailwindcss` v4 + `tailwind-variants` | `tailwindcss` v4 + `class-variance-authority` / `tailwind-variants` |
| **微动效引擎** | `motion-v` (`Motion`, `AnimatePresence`) | `motion/react` (`motion`, `AnimatePresence`) |
| **高密度数据表格** | `UTable` (`@tanstack/vue-table`) | `DataTable` (`@tanstack/react-table`) |
| **图标与主题控制** | `@nuxt/icon` (`@iconify-json/lucide`) + `@nuxtjs/color-mode` | `lucide-react` + `next-themes` |

---

## 仓库目录说明

| 路径 | 用途 |
| :--- | :--- |
| [`SKILL.md`](SKILL.md) | 渐进式披露主指令文件与 7 道工程门禁流程 |
| [`agents/openai.yaml`](agents/openai.yaml) | Agent 界面元数据与默认唤起提示词 |
| [`references/do-and-donot-matrix.md`](references/do-and-donot-matrix.md) | 覆盖表单、焦点、动效、2026 空间布局与级联层的 Do / Do Not 对照表 |
| [`references/stack-recipes.md`](references/stack-recipes.md) | Nuxt 4 (`@nuxt/ui` v4) 与 Next.js (`shadcn/ui` + `motion/react`) 对照代码配方 |
| [`references/cognitive-traps-field-notes.md`](references/cognitive-traps-field-notes.md) | 8 个导致 AI 前端“半成品感”的真实认知陷阱与根治方案 |
| [`references/qa-acceptance-checklist.md`](references/qa-acceptance-checklist.md) | 交付前真机 DOM 断言、窄屏溢出校验与浮层截图验收清单 |
| [`scripts/scan_ui_stack.mjs`](scripts/scan_ui_stack.mjs) | 零依赖技术栈、无头组件库、Tailwind v4 与 CSS 冲突扫描脚本 |
| [`scripts/audit_ui_hygiene.mjs`](scripts/audit_ui_hygiene.mjs) | 零依赖前端反模式静态巡检器（自动拦截原生表单泄漏、右下角 `//` 拖拽柄等 12 类问题） |
| [`tests/tools.test.mjs`](tests/tools.test.mjs) | 基于 `node:test` 的自动化单测套件（由 GitHub Actions 持续验证） |

---

## 安装

### 跨 Agent 共享安装（`~/.agents/skills`）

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

## 60 秒快速上手

### 在 Agent 会话中调用

```text
使用 $craft-web-ui 重构当前中控台：清零所有浏览器原生表单控件，100% 接入无头组件原语，
将侧栏静态边框替换为 layoutId 弹簧滑动胶囊，将筛选条与数据表收拢为内聚面板，并在真实浏览器中走查验证。
```

### 直接运行内置 CLI 巡检脚本

```bash
# 1. 侦察项目框架、无头组件库、Tailwind 版本与级联层风险
node scripts/scan_ui_stack.mjs /path/to/your-webapp

# 2. 严格巡检原生控件泄漏、焦点反模式与 AI 卡片套娃（支持接入 CI）
node scripts/audit_ui_hygiene.mjs /path/to/your-webapp --strict
```

---

## 开源协议

[MIT](LICENSE) © Nebutra
