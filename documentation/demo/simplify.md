# Compare simplifications

A GPS track often contains far more points than needed to draw or store it. **TsGeo** provides two processors that remove points from a `Polyline` (or a `Polygon`), keeping the first and the last one:

- **Douglas-Peucker** (`SimplifyDouglasPeucker`) removes the points whose perpendicular distance to the simplified line is below a **tolerance**, in meters. It preserves the overall shape within that tolerance.
- **Bearing** (`SimplifyBearing`) walks along the track and removes each point where the direction changes by less than a **bearing angle**, in degrees. It keeps the turns, whatever their size.

Because the bearing processor compares consecutive segments of the original track, a gradual turn made of many small direction changes is removed entirely: on a dense track with smooth curves, it can cut through the curves, where Douglas-Peucker keeps them within its tolerance.

Move the sliders to see how many points each processor keeps, and how the track shape and length change.

<CompareSimplify />

```typescript
import {Polyline, SimplifyBearing, SimplifyDouglasPeucker} from "tsgeo";

let simplified = new SimplifyDouglasPeucker(50).simplify(track); // tolerance: 50 m
let simplified2 = new SimplifyBearing(10).simplify(track);       // bearing angle: 10°
```

See also: [Simplify](../usage/simplify.md).
