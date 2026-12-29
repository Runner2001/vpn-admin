# Handoff — 2026-12-28 Documentation Reconciliation (after PR #4)

## Scope

Docs-only reconciliation of agent instructions and project documentation after PR #4 (`434a33e`), against the current `scripts/figma-export.json`, generated token metadata, and `src/components/ui/Button.tsx`. No source code or generated files were edited. Dated historical files `docs/design-system/token-audit.md` and `docs/work-summary-2026-12-19-to-2026-12-28.md` were left unchanged.

## What changed

- Added the agent workflow (ChatGPT / Claude / Antigravity / OpenCode roles, single-editor rule, Figma-before-code, handoff note requirement) to `AGENTS.md`.
- Updated the design-system skill and `figma-structure.md` reference to the seven Figma pages `00`–`06`, with the changelog at `docs/design-system/changelog.md`.
- Updated design-system and architecture docs for teal primary `#0097A9`, 168 variables (44 Primitives — Color + 55 Semantic — Color + 69 Dimensions), 20 text styles (11 English incl. Button/Button Large + 9 Myanmar), 4 `Button/*` effect styles, and the current export input `scripts/figma-export.json`.
- Updated `component-inventory.md` with Button's verified code status, usage, and known gaps.
- Updated `changelog.md` with the teal primary and GitLab-inspired flat Button entries.
- Deleted `docs/design-system/antigravity-task.md`.
- Updated `scripts/figma-export-plugin/README.md` to point to `scripts/figma-export.json`.

## Checks run

- `npm run tokens:check` — passed: 3 collections (44 + 55 + 69), 168 variables (164 CSS custom properties + 4 literal breakpoints), 20 text styles, snapshot hash `a92bd16e3a90`.
- `git diff --check` — passed (no whitespace errors).

## Conflicts found (reported, not silently resolved in code)

1. **Text style count:** the requested update mentioned 22 text styles, but `scripts/figma-export.json`, `src/styles/typography.css`, `src/styles/tokens.meta.js`, and `scripts/sync-figma-tokens.mjs` (`EXPECTED_TEXT_STYLE_COUNT = 20`) all contain **20** text styles: 11 English (nine scale styles + `English/Button` + `English/Button Large`) and 9 Myanmar. Documentation records 20 to match the repository source of truth. If live Figma actually has 22 styles, re-export the snapshot and update the baseline deliberately.
2. **Generated typography banner:** `src/styles/typography.css` (generated from the sync script template) still says `separately from the 161 Figma Variables`, while the actual count is 168. Left unchanged because generated files were out of scope; update the generator template and resync in a code task.
3. **Export tooling stale strings/shape:** `scripts/sync-figma-tokens.mjs` contains an error message referring to the removed old export path, and the local plugin (`scripts/figma-export-plugin/code.js` / `ui.html`) still emits the legacy schema without `effectStyles`, suggests the old default filename, and has old blue UI colors. The plugin README was updated, but the plugin/script code was not.
4. **Button implementation vs tokens/Figma:** `src/components/ui/Button.tsx` uses several CSS variable names that are not in the generated token set (`--color-surface-default`, `--color-surface-muted`, `--color-surface-strong`, `--color-text-on-primary`, `--color-action-disabled-bg`, `--color-action-disabled-text`); only some have fallbacks. It also uses `font-normal` (400) with explicit sizes rather than the generated `English/Button` (500) and `English/Button Large` text styles, and does not apply the exported `Button/*` shadow effect tokens (the current design is flat, 4px radius, with a 1px white + 3px focus-ring shadow). Recorded as known gaps in `component-inventory.md`, `03-typography.md`, and the architecture reference; verify against Figma before broader adoption.
5. **Previous changelog inaccuracies:** the earlier entry said Button was piloted only on `PaymentsPage` and claimed applied `Button/*` inset shadows. Actual PR #4 uses Button across `LoginScreen`, five pages, and eight modal dialogs, and the current flat Button does not apply the shadow tokens. Changelog updated to match the repository.
6. **Historical files remain stale by design:** `docs/design-system/token-audit.md` and `docs/work-summary-2026-12-19-to-2026-12-28.md` still mention the earlier 161-variable/18-text-style/provisional-blue snapshot and old export path. They were kept unchanged as requested.
7. **Deleted task brief was outdated:** `antigravity-task.md` referenced `design-tokens/figma-export.json`, 8px radius, applied inset shadows, 2px focus ring, and 22-ish text styling expectations; deleted per instructions.

## Next action

Review the conflicts above. If the live Figma file truly has 22 text styles, refresh `scripts/figma-export.json` and update `EXPECTED_TEXT_STYLE_COUNT` plus docs to match. Plan a separate code task to align Button token variable names/text styles and modernize the local export plugin to the compact shape with `effectStyles` and the new export path.
