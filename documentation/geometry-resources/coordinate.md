# Coordinate

_Version: 1.1.0_

The `Coordinate` class is the most important class of **TsGeo** and provides the base for all features.

It’s a representation of a geographic location and consists of three parts:

- Geographic Latitude
- Geographic Longitude
- Ellipsoid

Geographic latitude and longitude values are float numbers between -90.0 and 90.0 (degrees latitude) and -180.0 and 180.0 (degrees longitude).

The Ellipsoid is a representation of an approximated shape of the earth and is abstracted in its own [Ellipsoid](ellipsoid.md) class

## Public Methods

> `constructor(lat: number, lng: number, ellipsoid: Ellipsoid = null)`

Build a `Coordinate` object with latitude _lat_ and longitude _lng_ according to the _Ellipsoid_.

Throws a `RangeError` if _lat_ is not between -90 and 90, if _lng_ is not between -180 and 180 (bounds included), or if one of them is `NaN` or infinite (see [Errors](../usage/errors.md)):

```typescript
new Coordinate(90, -180);   // valid: the bounds are accepted
new Coordinate(100, 0);     // throws RangeError: Invalid latitude 100: expected a number between -90 and 90
```

> `getLat()`

Return the latitude (number)

> `getLng()`

Return the longitude (number)

> `getPoints()`

Return an array with this `Coordinate` object (`Array<Coordinate>`)

> `getEllipsoid()`

Return the ellipsoid (`Ellipsoid`)

> `getDistance(coordinate: Coordinate, calculator: DistanceInterface)`

Return the distance between this object and _coordinate_ using the _calculator_ (number). Throws a `NotMatchingEllipsoidError` if both coordinates do not use the same ellipsoid, and `Vincenty` throws a `NotConvergingError` for nearly antipodal points (see [Errors](../usage/errors.md)).

> `format(formatter: FormatterInterface)`

Return a string of this `Coordinate` object using the _formatter_ (string)

## Static Methods

> `isValidLatitude(latitude: number)`

Return true if _latitude_ is between -90° and 90°, otherwise false.

> `isValidLongitude(longitude: number)`

Return true if _longitude_ is between -180° and 180°, otherwise false.

> `isNumericInBounds(value: number, lower: number, upper: number)`

Return true if _value_ is a finite number between _lower_ and _upper_ (bounds included), otherwise false.
