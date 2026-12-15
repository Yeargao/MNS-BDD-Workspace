# MNS integration checkpoint

- Base: 5f074db9c97f1bc325a64aecd7546208457968c9 (M/N/S merge); original group branches unchanged.
- M V2 authoritative, N and S derived projections. Normalized port kinds, bounds, inherited operation parameters, role-to-composition mapping, persisted IBD occurrence IDs and connector links, view-only port positions. Added joint Station fixture and ten integration case groups.
- Actual execution: 10/10 integration cases passed in connector JS isolate using the actual fetched modules with imports/exports adapted in memory. Node CI has been configured; Node/browser results are not yet verified at this checkpoint.
- M CI previous model job passed; browser job failed because ubuntu-latest became Ubuntu 26.04, unsupported by Playwright 1.57. Pin Ubuntu 24.04 in both existing group workflows.
- Remaining: import pinned upstream app, connect actual React BDD and IBD workspace, real external Library/Interaction/Condition/Process adapters, complete visual inventory/acceptance. Upstream is ATOMIC-138/UML-Behavioral-Diagram-Stage2@991f52933eea724e36b02014e9746b593503e033. No main merge or deployment.
