# Polygon

_Version: 1.1.0_

A `Polygon` consists of an ordered list of locations (coordinates) like `Polyline` but its start and end points are connected.

## Public Methods

> `addPoint(point: Coordinate)`

Add new `Coordinate` _point_ in the object .

> `getPoints()`

Return an array of all points (`Array<Coordinate>`)

> `getLats()`

Return an array of all latitudes (`Array<number>`)

> `getLngs()`

Return an array of all longitudes (`Array<number>`)

> `getNumberOfPoints()`

Return the number of points (number)

> `format(formatter: FormatterInterface)`

Return a string of this `Polygon` object using the _formatter_ (string)

> `getSegments()`

Return a array of `Line` for each segment of `Polygon` object (`Array<Line>`)

> `containsGeometry(geometry: GeometryInterface)`

Return true if each point of _geometry_ is contained inside the `Polygon`, false otherwise.

> `contains(point: Coordinate)`

Return true if if given _point_ is contained inside the `Polygon`, false otherwise.

Uses the PNPOLY algorithm by W. Randolph Franklin. Therefore some edge cases may not give the expected results, e. g. if the point resides on the polygon boundary.

See [http://www.ecse.rpi.edu/Homepages/wrf/Research/Short_Notes/pnpoly.html](http://www.ecse.rpi.edu/Homepages/wrf/Research/Short_Notes/pnpoly.html)

For special cases this calculation leads to wrong results:
- if the polygons spans over the longitude boundaries at 180/-180 degrees

> `getPerimeter(calculator: DistanceInterface)`

Return the perimeter of the `Polygon` in meter using the _calculator_. (number)

> `getArea()`

Return the area of the `Polygon` in square meter (m²). (number)

The area is computed on a sphere (the arithmetic mean radius of the first point's ellipsoid), with great circle edges: it does not depend on the first point nor on the direction of the points. The polygon must be simple (no crossing edges) and smaller than a hemisphere. Returns 0 for fewer than 3 points.

> `getReverse()`

Return a `Polygon` of where the points are reversed (`Polygon`)
