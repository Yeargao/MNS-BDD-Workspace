# MNS BDD Workspace — 工作規劃與共同驗收

本倉庫初始化用途：M、N、S 組 SysML Block Definition Diagram 作業的共用工作說明與交接規範。依據教師提供的 TaskBlockDefintionDiagram--MNS.docx（10 頁）及本次討論規劃。教師未指定各組個別分工，以下是建議方案。此初始化包不包含既有應用程式原始碼、不代表功能已完成，也不取代原始作業倉庫。

| 組別 | 工作文件 | 功能數 | 建議分支 |
|---|---|---:|---|
| M | [資料模型、Classifier、生成及持久化](docs/M_GROUP_TASKS.md) | 15 | `bdd/m-model` |
| N | [Properties、Operations、Ports、Inspector](docs/N_GROUP_TASKS.md) | 20 | `bdd/n-features` |
| S | [Relationships、Renderer、Layout、整合](docs/S_GROUP_TASKS.md) | 17 | `bdd/s-drawing` |

## 共用文件

- [共用 record 契約](docs/SHARED_RECORD_SPEC.md)
- [六項驗收及最終交付](docs/ACCEPTANCE_AND_DELIVERABLES.md)
- [52 項功能盤點／進度 SSOT](docs/FEATURE_INVENTORY.md)
- [開發及交接規範](AGENTS.md)

## 工作流程

先核對既有 `UML-Behavioral-Diagram-Stage2` 的最新分支、commit、測試與各組成果；確定共同基準 SHA 後再決定是否匯入原始碼。M/N/S 可在共用契約確定後並行開發；共享 schema 由 M 組負責協調，S 組負責建議的整合分支 `bdd/integration`。其他 Library/IBD/Parser 組的代號不明，不能自行指定。沒有共享服務時，依老師允許方式使用小型 in-memory library。最終交付一套整合 BDD，而非三套獨立應用。

目前狀態：此倉庫為文件初始化專案；程式原始碼尚未匯入，PR、測試及功能驗收尚未執行。共同程式基準 SHA 待確認。原作業倉庫未修改。