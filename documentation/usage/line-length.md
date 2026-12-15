# Line length

_Version: 1.1.0_

There is an sample to compute a ellipsoid line length using **TsGeo**.

The Vincenty's formula is used.

```typescript
import {Coordinate, Line, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let line = new Line(
    new Coordinate(52.5, 13.5),
    new Coordinate(52.6, 13.4)
);

console.log(line.getLength(new Vincenty())); // returns 13032.296
```

## Try it

The same line, measured with Haversine and Vincenty. Drag the points or click on the map to change the line.

<CompareDistance compact preset="line-length" />
