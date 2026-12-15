# S group engine test evidence

Executed 2026-12-15 in ChatGPT's isolated JavaScript runtime. The exact exported factory and same test-suite function were evaluated before committing; all 15 cases passed. Reproduce on Node 22+: `node tests/s-group/relationship-engine.test.mjs`. Node/CI, TypeScript/React and browser tests have not yet been executed. This is an isolated projection, not the integrated application.

- PASS: S02/T01 three compositions, one Sensor identity, two property IDs
- PASS: S09 parallel routes and stable IDs
- PASS: S01/S09 self association route
- PASS: S06/S07/S08/T05 end editing preserves other end and relationship
- PASS: S01 reconnect only target classifier
- PASS: invalid references, bounds, duplicate ID, immutable IDs rejected
- PASS: S03/S04/S05/S12/S14/S15/S16 SVG markers
- PASS: S11 generalization set validation and text
- PASS: S13 association-block and connector IDs retained
- PASS: S17 conveyed type IDs and end direction
- PASS: T02 role/type rename and view independence
- PASS: T05 label offsets and bends round trip without semantic changes
- PASS: T06 V1 migration retains legacy text, ID and geometry
- PASS: SVG escape and hide is presentation only
- PASS: fresh generation with no coordinates and empty export

Upstream reference: ATOMIC-138/UML-Behavioral-Diagram-Stage2@991f52933eea724e36b02014e9746b593503e033. The workspace baseline is docs-only at 7596a6877daa967b3809ac01c0d4a2d8b58fb2d7.
