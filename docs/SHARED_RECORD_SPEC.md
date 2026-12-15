# 共用資料契約（規劃草案）

來源：作業 p.2–3、8–10。欄位為邏輯契約，非既有 TypeScript schema；確認現有 Library 介面後才定案。M 負責共同契約，N/S 負責自己領域欄位及操作；與 Library、IBD 組對接。

| Record | 必須保留的資訊 |
|---|---|
| Definition | Stable ID、owner/namespace、name、classifier kind、visibility、abstract、stereotypes、tagged values、source、qualified name |
| Property | ID、owner、name、kind、type ID、lower/upper、default、visibility、ordering、uniqueness、modifiers、redefined/subsetted property refs、適用 path/binding |
| Operation/Reception | owner、ID、name、ordered formal parameter IDs（direction、type、multiplicity、default）、result、signal/behavior link、distinct overloads |
| Port/Interface | ID、owner、type、kind、multiplicity、conjugation/base contract、nested features、provided/required contracts、directed features、typed flow properties |
| Relationship | ID、kind、name、participants、direction、stereotype；association ends 分開記錄（ID、role、type、bounds、ownership、aggregation、navigability、linked property）；sets/flow/participant links |
| Specialized Type | ordered enum literal IDs、signal payload、value type/unit/quantity refs、constraint params/expressions、association-block participants、instance slots |
| Requirement/Use | source interaction/condition/behavior refs、proposed owner、declared/inherited/proposed state、origin、call-site role/receiver type/operation binding |
| Diagram View | view ID、subject、selected elements、visibility/order、position、size、label offsets、bends、zoom、per-occurrence port geometry |

## 不變量與介面

- Structure Library 單獨足以生成 BDD；其他 libraries 只提供明確連結及需求證據。IUT 是獨立於四個 libraries 的表。
- 每個 declaration 只有一份權威資料。View 按 ID 引用；名稱只是呈現，不可用 name 當 identity。
- Station 的 R1、R2 都引用 B2；composition end、parts row、IBD role 共用同一個 property ID。不同關係有獨立 relationship ID。
- Port P1 為 type-level declaration，IBD occurrence 以 role/path + port ID 引用；位置是 view-only 資料。
- 建議操作（名稱暫定）：readScope、resolveDefinition、resolveInheritedFeatures、create/update/deleteDeclaration、updateRelationshipEnd、generateBDD、save/loadProject、previewDeleteImpact、undo。正式 API/型別須與實際程式核對，避免重複設計。
- Type/role/port rename 不改 ID；更新相關 records 一起完成。隱藏 compartment/element 不刪資料；移除 role 和刪 shared definition 為獨立操作。
- Interaction call-site arguments/return bindings 不可覆寫 formal parameters。沒有 use 的正式 operation 仍保留；未宣告 operation 的 proposed requirement 要有來源、可由設計者解決歧義。
- Condition guard 中的變數不構成 attribute 宣告；Process behavior link 不必解析 equation；不從每則 message 或 IBD wiring 推定 dependency/type association。
- 遷移保留 V1 原文及位置，未確認文字不得丟失；reader/writer 同步版本化，保留 Smart Open 與 standalone BDD。

## 介面交接

M：共用 schema、generator、persistence；N：property/operation/port declarations 與 controls；S：relationship ends、view layout/render/export。共用 workspace 建議拆元件，以單一整合者處理最終 wiring。上述是建議責任邊界，不是已完成的介面。
