# Cross-Stack Unicorn UI Recipes (Vue/Nuxt & React/Next.js)

Idiomatic patterns for wiring public headless component ecosystems with Tailwind CSS v4, 3-tier tokens, cohesive panels, and shared-layout micro-motion.

---

## 1. Precision Tokens & Tailwind CSS v4 Foundation

```css
/* main.css (Tailwind CSS v4) */
@import "tailwindcss";
/* Add `@import "@nuxt/ui";` when using Nuxt UI v4 */
@variant dark (&:where(.dark, .dark *));

@theme static {
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Noto Sans SC", "PingFang SC", sans-serif;
  --font-heading: "Outfit", "Inter", -apple-system, BlinkMacSystemFont, "Noto Sans SC", sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono", ui-monospace, Menlo, monospace;
  --ease-precision: cubic-bezier(0.23, 1, 0.32, 1);
}

:root {
  color-scheme: light;
  --radius-xs: 4px;  /* kbd, micro-badges */
  --radius-sm: 6px;  /* buttons, inputs, selects, nav pills */
  --radius-md: 8px;  /* cohesive data panels, tables */
  --radius-lg: 12px; /* modals, command palette, recessed workspace sheet */
}

.dark {
  color-scheme: dark;
}

@layer base {
  html {
    -webkit-tap-highlight-color: transparent;
  }

  /* Tailwind v4 Preflight defaults button cursor to default; restore pointer + touch-action */
  button:not(:disabled),
  [role="button"]:not([aria-disabled="true"]) {
    cursor: pointer;
    touch-action: manipulation;
  }

  /* Strip residual browser sub-control chrome inside wrapped inputs & textareas */
  textarea {
    resize: none;
  }
  textarea::-webkit-resizer {
    display: none;
  }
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
  input[type="search"]::-webkit-search-cancel-button,
  input[type="search"]::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
  }
  input:-webkit-autofill,
  textarea:-webkit-autofill {
    -webkit-text-fill-color: inherit;
    transition: background-color 99999s ease-out 0s;
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* SSR-safe transform-only page glide — NEVER put opacity: 0 on SSR page roots */
@keyframes view-glide {
  from { transform: translateY(3px); }
  to { transform: translateY(0); }
}
.view-enter {
  animation: view-glide 150ms var(--ease-precision);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 2. Recessed Workspace Shell + Shared-Layout `layoutId` Spring Pill

### Stack A — Vue 3 / Nuxt 4 + `@nuxt/ui` v4 (`reka-ui`) + `motion-v`

```vue
<script setup lang="ts">
import { Motion } from "motion-v"

const activeKey = ref("releases")
const paletteOpen = ref(false)

const navItems = [
  { key: "catalog", label: "Content Catalog", icon: "i-lucide-layers", badge: 0 },
  { key: "policies", label: "Pricing & Access", icon: "i-lucide-shield-check", badge: 1 },
  { key: "releases", label: "Release Pipeline", icon: "i-lucide-rocket", badge: 3 },
]
</script>

<template>
  <UApp :toaster="{ position: 'bottom-right' }">
    <div class="min-h-dvh flex bg-zinc-100/80 dark:bg-[#08080a] text-default">
      <!-- Calm 224px Left Rail -->
      <aside class="hidden md:flex w-[224px] shrink-0 flex-col sticky top-0 h-dvh px-3 py-3 select-none">
        <div class="flex items-center gap-2.5 px-2 h-9">
          <span class="size-2.5 rounded-[3px] bg-primary shadow-[0_0_10px_rgba(0,220,130,0.4)]" />
          <span class="font-semibold text-sm text-highlighted tracking-tight">Operations</span>
        </div>

        <!-- Left-Rail Command Launcher -->
        <UButton
          color="neutral"
          variant="subtle"
          size="xs"
          icon="i-lucide-search"
          class="mt-2 w-full justify-between text-muted hover:text-highlighted"
          aria-label="Open command palette"
          @click="paletteOpen = true"
        >
          <span class="truncate text-xs">Search or run command…</span>
          <span class="inline-flex gap-0.5"><UKbd value="meta" size="sm" /><UKbd value="K" size="sm" /></span>
        </UButton>

        <!-- Shared-Layout Spring Gliding Pill (Zero Static Left Border) -->
        <nav class="mt-5 flex-1 space-y-0.5" aria-label="Primary modules">
          <button
            v-for="item in navItems"
            :key="item.key"
            type="button"
            class="relative w-full flex items-center gap-2.5 px-2.5 h-8 rounded-md text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
            :class="activeKey === item.key ? 'text-highlighted' : 'text-muted hover:text-highlighted'"
            @click="activeKey = item.key"
          >
            <Motion
              v-if="activeKey === item.key"
              layout-id="sidebar-active-pill"
              :transition="{ type: 'spring', stiffness: 520, damping: 38 }"
              class="absolute inset-0 rounded-md bg-default dark:bg-elevated ring-1 ring-default shadow-2xs pointer-events-none"
            />
            <UIcon :name="item.icon" class="relative z-10 size-4" :class="activeKey === item.key ? 'text-primary' : ''" />
            <span class="relative z-10 truncate">{{ item.label }}</span>
            <UBadge v-if="item.badge > 0" color="warning" variant="subtle" size="xs" class="relative z-10 ml-auto font-mono tabular-nums">
              {{ item.badge }}
            </UBadge>
          </button>
        </nav>
      </aside>

      <!-- Recessed Main Workspace Sheet -->
      <div class="flex-1 min-w-0 flex flex-col md:my-2 md:mr-2 md:rounded-xl bg-default ring-1 ring-default shadow-sm overflow-hidden">
        <main class="flex-1 min-w-0">
          <div class="max-w-[1320px] w-full mx-auto px-4 sm:px-7 py-5 pb-10 space-y-4">
            <slot />
          </div>
        </main>
      </div>

      <UDashboardSearch v-model:open="paletteOpen" placeholder="Switch scope, jump to module, or run action…" />
    </div>
  </UApp>
</template>
```

### Stack B — React 19 / Next.js 15+ + `shadcn/ui` (`Radix` / `Base UI`) + `motion/react`

```tsx
"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { Layers, Rocket, Search, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CommandDialog, CommandInput, CommandList } from "@/components/ui/command"

const NAV_ITEMS = [
  { key: "catalog", label: "Content Catalog", icon: Layers, badge: 0 },
  { key: "policies", label: "Pricing & Access", icon: ShieldCheck, badge: 1 },
  { key: "releases", label: "Release Pipeline", icon: Rocket, badge: 3 },
]

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const [activeKey, setActiveKey] = useState("releases")
  const [paletteOpen, setPaletteOpen] = useState(false)

  return (
    <div className="min-h-dvh flex bg-zinc-100/80 dark:bg-[#08080a] text-foreground">
      <aside className="hidden md:flex w-[224px] shrink-0 flex-col sticky top-0 h-dvh px-3 py-3 select-none">
        <div className="flex items-center gap-2.5 px-2 h-9">
          <span className="size-2.5 rounded-[3px] bg-primary shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
          <span className="font-semibold text-sm tracking-tight">Operations</span>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="mt-2 w-full justify-between text-muted-foreground hover:text-foreground h-8 px-2.5"
          onClick={() => setPaletteOpen(true)}
        >
          <span className="inline-flex items-center gap-2 text-xs truncate">
            <Search className="size-3.5" />
            Search or run…
          </span>
          <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-muted">⌘K</kbd>
        </Button>

        <nav className="mt-5 flex-1 space-y-0.5" aria-label="Primary modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeKey === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveKey(item.key)}
                className={`relative w-full flex items-center gap-2.5 px-2.5 h-8 rounded-md text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer ${
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    className="absolute inset-0 rounded-md bg-background dark:bg-zinc-900 ring-1 ring-border shadow-2xs pointer-events-none"
                  />
                )}
                <Icon className={`relative z-10 size-4 ${isActive ? "text-primary" : ""}`} />
                <span className="relative z-10 truncate">{item.label}</span>
                {item.badge > 0 && (
                  <Badge variant="secondary" className="relative z-10 ml-auto font-mono tabular-nums text-[11px]">
                    {item.badge}
                  </Badge>
                )}
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col md:my-2 md:mr-2 md:rounded-xl bg-background ring-1 ring-border shadow-sm overflow-hidden">
        <main className="flex-1 min-w-0">
          <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-7 py-5 pb-10 space-y-4">
            {children}
          </div>
        </main>
      </div>

      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <CommandInput placeholder="Switch scope, jump to module, or run action…" />
        <CommandList />
      </CommandDialog>
    </div>
  )
}
```

---

## 3. Cohesive Data Panel (`Two-Row Header + Unified FilterBar + DataGrid + Inline Expand`)

Keep filters attached to the top edge of the panel they control, and keep routine edits inline:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Page Title     [SubTab 1] [SubTab 2]          [Outline] [+ Primary CTA] │ <- Row 1
│ 142 Total   128 Active   14 Pending (tabular-nums, never hidden)        │ <- Row 2
├─────────────────────────────────────────────────────────────────────────┤
│ ┌─ Cohesive Panel (rounded-lg border border-default overflow-hidden) ─┐ │
│ │ [All 142 | Active 128 | Pending 14]  [Category ▾]  [🔍 Search…]     │ │ <- #bar
│ ├─────────────────────────────────────────────────────────────────────┤ │
│ │ □ ▸ #1  Item Name            Category     12,480   [⏱ Pending] Edit │ │
│ │   ┌─ Inline #expanded Editor (bg-muted/40 border rounded-md) ─────┐ │ │
│ │   │ [Name Input]   [Category Select ▾]   [Active Switch]   [Save] │ │ │
│ │   └───────────────────────────────────────────────────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Global Variant Physics (`Tailwind Variants` / `CVA`)

Define tactile feedback, explicit property transitions (**never `transition-all`**), `whitespace-nowrap`, and `resize-none` once in global config:

- **Nuxt UI v4 (`app/app.config.ts`)**:
  ```ts
  export default defineAppConfig({
    ui: {
      colors: { primary: "emerald", neutral: "zinc" },
      button: {
        slots: {
          base: "shrink-0 whitespace-nowrap font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98]",
        },
      },
      input: {
        slots: {
          base: "text-base md:text-sm transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        },
      },
      textarea: {
        slots: {
          base: "resize-none field-sizing-content text-base md:text-sm transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        },
      },
      select: {
        slots: {
          content: "origin-(--reka-select-content-transform-origin) rounded-lg bg-clip-padding shadow-xl ring-1 ring-default/80",
        },
      },
      modal: {
        slots: {
          content: "rounded-xl bg-clip-padding shadow-2xl ring-1 ring-default/80 overscroll-contain",
        },
      },
      table: {
        slots: {
          th: "py-2.5 px-4 text-xs font-medium text-muted tracking-wide whitespace-nowrap",
          td: "py-2.5 px-4 text-[13px] text-default",
          tr: "transition-colors duration-100 data-[expanded=true]:bg-elevated/40 hover:bg-elevated/40",
        },
      },
    },
  })
  ```

- **shadcn/ui (`components/ui/button.tsx` & `components/ui/textarea.tsx`)**:
  ```tsx
  // components/ui/button.tsx — shrink-0 + whitespace-nowrap + explicit transitions (zero transition-all)
  const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-[13px] font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 disabled:pointer-events-none disabled:opacity-50"
  )

  // components/ui/textarea.tsx — resize-none + field-sizing-content + 16px mobile zoom guard + aria-invalid
  function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
    return (
      <textarea
        data-slot="textarea"
        className={cn(
          "flex field-sizing-content min-h-20 max-h-60 w-full resize-none overflow-y-auto rounded-md border border-input bg-transparent bg-clip-padding px-3 py-2 text-base shadow-xs outline-none transition-colors md:text-sm dark:bg-input/30",
          "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    )
  }
  ```

---

## 5. Concentric Border Radius & Dark-Mode Hairline Physics

Avoid pinched corners (`rounded-xl` inside `rounded-xl p-3`) and murky translucent borders by pairing concentric radius math with `background-clip: padding-box`:

```css
.surface-card {
  --card-radius: 12px;
  --card-pad: 6px;
  --inner-radius: max(0px, calc(var(--card-radius) - var(--card-pad)));

  padding: var(--card-pad);
  border-radius: var(--card-radius);
  background-clip: padding-box;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.dark .surface-card {
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.surface-card__item {
  border-radius: var(--inner-radius);
}
```

---

## 6. Width-Stable Loading Button (Zero Sibling Layout Jump)

Keep the label in layout (`opacity-0`) while overlaying the centered spinner so button width never jumps between `"保存修改"` and loading state:

```tsx
<Button type="submit" disabled={isPending} className="relative">
  <span className={isPending ? "opacity-0" : "opacity-100"}>Save Changes</span>
  {isPending && (
    <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <Loader2 className="size-4 animate-spin" />
    </span>
  )}
</Button>
```
