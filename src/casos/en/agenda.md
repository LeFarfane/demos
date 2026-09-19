## The problem

The business is not a clinic: it rents consulting rooms with services included —power, water, maintenance and a front desk— to about twenty independent physicians. Every appointment goes through the front desk, physicians' availability changes every week, and the schedule lived in paper notebooks.

## What was deliberately not built

Half the work was deciding what was **not** needed: medical records, prescriptions, invoicing, online payments, patient self-booking, a native app. Storing no health data removes the regulatory reasons that usually argue against building custom, and that same rule set ruled out more than a dozen commercial products: some capped the number of calendars, others charged per physician, others shipped a medical record nobody would use.

For each patient the system stores a name, a phone number and whether it's a first visit. Nothing else.

## What I built

- **The day's board.** Every physician in a column, plus a "Right now" rail that answers what the front desk asks every minute: who is in the waiting room, who is running late and who still has to pay. The per-physician view is built for answering the phone: you go in by doctor, not by time, and free slots are written out ("Free · 2 h 30 min").
- **Eight states, derived rather than stored.** The database holds one status and three timestamps; "running late" is a reading of the clock. The same function computes the state on the server and in the browser, so the board and the side panel never disagree.
- **Zero double bookings.** Each appointment occupies a physician and a room at the same time. A PostgreSQL exclusion constraint (`EXCLUDE USING gist` over time ranges) stops two receptionists from booking the same slot in the same second.
- **Official WhatsApp.** A reminder 48 business hours ahead —counted against the clinic's real hours— with a button to confirm. Templates never mention the specialty: "appointment with Dr. Ramírez, room 3" is fine; the specialty can reveal health information.
- **QR check-in.** A poster at the front desk opens a page on the patient's own phone: they type their number and recognize themselves ("Are you Rosa M., 10:00 with Dr. Ortiz?"). It asks for all ten digits, not the last four, and a cancelled appointment answers exactly like a number that doesn't exist: nobody can enumerate who is coming today.
- **No passwords for physicians.** Each one gets a signed link and an iCal feed to see their week in their own calendar; if a link leaks, it is regenerated and the old one stops working.

## Decisions that came from real use

The front desk moved to 12-inch tablets, and several interface decisions came from that: removing everything that depended on hover, having the board change color on its own as the minutes pass, making payment a badge on top of the state —patients can pay before or after the visit— and letting the schedule be printed each morning in case the system goes down.

## Operations

Docker Compose on my own server, published through Cloudflare Tunnel with no open ports; a nightly `pg_dump` from day one, 30 days kept locally plus a copy in Google Drive; and a test script for every critical rule: double bookings, the appointment lifecycle, QR check-in and the WhatsApp inbox.
