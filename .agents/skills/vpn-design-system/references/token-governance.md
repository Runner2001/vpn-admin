# Design Token Governance

## Naming

Use purpose-based semantic names, for example `color.text.primary`, `color.background.surface`, `color.border.default`, `spacing.4`, and `radius.control`.

Keep primitive palette values separate from semantic tokens. Components should consume semantic tokens wherever practical.

## Ownership and synchronization

- Figma Variables are the design authority for approved design values.
- Code token files are the implementation representation and should be generated or synchronized from the approved design values where practical.
- Do not maintain an independent hand-edited token list in a skill file.
- Record the export/synchronization method and the generated file location after the project chooses them.
- Do not invent initial token values. Audit the current product and agree on the foundation first.

## Change process

1. Propose the token change and explain its impact.
2. Update the approved Figma variable and affected component specs.
3. Synchronize the code representation.
4. Search for usages and update affected components/screens.
5. Run visual and code checks.
6. Record the change in `docs/design-system/changelog.md`.
