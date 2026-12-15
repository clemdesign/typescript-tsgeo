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
      text: Installation
      link: /installation
    - theme: alt
      text: View on GitHub
      link: https://github.com/clemdesign/typescript-tsgeo

features:
  - title: Distances
    details: Haversine (spherical) or Vincenty (ellipsoidal) formulas, on WGS-84, GRS-80 or your own ellipsoid.
    link: /usage/
    linkText: Compute a distance
  - title: Polylines and polygons
    details: Track lengths, polygon perimeters and areas, point-in-polygon tests and bounds.
    link: /usage/polygon
    linkText: Work with geometries
  - title: Formatting
    details: Decimal degrees, decimal minutes, degrees/minutes/seconds and GeoJSON output.
    link: /format-and-output/
    linkText: Format coordinates
  - title: Simplification
    details: Reduce the number of points of a track with the Douglas-Peucker or the bearing-based algorithm.
    link: /usage/simplify
    linkText: Simplify a track
---
