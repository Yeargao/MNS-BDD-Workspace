# MNS BDD Workspace — integrated application

Integrated M/N/S SysML BDD workspace based on ATOMIC-138/UML-Behavioral-Diagram-Stage2 at `991f52933eea724e36b02014e9746b593503e033`. Original group branches preserved. Work on `bdd/integration`, not main.

## Run

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
node tests/integration/integration.test.mjs
```

Open Block Definition Diagram → **Open Library BDD** → **Load Station example**. Edit classifier, property, port and relationship declarations; switch to Internal Block Diagram to see shared occurrences, then Save Project / Smart Open. Export Library SVG or Save Library JSON. The original V1 editor remains available; use Migrate current V1 BDD to preserve legacy text and positions.

## Deliverables

- [52-item inventory](docs/FEATURE_INVENTORY.md)
- [Shared record specification](docs/SHARED_RECORD_SPEC.md)
- [Acceptance and deliverables](docs/ACCEPTANCE_AND_DELIVERABLES.md)
- [Checkpoint and known limitations](docs/INTEGRATION_CHECKPOINT.md)
- [Station model](fixtures/integration/station.json)
- [Integration cases](tests/integration/cases.mjs)
- [Browser scenario](tests/integration/workspace.browser.mjs)
- [M report](docs/M_REPORT.md), [N report](docs/N_REPORT.md), [S report](docs/S_REPORT.md)

## Latest acceptance evidence

Latest verified: [model CI](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49588189971) passed 52/52 model/notation assertions and 52/52 edit/save/reload/regenerate assertions, as well as original M/N/S and integration tests. [Application CI](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49587313992) passed 848/848 Vitest tests, typecheck/build, and the expanded T01–T06 browser scenario. [11 core evidence files](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49586944044/artifacts/16900259813). The new 52-row GUI matrix is implemented; initial run 49587806255 reached the M01 frame update but failed because two title elements matched the locator. The test selector was narrowed in 3819e83808eebb184392438ba7416403fd05697e; [rerun](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49588189974) was in progress when checked. Do not claim all 52 GUI scenarios passed until confirmed. Standalone external Structure/Condition/Process contracts are absent in pinned upstream; the assignment-permitted canonical in-memory structure and actual upstream Interaction Library adapter are used. No main merge or deployment.

Additional tests: `node tests/integration/remaining.test.mjs`, `node tests/integration/feature-matrix.test.mjs`, `node tests/integration/feature-edits.test.mjs`. For browser tests run Vite and execute `node tests/integration/workspace.browser.mjs` and `node tests/integration/feature-matrix.browser.mjs` after installing Playwright 1.57.0 and Chromium.
