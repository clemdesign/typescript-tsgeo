# Demo

Try **TsGeo** in your browser: these interactive tools run the library on the points you choose, move or draw on the map.

**TsGeo** often offers several ways to compute the same thing: a spherical or an ellipsoidal formula, several ellipsoids, several output formats, two simplification algorithms. Each tool compares them side by side, so that you can see the impact of each choice on your own data.

| Tool | What is compared |
|---|---|
| [Distances](distance.md) | Haversine and Vincenty formulas, on several ellipsoids |
| [Bearings](bearing.md) | Spherical and ellipsoidal bearings, initial and final, and destination points |
| [Formatting](formatting.md) | Decimal degrees, decimal minutes, DMS and GeoJSON outputs, with their options |
| [Polyline and polygon](geometry.md) | Lengths and perimeters with both formulas, area, point-in-polygon test, bounds |
| [Simplification](simplify.md) | Douglas-Peucker and bearing-based simplification of a track |

All the tools use the published API, as in your code:

```typescript
import {Coordinate, Haversine, Vincenty} from "tsgeo";
```

Maps are drawn with [Leaflet](https://leafletjs.com/) and [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles.
