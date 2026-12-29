# Handoff — 2026-12-29 Blue Token Migration and Button Verification

## Scope

Re-checked the repository after `origin/main` advanced to PR #5 (`2795138`, “Replace blue primary styles with design tokens”) and reset the local `fix/button-token-alignment` work on top of it. Verified the existing docs/Button/token changes, completed the one remaining primary-blue migration, and recorded the retained blue exceptions.

`docs/handoff.md` was requested but does not exist in this branch, local `main`, `origin/main`, or any other local/remote branch. The latest available handoff was `docs/handoff-2026-12-28-docs-reconciliation.md`; it predates the later 22-text-style/1-effect-style verification and is superseded by this note. Historical files `docs/design-system/token-audit.md` and `docs/work-summary-2026-12-19-to-2026-12-28.md` were left unchanged.

## What changed

- Rebased the uncommitted docs/Button/token work onto `origin/main` as commit `3d91d93` (`Align docs, tokens, and Button with latest Figma export`).
- Migrated the remaining primary-blue unread count badge in `src/components/messaging/ConversationList.tsx` from `bg-blue-600` to `bg-[var(--color-action-primary-default)]`.
- Updated `docs/design-system/changelog.md` to record the full primary-action/link/focus/badge migration and the retained informational and brand-blue roles.
- Updated `docs/design-system/token-sync.md` and `docs/README.md` to reflect the completed migration scope and this handoff.

## Kept blue/sky/indigo references and reasons

| Location | Reference | Reason |
|---|---|---|
| `src/components/ui/StatusBadge.tsx:4` | `bg-blue-100 text-blue-700` | Informational `Open` status badge; status colour must remain distinct from primary action. |
| `src/components/ui/UsageCell.tsx:31` | `bg-blue-500` | Usage progress threshold colour below 70%; informational traffic state. |
| `src/pages/MonitoringPage.tsx:97` | `bg-blue-500` | Outline server usage progress threshold below 70%; informational traffic state. |
| `src/components/modals/ServerModal.tsx:106` | `bg-blue-50 border-blue-200 text-blue-800` | Informational certificate-trust notice to the operator. |
| `src/components/messaging/FaqBulkImport.tsx:129` | `border-blue-200 bg-blue-50 text-blue-800` | Informational `localInfo` status banner. |
| `src/components/messaging/ChatPanel.tsx:410,411,413,418` | `bg-blue-50`, `text-blue-900`, `text-blue-600`, `text-blue-500`, `hover:text-blue-800` | AI conversation summary informational panel and dismiss action. |
| `src/components/messaging/ChatPanel.tsx:516` | `bg-blue-50 text-blue-800` | AI suggestion informational notice. |
| `src/components/messaging/ChatPanel.tsx:331` | `bg-sky-100 text-sky-700` | Telegram Business identity badge (third-party brand). |
| `src/components/messaging/ChatPanel.tsx:387` | `bg-sky-50 text-sky-800` | Telegram Business connection informational banner (third-party brand). |
| `src/components/messaging/ConversationList.tsx:172` | `bg-sky-500` | Telegram provider avatar brand colour. |
| `src/components/messaging/ConversationList.tsx:174` | `bg-indigo-600` | Messenger provider avatar brand colour. |
| `src/components/messaging/ConversationList.tsx:194` | `bg-sky-100 text-sky-700` | Telegram Business identity badge (third-party brand). |
| `src/components/messaging/ChannelSettingsModal.tsx:255` | `bg-sky-500` | Telegram channel icon brand colour. |

Generated `src/styles/tokens.css` still contains the primitive blue palette by design; generated files were not hand-edited.

## Checks run

- `npm run tokens:check` — passed: 3 collections, 168 variables (164 CSS custom properties + 4 literal breakpoints), 22 text styles, snapshot hash `a92bd16e3a90`.
- `npm run build` — passed (`tsc -b && vite build`), with only the existing large-chunk Vite warning.
- `npm run lint` — passed with existing warnings only (unused Telegram adapter parameters and `set-state-in-effect` warnings); no errors and no new warnings from this change.
- `npm run test:messaging` — passed, 28/28 tests.
- `git diff --check` — passed.

## Decisions / conflicts

- No `docs/handoff.md` exists; this dated handoff follows the existing dated-handoff convention.
- The prior 2026-12-28 reconciliation handoff lists older counts and open conflicts; later work in this branch resolved them and current generated metadata/docs match 22 text styles and 1 `Button/Focus` effect style.
- PR #5 had already migrated the primary blue classes in Sidebar, messaging modals/panels, Dashboard, Messages, and Plans; only the unread badge in `ConversationList.tsx` remained as a primary-blue use and was migrated here.

## Next action

Review the rebased branch and push/merge when ready. Future UI work should use the semantic teal variables for primary actions, links, focus rings, selected states, and primary badges; keep blue only for informational/status or third-party brand roles.
