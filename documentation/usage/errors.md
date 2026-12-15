# Errors

When a calculation cannot give a meaningful result, **TsGeo** throws an error instead of returning a special value. The error classes are exported by the library:

```typescript
import {NotConvergingError, NotMatchingEllipsoidError} from "tsgeo";
```

Both extend `Error`: they can be identified with `instanceof` or with their `name`.

## NotConvergingError

Vincenty's formulae are iterative. For nearly antipodal points (two points almost opposite on the Earth), the iteration does not converge and these methods throw a `NotConvergingError`:

- `Vincenty.getDistance()` (and `getDistance()`, `getLength()`, `getPerimeter()` with a `Vincenty` calculator)
- `BearingEllipsoidal.calculateBearing()` and `calculateFinalBearing()`
- `BearingEllipsoidal.calculateDestination()` and `calculateDestinationFinalBearing()` (no realistic input is known to make them fail)

`Haversine` and `BearingSpherical` use a spherical model and never throw it: they can be used as a fallback.

```typescript
import {Coordinate, Haversine, NotConvergingError, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let point1 = new Coordinate(0, 0);
let point2 = new Coordinate(0.5, 179.7);

let distance: number;
try {
  distance = point1.getDistance(point2, new Vincenty());
} catch (error) {
  if (!(error instanceof NotConvergingError)) {
    throw error;
  }
  distance = point1.getDistance(point2, new Haversine());
}

console.log(distance); // returns 19950277.254 (meters, with Haversine)
```

## NotMatchingEllipsoidError

A distance is only computed between two coordinates that use the same [ellipsoid](../geometry-resources/ellipsoid.md). Otherwise `Vincenty.getDistance()` and `Haversine.getDistance()` throw a `NotMatchingEllipsoidError`.

```typescript
import {Coordinate, Ellipsoid, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let point1 = new Coordinate(52.5, 13.5);                                       // WGS-84 (default)
let point2 = new Coordinate(52.6, 13.4, Ellipsoid.createDefault('GRS-80'));

point1.getDistance(point2, new Vincenty()); // throws NotMatchingEllipsoidError
```

## RangeError

An invalid argument throws a standard `RangeError`:

- `new Coordinate(lat, lng)` with a latitude outside [-90, 90], a longitude outside [-180, 180], `NaN` or an infinite value
- `Ellipsoid.createDefault(name)` with a name other than `'WGS-84'` or `'GRS-80'`
- `setUnits(type)` of `DecimalMinutes` and `DMS` with a type other than `UNITS_UTF8` or `UNITS_ASCII`

```typescript
import {Coordinate} from "tsgeo";

/* Add the following in a method of TS class */

try {
  new Coordinate(100, 200);
} catch (error) {
  // RangeError: Invalid latitude 100: expected a number between -90 and 90
}
```

## Equal points

Two equal points are not an error: their distance is `0`, and `BearingEllipsoidal` and `BearingSpherical` return a bearing of `0`.
