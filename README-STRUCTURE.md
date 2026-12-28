# VPN Dashboard AI Instructions — Starter Structure

This is a starter structure to copy into the root of the existing VPN Dashboard repository. It is not a replacement application and does not include or modify your existing source code.

## What goes where

- `AGENTS.md`: always-on project entry point and skill-routing index.
- `.agents/skills/*/SKILL.md`: specialist agent workflows.
- `.agents/skills/*/references/`: detailed checklists and templates loaded only when needed.
- `docs/`: durable product, architecture, design-system, and decision documentation.
- Existing application folders: leave them where they are; map their real locations in the architecture reference after inspection.

## Installation

1. Back up or commit the current Git working tree.
2. Copy `AGENTS.md`, `.agents/`, and `docs/` into the root of the existing repository. Do not replace existing app folders.
3. Keep `.agents/` tracked by Git. Do not add it to `.gitignore`.
4. Replace `ADD THE APPROVED FIGMA URL HERE` after the canonical Figma file exists.
5. Audit the existing app and fill in `frontend-architecture-discovery.md` with verified paths and commands.
6. Use the starter skill to route tasks to the design-system and development skills.

## Important distinction

A skill describes how an agent should perform a repeatable task. It is not the canonical place for all product facts or design values. Put verified project facts in `docs/`, approved visual specifications in Figma, and implementation in the app codebase.

## Agent compatibility

The `.agents/skills/` layout follows the current Codex repository skill convention. Other AI coding tools may need the same skill folders registered or copied into their own supported location. `AGENTS.md` is a project instruction file only for agents that support that convention.
