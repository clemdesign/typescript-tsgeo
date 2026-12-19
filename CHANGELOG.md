# Change Log

All notable changes to `clemdesign/tsgeo` will be documented in this file.

Updates should follow the [Keep a CHANGELOG](http://keepachangelog.com/) principles.

## [2.0.0] - 2026-12-19

Breaking release: the package now has a single entry point. See "Migrating from 1.x" below.

### Added

- Polyline/Polygon simplification processors `SimplifyDouglasPeucker` and `SimplifyBearing` (`Processor/Polyline`), adapted from phpgeo
- `PerpendicularDistance` utility (`Utility`)
- User documentation in `documentation/`
- Single entry point `src/index.ts`: `import {Coordinate, Vincenty} from "tsgeo"`
- ES modules and CommonJS builds (`dist/esm`, `dist/cjs`), resolved through the `exports` field of `package.json`
- Error classes `NotConvergingError` and `NotMatchingEllipsoidError` (see "Errors" in the documentation)
- Unit tests (`npm test`, one test file per class, run on the built package) with code coverage (`npm run test:coverage`), and continuous integration
- Documentation site built with VitePress from `documentation/` and published on GitHub Pages: https://clemdesign.github.io/typescript-tsgeo/
- Interactive demo on the documentation site (Demo section), comparing the methods side by side: distances, bearings, formatting, polyline and polygon, simplification
- "Try it" demos embedded in the documentation pages Line length, Polyline, Polygon, Simplify, Ellipsoid and Format and Output > Coordinate

### Changed

- **Breaking**: deep imports (`tsgeo/Coordinate`, `tsgeo/Distance/Vincenty`…) are no longer available; everything is imported from `tsgeo`
- **Breaking**: the GeoJSON formatters and formatter interfaces are exported with the geometry as prefix (see the table below)
- **Breaking**: the class of `Bearing/BearingEllipsoidal` is now named `BearingEllipsoidal` (it was wrongly named `BearingSpherical`)
- **Breaking**: Node.js 22 or later is required; the compiled code targets ES2022
- **Breaking**: `Vincenty.getDistance()` throws a `NotConvergingError` when the formula does not converge (nearly antipodal points); it returned `0`
- **Breaking**: `Vincenty.getDistance()` and `Haversine.getDistance()` throw a `NotMatchingEllipsoidError` when both points do not use the same ellipsoid; they returned `0`
- **Breaking**: `BearingEllipsoidal` throws a `NotConvergingError` when Vincenty's formulae do not converge; the bearings were `-999` and the destination methods threw `null`
- **Breaking**: `setUnits()` of `DecimalMinutes` and `DMS` throws a `RangeError` for an unknown units type; it returned `null`. Its return type is now `DecimalMinutes` / `DMS`, so it can be chained
- **Breaking**: `Polygon.getArea()` returns the area on the sphere (spherical excess, great circle edges) instead of a planar approximation centred on the first point: the result no longer depends on the first point nor on the direction of the points (documentation example: 17 773.26 → 17 805.02 km²)
- **Breaking**: the GeoJSON output of `Polygon` closes the ring (the first point is repeated at the end), as RFC 7946 requires
- **Breaking**: the constructor of `Coordinate` throws a `RangeError` for a latitude outside [-90, 90], a longitude outside [-180, 180], `NaN` or an infinite value; it accepted any number. Check or normalise the values before creating the coordinate
- `package.json` is at the repository root; `dist/` is no longer versioned and is built before each publication
- TypeScript 2.5 → 7.0
- `Ellipsoid.createDefault()` throws a `RangeError` naming the accepted ellipsoids for an unknown name (it threw an unclear `TypeError`)
- `homepage` of the package points to the documentation site

### Removed

- `MathMore` and `StringMore` (internal helpers) are no longer part of the public API

### Fixed

- `getReverse()` of `Polyline` and `Polygon` no longer reverses the points of the original object
- GeoJSON output of `Polyline`: coordinates are no longer nested in an extra array
- README published on npmjs.com is now the repository README (it was an outdated copy)
- `geolocation` keyword typo in the package metadata
- `BearingSpherical.calculateBearing()` threw a `RangeError` for every bearing between 180° and 360°, and `calculateFinalBearing()` always did
- `BearingSpherical.calculateDestination()` returned a wrong longitude (a destination requested at 1000 km could land 930 km away) and did not normalise it to [-180, 180]
- `BearingEllipsoidal` returned `-999` for two equal points; the bearings are now `0`, as with `BearingSpherical`
- `BearingSpherical.calculateDestination()` returned a coordinate on the default ellipsoid (WGS-84) instead of the ellipsoid of the start point
- `SimplifyBearing` gave wrong results on tracks with repeated points (a stop on a GPS track): consecutive equal points are now removed first
- Documentation: `Array<…>` return types were hidden on GitHub (read as HTML tags)
- `DMS` and `DecimalMinutes` could display 60 seconds or 60 minutes (`10° 59′ 60″`, `52° 60.000′`): the value is now rounded before being split, and the rounding carries over to the minutes and degrees (`11° 00′ 00″`, `53° 0.000′`)

### Migrating from 1.x

| 1.x import | 2.0 import from `"tsgeo"` |
|---|---|
| `tsgeo/Coordinate`, `tsgeo/Line`, `tsgeo/Polyline`, `tsgeo/Polygon`, `tsgeo/Bounds`, `tsgeo/Ellipsoid` | same class name |
| `tsgeo/GeometryInterface` | `GeometryInterface` (type) |
| `tsgeo/Distance/Vincenty`, `tsgeo/Distance/Haversine` | `Vincenty`, `Haversine` |
| `tsgeo/Distance/DistanceInterface` | `DistanceInterface` (type) |
| `{BearingSpherical}` from `tsgeo/Bearing/BearingSpherical` | `BearingSpherical` |
| `{BearingSpherical}` from `tsgeo/Bearing/BearingEllipsoidal` | `BearingEllipsoidal` |
| `tsgeo/Bearing/DirectVincentyBearing`, `tsgeo/Bearing/InverseVincentyBearing` | same class name |
| `tsgeo/Bearing/BearingInterface` | `BearingInterface` (type) |
| `tsgeo/Formatter/Coordinate/DecimalDegrees`, `…/DecimalMinutes`, `…/DMS` | `DecimalDegrees`, `DecimalMinutes`, `DMS` |
| `{GeoJSON}` from `tsgeo/Formatter/Coordinate/GeoJSON` | `CoordinateGeoJSON` |
| `{GeoJSON}` from `tsgeo/Formatter/Polyline/GeoJSON` | `PolylineGeoJSON` |
| `{GeoJSON}` from `tsgeo/Formatter/Polygon/GeoJSON` | `PolygonGeoJSON` |
| `{FormatterInterface}` from `tsgeo/Formatter/<Geometry>/FormatterInterface` | `CoordinateFormatterInterface`, `PolylineFormatterInterface`, `PolygonFormatterInterface` (types) |
| `tsgeo/Processor/Polyline/SimplifyDouglasPeucker`, `…/SimplifyBearing` | same class name |
| `tsgeo/Processor/Polyline/SimplifyInterface` | `SimplifyInterface` (type) |
| `tsgeo/Utility/PerpendicularDistance` | `PerpendicularDistance` |
| `tsgeo/Functions/MathMore`, `tsgeo/Functions/StringMore` | removed |

To keep the 1.x names in your code, alias them: `import {PolylineGeoJSON as GeoJSON} from "tsgeo";`

## [1.2.2] - 2018-04-17

### Fixed

- Resolve NPM package deployment

## [1.2.0] - 2018-04-15

### Added

- Transform library package for NPM

## [1.1.0] - 2018-04-11

### Fixed

- Fix segments determination issue for Polygon and Polyline
- Fix DMS formatter issue
- Fix Haversine issue
- Improve Vincenty robustness

## [1.0.0] - 2018-04-09

### Added

- First version of `tsgeo` library from [phpgeo](https://github.com/mjaschen/phpgeo) version 2.0.0
