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

- ❌ **视觉模仿与 16 类浏览器原生残留**：手写 CSS 包裹 `<select>` / `<input type="checkbox">` 导致点开弹出系统白底菜单；或即便用了 `<UTextarea>` / `<Textarea>` 与 `type="number"`，仍暴露右下角 `//` 斜向拖拽柄切穿圆角、悬浮灰色微调箭头、滚轮误改数值、WebKit 搜索框蓝色 `×`、`title="..."` 90 年代黄底系统提示框及 `autofill` 浅蓝底闪烁。
- ❌ **焦点缺失、伪按钮与静态侧边框**：鼠标点击残留 `:focus` 方框、裸写 `outline-none` 抹掉键盘焦点环、`<div onClick>` 破坏键盘 `Tab` 可达性、Tailwind v4 `<button>` 丢失 `cursor: pointer`，或用生硬 `inset 2px` 左边框替代 `layoutId` 弹簧胶囊。
- ❌ **动效抖动与 SSR 水合空白陷阱**：滥用 `transition-all` 引发宽高/内边距布局抖动、下拉浮层从中心缩放而非锚定触发器 `transform-origin`，或在 SSR 页面根节点套 `:initial="{ opacity: 0 }"` 导致首屏水合前整页空白。
- ❌ **光学几何、中文排版与级联层崩坏**：内外等圆角（`rounded-xl` 套 `rounded-xl p-3`）导致边角挤压而非同心圆角公式（`R_inner = R_outer - Padding`）、Flex 子项漏写 `min-w-0` 把中文按钮挤成竖排（`新\n建`）、中文误加 `italic` 伪斜体切变、未分层 CSS 压过 Tailwind v4 `@layer utilities`（`md:hidden` 失效），或多主题复制视图树导致结构漂移。

`craft-web-ui` 将上述全维度实战准则沉淀为 **7 道闭环执行门禁**、5 份渐进式参考手册与 **22 条规则的零依赖静态/DOM 巡检工具**。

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
| [`references/browser-native-hygiene.md`](references/browser-native-hygiene.md) | 16 类浏览器原生控件与伪元素清零手册 + 标准 `@layer base` 重置代码 |
| [`references/do-and-donot-matrix.md`](references/do-and-donot-matrix.md) | 覆盖 8 大维度、45+ 条规则的 Do / Do Not 全景对照矩阵 |
| [`references/cognitive-traps-field-notes.md`](references/cognitive-traps-field-notes.md) | 12 个导致 AI 前端“半成品感”的高频认知陷阱与根治方案 |
| [`references/stack-recipes.md`](references/stack-recipes.md) | Nuxt 4 (`@nuxt/ui` v4) 与 Next.js (`shadcn/ui` + `motion/react`) 工作台、同心圆角发丝边框与全局变体配方 |
| [`references/qa-acceptance-checklist.md`](references/qa-acceptance-checklist.md) | 10 项真机 DOM `page.evaluate()` 实时断言脚本与多视口/双主题验收清单 |
| [`scripts/scan_ui_stack.mjs`](scripts/scan_ui_stack.mjs) | 零依赖技术栈、无头组件库、Tailwind v4 与 CSS 冲突前置扫描脚本 |
| [`scripts/audit_ui_hygiene.mjs`](scripts/audit_ui_hygiene.mjs) | 22 条规则零依赖前端静态巡检器（覆盖原生残留、焦点、动效、中文排版与级联层陷阱） |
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
