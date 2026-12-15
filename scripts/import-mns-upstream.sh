#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
BASE=991f52933eea724e36b02014e9746b593503e033
if [[ -f package.json ]]; then echo 'Application baseline already present; skip import'; exit 0; fi
git fetch --no-tags --depth=1 https://github.com/ATOMIC-138/UML-Behavioral-Diagram-Stage2.git "$BASE"
test "$(git rev-parse FETCH_HEAD)" = "$BASE"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
git archive "$BASE" src public tests fixtures scripts index.html package.json package-lock.json tsconfig.json vite.config.ts .gitignore | tar -x -C "$tmp"
cp -an "$tmp"/. .
python3 - <<'PY'
from pathlib import Path
p=Path('src/App.tsx')
s=p.read_text()
def change(old,new):
    global s
    if s.count(old)!=1: raise RuntimeError('Unexpected baseline: '+old)
    s=s.replace(old,new)
change("import { BlockDefinitionWorkspace } from './ui/BlockDefinitionWorkspace';","import { StructureProvider, SharedBlockDefinitionWorkspace, SharedInternalBlockWorkspace } from './ui/mns/SharedWorkspaces.jsx';")
change("import { InternalBlockWorkspace } from './ui/InternalBlockWorkspace';","")
change('<div className="workspace-slot" hidden={activeTab !== \'block-definition\'}>', '<StructureProvider>\n      <div className="workspace-slot" hidden={activeTab !== \'block-definition\'}>')
change('<BlockDefinitionWorkspace ref={bddRef}', '<SharedBlockDefinitionWorkspace ref={bddRef}')
change('<InternalBlockWorkspace ref={ibdRef} isActive={activeTab === \'internal-block\'} />\n      </div>', '<SharedInternalBlockWorkspace ref={ibdRef} isActive={activeTab === \'internal-block\'} />\n      </div>\n      </StructureProvider>')
p.write_text(s)
PY
