## Why this is here

Plainly, because it matters: **this is not a client project.** It is a method demonstration. The other cases in this portfolio are systems I built and someone uses; this one is the tool you use to decide whether a process is under control, built on simulated data so it can be broken on purpose.

It is here because my training is biotechnology engineering, and statistical process control is the bridge between that training and the data work I do today. It is the same idea applied to a filling line instead of a database: telling the variation that is normal apart from the variation that means something.

## Two questions, and they are not the same

A process raises two different questions, and mixing them up is the most common mistake:

**Is it under control?** That is, does it behave today the way it behaved yesterday? The control chart answers that, and it has nothing to do with what the customer asked for. A process can be perfectly stable and still be producing garbage in an entirely predictable way.

**Is it capable?** That is, does what it produces fit inside the tolerance? Cp and Cpk answer that. And it only makes sense to ask after the first one: measuring the capability of an unstable process is measuring something that has already changed.

## Where the limits come from

Control limits are **not** the specification. They are not set by the customer or by hope: they are computed from the process itself while it was stable, at three sigma from its center. They are the voice of the process, not the voice of the buyer.

That is why the limits in the demo do not move when you move the process. If they were recomputed from the shifted data, they would settle around the new behavior and never detect anything: the chart would say all is well while the process drifts away.

## The rules

A point outside the limits is the obvious signal, and the least interesting one. The others catch small shifts that no single point gives away: two out of three points beyond two sigma, or eight in a row on the same side of the center line. Eight consecutive points above the center is not bad luck —it is a probability below one in a hundred— it is a process that has already moved.

And a warning that costs money on the floor: adjusting a process that is under control makes it worse. If the variation is the usual one and someone tweaks the machine to correct a high point, all they added was new variation. You have to know which kind of cause you are looking at first.

## What the demo shows

Thirty subgroups of five pieces. Shift the mean and widen the spread, and watch which of the two the chart catches first. With a small shift —0.4 mL— the chart is already full of signals while Cpk still looks decent: the chart knows before the indices do. And notice the right reading order: if the range chart went out, the means chart can no longer be trusted, because its limits were computed from a spread that no longer exists.
