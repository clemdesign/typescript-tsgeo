# Simplify

Polylines can be simplified to save storage space or bandwidth. **TsGeo** provides two simplification processors, adapted from [phpgeo](https://github.com/mjaschen/phpgeo/tree/main/src/Processor/Polyline).

Both processors implement `SimplifyInterface` and never change the original geometry: they return a new one. The first and the last point are always kept.

## Douglas-Peucker

`SimplifyDouglasPeucker` uses the [Ramer–Douglas–Peucker algorithm](https://en.wikipedia.org/wiki/Ramer%E2%80%93Douglas%E2%80%93Peucker_algorithm) (AKA Douglas-Peucker algorithm). Points whose perpendicular distance to the simplified line is below the _tolerance_ (in meters) are removed.

```typescript
import {Coordinate}             from "tsgeo/Coordinate";
import {Polyline}               from "tsgeo/Polyline";
import {SimplifyDouglasPeucker} from "tsgeo/Processor/Polyline/SimplifyDouglasPeucker";

/* Add the following in a method of TS class */

let polyline = new Polyline();
polyline.addPoint(new Coordinate(10.0, 10.0));
polyline.addPoint(new Coordinate(20.0, 20.0));
polyline.addPoint(new Coordinate(30.0, 10.0));

// remove all points which perpendicular distance is less
// than 1500 km from the surrounding points.
let processor = new SimplifyDouglasPeucker(1500000);
let simplified = processor.simplify(polyline);

// the second point is removed: its perpendicular distance
// is ~1044 km, below the simplification threshold
console.log(simplified.getNumberOfPoints()); // returns 2
```

## Bearing

`SimplifyBearing` walks through the points and removes each point where the bearing (direction) changes by less than the _bearing angle_ (in degrees).

```typescript
import {Coordinate}      from "tsgeo/Coordinate";
import {Polyline}        from "tsgeo/Polyline";
import {SimplifyBearing} from "tsgeo/Processor/Polyline/SimplifyBearing";

/* Add the following in a method of TS class */

let track = new Polyline();
track.addPoint(new Coordinate(52.5, 13.5));
track.addPoint(new Coordinate(52.6, 13.51));
track.addPoint(new Coordinate(52.7, 13.52));
track.addPoint(new Coordinate(52.8, 13.6));
track.addPoint(new Coordinate(52.9, 13.7));

let simplified = new SimplifyBearing(10).simplify(track);

for (const point of simplified.getPoints()) {
  console.log(point.getLat() + ', ' + point.getLng());
}
```

This snippet display the following data:
> 52.5, 13.5  
> 52.7, 13.52  
> 52.9, 13.7

## Public Methods

> `constructor(tolerance: number)` (`SimplifyDouglasPeucker`)

Build a processor with the perpendicular distance threshold _tolerance_, in meters.

> `constructor(bearingAngle: number)` (`SimplifyBearing`)

Build a processor with the bearing change threshold _bearingAngle_, in degrees.

> `simplify(polyline: Polyline)`

Return the simplified _polyline_ (`Polyline`). A polyline with less than 3 points is returned unchanged (as a copy).

> `simplifyGeometry(geometry: GeometryInterface)`

Return the simplified _geometry_ (`GeometryInterface`). Accepts a `Polyline` or a `Polygon`; a polygon with 3 points or less is returned unchanged (as a copy). Any other geometry is returned as is.

---

[← Previous: Polygon](polygon.md) | [Contents](../README.md) | [Next: Format and Output →](../format-and-output/README.md)
