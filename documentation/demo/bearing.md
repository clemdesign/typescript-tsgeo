# Compare bearings

A **bearing** is the direction from one point to another, in degrees clockwise from the north (0° = north, 90° = east). On a curved surface, the direction changes along the way: the **initial bearing** is the direction when leaving the first point, the **final bearing** the direction when arriving at the second one.

**TsGeo** provides two bearing calculators, both implementing `BearingInterface`:

- `BearingSpherical` uses great circle formulas on a sphere (radius 6,371,009 m).
- `BearingEllipsoidal` uses Vincenty's inverse and direct formulas on the ellipsoid of the coordinates.

Both offer:

| Method | Returns |
|---|---|
| `calculateBearing(point1, point2)` | Initial bearing from `point1` to `point2`, in degrees |
| `calculateFinalBearing(point1, point2)` | Final bearing when arriving at `point2`, in degrees |
| `calculateDestination(point, bearing, distance)` | `Coordinate` reached from `point` with a bearing (degrees) and a distance (meters) |

`BearingEllipsoidal` also provides `calculateDestinationFinalBearing(point, bearing, distance)`. For nearly antipodal points, Vincenty's formulae do not converge and `BearingEllipsoidal` throws a `NotConvergingError`; `BearingSpherical` always gives a result (see [Errors](../usage/errors.md)). For two equal points, both return a bearing of `0`.

<CompareBearing />

```typescript
import {BearingEllipsoidal, BearingSpherical, Coordinate} from "tsgeo";

let paris = new Coordinate(48.856613, 2.352222);
let newYork = new Coordinate(40.712776, -74.005974);

new BearingSpherical().calculateBearing(paris, newYork);
new BearingEllipsoidal().calculateBearing(paris, newYork);

let destination = new BearingEllipsoidal().calculateDestination(paris, 45, 1000000); // 1,000 km to the north-east
```
