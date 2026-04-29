---
name: database-table-standards
description: Review MySQL 8.0+ tables, ClickHouse ODS/DWD/DWS/ADS/DIM tables, DDLs, schema proposals, field dictionaries, metric definitions, lineage mappings, and onboarding artifacts against this project's database and table standards. Use when Codex needs to decide whether a database, table, column, metric, or access plan should trigger an alert for layering, naming, field semantics, metric caliber, lineage, quality, or process violations, while suppressing alerts for Chinese table or column names when the object is explicitly a summary-layer or final-output table.
---

# Database Table Standards

Review artifacts against the project's database, layering, naming, caliber, lineage, and quality rules. Emit alerts only for real violations and stay silent on compliant items.

Treat this as a referee skill: classify the object first, then apply only the rules that fit that object type and layer. If context is missing and the conclusion would be risky, say what cannot yet be determined instead of inventing a violation.

## Quick Start

1. Identify the review target.
   Supported targets include MySQL DDL, ClickHouse DDL, schema proposals, PR/MR descriptions, issue templates, field dictionaries, metric definitions, mapping specs, and new-table onboarding documents.
2. Classify the object before judging it.
   Decide database type, table layer, whether it is an internal physical table or a summary/final-output table, and whether the artifact is design-only or already contains concrete fields and SQL.
3. Apply the exception rule first.
   Chinese table names and Chinese column names are allowed when the object is explicitly a summary-layer table or a final-output table. Do not alert on Chinese naming in that case.
4. Review only relevant rule families.
   Use `references/review-logic.md` for the decision logic and severity mapping. Use `references/source-map.md` when you need to cite where a rule came from.
5. Emit alerts only for violated rules.
   If nothing violates the standard, say there is no alert.

## Review Workflow

### 1. Classify the object

- For MySQL, check business-table rules, required base columns, unique-key design, index intent, transaction suitability, and lifecycle controls.
- For ClickHouse, check layering, partition and `ORDER BY` design, dedup strategy, grain, lineage, and whether the table belongs in `ODS/DWD/DWS/ADS/DIM`.
- For field or metric reviews, check naming, formulas, units, time semantics, exchange-rate semantics, and whether the concept already has a canonical field name.
- For process reviews, check issue/request completeness, owner, lifecycle, quality rules, mapping updates, comments, and metadata registration requirements.

### 2. Decide whether Chinese naming is exempt

- If the table is explicitly described as a summary layer, report layer, dashboard output, BI output, export, or final delivery table, Chinese table names and Chinese column names are allowed.
- Do not stretch this exemption to ordinary MySQL business tables, `ODS`, `DWD`, `DIM`, or internal physical tables that are not clearly summary/final output.
- Even when Chinese naming is allowed, still review grain, metric semantics, owner, lifecycle, lineage, and quality rules.

### 3. Apply the rule families in order

1. Layering and database-fit rules
2. Naming and mandatory-column rules
3. Field, metric, formula, and time-currency semantics
4. Lineage, mapping, and quality rules
5. Access, onboarding, and change-management rules

Only flag a rule when the evidence is present in the artifact or can be safely inferred from explicit context.

## Alerting Rules

- Prefer `P0` for violations that break core quality or architectural safety.
- Prefer `P1` for strong design violations or high-risk inconsistencies.
- Prefer `P2` for documentation, explainability, or maintainability gaps that should be tracked but do not necessarily block use.
- Never create an alert just because a field or rule is absent from the material you were shown, unless that artifact is supposed to contain it by definition.

## Output Format

When violations exist, present one alert per violated rule with:

- Severity
- Object
- Violated rule
- Evidence
- Why it violates the standard
- Suggested fix
- Source document or rule family when useful

When nothing violates the standard, say there is no alert and briefly note any areas you could not determine from the provided context.

## References

- Read `references/review-logic.md` for the executable decision logic, severity mapping, and exception handling.
- Read `references/source-map.md` when you need provenance back to the original project documents.

## Trigger Examples

- "Review this MySQL DDL and tell me which fields violate the standard."
- "Check whether this ClickHouse `dws` table should raise any alerts."
- "Judge whether this new table design complies with our naming and layering rules."
- "Review this metric dictionary and tell me which indicators are non-standard."
- "Check whether this PR updated enough metadata, mapping, and quality artifacts."
