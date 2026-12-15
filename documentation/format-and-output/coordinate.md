# Coordinate

**TsGeo** allow to format `Coordinate` class into several outputs representation.

**TsGeo** allow to format the output in different styles:
- Decimal Degrees
- Decimal Minutes
- DMS
- GeoJSON

### Decimal Degrees

```typescript
import {Coordinate, DecimalDegrees} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(19.820664, -155.468066);

console.log(coordinate.format(new DecimalDegrees()))         // Display "19.82066 -155.46807"
console.log(coordinate.format(new DecimalDegrees(', ', 3)))  // Display "19.821, -155.468"
```

### Decimal Minutes

```typescript
import {Coordinate, DecimalMinutes} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(43.62310, -70.20787);
let formatter  = new DecimalMinutes();

console.log(coordinate.format(formatter))         // Display "43° 37.386′ -070° 12.472′"

formatter.setSeparator(', ')
      .useCardinalLetters(true)
      .setUnits(DecimalMinutes.UNITS_ASCII);

console.log(coordinate.format(formatter))         // Display "43° 37.386' N, 070° 12.472' W"

```

### DMS

```typescript
import {Coordinate, DMS} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(18.911306, -155.678268);
let formatter  = new DMS();

console.log(coordinate.format(formatter))         // Display "18° 54′ 41″ -155° 40′ 42″"

formatter.setSeparator(', ')
      .useCardinalLetters(true)
      .setUnits(DMS.UNITS_ASCII);

console.log(coordinate.format(formatter))         // Display "18° 54' 41" N, 155° 40' 42" W"

```

`setUnits()` of `DecimalMinutes` and `DMS` accepts `UNITS_UTF8` (default) or `UNITS_ASCII`; any other value throws a `RangeError`.

The value is rounded before it is split into degrees, minutes and seconds: `DMS` rounds to the second and `DecimalMinutes` to the number of decimals of `setDigits()`, and the rounding carries over to the next minute or degree. `new Coordinate(10.9999999, 20.9999999)` gives `11° 00′ 00″ 021° 00′ 00″` with `DMS` and `11° 0.000′ 021° 0.000′` with `DecimalMinutes`, never 60 seconds or 60 minutes.

### GeoJSON

```typescript
import {Coordinate, CoordinateGeoJSON} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(18.911306, -155.678268);

console.log(coordinate.format(new CoordinateGeoJSON()))         // Display "{"type":"Point","coordinates":[-155.678268,18.911306]}"
```

## Try it

Choose a coordinate and the options of each formatter.

<CompareFormat compact />
