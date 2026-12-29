# VPN Dashboard — Project Instructions

This file is the always-on entry point for AI coding agents working in this repository.
It is an index and routing guide, not a place to duplicate every specialist instruction.

## Before changing anything

1. Inspect the existing repository and identify the relevant app/package. Do not assume that the whole repository uses one framework or package manager.
2. Read the relevant product and architecture documentation under `docs/` when it exists.
3. Select and read the specialist skill or skills listed below before doing the work.
4. Inspect existing code and Figma references before proposing replacements. Preserve existing conventions unless there is a reason and approval to change them.
5. State assumptions, missing information, and any design or architecture decisions that require approval.
6. After implementation, run the checks that are available for the affected package and report their actual results.

## Skill routing

- **Starting a new task, onboarding, or deciding the right workflow:** read `.agents/skills/vpn-dashboard-starter/SKILL.md`.
- **Figma, visual design, design tokens, components, patterns, layouts, or design review:** read `.agents/skills/vpn-design-system/SKILL.md`.
- **Frontend implementation, refactoring, integration, bug fixing, tests, or code review:** read `.agents/skills/vpn-dashboard-development/SKILL.md`.
- **Implementing UI from Figma:** read both `vpn-design-system` and `vpn-dashboard-development`.
- **Changing a design-system rule and implementing it:** read both specialist skills; update the design documentation and code implementation as one coordinated change.

Do not load every skill for every task. Read only the skills relevant to the request.

## Agent workflow

- **ChatGPT:** planning and feedback.
- **Claude:** Figma design, large feature specifications, and review.
- **Antigravity:** large features.
- **OpenCode:** small tasks.

Collaboration rules:

- One agent edits the repository at a time.
- Make Figma changes before the corresponding code changes.
- End every task with a handoff note in `docs/` recording what changed, the checks that were run, any conflicts or decisions, and the next action.

## Sources of truth

- **Approved visual intent:** the team's approved Figma design-system file and its published specifications.
- **Runtime implementation:** the checked-in application code and tests.
- **Project workflow:** this file and the relevant specialist skills.
- **Developer-facing notes and decisions:** `docs/`.

If these sources conflict, do not silently choose one. Describe the conflict, identify the affected Figma frame/component and code location where possible, and request or follow an explicit decision.

## Project-wide rules

- Do not invent approved colours, spacing, typography, component variants, product requirements, API contracts, or security rules.
- Do not add dependencies or restructure major folders without explaining why and obtaining approval when the change is substantial.
- Reuse existing components, tokens, utilities, and patterns where appropriate.
- Never expose secrets, private keys, access tokens, or credentials in client-side code, logs, screenshots, or documentation.
- Keep documentation updated when an approved workflow, architecture, or design-system rule changes.
