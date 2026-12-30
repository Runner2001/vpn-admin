---
name: vpn-dashboard-starter
description: Start, scope, and route work in the VPN Dashboard repository. Use when onboarding, beginning a new feature, handling a broad request, or deciding which project skills and documentation are needed. Do not use as a substitute for the design-system or development specialist skills.
---

# VPN Dashboard Starter Workflow

## Purpose

Act as the task-orchestration skill for this repository. Establish context, identify the correct sources of truth, choose specialist skills, and create a safe implementation sequence. Keep detailed design and coding rules in their specialist skills.

## Start every task

1. Read the repository-root `AGENTS.md`.
2. Inspect the repository tree, package manifests, scripts, and current Git status. Do not assume the app's framework, package manager, entry point, or deployment setup.
3. Read only the relevant documents under `docs/`.
4. Classify the request:
   - Product/requirements question.
   - Visual design or Figma work.
   - Frontend/backend implementation.
   - UI implementation from an approved design.
   - Bug investigation or code review.
   - Architecture or infrastructure change.
5. Read the specialist skills required by the task:
   - Design, Figma, components, or layout: `.agents/skills/vpn-design-system/SKILL.md`.
   - Code, implementation, bug fixes, or refactoring: `.agents/skills/vpn-dashboard-development/SKILL.md` and `.agents/skills/clean-architecture/SKILL.md`.
   - UI + business logic feature: read all three (`vpn-design-system`, `vpn-dashboard-development`, and `clean-architecture`).
   - Design-system audit: read `vpn-design-system` and produce the compliance audit before implementation.
6. Locate the relevant screen, component, route, data flow, and Figma reference before making changes. For UI work, run `npm run tokens:check` and follow `docs/design-system/token-sync.md` if generated tokens are stale; never hand-edit generated token files.
7. Summarize the intended outcome, files likely to change, unknowns, risks, and validation steps. For a small, clear task, keep this brief.
8. Implement in small, reviewable steps and verify the result.

## Task routing examples

| Request | Skills to read |
|---|---|
| Audit the current design system | Starter + Design System |
| Define colour and typography tokens | Starter + Design System |
| Create a Figma button component | Starter + Design System |
| Implement an approved Figma button in the app | Starter + Design System + Development |
| Implement a new feature (UI + logic) | Starter + Clean Architecture + Design System + Development |
| Implement or refactor application/backend logic | Starter + Clean Architecture + Development |
| Audit design-system compliance | Starter + Design System |
| Fix a dashboard data-loading bug | Starter + Clean Architecture + Development |
| Refactor shared React components | Starter + Design System + Development |
| Change a component's visual spec and code | Starter + Design System + Development |

## Rules

- Do not copy the full contents of specialist skills into this file.
- Do not treat a draft Figma frame as approved. Check its status or ask.
- Do not claim Figma parity unless the correct approved reference was inspected and the implementation was checked at a comparable viewport and state.
- If a required Figma link, access permission, product requirement, or technical detail is missing, continue with safe inspection and report the blocker instead of fabricating it.
- Do not perform broad folder migrations as part of an unrelated feature.

## Completion report

At the end, report:

- What changed.
- Which skills and references were used.
- Which files or areas changed.
- Checks actually run and their results.
- Any known gaps, provisional decisions, or follow-up work.
