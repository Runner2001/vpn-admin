# Task: apply the Figma design system (tokens, teal primary, Button)

Read `AGENTS.md`, the development and design-system skills, and `docs/design-system/`.
Work on a new branch. Do not push, deploy or change `vercel/`.

## Input
`design-tokens/figma-export.json`, exported from Figma. It is the only source of values.
Never type or edit token values by hand. If it is missing, stop and ask.
Expect 168 variables; report any difference.

## 1. Tokens
- Add `npm run tokens:sync` (and `--check`) that generates `src/styles/tokens.css` from the export,
  with a DO NOT EDIT header. Use each variable's `web` name. Keep aliases as `var(...)`.
- Colors are 0–1 RGBA. Dimensions get `px` except grid column counts. Breakpoints stay literal.
- Map into Tailwind v3 `theme.extend` under names that do not override default utilities.
- Import the CSS from `src/index.css`.

## 2. Primary color
Primary is teal #0097A9, through the `action/primary`, `focus/ring` and `text/link` tokens.
Replace blue classes in `src/` only where they mean primary action, link or focus.
Keep informational blue. List anything unclear instead of guessing.

## 3. Button
Create one `Button` in `src/components/` matching Figma `04 — Components`
(`Button/Primary`, `Secondary`, `Tertiary`, `Danger`).
- Props: variant, size (sm, md, lg), loading, plus native attributes; default `type="button"`.
- Heights 32/40/48, padding x 16/16/24, gap 8, radius 8.
- Labels: text styles `English/Button` and `English/Button Large`. Load Roboto.
- Shadows: the `Button/...` effect styles in the export. Tertiary and disabled have none.
- Primary: teal default, darker teal on hover, default color with pressed shadow when pressed.
- Secondary: surface and default border; hover surface-muted; pressed surface-strong.
- Tertiary: transparent, primary text; hover and pressed surface-strong.
- Danger: destructive default; hover destructive hover; pressed default with pressed shadow.
- Disabled: disabled background and text, no border; tertiary stays transparent.
- Focus: 2px `focus/ring`. Loading: 16px spinner, clicks blocked, `aria-busy`.
Use it on one screen (Payments or Customers) as a pilot.

## Done when
`tokens:sync --check`, build, lint and `npm run test:messaging` pass, the pilot screen is checked
in a browser, and `docs/design-system/` (token sync, component inventory, changelog, old blue and
Myanmar font notes) is updated. Report what is still hardcoded.
