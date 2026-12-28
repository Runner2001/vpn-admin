# Implementation Review Checklist

## Before coding
- [ ] Correct package and app identified.
- [ ] Existing implementation and conventions inspected.
- [ ] Relevant product/architecture docs read.
- [ ] Relevant specialist skill loaded.
- [ ] Existing user changes protected.

## UI quality
- [ ] Approved Figma reference used.
- [ ] Shared components and semantic tokens reused.
- [ ] Responsive layout considered.
- [ ] Loading, empty, error and disabled states handled where relevant.
- [ ] Keyboard and focus behaviour considered.
- [ ] Colour is not the only way important status is communicated.

## Engineering quality
- [ ] Authorization enforced at trusted boundaries.
- [ ] No secrets or private keys exposed.
- [ ] Input is validated.
- [ ] Errors handled without leaking sensitive details.
- [ ] No unnecessary dependency or architecture change.

## Verification
- [ ] Relevant formatter/linter/type checks run.
- [ ] Relevant tests run.
- [ ] Relevant build run, when practical.
- [ ] Manual flow checked, when practical.
- [ ] Documentation/changelog updated if needed.
- [ ] Actual results and known gaps reported.
