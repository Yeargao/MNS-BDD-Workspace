# S group test evidence

Executed 2026-12-15 in ChatGPT's isolated V8 JavaScript runtime. The exact engine and command functions and respective test suites were evaluated; 19/19 engine tests and 5/5 command tests passed (24 total). Reproducible Node commands:

```sh
node tests/s-group/relationship-engine.test.mjs
node tests/s-group/relationship-commands.test.mjs
```

Node CLI, CI, TypeScript/React build and browser have not yet been executed; the result is isolated code testing, not application acceptance.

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
- PASS: S10 shared trunk for repeated composition and separate branch selection
- PASS: S10 shared generalization trunk retains member IDs
- PASS: validated snapshot rejects malformed geometry and identities
- PASS: interactive hit areas are not present in exported SVG
- PASS: direct add/edit/end/reconnect with undo/redo
- PASS: view hide/reveal and geometry-only command leave semantic records intact
- PASS: invalid command is atomic; redo cleared by new command
- PASS: delete preview, remove relationship and restore via undo
- PASS: delete removes only its branch membership
