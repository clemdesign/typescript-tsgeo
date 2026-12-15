# Polyline

_Version: 1.1.0_

There is an sample to get a polyline length using **TsGeo**.

The Vincenty's formula is used.

To create a polyline:

```typescript
import {Coordinate, Polyline, Vincenty} from "tsgeo";

/* Add the following in a method of TS class */

let track = new Polyline();

track.addPoint(new Coordinate(52.5, 13.5));
track.addPoint(new Coordinate(54.5, 12.5));
track.addPoint(new Coordinate(55.5, 14.5));
```

To get length of each segments:

```typescript
let index = 1;
for (const segment of track.getSegments()) {
  console.log('Segment ' + index + ' length: ' +
              (segment.getLength(new Vincenty()) / 1000).toString() +
              ' kilometers');
  index++;
}
```

This snippet display the following data:
> Segment 1 length: 232.26583300000001 kilometers  
> Segment 2 length: 169.61674299999999 kilometers

To get length of each segments, where points are reversed:

```typescript
let index = 1;
let reverseTrack = track.getReverse();
for (const segment of reverseTrack.getSegments()) {
  console.log('Segment ' + index + ' length: ' +
              (segment.getLength(new Vincenty()) / 1000).toString() +
              ' kilometers');
  index++;
}
```

This snippet display the following data:
> Segment 1 length: 169.61674299999999 kilometers  
> Segment 2 length: 232.26583300000001 kilometers

To get the polyline length:

```typescript
console.log('Polyline length: ' +
              (track.getLength(new Vincenty()) / 1000).toString() +
              ' kilometers');
```

This snippet display the following data:
> Polyline length: 401.88257600000003 kilometers

## Try it

The polyline of this example: lengths of each segment and of the whole polyline, with Haversine and Vincenty. Click on the map to add points, drag them to move them.

<CompareGeometry compact mode="polyline" />
