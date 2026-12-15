# Change Log

All notable changes to `clemdesign/tsgeo` will be documented in this file.

Updates should follow the [Keep a CHANGELOG](http://keepachangelog.com/) principles.

## [Unreleased]

### Added

- Polyline/Polygon simplification processors `SimplifyDouglasPeucker` and `SimplifyBearing` (`Processor/Polyline`), adapted from phpgeo
- `PerpendicularDistance` utility (`Utility`)
- User documentation in `documentation/`

### Fixed

- `getReverse()` of `Polyline` and `Polygon` no longer reverses the points of the original object
- GeoJSON output of `Polyline`: coordinates are no longer nested in an extra array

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
