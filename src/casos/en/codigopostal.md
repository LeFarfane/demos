## The problem

Thousands of loose coordinates in a file and a question that sounds trivial: which postal code does each one belong to? Trivial until you try it. There is no formula that turns a latitude and a longitude into a postal code: you have to ask someone who holds the polygons, and that someone is a public service with rules of its own.

## Two sources, depending on where the point lands

In the United States the census publishes **ZCTA** areas, the official approximation of postal codes as territory. When a coordinate falls there, the answer comes back directly and it is reliable.

Outside that territory the tool uses **OpenStreetMap reverse geocoding**. It is a free, community-run service, so the rule is not how fast I may query it but how slowly I should.

## The hard case: the boundary

A point in the middle of a zone holds no mystery. The problem is the ones that land right on the line between two codes: there, an error of a few meters in the geocoding changes the answer, and the same address can resolve differently from one run to the next.

The fix was not to demand more precision from the service, but to stop treating each point as if it stood alone. Neighboring points, within a radius, vote on the zone. If the majority reaches the agreement threshold, that is the answer; if it does not, the point comes out flagged as uncertain instead of coming out with an invented one.

That last part is what matters. A value flagged as doubtful costs five minutes of review; a wrong value wearing the face of certainty costs far more, and it surfaces late.

## Respecting the service

Three decisions you cannot see that hold up everything else: a rate of one request per second, a cache that never asks twice for what is already resolved, and the ability to resume a file where it stopped. Without them, processing thousands of coordinates ends in a blocked address and half-finished work you have to start over.

All of it in standard-library Python, with no external dependencies: copy it onto a machine and it runs.

## What the demo shows

Six fictional zones and 540 simulated coordinates. The geocoding service is wrong about 11 % of the time, almost always next to a boundary — just like real life. Move the radius and the threshold and watch the trade: raising the threshold drives the error near zero, but sends more and more points to manual review. There is no correct value; there is a decision, and it depends on which mistake costs you more.
