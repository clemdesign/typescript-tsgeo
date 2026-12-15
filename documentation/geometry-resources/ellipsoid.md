# Ellipsoid

_Version: 1.1.0_

An ellipsoid is a mathematically defined approximation of the earth’s surface. `Ellipsoid` class is this representation.

An ellipsoid is defined by two parameters:
- the semi-major axis a (equatorial radius)
- the semi-minor axis b (polar radius)

a and b together define the flattening of the ellipsoid f: f = (a-b)/a

> **TsGeo** is based on [phpgeo](https://phpgeo.marcusjaschen.de/#_ellipsoid) so the same algorithm is used. **TsGeo**'s ellipsoids are defined by a and 1/f instead of a and b.

**TsGeo** supports arbitrary ellipsoids. WGS-84 is used as default when no other ellipsoid is given. For day-to-day calculations it’s not needed to care about ellipsoids in the most cases. Distances are only computed between coordinates of the same ellipsoid: otherwise a `NotMatchingEllipsoidError` is thrown (see [Errors](../usage/errors.md)).

It’s possible to create an instance of the Ellipsoid class either by specifying a name or by providing the three parameters name, a, and 1/f.

## Default configuration

A default configuration is defined in `Ellipsoid` class:
- **WGS-84** : _World Geodetic System  1984_ with _a_ = 6378137.0 and _1/f_ = 298.257223563
- **GRS-80** : _Geodetic Reference System 1980_ with _a_ = 6378137.0 and _1/f_ = 298.257222100

These configurations can be used to create a default `Ellipsoid` using `createDefault()`.

## Try it

The distance between Paris and New York with Vincenty, on several ellipsoids. WGS-84 and GRS-80 give the same result to the millimeter; an older ellipsoid moves it by more than 100 m.

<CompareDistance compact ellipsoids preset="paris-new-york" />

## Public Methods

> `constructor (name: string, a: number, f:number)`

Build a `Ellipsoid` object with _a_ and 1/_f_ under the name _name_.

> `getName()`

Return the name of `Ellipsoid`. (string)

> `getA()`

Return the parameter a of `Ellipsoid`. (number)

> `getB()`

Return the parameter b of `Ellipsoid`. Computed by b = a * (1 - 1/f) (number)

> `getF()`

Return the parameter 1/f of `Ellipsoid`. (number)

> `getArithmeticMeanRadius()`

Calculates the arithmetic mean radius.

See [http://home.online.no/~sigurdhu/WGS84_Eng.html](http://home.online.no/~sigurdhu/WGS84_Eng.html)

## Static Methods

> `createDefault(name = 'WGS-84': string)`

Return an `Ellipsoid` using the default configuration by _name_ (`'WGS-84'` or `'GRS-80'`). Throws a `RangeError` for any other name.

> `createFromArray(config: Array)`

Return an `Ellipsoid` defined by _config_ array. _config_ shall have the following fields:
- name
- a
- f
