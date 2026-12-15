# Compare formatting

A coordinate can be written in several ways. **TsGeo** formats a `Coordinate` with any class implementing its `FormatterInterface`:

- `DecimalDegrees`: `19.82066 -155.46807`
- `DecimalMinutes`: `43° 37.386′ -070° 12.472′`
- `DMS` (degrees, minutes, seconds): `18° 54′ 41″ -155° 40′ 42″`
- `CoordinateGeoJSON`: `{"type":"Point","coordinates":[-155.678268,18.911306]}`

Polylines and polygons are formatted as GeoJSON with `PolylineGeoJSON` and `PolygonGeoJSON`.

Change the options of each formatter below: the output and the code that produces it are updated.

<CompareFormat />

See also: [Format and Output](../format-and-output/).
