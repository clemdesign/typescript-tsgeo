![TsGeo](documentation/images/tsgeo.jpg)

# TsGeo - A Simple Geo Library for [TypeScript](https://www.typescriptlang.org/)

TsGeo provides abstractions to geographical coordinates (including support for different ellipsoids) and allows you to calculate geographical distances between coordinates with high precision.

This library can be used in [TypeScript](https://www.typescriptlang.org/) project, for instance application under:
- [Angular](https://angular.io/)
- [Ionic](https://ionicframework.com)
- ...

This project is an adaptation of [phpgeo](https://github.com/mjaschen/phpgeo) of [mjaschen](https://github.com/mjaschen).

- [Documentation](#documentation)
- [Installation](#installation)
- [Migrating from 1.x](#migrating-from-1x)
- [Features](#features)
- [Examples/Usage](#examplesusage)
  - [Distance between two coordinates \(Vincenty's Formula\)](#distance-between-two-coordinates-vincentys-formula)
  - [Simplifying a polyline](#simplifying-a-polyline)
  - [Polygon contains a point \(e.g. "GPS geofence"\)](#polygon-contains-a-point-eg-gps-geofence)
  - [Formatted output of coordinates](#formatted-output-of-coordinates)
    - [Decimal Degrees](#decimal-degrees)
    - [Degrees/Minutes/Seconds \(DMS\)](#degreesminutesseconds-dms)
    - [GeoJSON](#geojson)
- [Credits](#credits)
- [License](#license)


## Documentation

The complete documentation of **TsGeo** is available in the [`documentation/`](https://github.com/clemdesign/typescript-tsgeo/tree/master/documentation) directory of this repository.


## Installation

TsGeo requires [Node.js](https://nodejs.org/) 22 or later. It is shipped both as ES modules and as CommonJS, with TypeScript declarations.

### NPM Installation (Preferred)

From the root of your project, type:

    npm install tsgeo

Then import what you need from the package root:

```typescript
import {Coordinate, Vincenty} from "tsgeo";
```

CommonJS projects can use `const {Coordinate, Vincenty} = require("tsgeo");`.

### Manual Installation

Download the zip version of this repository and copy the content of the `/src` sub-directory into your application project, or build the compiled JavaScript version yourself:

    npm ci
    npm run build

The compiled files are then in `/dist` (`/dist/esm` and `/dist/cjs`).

## Migrating from 1.x

Version 2.0.0 exposes the whole library from the package root: deep imports such as `tsgeo/Coordinate` no longer work.

```typescript
// 1.x
import {Coordinate} from "tsgeo/Coordinate";
import {Vincenty}   from "tsgeo/Distance/Vincenty";
import {GeoJSON}    from "tsgeo/Formatter/Polyline/GeoJSON";

// 2.0
import {Coordinate, Vincenty, PolylineGeoJSON} from "tsgeo";
```

The GeoJSON formatters and formatter interfaces are prefixed with their geometry (`CoordinateGeoJSON`, `PolylineGeoJSON`, `PolygonGeoJSON`, `CoordinateFormatterInterface`…), and the ellipsoidal bearing calculator is now named `BearingEllipsoidal`. See the [CHANGELOG](CHANGELOG.md) for the complete list.

## Features

TsGeo provides the following features (follow the links for examples):

- abstractions of several geometry objects (coordinate/point, line, polyline/GPS track, polygon.
- support for different ellipsoids, e. g. WGS-84
- length/distance/perimeter calculations with different implementations (Haversine, Vincenty)
- Geofence calculation,  i. e. answering the question "Is this point contained in that area/polygon?"
- formatting and output of geometry objects (GeoJSON, nice strings, e. g. `18° 54′ 41″ -155° 40′ 42″`)
- calculation of a destination point for a given starting point,
  bearing angle, and distance (spherical or with Vincenty's formula)
- calculation of the perpendicular distance between a point and a line
- getting segments of a polyline/polygon.
- reversing direction of polyline/polygon.
- simplifying polylines/polygons (Douglas-Peucker or bearing-based).

## Examples/Usage

This list is incomplete, please visit the [phpgeo documentation site](https://phpgeo.marcusjaschen.de/)
for the full monty of documentation and examples!

### Distance between two coordinates (Vincenty's Formula)

Use the calculator object directly:

```typescript

import {Coordinate, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate1 = new Coordinate(19.820664, -155.468066); // Mauna Kea Summit
let coordinate2 = new Coordinate(20.709722, -156.253333); // Haleakala Summit

let calculator = new Vincenty();

console.log(calculator.getDistance(coordinate1, coordinate2)); // returns 128130.850 (meters; ≈128 kilometers)
```

or call the `getDistance()` method of a Coordinate object by injecting a calculator object:

```typescript
import {Coordinate, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate1 = new Coordinate(19.820664, -155.468066); // Mauna Kea Summit
let coordinate2 = new Coordinate(20.709722, -156.253333); // Haleakala Summit

console.log(coordinate1.getDistance(coordinate2, new Vincenty())); // returns 128130.850 (meters; ≈128 kilometers)
```

### Simplifying a polyline

Polylines can be simplified to save storage space or bandwidth. Simplification is done with the [Ramer–Douglas–Peucker algorithm](https://en.wikipedia.org/wiki/Ramer–Douglas–Peucker_algorithm) (AKA Douglas-Peucker algorithm).

```typescript
import {Coordinate, Polyline, SimplifyDouglasPeucker} from "tsgeo";

/* Add the following in a method of TS class */

let polyline = new Polyline();
polyline.addPoint(new Coordinate(10.0, 10.0));
polyline.addPoint(new Coordinate(20.0, 20.0));
polyline.addPoint(new Coordinate(30.0, 10.0));

// remove all points which perpendicular distance is less
// than 1500 km from the surrounding points.
let processor = new SimplifyDouglasPeucker(1500000);
let simplified = processor.simplify(polyline);

// simplified is the polyline without the second point (which
// perpendicular distance is ~1044 km and therefore below
// the simplification threshold)
console.log(simplified.getNumberOfPoints()); // returns 2
```

A bearing-based processor (`SimplifyBearing`) is also available, see the [documentation](https://github.com/clemdesign/typescript-tsgeo/tree/master/documentation/usage/simplify.md).

### Polygon contains a point (e.g. "GPS geofence")

TsGeo has a polygon implementation which can be used to determinate if a point is contained in it or not.
A polygon consists of at least three points. Points are instances of the `Coordinate` class.

**Warning:** The calculation gives wrong results if the polygons has points on both sides of the 180/-180 degrees meridian.

```typescript

import {Coordinate, Polygon} from "tsgeo";

/* Add the following in a method of TS class */

let geofence = new Polygon();

geofence.addPoint(new Coordinate(-12.085870,-77.016261));
geofence.addPoint(new Coordinate(-12.086373,-77.033813));
geofence.addPoint(new Coordinate(-12.102823,-77.030938));
geofence.addPoint(new Coordinate(-12.098669,-77.006476));

let outsidePoint = new Coordinate(-12.075452, -76.985079);
let insidePoint = new Coordinate(-12.092542, -77.021540);

console.log(geofence.contains(outsidePoint)); // returns false: the point is outside the polygon
console.log(geofence.contains(insidePoint)); // returns true: the point is inside the polygon
```

### Formatted output of coordinates

You can format a coordinate in different styles.

#### Decimal Degrees

```typescript

import {Coordinate, DecimalDegrees} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(19.820664, -155.468066); // Mauna Kea Summit

console.log(coordinate.format(new DecimalDegrees()));
```

#### Degrees/Minutes/Seconds (DMS)

```typescript

import {Coordinate, DMS} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(18.911306, -155.678268); // South Point, HI, USA

let formatter = new DMS();

console.log(coordinate.format(formatter)); // 18° 54′ 41″ -155° 40′ 42″

formatter.setSeparator(", ")
    .useCardinalLetters(true)
    .setUnits(DMS.UNITS_ASCII);

console.log(coordinate.format(formatter)); // 18° 54' 41" N, 155° 40' 42" W
```

#### GeoJSON

```typescript

import {Coordinate, CoordinateGeoJSON} from "tsgeo";

/* Add the following in a method of TS class */

let coordinate = new Coordinate(18.911306, -155.678268); // South Point, HI, USA

console.log(coordinate.format(new CoordinateGeoJSON())); // { "type" : "point" , "coordinates" : [ -155.678268, 18.911306 ] }
```

## Credits

**TsGeo** is a TypeScript adaptation of [phpgeo](https://github.com/mjaschen/phpgeo), the PHP library by [Marcus Jaschen](https://github.com/mjaschen). Its features, algorithms and documentation are based on phpgeo, whose full documentation is available at https://phpgeo.marcusjaschen.de/.

## License

Copyright (c) 2018 [clemdesign](https://github.com/clemdesign/).

For use under the terms of the [MIT](http://www.opensource.org/licenses/mit-license.php) license. 
