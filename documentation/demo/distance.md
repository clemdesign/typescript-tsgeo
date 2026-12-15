# Compare distances

**TsGeo** computes the distance between two coordinates with one of two formulas, both implementing `DistanceInterface`:

- **Haversine** considers the Earth as a **sphere**, whose radius is the arithmetic mean radius of the ellipsoid of the coordinates (6,371,008.8 m for WGS-84). It is fast and always gives a result.
- **Vincenty** computes the distance on the **ellipsoid** itself (the Earth is flattened at the poles). It is accurate to the millimeter, but iterative: it is slower, and it does not converge for nearly antipodal points: it then throws a `NotConvergingError` (see [Errors](../usage/errors.md)).

The difference between both formulas stays below 0.6 %: about 0.2 % between Mauna Kea and Haleakala (≈ 250 m for 128 km), 0.27 % between Paris and New York (≈ 16 km). Use Vincenty when precision matters, Haversine when speed or robustness matters.

The ellipsoid also matters for Vincenty. WGS-84 (used by GPS) and GRS-80 differ by less than a millimeter, but an older ellipsoid such as Clarke 1866 moves the Paris – New York distance by about 165 m.

<CompareDistance />

```typescript
import {Coordinate, Ellipsoid, Haversine, Vincenty} from "tsgeo";

let ellipsoid = Ellipsoid.createDefault('GRS-80'); // WGS-84 when omitted
let a = new Coordinate(19.820664, -155.468066, ellipsoid);
let b = new Coordinate(20.709722, -156.253333, ellipsoid);

a.getDistance(b, new Haversine());
a.getDistance(b, new Vincenty());
```

See also: [Coordinate](../geometry-resources/coordinate.md), [Ellipsoid](../geometry-resources/ellipsoid.md), [Line length](../usage/line-length.md).
