## Why this is here

Stated plainly, because it matters: **this is not a client project.** It is a method demonstration. The other cases on this site are systems we built and someone uses; this one is the tool you use to decide whether a process is in statistical control, built on synthetic data so it can be broken on purpose.

It is here because Eduardo Farfán, FarfanLab's founder, trained as a biotechnology engineer, and statistical process control is the bridge between that training and the data work we do today. It is the same idea applied to a filling line instead of a database: separating the variation that is inherent to the process from the variation that means something.

## Two questions, and they are not the same

A process raises two different questions, and confusing them is the most common mistake:

**Is it in control?** That is, does it behave today the way it behaved yesterday? The control chart answers that, and it has nothing to do with what the customer asked for. A process can be perfectly stable and still produce scrap in an entirely predictable way.

**Is it capable?** That is, does what it produces fit inside the tolerance? Cp and Cpk answer that. And it only makes sense to ask once the first question is settled: assessing the capability of an unstable process means measuring something that has already changed.

## Where the limits come from

Control limits are **not** the specification. They are not set by the customer or by wishful thinking: they are computed from the process itself while it was stable, at three sigma from its center. They are the voice of the process, not the voice of the buyer.

That is why the limits in the demo do not move when you move the process. If they were recalculated from the shifted data, they would settle around the new behavior and never detect anything: the chart would report that all is well while the process drifted away.

## The rules

A point beyond the limits is the obvious signal, and the least interesting one. The others catch small shifts that no single point gives away: two of three consecutive points beyond two sigma, or eight in a row on the same side of the center line. Eight consecutive points above the center is not bad luck —its probability is below one in a hundred— it is a process that has already moved.

And a warning that costs money on the floor: adjusting a process that is already in control makes it worse. If the variation is the usual, common-cause variation and someone moves the machine to correct a high point, all they added was variation of their own. That is tampering, and the first job is to tell common causes from special causes.

## What the demo shows

Thirty subgroups of five units. Shift the mean and widen the variation, and watch which of the two the chart catches first. With a small shift —0.4 mL— the chart is already full of signals while Cpk still reads acceptably: the chart knows before the indices do. And note the correct reading order: if the range chart has gone out of control, the X̄ chart can no longer be trusted, because its limits were computed from a spread that no longer exists.
