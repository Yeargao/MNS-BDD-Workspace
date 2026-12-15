# MNS BDD Integration Report

## Scope and implementation

Three independently developed group modules were merged into a single BDD/IBD workspace in the pinned upstream UML application. M provides authoritative V2 structure and persistence; N provides typed features, operations, parameters, ports, inheritance and feature controls; S provides relationships, end editing, layout and SVG. The shared React provider persists one structure snapshot and derives diagram presentations by stable IDs. Legacy V1 editors remain available.

## Reproduction

```bash
git clone -b bdd/integration https://github.com/Yeargao/MNS-BDD-Workspace.git
cd MNS-BDD-Workspace
npm ci
npm run dev
npm run typecheck
npm test
npm run build
node tests/integration/integration.test.mjs
```

BDD → Open Library BDD → Load Station example. Change Sensor to Probe, role left to primary and port data to samples; open IBD, edit a single port occurrence's side, return to BDD. Save Project and Smart Open. Export Library SVG.

## Test evidence

Verified source: `2734379efdbef440098f24ab28d0b6d3b1a823a3`. [Unified application CI](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49583022488) and [model CI](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49583022608) both succeeded. Original regression: 846/846 tests in 77 files. Integrated model: 10/10 cases plus original M/N/S checks. Build and typecheck passed. Chromium actual application scenario passed; artifacts: [BDD, IBD, SVG and project JSON](https://github.com/Yeargao/MNS-BDD-Workspace/actions/runs/49583022488/artifacts/16902086349).

| Acceptance | Evidence | Remaining |
|---|---|---|
| T01 Library only | Station fixture and integration cases; browser generated one B2 and three compositions | Review all scopes and clean geometry GUI |
| T02 Shared structure | Rename, IBD port occurrences and individual side; project JSON retains IDs/connectors; browser scenario passes | Fresh-session reopen and external IBD contract |
| T03 Inheritance | Model cases for inheritance and local redefinition | Full editor and inherited notation review |
| T04 Operation uses | Model explicit use, overload and unused declaration tests | Live external interaction/IUT integration |
| T05 Relationship ends | Model self-association, endpoints, validation/persistence and SVG cases | Full end editing, branch and label hit-test review |
| T06 Migration and export | Model migration preserves original data; actual SVG download | Explicit V1 text-to-feature binding UX and complete migration visual scenario |

## Deliverables

Integrated source, [shared record spec](SHARED_RECORD_SPEC.md), [reproducible Station fixture](../fixtures/integration/station.json), [integration cases](../tests/integration/cases.mjs), [52-item inventory](FEATURE_INVENTORY.md), [checkpoint](INTEGRATION_CHECKPOINT.md), [M](M_REPORT.md), [N](N_REPORT.md), [S](S_REPORT.md) group reports. All are versioned in the integration branch; PR #4 remains draft. External libraries are not assumed available, so the canonical in-memory structure library is used as allowed by the assignment. Full teacher acceptance requires the explicitly listed remaining checks and external interfaces. No official deployment or main merge.
