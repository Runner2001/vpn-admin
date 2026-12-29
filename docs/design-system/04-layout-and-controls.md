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
| Input height | 40px | 48px | 56px |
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

Use 20px and 24px as common dashboard icon sizes; choose based on density and visual hierarchy. Use consistent icon stroke weight and avoid mixing unrelated icon styles.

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
- Existing sidebar: 256px.
- Existing header shell: 80px.
- Material-inspired standard app-bar reference: 64px.

Do not silently replace the current 80px header with 64px. The 64px value is a reference token; the current app header remains 80px until a deliberate design decision is made.

## Existing app audit notes

`Button` is now implemented as `src/components/ui/Button.tsx` (32/40/48px heights, 16/16/24px horizontal padding, 8px gap, 4px radius) and is used across auth, page actions, and modals; see `component-inventory.md` for verified status and known gaps.

The current app still has repeated inline Tailwind styles and inconsistent control patterns. Remaining shared components and accessibility improvements include:
- Form field, input, select, textarea
- Dialog/modal shell with keyboard and focus handling
- Card
- Tabs
- Empty state
- Toast/notification
- Skeleton/loading state

This is a future implementation backlog, not authorization to redesign all screens immediately.
