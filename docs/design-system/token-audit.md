# Token Migration Audit

Audit date: 2026-12-28  
Scope: frontend source under `src/**/*.{ts,tsx,js,jsx,css}` and `index.html`, compared against the live Figma snapshot (`scripts/figma-tokens.export.json`, snapshot hash `58e7765de954`). Generated `src/styles/tokens.css` and `src/styles/typography.css` are treated as token output, not app hardcoded values.

## Summary

- **Global foundation migrated:** `src/index.css` now uses `--color-background-canvas`, `--color-text-primary`, and `--font-family-ui` instead of `#f9fafb`, `#1e293b`, and Inter.
- **No direct color literals in React/TypeScript frontend files:** no `#hex`, `rgb()`, `hsl()`, or arbitrary color utility values were found in `src/**/*.{ts,tsx}`.
- **Remaining color usage is Tailwind default palette utilities:** 84 unique classes across 865 occurrences.
- **Confirmed token matches:** 49 unique classes, 706 occurrences. These exactly match a Figma primitive or semantic token value but have not been migrated in components yet (broad component migration is outside this task's safe scope).
- **Intentional one-off/contextual colors:** 14 unique classes, 19 occurrences. These have no matching approved token; preserved unchanged and documented here.
- **Unresolved palette values:** 21 unique classes, 140 occurrences. These have no exact Figma token match; do not silently remap them to a nearest token.
- **Legacy `src/App.css`:** unused and unresolved; preserved untouched.

## Method

All color-bearing Tailwind utility classes matching Tailwind's default palette (including `white`, `black`, slash opacity, and color utilities such as `bg-`, `text-`, `border-`, `ring-`, `outline-`, `fill-`, `stroke-`, and `divide-`) were extracted from `src/**/*.{ts,tsx,js,jsx}`. Each class's computed Tailwind v3 default color was compared exactly against the 37 live primitive colors and the semantic alias roles in the Figma export. Counts are occurrences of the full utility class string in source; a class can appear in more than one file.

## Global CSS migration

| Location | Before | After |
|---|---|---|
| `src/index.css` body background | `#f9fafb` | `var(--color-background-canvas)` → `var(--color-primitive-gray-50)` (`#F9FAFB`) |
| `src/index.css` body text | `#1e293b` | `var(--color-text-primary)` → `var(--color-primitive-slate-800)` (`#1E293B`) |
| `src/index.css` font family | `Inter, Arial, sans-serif` | `var(--font-family-ui)` → `var(--font-family-english), var(--font-family-myanmar), Arial, sans-serif` |
| `src/index.css` imports | none | Generated `src/styles/tokens.css` and `src/styles/typography.css` |

`index.html` loads Roboto and Noto Sans Myanmar from Google Fonts using the confirmed URL. No hardcoded color values remain in `src/index.css` or `index.html`.

## A. Confirmed design-token matches

These 49 utility classes map exactly to an exported Figma primitive; many also correspond to a semantic role through an alias. They are not migrated in component files yet, to avoid changing behavior broadly. Migration should prefer the semantic token where the UI role matches, not merely the primitive color.

Note: `bg-black/50` is Tailwind's `rgb(0 0 0 / 0.5)`, exactly equal to `--color-primitive-black-alpha-50` and semantic `--color-background-overlay` (`rgba(0, 0, 0, 0.5)`).

| Tailwind class | Uses | Exact value | Matching Figma CSS token |
|---|---:|---|---|
| `bg-white` | 67 | `#FFFFFF` | `--color-primitive-white` |
| `text-white` | 40 | `#FFFFFF` | `--color-primitive-white` |
| `bg-black/50` | 11 | `#000000` at 50% alpha | `--color-primitive-black-alpha-50` / semantic `--color-background-overlay` |
| `bg-amber-100` | 4 | `#FEF3C7` | `--color-primitive-amber-100` |
| `bg-amber-50` | 9 | `#FFFBEB` | `--color-primitive-amber-50` |
| `bg-amber-500` | 3 | `#F59E0B` | `--color-primitive-amber-500` |
| `text-amber-800` | 9 | `#92400E` | `--color-primitive-amber-800` |
| `border-amber-200` | 7 | `#FDE68A` | `--color-primitive-amber-200` |
| `bg-blue-100` | 2 | `#DBEAFE` | `--color-primitive-blue-100` |
| `bg-blue-50` | 11 | `#EFF6FF` | `--color-primitive-blue-50` |
| `bg-blue-500` | 3 | `#3B82F6` | `--color-primitive-blue-500` |
| `bg-blue-600` | 32 | `#2563EB` | `--color-primitive-blue-600` (provisional primary action) |
| `bg-blue-700` | 11 | `#1D4ED8` | `--color-primitive-blue-700` |
| `border-blue-200` | 3 | `#BFDBFE` | `--color-primitive-blue-200` |
| `border-blue-500` | 1 | `#3B82F6` | `--color-primitive-blue-500` |
| `border-blue-600` | 1 | `#2563EB` | `--color-primitive-blue-600` |
| `ring-blue-500` | 64 | `#3B82F6` | `--color-primitive-blue-500` / semantic `--color-focus-ring` |
| `text-blue-500` | 1 | `#3B82F6` | `--color-primitive-blue-500` |
| `text-blue-600` | 25 | `#2563EB` | `--color-primitive-blue-600` |
| `text-blue-700` | 1 | `#1D4ED8` | `--color-primitive-blue-700` |
| `text-blue-800` | 4 | `#1E40AF` | `--color-primitive-blue-800` |
| `bg-gray-100` | 22 | `#F3F4F6` | `--color-primitive-gray-100` |
| `bg-gray-200` | 4 | `#E5E7EB` | `--color-primitive-gray-200` |
| `bg-gray-400` | 1 | `#9CA3AF` | `--color-primitive-gray-400` |
| `bg-gray-50` | 39 | `#F9FAFB` | `--color-primitive-gray-50` |
| `border-gray-100` | 9 | `#F3F4F6` | `--color-primitive-gray-100` |
| `border-gray-200` | 1 | `#E5E7EB` | `--color-primitive-gray-200` |
| `border-gray-300` | 1 | `#D1D5DB` | `--color-primitive-gray-300` |
| `text-gray-400` | 15 | `#9CA3AF` | `--color-primitive-gray-400` |
| `text-gray-600` | 7 | `#4B5563` | `--color-primitive-gray-600` |
| `bg-green-100` | 9 | `#DCFCE7` | `--color-primitive-green-100` |
| `bg-green-50` | 2 | `#F0FDF4` | `--color-primitive-green-50` |
| `bg-green-500` | 2 | `#22C55E` | `--color-primitive-green-500` |
| `border-green-200` | 1 | `#BBF7D0` | `--color-primitive-green-200` |
| `text-green-700` | 10 | `#15803D` | `--color-primitive-green-700` |
| `bg-red-100` | 8 | `#FEE2E2` | `--color-primitive-red-100` |
| `bg-red-50` | 9 | `#FEF2F2` | `--color-primitive-red-50` |
| `bg-red-500` | 4 | `#EF4444` | `--color-primitive-red-500` |
| `border-red-200` | 4 | `#FECACA` | `--color-primitive-red-200` |
| `text-red-600` | 15 | `#DC2626` | `--color-primitive-red-600` |
| `text-red-700` | 11 | `#B91C1C` | `--color-primitive-red-700` |
| `bg-slate-800` | 6 | `#1E293B` | `--color-primitive-slate-800` |
| `bg-slate-950` | 4 | `#020617` | `--color-primitive-slate-950` |
| `border-slate-800` | 2 | `#1E293B` | `--color-primitive-slate-800` |
| `text-slate-400` | 54 | `#94A3B8` | `--color-primitive-slate-400` |
| `text-slate-500` | 59 | `#64748B` | `--color-primitive-slate-500` |
| `text-slate-600` | 58 | `#475569` | `--color-primitive-slate-600` |
| `text-slate-800` | 39 | `#1E293B` | `--color-primitive-slate-800` |
| `text-black` | 1 | `#000000` | `--color-primitive-black` |

## B. Intentional one-off / contextual colors

These values have no matching approved Figma token. They are preserved to avoid visual or behavior changes and are listed here so they are not mistaken for connected tokens. If any should become standard, approve a token in Figma first, then refresh the sync and migrate the usage.

| Tailwind class | Uses | Value | Context / reason preserved |
|---|---:|---|---|
| `bg-black/40` | 2 | `#000000` at 40% | Mobile sidebar and messaging drawer backdrops; a lighter scrim than the 50% overlay token |
| `bg-amber-50/60` | 1 | `#FFFBEB` at 60% | Duplicate-FAQ highlight; one-off translucent warning surface |
| `bg-blue-500/40` | 1 | `#3B82F6` at 40% | Attachment chip inside outgoing blue chat bubbles |
| `ring-blue-500/20` | 1 | `#3B82F6` at 20% | Chat composer focus ring; partial-alpha variant of the focus color |
| `bg-sky-500` | 2 | `#0EA5E9` | Telegram provider/channel identity accent |
| `bg-sky-100` | 2 | `#E0F2FE` | Telegram Business badge background |
| `bg-sky-50` | 1 | `#F0F9FF` | Telegram Business connection banner background |
| `text-sky-700` | 2 | `#0369A1` | Telegram Business badge text |
| `text-sky-800` | 1 | `#075985` | Telegram Business connection banner text |
| `bg-indigo-600` | 1 | `#4F46E5` | Messenger provider avatar identity accent |
| `bg-purple-100` | 2 | `#F3E8FF` | Confirmed-revenue KPI icon background and AI-draft badge background |
| `bg-purple-600` | 1 | `#9333EA` | Revenue-by-plan chart bar fill |
| `text-purple-600` | 1 | `#9333EA` | Confirmed-revenue KPI icon color |
| `text-purple-700` | 1 | `#7E22CE` | AI-draft badge text |

## C. Unresolved values (no exact token match)

These legacy Tailwind default palette utilities do not match any exported Figma primitive or semantic token. They were not remapped to near neighbors. Treat them as unresolved migration work requiring a design decision rather than as connected tokens.

| Tailwind class | Uses | Tailwind value | Why unresolved |
|---|---:|---|---|
| `text-gray-500` | 47 | `#6B7280` | Gray 500 is not in Figma; nearest available text roles are different values |
| `text-slate-700` | 41 | `#334155` | Slate 700 is not in Figma |
| `text-slate-900` | 2 | `#0F172A` | Slate 900 is not in Figma |
| `text-slate-300` | 1 | `#CBD5E1` | Slate 300 is not in Figma |
| `bg-slate-900` | 1 | `#0F172A` | Slate 900 is not in Figma |
| `bg-slate-100` | 3 | `#F1F5F9` | Slate 100 is not in Figma |
| `bg-slate-50` | 5 | `#F8FAFC` | Slate 50 is not in Figma |
| `border-slate-200` | 6 | `#E2E8F0` | Slate 200 is not in Figma |
| `text-amber-600` | 5 | `#D97706` | Amber 600 is not in Figma |
| `text-amber-700` | 5 | `#B45309` | Amber 700 is not in Figma |
| `text-amber-900` | 3 | `#78350F` | Amber 900 is not in Figma |
| `bg-amber-600` | 1 | `#D97706` | Amber 600 is not in Figma |
| `bg-amber-700` | 1 | `#B45309` | Amber 700 is not in Figma |
| `border-amber-300` | 1 | `#FCD34D` | Amber 300 is not in Figma |
| `bg-yellow-100` | 4 | `#FEF9C3` | Yellow family is not in Figma; warning uses amber tokens |
| `text-yellow-700` | 4 | `#A16207` | Yellow family is not in Figma |
| `text-green-600` | 4 | `#16A34A` | Green 600 is not in Figma |
| `bg-emerald-50` | 1 | `#ECFDF5` | Emerald family is not in Figma; success uses green tokens |
| `text-emerald-700` | 1 | `#047857` | Emerald family is not in Figma |
| `text-red-800` | 3 | `#991B1B` | Red 800 is not in Figma |
| `text-blue-900` | 1 | `#1E3A8A` | Blue 900 is not in Figma |

## Legacy `src/App.css`

`src/App.css` is not imported by `src/main.tsx`, `src/App.tsx`, `src/index.css`, or `index.html`. It contains no direct color literals, but it references undefined legacy custom properties that have no verified Figma semantic mapping:

- `--accent`, `--accent-bg`, `--accent-border`
- `--border`
- `--text-h`
- `--social-bg`
- `--shadow`

It was preserved untouched. Because the file is unused and its token intent is ambiguous, not even its `--border` reference was guessed to be `--color-border-default`; resolving or deleting it needs a separate decision.

## Follow-up migration guidance

- Before touching component classes, run `npm run tokens:check` and consult `token-sync.md`.
- Migrate confirmed matches in small component-scoped changes, preferring semantic utilities (`bg-ds-background-surface`, `text-ds-text-secondary`, etc.) over primitive palette names where the UI role matches, and verify visually.
- Resolve category C values only with design approval: either update the existing UI to a token-backed value or add approved Figma tokens, refresh the export, run `npm run tokens:sync`, and then migrate.
- Category B colors need explicit token decisions if they should be standardized; do not invent tokens in code.
- Typography migration is also incremental: generated typography variables/utilities exist, but component text classes have not been broadly replaced in this task.
