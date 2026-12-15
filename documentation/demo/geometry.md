# Compare polylines and polygons

A `Polyline` is an ordered list of points (a GPS track, a route); a `Polygon` is a closed area. Both are made of segments (`Line`), whose lengths are computed with a distance formula:

- `Polyline.getLength(calculator)` and `Polygon.getPerimeter(calculator)` add up the segment lengths, with **Haversine** or **Vincenty** (see [Compare distances](distance.md)).
- `Polygon.getArea()` returns the area in square meters, with a spherical approximation.
- `Polygon.contains(point)` tells whether a point is inside the polygon.
- `getReverse()` returns the same geometry with the points in reverse order (same length).

Draw your own geometry on the map, or start from the documentation example.

<CompareGeometry />

See also: [Polyline](../usage/polyline.md), [Polygon](../usage/polygon.md), [Format and Output](../format-and-output/).
