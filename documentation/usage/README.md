# Usage

**TsGeo** use mainly the class `Coordinate` for operation.

**TsGeo** use a `DistanceInterface` to compute a distance between 2 coordinates. Two interface are already defined in library:
- [Vincenty’s Formula](https://en.wikipedia.org/wiki/Vincenty%27s_formulae)
- [Haversine Formula](https://en.wikipedia.org/wiki/Haversine_formula)

There is an sample of code integration using **Vincenty’s Formula**:

```typescript
import {Coordinate, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate1 = new Coordinate(19.820664, -155.468066); // Mauna Kea Summit
let coordinate2 = new Coordinate(20.709722, -156.253333); // Haleakala Summit

console.log(coordinate1.getDistance(coordinate2, new Vincenty())); // returns 128130.850 (meters; ≈128 kilometers)
```

There is an sample of code integration using **Haversine Formula**:

```typescript
import {Coordinate, Haversine} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate1 = new Coordinate(19.820664, -155.468066); // Mauna Kea Summit
let coordinate2 = new Coordinate(20.709722, -156.253333); // Haleakala Summit

console.log(coordinate1.getDistance(coordinate2, new Haversine())); // returns 128384.515 (meters; ≈128 kilometers)
```

Both points must use the same ellipsoid, otherwise `getDistance()` throws a `NotMatchingEllipsoidError`. Vincenty's formula is iterative: for nearly antipodal points it does not converge and throws a `NotConvergingError`, while Haversine always returns a result. See [Errors](errors.md).

More complex operations are possible. Please visit the following sections.

## In this section

- [Line length](line-length.md)
- [Polyline](polyline.md)
- [Polygon](polygon.md)
- [Simplify](simplify.md)
- [Errors](errors.md)
