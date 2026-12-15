# Collaboration and handoff

- Start by reading README, group task file, shared spec and inventory. Verify current baseline repository, branch, SHA, code and test evidence before implementation.
- Use independent branches (proposed `bdd/m-model`, `bdd/n-features`, `bdd/s-drawing`), one integration owner (proposed S group), and one BDD-side shared schema coordinator (proposed M group).
- Preserve existing behavior; inspect the teacher-listed `src/bdd/model.ts`, `src/bdd/BddDrawing.tsx`, `src/ui/BlockDefinitionWorkspace.tsx`, `src/ibd/model.ts`, `src/ui/InternalBlockWorkspace.tsx`, `src/shared/interaction/types.ts`, `src/shared/projectDocument.ts`, `src/shared/diagramContract.ts`. Extend `tests/shared/blockDefinition.test.ts` and `tests/browser/task6-project.mjs` where appropriate; verify actual current paths.
- Use the existing shared library if available; otherwise a small in-memory implementation of the agreed API is acceptable during development. Do not imply real cross-group integration is verified by mocks.
- Record task ID, owner, permitted modules, dependencies, repository/branch/base SHA, test and evidence in the feature inventory and PR. Coordinate shared workspace/schema changes; avoid overwriting other groups.
- Run applicable unit/integration/browser/regression and round-trip tests; capture actual results and SVG. Do not claim pass without execution. Keep unresolved legacy text, stable IDs, and explicit references.
- Before handoff: check diff, remove unrelated/sensitive files, update inventory, commit, push authorized branch, verify remote SHA and provide PR/evidence. No changes to original repository or main integration without authorization.
- Current package is documentation only. The teacher did not prescribe group split, filenames or submission platform. No implementation status has been verified.
