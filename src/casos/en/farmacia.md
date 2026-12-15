## The problem

An independent pharmacy with years of sales sitting in its point-of-sale system (SICAR) and no way to ask that data anything. The owner wanted to know what sells, what each item earns and what is about to expire; the system only produced end-of-day register totals.

The binding constraint was not technical: **the register cannot be touched**. One heavy query in the middle of the afternoon that slows the point of sale ends the project that same day.

## What we built

- **A source nobody has to remember to run.** SICAR already uploaded a daily backup to Google Drive, but it overwrote the same file every time. A scheduled rclone job pulls it by ID, archives it by date and triggers the rest of the pipeline. The local folder is the only history that exists.
- **A replica, never production.** The backup is restored every night into a containerized MySQL instance; Python ingestion copies an explicit list of tables —never `SELECT *`— into a `raw` layer in Postgres, upserting by key.
- **A dimensional model in dbt.** Staging casts and cleans; marts build `fct_ventas` (grain: one row per transaction line, never pre-aggregated), along with purchasing, shrink, expiry and their dimensions. Tests reconcile line items against transaction headers to the cent and assert that known totals never decrease.
- **Three dashboards, not one with forty cards.** Executive for the owner, operational for the store manager and ad-hoc analysis for us, built around some sixty business questions sorted by who asks them and how often.
- **Unattended operation.** A systemd timer Monday through Friday, idempotent end to end, with a heartbeat to Uptime Kuma: the real failure mode is silence, and silence raises an alert too.

## Decisions on record

| Decision | Rationale |
|---|---|
| Postgres, not a data lake | Tens of thousands of sales lines a year fit in a single instance and query in milliseconds. Spark here would be over-engineering. |
| The Drive backup as the primary source | The source nobody can forget beats the most surgical one. |
| `dim_producto` as a type 1 dimension, for now | Versioning history that does not exist yet is complexity with no return; it gets revisited once 90 days of snapshots have accumulated. |
| The snapshot date comes from the backup, not the clock | Running the pipeline on Monday with Friday's backup must never stamp prices with the wrong date. |
| A dedicated Debian server | The Windows tower shut down whenever someone logged off; an old CPU without AVX forced installing numpy from `apt` instead of PyPI. |

## What we found before drawing a single dashboard

Before ordering the business questions we measured what the existing data could actually answer. Two findings changed the scope, and neither was about code:

- **Sales are anonymous.** With no customer identified on the receipts, metrics such as retention or chronic-medication refill rates cannot be computed. The fix is capturing something at the counter, not writing more SQL.
- **Ranking by revenue is misleading.** A category can sell more and earn half as much. The demo above reproduces that pattern on synthetic data: it compares generics against brand-name drugs on revenue and on gross profit.

## Privacy

The point of sale's full backup includes customers' personal data and even biometric columns. Ingestion never touches those tables, `.env` files and dumps are never versioned, and those folders are blocked even from being read by AI tools. To show the work —as on this page— we use synthetic data.

## Status and next phases

The foundation and the sales phase are in production. Inventory and shrink with physical counts come next, then purchasing with supplier-portal scrapers and, the most interesting one technically, price comparison against the retail chains: an **entity resolution** problem —matching "Paracetamol 500 mg, 10 tablets" against a hand-typed description— before it is a scraping problem.
