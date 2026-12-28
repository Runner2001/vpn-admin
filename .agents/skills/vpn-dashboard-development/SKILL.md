---
name: vpn-dashboard-development
description: Implement, debug, refactor, test, or review the VPN Dashboard application. Use for frontend or backend code changes, API/data integration, authentication, deployment-related code, and implementation of approved Figma designs. Pair with vpn-design-system for UI work.
---

# VPN Dashboard Development

## Purpose

Implement reliable, maintainable changes that fit the existing VPN Dashboard codebase and approved product/design decisions.

## Mandatory discovery

Before editing:

1. Inspect the relevant package manifest, scripts, framework, language, routing, styling system, state/data layer, and test setup.
2. Read the relevant architecture and product notes under `docs/`.
3. Trace the existing implementation for the affected route, component, API, or data flow.
4. Check current Git status and avoid overwriting unrelated user changes.
5. For UI work, read `.agents/skills/vpn-design-system/SKILL.md` and inspect the approved Figma reference.

Do not assume a library, file location, command, or framework before verifying it in the repository.

## Implementation rules

- Follow existing project conventions and extend established patterns before introducing new abstractions.
- Keep components focused and reusable when reuse is real; avoid creating abstractions for one-off trivial markup.
- Keep business/data logic separate from presentation where the existing architecture supports it.
- Use the approved design tokens and shared components for UI. Do not introduce arbitrary colours, spacing, typography, shadows, or one-off component variants.
- Implement loading, empty, error, success, disabled, and permission states where relevant.
- Validate user input at the appropriate trust boundary. Never rely on client-side validation alone for privileged operations.
- Enforce authorization on the server or trusted backend, not only by hiding UI controls.
- Never expose VPN credentials, private keys, service-role secrets, signing secrets, or privileged API tokens in browser code, source maps, logs, or committed files.
- Do not log sensitive user data. Use environment variables and the existing secret-management approach.
- Avoid adding dependencies unless they solve a real need; explain the trade-off before a substantial addition.
- Preserve backwards compatibility unless the task explicitly authorizes a breaking change.
- Do not silently change database schemas, security rules, API contracts, or deployment configuration.

## UI implementation workflow

1. Read the design-system skill and identify the approved Figma frame/component.
2. Map each Figma component to an existing code component or identify the smallest required addition.
3. Map Figma semantic tokens to the project's existing token implementation. Do not create a second token source.
4. Implement all specified variants, states, responsive behaviour, keyboard interaction, and accessible names.
5. Compare the implementation with the Figma reference at the same viewport and state when practical.
6. Record any unavoidable deviation and why it exists.

## Verification

Run the relevant checks supported by the repository, such as:

- Formatter.
- Linter/static analysis.
- Type checks.
- Unit/component tests.
- Build for the affected package.
- Manual browser checks for the affected user flow.

Discover the real scripts before running commands. Do not report a check as passed unless it was actually run and passed. If a check cannot run, explain why.

## Completion report

Summarize the change, key implementation choices, files affected, checks run, and unresolved risks. Mention any required Figma or documentation updates.
