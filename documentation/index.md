---
layout: home

hero:
  name: TsGeo
  text: Geographical calculations for TypeScript
  tagline: Coordinates, ellipsoids, distances, bearings, polylines and polygons, with high precision and no dependency.
  actions:
    - theme: brand
      text: Get started
      link: /introduction
    - theme: alt
      text: Try the demo
      link: /demo/
    - theme: alt
      text: View on GitHub
      link: https://github.com/clemdesign/typescript-tsgeo

features:
  - title: Distances
    details: Haversine (spherical) or Vincenty (ellipsoidal) formulas, on WGS-84, GRS-80 or your own ellipsoid.
    link: /demo/distance
    linkText: Try the distances
  - title: Bearings
    details: Initial and final bearings between two points, and destination from a bearing and a distance.
    link: /demo/bearing
    linkText: Try the bearings
  - title: Formatting
    details: Decimal degrees, decimal minutes, degrees/minutes/seconds and GeoJSON output.
    link: /demo/formatting
    linkText: Try the formatters
  - title: Polylines and polygons
    details: Track lengths, polygon perimeters and areas, point-in-polygon tests and bounds.
    link: /demo/geometry
    linkText: Draw a geometry
  - title: Simplification
    details: Reduce the number of points of a track with the Douglas-Peucker or the bearing-based algorithm.
    link: /demo/simplify
    linkText: Simplify a track
  - title: Ready for your stack
    details: ES modules and CommonJS builds with TypeScript declarations, for browsers, Node.js, Angular, Ionic and more.
    link: /installation
    linkText: Install TsGeo
---
