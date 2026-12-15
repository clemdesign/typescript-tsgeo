# Polygon

**TsGeo** allow to format `Polygon` class into GeoJSON output representation.

There are 2 ways to format output:
- Using FormatterInterface
- Using Polygon class

The ring is closed as GeoJSON requires ([RFC 7946](https://datatracker.ietf.org/doc/html/rfc7946#section-3.1.6)): the first point is repeated at the end, unless the polygon already ends with it. A polygon of fewer than 3 points gives an empty string.

### Using FormatterInterface

```typescript
import {Coordinate, Polygon, PolygonGeoJSON} from "tsgeo";

/* Add the following in a method of TS class */

let polygon = new Polygon();

polygon.addPoint(new Coordinate(10, 20));
polygon.addPoint(new Coordinate(20, 40));
polygon.addPoint(new Coordinate(30, 40));
polygon.addPoint(new Coordinate(30, 20));

let formatter = new PolygonGeoJSON();

console.log(formatter.format(polygon)); 
```

This snippet display the following data:
> {"type":"Polygon","coordinates":[[[20,10],[40,20],[40,30],[20,30],[20,10]]]}

### Using Polygon class

```typescript
import {Coordinate, Polygon, PolygonGeoJSON} from "tsgeo";

/* Add the following in a method of TS class */

let polygon = new Polygon();

polygon.addPoint(new Coordinate(10, 20));
polygon.addPoint(new Coordinate(20, 40));
polygon.addPoint(new Coordinate(30, 40));
polygon.addPoint(new Coordinate(30, 20));

console.log(polygon.format(new PolygonGeoJSON())); 
```

This snippet display the following data:
> {"type":"Polygon","coordinates":[[[20,10],[40,20],[40,30],[20,30],[20,10]]]}
