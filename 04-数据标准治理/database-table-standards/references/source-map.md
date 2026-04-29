# Source Map

This skill is distilled from the following project documents:

| Source | Path | Main contribution |
|--------|------|-------------------|
| Data layering | `D:\PyCode\202603\data-standards\01_数据分层规范\README.md` | `ODS/DWD/DWS/ADS/DIM` responsibilities, flow, and grain rules |
| Naming | `D:\PyCode\202603\data-standards\02_表命名规范\README.md` | Database, table, field, index, and terminology naming rules |
| Metric dictionary | `D:\PyCode\202603\data-standards\03_指标口径标准\数据标准与指标字典_v1.0_执行版_20260407_AI转型.md` | Metric template, field dictionary template, and core caliber rules |
| Domain formulas | `D:\PyCode\202603\data-standards\03_指标口径标准\业务域字段命名与公式标准.md` | Canonical field names, formulas, and zero-denominator handling |
| Sales domain | `D:\PyCode\202603\data-standards\03_指标口径标准\销售域\README.md` | Sales-domain mapping and currency rules |
| Inventory domain | `D:\PyCode\202603\data-standards\03_指标口径标准\库存域\README.md` | Inventory-domain definitions and in-transit distinctions |
| Lineage mapping | `D:\PyCode\202603\data-standards\04_字段映射关系\README.md` | DWD mapping responsibility and lineage template |
| Data quality | `D:\PyCode\202603\data-standards\05_数据质量规则\README.md` | Severity model and quality checks |
| Access process | `D:\PyCode\202603\data-standards\06_接入流程与模板\README.md` | Issue templates, required metadata, and review checklist |
| Database overview | `D:\PyCode\202603\data-standards\07_数据库规范\README.md` | Database responsibilities, UTC and `biz_date`, keys, lifecycle, and security |
| MySQL detail | `D:\PyCode\202603\data-standards\07_数据库规范\01_MySQL8规范.md` | MySQL field types, index rules, transaction rules, and DDL checklist |
| ClickHouse detail | `D:\PyCode\202603\data-standards\07_数据库规范\02_ClickHouse规范.md` | ClickHouse engine, partition, `ORDER BY`, dedup, TTL, and query rules |

Project-specific override adopted in this skill:

- Do not alert on Chinese table names or Chinese column names when the object is explicitly a summary-layer table or a final-output table.
- This override affects naming checks only. It does not waive layering, lineage, metric, ownership, or quality requirements.
