## The problem

The client is a security provider for Grupo Walmart: it installs, operates and monitors the alarm systems in the stores. Every fault travels the same road (someone reports it, someone schedules it, someone goes, someone bills it) and every stretch lived somewhere different: the monitoring center, email, the phone, the technician's notebook and the invoicing system. The same data was typed in several times and follow-up depended on memory.

The assignment was to join that road, **from alert to invoice, without entering anything twice**.

## First, do not overbuild

None of the large pieces was programmed from scratch. Tickets live in Zammad, inventory in InvenTree and work orders in Zoho FSM, which already comes with the technician's app, photos and signatures. What we built is what did not exist: the board for scheduling visits, the rules that tell a fault from noise, and the bridge that keeps every system in agreement.

There was a reversal, too. The first version used ODK forms for the technicians; once compared against Zoho FSM it was archived, backup included, because the second option also covered the work order, the appointment and the invoice.

## What we built

- **One way in.** The monitoring alert, the email and the phone call all end up as the same kind of ticket, with store, fault type, priority and deadline. The coordinator decides with one button: schedule the visit, reject it, or ignore that alert at that store.
- **Rules against alert fatigue.** An alarm system talks all day, and most of it resolves on its own. One ticket is opened per store and fault for as long as it stays open; repeats are logged on it; and if many stores go quiet at once, a single general-outage alert goes out. The thresholds were not guesses: thirty days of history were replayed before switching them on.
- **From schedule to work order, no typing.** Once a technician and a date are set, the bridge creates the work order with the estimated parts and dispatches the appointment to the technician's phone. In the end-to-end test it took nine seconds.
- **Inventory per technician.** When the visit ends, the parts used leave that technician's stock. If more was reported than was on hand, what exists is deducted and a note records the difference for the office to review. The system neither invents stock nor hides the shortfall.
- **The invoice starts as a draft.** Linked to its work order, with the service and the parts. Nothing is sent or fiscally certified on its own: that step belongs to a person.

## Asking without nagging

The work order platform does not send outbound notifications on the plan the pilot uses, so the bridge has to ask. Asking every five minutes spends hundreds of requests on a visit that has not started yet. Instead, **each appointment sets its own pace**: every six hours when it is more than a day away, every ten minutes when it is about to start, every fifteen early in the job, and never in the middle of the night. Any change to the ticket triggers a check immediately.

## When something fails

The status of each appointment is stored on the ticket itself, not in the bridge's memory: a restart loses nothing and never deducts parts twice. Errors show up as an internal note on the ticket, where the person who can fix them is already looking. Messages between systems are signed, and only what the other side confirms counts as delivered.

Backups run daily, with a copy on another machine, and once a month they are restored into a disposable database to prove they work. A backup nobody has restored is an assumption.

## Where it stands today

In pilot. For as long as it lasts, no automated message reaches the end customer: reports and alerts stay within the team until operations signs off on them.

## What the demo shows

Invented stores, faults and thresholds; the real ones are not published, because these are security systems. Follow a ticket step by step, including the day the technician uses more parts than they were carrying, change the rules to see how many tickets would be opened, and compare the adaptive pace against a fixed clock.
