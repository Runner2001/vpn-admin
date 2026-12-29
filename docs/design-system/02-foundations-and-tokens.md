# 02 — Foundations and Tokens

## Color direction

The color system is split into primitive and semantic collections. Runtime values are generated from the machine-generated export `scripts/figma-export.json` into `src/styles/tokens.css`; see `token-sync.md` for the workflow and `token-audit.md` for remaining component palette usage.

### Primitive colors

The Figma collection is named **Primitives — Color**, with one mode: `Value`.

Current primitive values:

| Family | Values |
|---|---|
| Blue | 50 `#EFF6FF`, 100 `#DBEAFE`, 200 `#BFDBFE`, 500 `#3B82F6`, 600 `#2563EB`, 700 `#1D4ED8`, 800 `#1E40AF` |
| Teal | 50 `#E6F6F8`, 100 `#C7EBEF`, 200 `#99DAE2`, 500 `#12AABD`, 600 `#0097A9`, 700 `#007A89`, 800 `#00616D` |
| Gray | 50 `#F9FAFB`, 100 `#F3F4F6`, 200 `#E5E7EB`, 300 `#D1D5DB`, 400 `#9CA3AF`, 600 `#4B5563` |
| Slate | 400 `#94A3B8`, 500 `#64748B`, 600 `#475569`, 800 `#1E293B`, 950 `#020617` |
| Red | 50 `#FEF2F2`, 100 `#FEE2E2`, 200 `#FECACA`, 500 `#EF4444`, 600 `#DC2626`, 700 `#B91C1C` |
| Green | 50 `#F0FDF4`, 100 `#DCFCE7`, 200 `#BBF7D0`, 500 `#22C55E`, 700 `#15803D` |
| Amber | 50 `#FFFBEB`, 100 `#FEF3C7`, 200 `#FDE68A`, 500 `#F59E0B`, 800 `#92400E` |
| Monochrome | white `#FFFFFF`, black `#000000`, black alpha 50% |

### Semantic colors

The Figma collection is named **Semantic — Color**, with one mode: `Light`.

There are 55 semantic variables. Semantic variables alias primitive variables; do not duplicate raw color values in semantic tokens.

Groups:
- `background` — 8
- `text` — 8
- `border` — 4
- `action` — 9
- `focus` — 1
- `status` — 25

Status families:
- success
- warning
- danger
- info
- neutral

Each status family uses these roles:
- `subtle`
- `surface`
- `border`
- `foreground`
- `solid`

Naming:
- Canonical documentation path: `color.text.primary`
- Figma variable path: `color/text/primary`
- CSS custom property: `--color-text-primary`

Primary is **teal `#0097A9`** (primitive `teal/600`), not the earlier provisional blue. The semantic aliases are:

- `color/action/primary/default` → `color/primitive/teal/600` (`#0097A9`)
- `color/action/primary/hover` → `color/primitive/teal/700` (`#007A89`)
- `color/action/primary/foreground` → `color/primitive/white` (`#FFFFFF`)
- `color/action/primary/subtle` → `color/primitive/teal/50` (`#E6F6F8`)
- `color/action/primary/surface` → `color/primitive/teal/100` (`#C7EBEF`)
- `color/action/primary/border` → `color/primitive/teal/200` (`#99DAE2`)
- `color/focus/ring` → `color/primitive/teal/500` (`#12AABD`)
- `color/text/link` → `color/primitive/teal/600` (`#0097A9`)

Blue remains in the primitive palette and for informational status roles (for example `status/info/*` and informational UI treatments); it is no longer the primary action color.

Use Gray for surfaces/backgrounds/borders and Slate for text/inverse roles as defined by the semantic aliases. Prefer `amber` over `yellow`, and `green` over `emerald` in the system naming.

### Effect styles

The `Button/Focus` focus-ring effect style is exported outside the variable collections and emitted as a CSS custom property in `src/styles/tokens.css`:

| Figma style | CSS custom property |
|---|---|
| `Button/Focus` | `--shadow-button-focus` |

The flat 4px-radius Button and IconButton components implement their focus-visible ring with the semantic `--color-background-surface` and `--color-focus-ring` tokens; see `component-inventory.md` for the verified implementation status.

## Dimensions collection

Figma collection: **Dimensions**, one mode: `Value`.

### Spacing

User-selected base scale: **4px**.

| Token | Value |
|---|---:|
| `space/0` | 0 |
| `space/1` | 4 |
| `space/2` | 8 |
| `space/3` | 12 |
| `space/4` | 16 |
| `space/5` | 20 |
| `space/6` | 24 |
| `space/8` | 32 |
| `space/10` | 40 |
| `space/12` | 48 |
| `space/14` | 56 |
| `space/16` | 64 |
| `space/20` | 80 |
| `space/24` | 96 |

### Radius

User-selected range: **2px–8px**, plus fully rounded.

| Token | Value |
|---|---:|
| `radius/none` | 0 |
| `radius/2` | 2 |
| `radius/4` | 4 |
| `radius/6` | 6 |
| `radius/8` | 8 |
| `radius/full` | 9999 |

### Border widths

User-selected range: **0.5px–3px**, in 0.5px increments.

| Token | Value |
|---|---:|
| `border/width/0-5` | 0.5 |
| `border/width/1` | 1 |
| `border/width/1-5` | 1.5 |
| `border/width/2` | 2 |
| `border/width/2-5` | 2.5 |
| `border/width/3` | 3 |

### Token syntax conventions

- Documentation: dot notation, e.g. `color.text.primary`.
- Figma: slash notation, e.g. `color/text/primary`.
- CSS: kebab-case, e.g. `--color-text-primary`.
- In CSS declarations, reference custom properties using `var(--token-name)`.
- Tailwind CSS v3 utilities use a non-breaking `ds-*` namespace generated from the Figma data, for example `bg-ds-background-canvas`, `p-ds-2`, `rounded-ds-4`, and `h-ds-control-button-standard`. Default Tailwind scales are not redefined.
- Breakpoints are an exception: CSS custom properties cannot be substituted directly into standard `@media` query conditions. The four breakpoint variables are emitted as literal media-query values in `src/styles/tokens.meta.js` and the Tailwind `screens` config; do not emit invalid `@media (min-width: var(--...))`.

## Figma validation status

The primitive and semantic color collections were created and checked. Semantic aliases point to primitive variables. The Dimensions collection currently contains 72 variables, including 4px-scale spacing, radius, borders, controls, icons, containers, layout, breakpoints, and grid values.

The current export on 2026-12-29 confirmed 3 local collections and **171 variables** (44 + 55 + 72). `src/styles/tokens.css` contains 167 CSS custom properties for those variables plus one `--shadow-button-focus` property for the effect style; the four breakpoint variables are literal values in `src/styles/tokens.meta.js` and are not emitted as CSS custom properties. The **22 text styles** are exported separately into `src/styles/typography.css` and are not counted as variables.

Do not recreate these collections. Inspect and update existing variables if changes are needed, then refresh the snapshot and run `npm run tokens:sync` as documented in `token-sync.md`.
