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

Verified source commit: `2734379efdbef440098f24ab28d0b6d3b1a823a3`. [Application CI](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49583022488) passed: 846/846 upstream tests, typecheck, build, M/N/S tests and integrated browser scenario. [Model CI](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49583022608) passed. [BDD/IBD screenshots, SVG and project JSON](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49583022488/artifacts/16902086349). External library interoperability and full per-feature teacher acceptance are not claimed.

