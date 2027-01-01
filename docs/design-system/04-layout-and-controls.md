# 04 — Layout and Controls

## Reference principles

The dashboard is a web application, so use CSS pixels for implementation. Material Design 3 and Apple Human Interface Guidelines are reference systems for responsive adaptation, control usability, and icon consistency. Do not describe CSS px as literally equivalent to Android dp or Apple pt.

Reference principles:
- Adapt layouts to available width; do not merely shrink desktop layouts.
- Use responsive reflow and appropriate changes in navigation/content presentation.
- Keep hit areas usable, especially for touch.
- Keep icon sizing, stroke weight, and visual detail consistent.
- Treat the values below as this project's chosen system values, informed by platform guidance.

## Responsive breakpoints

| Layout class | Width |
|---|---:|
| Compact | below 600px |
| Medium | 600px and above |
| Expanded | 840px and above |
| Large | 1200px and above |
| Extra-large | 1600px and above |

Figma breakpoint variables:
- `layout/breakpoint/medium-min = 600`
- `layout/breakpoint/expanded-min = 840`
- `layout/breakpoint/large-min = 1200`
- `layout/breakpoint/xlarge-min = 1600`

Breakpoint values have raw CSS code syntax because CSS variables cannot be used directly in ordinary `@media` query conditions.

Application shell breakpoints: the header switches from the phone layout to the tablet layout below 768px (phone: search icon opens a full-width field and language moves into the account menu), keeps the 280px search from 768px to 1199px, and uses the centered desktop search plus persistent sidebar from 1200px upward. The drawer is used below 1200px. These modes use literal media-query classes because matching breakpoint tokens do not exist yet.

## Grid

| Layout class | Columns | Margin | Gutter |
|---|---:|---:|---:|
| Compact | 4 | 16px | 16px |
| Medium | 8 | 24px | 24px |
| Expanded | 12 | 24px | 24px |
| Large | 12 | 32px | 24px |
| Extra-large | 12 | 40px | 24px |

These are project-specific grid decisions informed by responsive-layout principles, not a claim that the platform guidelines prescribe these exact values.

## Control dimensions

| Control | Compact | Standard | Comfortable |
|---|---:|---:|---:|
| Button height | 32px | 40px | 48px |
| Input height | 32px | 40px | 48px |
| Icon button box | 32px | 40px | 48px |

Hit targets:
- Pointer target: 44px.
- Touch target: 48px.

The visible control may be smaller than its hit region. Ensure the interactive target remains large enough, especially on touch layouts.

## Icon sizes

| Token | Value |
|---|---:|
| `size/icon/xs` | 16px |
| `size/icon/sm` | 20px |
| `size/icon/md` | 24px |
| `size/icon/lg` | 32px |
| `size/icon/xl` | 40px |
| `size/icon/2xl` | 48px |

Use 20px and 24px as common dashboard icon sizes; choose based on density and visual hierarchy. Design-system `Button` and `IconButton` icons use the 16px `size/icon/xs` value. Use consistent icon stroke weight and avoid mixing unrelated icon styles.

## Container sizes already captured

| Token | Value |
|---|---:|
| Content max width | 1600px |
| Expanded sidebar | 256px |
| Modal small | 448px |
| Modal medium | 512px |
| Modal large | 672px |
| Modal extra-large | 768px |
| Search minimum | 360px |
| Search maximum | 720px |

Current app dimensions captured for reference:
- Existing content root max width: 1600px.
- Current application sidebar: 240px expanded, 64px collapsed; 280px drawer below 1200px.
- Current header: 64px full width, 12px vertical padding, 16px side padding below 1200px and 24px at 1200px+.
- Existing secondary chat/sidebar panel: 256px.
- Existing header shell token: 80px (retained for reference only; the current app header uses `size/layout/app-bar/standard` 64px).

The 64px full-width header and grouped sidebar were approved and implemented in the 2027-01-01 header/navigation change. Keep the header gradient end `#008494` in the single commented `HEADER_GRADIENT` constant until a generated token exists; the leaf decoration is omitted until its asset is provided.

## Existing app audit notes

`Button` is implemented as `src/components/ui/Button.tsx` (4px gap, 4px radius, optional 16px leading/trailing icons) with a responsive default size: below 1200px uses `md` (40px, 16px/16px or 12px right, Button text), and 1200px and above uses `sm` (32px, 12px/12px or 8px right, Button text). Explicit `sm`, `md`, and `lg` remain fixed-size overrides. Enabled, non-loading pressed buttons show the same `--color-background-surface` + `--color-focus-ring` ring as focus-visible while keeping the variant pressed background. It is used across auth, page actions, and modals; see `component-inventory.md` for verified status and known gaps.

`IconButton` is implemented as `src/components/ui/IconButton.tsx` and shares `Button` variants and state styles via `src/components/ui/buttonStyles.ts`. It requires an `icon` and an `aria-label`, renders the icon (and a trailing `chevron-down` when `dropdown` is set) at 16px with a 4px (`gap-1`) gap in an `aria-hidden` wrapper, and forwards native button attributes with default `type="button"`. Non-dropdown buttons are exact squares: `sm` 32px (`px-2`), `md` 40px (`px-3`), `lg` 48px (`px-4`). With `dropdown`, height matches the size and padding is `sm` `pl-2 pr-1`, `md` `pl-3 pr-2`, `lg` `pl-4 pr-3`. The default responsive size maps to `md` below 1200px and `sm` at 1200px and above; `lg` remains an explicit fixed-size option. `loading` replaces the main icon with a 16px spinner, keeps any dropdown chevron, sets `aria-busy`, and disables clicks. Enabled non-loading pressed and focus-visible states share the `--color-background-surface` + `--color-focus-ring` ring with `Button`. It is used for icon-only actions in UI, layout, modals, messaging, and pages; text-bearing actions remain `Button` or native buttons.

`Field`, `Input`, `Select`, and `Textarea` implement the GitLab-inspired native form controls shown by Figma nodes `128:357`, `128:484`, and `128:575`. `Field` owns the 8px label/control gap and optional help/error text. Native input, select, and textarea props and refs are forwarded. Controls use a 4px radius, 1px border, 12px horizontal padding (`lg` 16px); `Select` gives `::picker-icon` an 8px right margin using the generated `space/2` token. Controls use semantic strong borders, text-secondary hover borders, the shared focus ring, destructive error borders/messages, and disabled surface/text tokens. Default responsive fields are 40px/16px below 1200px and 32px/14px from 1200px upward; `lg` is 48px/16px only when explicitly set. Textarea minimum heights are `sm` 80px, `md` 96px, and `lg` 112px (responsive 96px below 1200px and 80px at/above 1200px). Labels link to native fields with `htmlFor`; error fields set `aria-invalid` and `aria-describedby`.

The current app still has repeated inline Tailwind styles and inconsistent control patterns. Remaining shared components and accessibility improvements include:
- Form field, input, select, textarea
- Dialog/modal shell with keyboard and focus handling
- Card
- Tabs
- Empty state
- Toast/notification
- Skeleton/loading state

This is a future implementation backlog, not authorization to redesign all screens immediately.
