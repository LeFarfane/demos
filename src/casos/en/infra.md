## The context

The two systems we use as examples on this site —a pharmacy's data platform and a specialty medical center's scheduling system— do not live in anyone's cloud: the pharmacy's data runs on a server we administer ourselves, and the scheduling system on a machine inside the clinic itself. Building them was half the work. The other half is the question that almost never comes up in the kickoff meeting: if something does not run one night, who finds out, and when?

## What is underneath

A Debian server for the data and a machine inside the clinic for scheduling. On both, the same pieces split into layers, each with a single job:

- **Docker Compose**, so each system lives in its own containers, with its own database and its own variables, independent of whatever else is installed on the machine.
- **systemd timers** rather than cron: they are registered like any other unit, inspected with `systemctl`, and they leave their trace in the system journal.
- **Cloudflare Tunnel** as the only route out to the internet. Not a single port is open on either router: each tunnel dials out from the inside, and what gets published is published by hostname, not by IP address.
- **Uptime Kuma** monitoring both from the server, with **rclone** and **pg_dump** moving backups around.

## The heartbeat

Monitoring that something happened is easy. The hard part is finding out that something **did not** happen.

So the nightly pipeline does not report when it fails: it reports when it succeeds. As the last stage closes, it sends a heartbeat to Uptime Kuma, which is expecting it inside a time window. If the heartbeat never arrives —because the process died, because the server shut down, because someone unplugged something by accident— the silence is the alarm, and the alert lands in Discord. A dead process cannot send its own error report; a dead process can only go quiet.

## When something fails

The pipeline stops at the stage that failed, and the later stages never run. That is deliberate: we would rather the dashboards keep yesterday's data with a visible notice than fill up with a partial load nobody knows how to read. An old number labeled as old is honest; an incomplete number that looks current is a trap.

## Backups

`pg_dump` every night, thirty days of retention on the local disk, and one copy off-site. Local retention covers the ordinary accident —someone deleted something on Tuesday—; the remote copy covers the accident that takes the whole machine.

## What the demo shows

Ninety simulated weeknights, shaped the way the real ones are: mostly clean, a few slow, and three failures with different causes. Pick a square to see that night's six stages and how long each one took, and pick a failure to see the full trace: where it stopped, when the silence was noticed, and when the alert went out.
