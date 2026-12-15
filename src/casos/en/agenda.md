## The problem

The business is not a clinic: it leases consulting rooms with services included —utilities, maintenance and a front desk— to some twenty independent physicians. Every appointment goes through the front desk, physician availability changes week to week, and the schedule lived in paper notebooks.

## What was deliberately not built

Half the work was deciding what was **not** needed: medical records, prescriptions, invoicing, online payments, patient self-booking, a native app. Storing no health data removes the regulatory exposure that normally argues against building in-house, and that same criterion eliminated more than a dozen commercial products: some capped the number of calendars, others charged per physician, others bundled an electronic health record nobody was going to use.

For each patient the system stores a name, a phone number and whether it is a first visit. Nothing else.

## What we built

- **The day board.** Every physician in a column, plus a "Right now" rail that answers what the front desk asks every minute: who is in the waiting room, who is running late and who still has to pay. The per-physician view is built for answering the phone: you enter by doctor, not by time, and open slots are spelled out ("Free | 2 h 30 min").
- **Eight statuses, derived rather than stored.** The database holds one status and three timestamps; "running late" is a reading of the clock. The same function computes the status on the server and in the browser, so the board and the side panel never disagree.
- **Zero double bookings.** Each appointment occupies a physician and a room at the same time. A PostgreSQL exclusion constraint (`EXCLUDE USING gist` over time ranges) prevents two receptionists from booking the same slot in the same second.
- **The official WhatsApp API.** A reminder 48 business hours ahead —counted against the center's real opening hours— with a button to confirm. Templates never mention the specialty: "appointment with Dr. Ramírez, room 3" is acceptable; the specialty itself can disclose health information.
- **QR check-in.** A poster at the front desk opens a page on the patient's own phone: they enter their number and identify themselves ("Are you Rosa M., 10:00 with Dr. Ortiz?"). It asks for all ten digits, not the last four, and a canceled appointment answers exactly like a number that does not exist: nobody can enumerate who is coming in today.
- **Passwordless access for physicians.** Each one gets a signed URL and an iCal subscription to see their week in their own calendar; if a link leaks, it is rotated and the previous one stops working.

## Decisions that came out of real use

The front desk moved to 12-inch tablets, and several interface decisions came from that: removing everything that depended on hover, having the board change color on its own as the minutes pass, making payment a badge on top of the status —patients can pay before or after the visit— and letting the schedule be printed every morning in case the system goes down.

## Operations

Docker Compose on a machine inside the clinic, published through Cloudflare Tunnel with no inbound ports open; a nightly `pg_dump` from day one, with 30-day local retention and a copy in Google Drive; and an automated test for every critical rule: double bookings, the appointment lifecycle, QR check-in and the WhatsApp inbox.
