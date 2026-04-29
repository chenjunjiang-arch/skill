# Review Logic

Use this file as the rule engine for database and table compliance review.

## 1. Decision Priorities

Apply rules in this order:

1. Confirm the object type and context.
2. Decide whether the Chinese-naming exemption applies.
3. Apply architecture and layering rules.
4. Apply naming and field rules.
5. Apply metric, lineage, quality, and process rules.
6. Emit alerts only for confirmed violations.

If context is missing and the missing context changes the conclusion, say "cannot determine yet" instead of producing a false alert.

## 2. Chinese Naming Exemption

Treat Chinese table names and Chinese column names as allowed when the table is explicitly one of these:

- Summary-layer table
- Report table
- Dashboard table
- BI-facing final-output table
- Final delivery/export table

Practical interpretation:

- Usually allow this for clearly declared `DWS` summary presentation outputs and final `ADS` outputs.
- Do not allow this exemption for ordinary MySQL business tables, `ODS`, `DWD`, `DIM`, or internal physical tables without explicit summary/final-output intent.

No alert cases:

- A summary-layer or final-output table uses Chinese table and column names.
- A report/export artifact presents business-facing Chinese headers while keeping compliant internal lineage and semantics.

Still alert if any of these remain true:

- Grain is unclear or mixed.
- Metric semantics are ambiguous.
- Required owner, lifecycle, or refresh information is missing from an onboarding artifact.
- The table bypasses standard lineage or quality requirements.

## 3. Severity Mapping

Use these default severities unless the review context clearly justifies a softer level.

| Severity | Use when |
|----------|----------|
| `P0` | Breaks core architecture, core quality, uniqueness, or trusted output safety |
| `P1` | Strong design violation, high-risk inconsistency, or standard breach likely to cause downstream confusion |
| `P2` | Maintainability, metadata, ownership, documentation, or process gap that should be fixed but does not always block |

## 4. Architecture and Layering Rules

### 4.1 Database Fit

Alert when:

- A transaction-heavy, frequently updated master table is designed primarily for ClickHouse. Severity: `P1`.
- A large-scale aggregation, history-analytics, or wide analytical table is designed as the main MySQL query layer. Severity: `P1`.
- The same core dataset appears in both MySQL and ClickHouse but no master/slave relationship or sync lineage is described. Severity: `P1`.

No alert when:

- MySQL is used for transactional, master-data, config, task, or raw operational tables.
- ClickHouse is used for archive analysis, layered warehouse modeling, reports, BI, or AI query acceleration.

### 4.2 Layering

Alert when:

- `ODS` contains irreversible business cleaning or unified business caliber logic. Severity: `P1`.
- `DWD` fails to unify fields, codes, currencies, or platform mappings. Severity: `P1`.
- `DWD` cannot trace back to source keys or raw records. Severity: `P1`.
- `DWS` mixes multiple grains in one table. Severity: `P0`.
- `ADS` depends directly on `ODS` or raw non-standardized fields. Severity: `P0`.
- `DWS/ADS` exposes platform-private fields as main business output fields. Severity: `P1`.
- A new `DWS/ADS` table lacks declared grain, refresh mode, owner, or downstream users in an onboarding/design artifact. Severity: `P2`.

No alert when:

- `ODS` preserves raw traceability and only does minimal format handling.
- `DWD` is the place where mapping, cleaning, and standardization happen.
- `DWS` serves a clear theme with one grain per row.
- `ADS` is built from `DWS/DIM` for business-facing outputs.

## 5. Naming Rules

### 5.1 General Naming

For non-exempt physical tables and fields, alert when:

- Names contain Chinese, pinyin, spaces, hyphens, or special characters. Severity: `P1`.
- Names are not lowercase snake_case. Severity: `P1`.
- Names use unclear abbreviations that hide business meaning. Severity: `P2`.
- The same business object uses both `shop` and `store` naming. Severity: `P1`.
- The same business concept appears under multiple competing main names. Severity: `P1`.

No alert when:

- Names are readable English, lowercase, and underscore-separated.
- `shop` is used as the unified store term.

### 5.2 Database and Table Patterns

Alert when:

- MySQL business databases do not follow `{company_alias}_{domain}` with `_test` or `_dev` suffixes for non-prod variants. Severity: `P2`.
- ClickHouse warehouse databases do not follow `{company_alias}_dw_{layer}`. Severity: `P2`.
- MySQL business tables do not fit `{domain}_{entity}` or an allowed special pattern such as `log_`, `cfg_`, `tmp_`, `arc_`, `_rel`, `_history`. Severity: `P1`.
- Warehouse tables do not match the layer-specific pattern:
  - `ods_{source_system}_{subject}_{raw|snapshot}`
  - `dwd_{business_domain}_{subject}`
  - `dws_{business_domain}_{theme}_{grain}`
  - `ads_{business_scene}_{theme}`
  - `dim_{dimension}`
  Severity: `P1`.
- A formal environment keeps `tmp_` tables long-term without lifecycle control. Severity: `P2`.

### 5.3 Mandatory Base Columns

For MySQL business tables, alert when any of these is missing:

- `id`
- `created_at`
- `updated_at`

Default severity: `P0`.

For data-warehouse summary tables, alert when `biz_date` is required by the design but absent or replaced by a non-standard day field without explanation. Default severity: `P1`.

## 6. Field Semantics Rules

Alert when:

- Amount fields do not use `_amount`, `_unit_amount`, or `_unit_cost_amount` consistently. Severity: `P1`.
- Currency fields do not use `_currency`. Severity: `P1`.
- Exchange-rate semantics are hidden behind a non-standard name instead of `exchange_rate`. Severity: `P1`.
- Count metrics use `_qty` where `_count` is the project standard, or vice versa. Severity: `P1`.
- Date fields do not use `_date`, and time fields do not use `_at`, without a strong domain reason. Severity: `P1`.
- Boolean fields do not use `is_` prefix. Severity: `P2`.
- Status fields do not use `_status`. Severity: `P2`.
- Codes and identifiers do not use `_code` and `_id` consistently. Severity: `P2`.
- A field reintroduces `store_*` where `shop_*` is the standard. Severity: `P1`.

Canonical business examples to protect:

- `order_count`
- `return_count`
- `refund_order_count`
- `unshipped_order_count`
- `backorder_count`
- `sales_amount_cny`
- `refund_amount_cny`
- `cost_amount_cny`
- `gross_profit_amount_cny`
- `net_profit_amount_cny`
- `available_qty`
- `reserved_qty`
- `purchase_in_transit_qty`
- `transfer_in_transit_qty`
- `local_dropship_qty`
- `inventory_turnover_days`
- `content_count`
- `negative_rate`

## 7. Metric and Formula Rules

Alert when:

- The same business concept is assigned multiple standard field names. Severity: `P1`.
- One field name is used for multiple conflicting formulas or calibers. Severity: `P1`.
- A ratio field does not specify numerator, denominator, and zero-denominator handling. Severity: `P1`.
- `amount_cny` or `*_amount_cny` appears without a traceable currency-conversion basis. Severity: `P1`.
- Derived RMB metrics do not preserve `original_amount` and `original_currency` where the raw transaction amount exists. Severity: `P1`.
- `biz_date` is silently replaced with `created_at`, `purchase_at`, `etl_time`, or another timestamp without a business-day rule. Severity: `P1`.
- `DWS/ADS` continues exposing platform-private order statuses instead of internal unified status values. Severity: `P1`.
- Profit and rate formulas break the standard ladder, such as treating all costs as one opaque bucket or mixing net profit with net sales. Severity: `P1`.

Important canonical formulas:

- `net_sales_amount_cny = sales_amount_cny - refund_amount_cny`
- `gross_profit_amount_cny = sales_amount_cny - cost_amount_cny - last_mile_freight_amount_cny`
- `net_profit_amount_cny = gross_profit_amount_cny - refund_amount_cny - ad_spend_amount_cny - platform_commission_amount_cny - storage_fee_amount_cny - discount_amount_cny`
- `inventory_turnover_days = avg_inventory_qty / avg_daily_units_sold`

## 8. Lineage and Mapping Rules

Alert when:

- Field mapping is not completed in `DWD`. Severity: `P1`.
- A core field or metric cannot answer where it came from, including source system, source table or API, raw field, and transform rule. Severity: `P1`.
- A unified field has multiple primary definitions with no master definition. Severity: `P1`.
- `DWS/ADS` directly exposes platform-specific raw fields that should only live in `ODS` or trace-back sections of `DWD`. Severity: `P1`.
- Time mappings do not specify source timezone, storage timezone, and business-day method when that distinction matters. Severity: `P1`.
- Amount mappings do not specify original currency, exchange rate, and unified currency rule when conversion exists. Severity: `P1`.

Prefer a lineage record that includes:

- Unified field
- Chinese name
- Business meaning
- Source system
- Source table or API
- Raw field
- Transform rule
- Upstream lineage table

## 9. Data Quality Rules

Use these when the artifact includes data rules, DQ checks, or validation SQL.

Alert when:

- Primary key or business unique key can duplicate without a justified model. Severity: `P0`.
- Required fields can be null without explanation. Severity: `P0` or `P1` depending on impact.
- Business dates can drift into the future without a valid scenario. Severity: `P1`.
- Enumerations allow values outside the defined domain. Severity: `P1`.
- Amount fields violate obvious business sign rules without explanation. Severity: `P1`.
- Daily volume anomalies are ignored for core output tables. Severity: `P1`.
- `ADS` source control, `DWS` single-grain control, or `shop_id/product_id` dimension consistency checks are missing from a quality design that claims production readiness. Severity: `P1`.

Crawler-specific alerts:

- `source_system + source_content_id` or `fingerprint` uniqueness is not protected. Severity: `P0`.
- `captured_at < published_at` without explanation. Severity: `P1`.
- Content-empty rate, tag domain checks, or dedup monitoring are omitted where the design claims standard crawler quality coverage. Severity: `P1` or `P2`.

## 10. Process and Onboarding Rules

Use these when reviewing issue templates, PRs, onboarding docs, or new-table proposals.

Alert when:

- There is no issue or request artifact for a new table or metric. Severity: `P2`.
- Database type or table type is not declared. Severity: `P2`.
- Owner or lifecycle is missing. Severity: `P2`.
- Metric dictionary, field dictionary, lineage mapping, or quality rules were required to be updated but were not. Severity: `P1`.
- A MySQL large-table change has no rollback plan. Severity: `P1`.
- A new ClickHouse table has no partition strategy or no `ORDER BY` design. Severity: `P1`.
- A new formal table lacks comments, responsible owner, or lifecycle explanation. Severity: `P2`.
- A crawler table does not declare whether it is a task, batch, raw content, cleaned result, tag result, or aggregate result. Severity: `P2`.

No alert when:

- The artifact clearly includes owner, lifecycle, purpose, exclusions, quality coverage, and linked mapping updates.

## 11. Review Output Policy

When you review an artifact:

- Do not warn on compliant items.
- Do not restate every rule that passed.
- Prefer concise evidence-backed alerts.
- If the artifact is compliant, say there is no alert.
- If the artifact is incomplete, separate "confirmed alert" from "cannot determine from current material".
