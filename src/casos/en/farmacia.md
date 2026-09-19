## The problem

An independent pharmacy with years of sales in its point-of-sale system (SICAR) and no way to ask that data anything. The owner wanted to know what sells, what each item earns and what is about to expire; the system only produced cash-register closes.

The most important constraint was not technical: **the register cannot be touched**. One heavy query in the middle of the afternoon that slows the point of sale ends the project that same day.

## What I built

- **A source nobody has to remember to run.** SICAR already uploaded a daily backup to Google Drive, but it overwrote the same file. A scheduled rclone job downloads it by ID, archives it by date and triggers the rest of the chain. The local folder is the only history that exists.
- **A replica, never production.** The backup is restored every night into a containerized MySQL; Python ingestion copies an explicit list of tables —never `SELECT *`— into a `raw` layer in Postgres, upserting by key.
- **A dimensional model in dbt.** Staging types and cleans; marts build `fct_ventas` (grain: ticket × item, never aggregated), purchases, shrink, expiry and their dimensions. Tests reconcile line items against ticket headers to the cent and check that known totals never go down.
- **Three dashboards, not one with forty cards.** Executive for the owner, operations for the store manager and ad-hoc analysis for me, with some sixty business questions sorted by who uses them and how often.
- **Unattended operations.** A systemd timer Monday to Friday, idempotent end to end, with a heartbeat to Uptime Kuma: the real failure mode is silence, and silence raises an alert too.

## Decisions on record

| Decision | Why |
|---|---|
| Postgres, not a data lake | Tens of thousands of sales lines a year fit in one instance and query in milliseconds. Spark here would be poor judgment. |
| The Drive backup as the primary source | The source nobody can forget beats the most surgical one. |
| `dim_producto` as type 1, for now | Versioning history that doesn't exist yet is complexity with no benefit; it gets revisited after 90 days of snapshots. |
| The snapshot date comes from the backup, not the clock | Running the chain on Monday with Friday's backup must never stamp prices with the wrong date. |
| A dedicated Debian server | The Windows tower shut down whenever someone logged off; an old CPU without AVX meant installing numpy from `apt` instead of PyPI. |

## What I found before drawing a single dashboard

Before organizing the business questions I measured what the existing data could actually answer. Two findings changed the scope, and neither was about code:

- **Sales are anonymous.** With no customer identified on the tickets, metrics like retention or chronic-medication refills can't be computed. The fix is capturing something at the counter, not writing more SQL.
- **Sorting by sales is misleading.** A category can sell more and earn half as much. The demo above reproduces that pattern with simulated data: it compares generics against brand-name drugs on sales and on profit.

## Privacy

The point of sale's full backup includes customers' personal data and even biometric columns. Ingestion never touches those tables, `.env` files and dumps are never versioned, and those folders are blocked even from being read by AI tools. To show the work —as on this page— I use synthetic data.

## Status and next phases

The foundation and the sales phase are in production. Next come inventory and shrink with physical counts, purchasing with supplier-portal scrapers and, the most technically interesting one, price comparison against pharmacy chains: an **entity resolution** problem —matching "Paracetamol 500 mg, 10 tablets" to a hand-typed description— before it is a scraping problem.
