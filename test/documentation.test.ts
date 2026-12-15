/**
 * The numbered examples of the documentation (documentation/**), run as
 * written: each expected value is the output shown in the documentation.
 * When an example's output changes, the documentation must change with it.
 */
import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {
  Coordinate, CoordinateGeoJSON, DecimalDegrees, DecimalMinutes, DMS, Ellipsoid, Haversine, Line,
  NotConvergingError, NotMatchingEllipsoidError, Polygon, PolygonGeoJSON, Polyline, PolylineGeoJSON,
  SimplifyBearing, SimplifyDouglasPeucker, Vincenty
} from 'tsgeo';

function segmentLines(geometry: Polyline | Polygon): Array<string> {
  return geometry.getSegments().map((segment, index) =>
    'Segment ' + (index + 1) + ' length: ' + (segment.getLength(new Vincenty()) / 1000).toString() + ' kilometers');
}

describe('Documentation examples', () => {
  describe('usage/README.md — distance between two points', () => {
    const coordinate1 = new Coordinate(19.820664, -155.468066); // Mauna Kea Summit
    const coordinate2 = new Coordinate(20.709722, -156.253333); // Haleakala Summit

    it('Vincenty: 128130.850 m', () => {
      assert.equal(coordinate1.getDistance(coordinate2, new Vincenty()), 128130.850);
    });

    it('Haversine: 128384.515 m', () => {
      assert.equal(coordinate1.getDistance(coordinate2, new Haversine()), 128384.515);
    });
  });

  it('usage/line-length.md — 13032.296 m', () => {
    const line = new Line(new Coordinate(52.5, 13.5), new Coordinate(52.6, 13.4));
    assert.equal(line.getLength(new Vincenty()), 13032.296);
  });

  describe('usage/polyline.md', () => {
    const track = new Polyline();
    track.addPoint(new Coordinate(52.5, 13.5));
    track.addPoint(new Coordinate(54.5, 12.5));
    track.addPoint(new Coordinate(55.5, 14.5));

    it('segment lengths', () => {
      assert.deepEqual(segmentLines(track), [
        'Segment 1 length: 232.26583300000001 kilometers',
        'Segment 2 length: 169.61674299999999 kilometers'
      ]);
    });

    it('segment lengths of the reversed polyline', () => {
      assert.deepEqual(segmentLines(track.getReverse()), [
        'Segment 1 length: 169.61674299999999 kilometers',
        'Segment 2 length: 232.26583300000001 kilometers'
      ]);
    });

    it('polyline length', () => {
      assert.equal('Polyline length: ' + (track.getLength(new Vincenty()) / 1000).toString() + ' kilometers',
        'Polyline length: 401.88257600000003 kilometers');
    });
  });

  describe('usage/polygon.md', () => {
    const polygon = new Polygon();
    polygon.addPoint(new Coordinate(52.5, 13.5));
    polygon.addPoint(new Coordinate(54.5, 12.5));
    polygon.addPoint(new Coordinate(55.5, 14.5));

    it('segment lengths', () => {
      assert.deepEqual(segmentLines(polygon), [
        'Segment 1 length: 232.26583300000001 kilometers',
        'Segment 2 length: 169.61674299999999 kilometers',
        'Segment 3 length: 340.283134 kilometers'
      ]);
    });

    it('segment lengths of the reversed polygon', () => {
      assert.deepEqual(segmentLines(polygon.getReverse()), [
        'Segment 1 length: 169.61674299999999 kilometers',
        'Segment 2 length: 232.26583300000001 kilometers',
        'Segment 3 length: 340.283134 kilometers'
      ]);
    });

    it('area and perimeter', () => {
      assert.equal(
        'Polygon Area = ' + (polygon.getArea() / 1000000) + ' km²,\n' +
        'Perimeter = ' + (polygon.getPerimeter(new Vincenty()) / 1000) + ' km',
        'Polygon Area = 17805.02464239773 km²,\nPerimeter = 742.16571 km'
      );
    });
  });

  describe('usage/simplify.md', () => {
    it('Douglas-Peucker: 2 points', () => {
      const polyline = new Polyline();
      polyline.addPoint(new Coordinate(10.0, 10.0));
      polyline.addPoint(new Coordinate(20.0, 20.0));
      polyline.addPoint(new Coordinate(30.0, 10.0));
      assert.equal(new SimplifyDouglasPeucker(1500000).simplify(polyline).getNumberOfPoints(), 2);
    });

    it('Bearing: 3 points', () => {
      const track = new Polyline();
      track.addPoint(new Coordinate(52.5, 13.5));
      track.addPoint(new Coordinate(52.6, 13.51));
      track.addPoint(new Coordinate(52.7, 13.52));
      track.addPoint(new Coordinate(52.8, 13.6));
      track.addPoint(new Coordinate(52.9, 13.7));
      const simplified = new SimplifyBearing(10).simplify(track);
      assert.deepEqual(simplified.getPoints().map((point) => point.getLat() + ', ' + point.getLng()),
        ['52.5, 13.5', '52.7, 13.52', '52.9, 13.7']);
    });
  });

  describe('usage/errors.md', () => {
    it('NotConvergingError: fallback on Haversine', () => {
      const point1 = new Coordinate(0, 0);
      const point2 = new Coordinate(0.5, 179.7);
      let distance: number;
      try {
        distance = point1.getDistance(point2, new Vincenty());
      } catch (error) {
        if (!(error instanceof NotConvergingError)) {
          throw error;
        }
        distance = point1.getDistance(point2, new Haversine());
      }
      assert.equal(distance, 19950277.254);
    });

    it('NotMatchingEllipsoidError', () => {
      const point1 = new Coordinate(52.5, 13.5);
      const point2 = new Coordinate(52.6, 13.4, Ellipsoid.createDefault('GRS-80'));
      assert.throws(() => point1.getDistance(point2, new Vincenty()), NotMatchingEllipsoidError);
    });
  });

  describe('format-and-output/coordinate.md', () => {
    it('Decimal Degrees', () => {
      const coordinate = new Coordinate(19.820664, -155.468066);
      assert.equal(coordinate.format(new DecimalDegrees()), '19.82066 -155.46807');
      assert.equal(coordinate.format(new DecimalDegrees(', ', 3)), '19.821, -155.468');
    });

    it('Decimal Minutes', () => {
      const coordinate = new Coordinate(43.62310, -70.20787);
      const formatter = new DecimalMinutes();
      assert.equal(coordinate.format(formatter), '43° 37.386′ -070° 12.472′');
      formatter.setSeparator(', ').useCardinalLetters(true).setUnits(DecimalMinutes.UNITS_ASCII);
      assert.equal(coordinate.format(formatter), '43° 37.386\' N, 070° 12.472\' W');
    });

    it('Degrees/Minutes/Seconds (DMS)', () => {
      const coordinate = new Coordinate(18.911306, -155.678268);
      const formatter = new DMS();
      assert.equal(coordinate.format(formatter), '18° 54′ 41″ -155° 40′ 42″');
      formatter.setSeparator(', ').useCardinalLetters(true).setUnits(DMS.UNITS_ASCII);
      assert.equal(coordinate.format(formatter), '18° 54\' 41" N, 155° 40\' 42" W');
    });

    it('GeoJSON', () => {
      const coordinate = new Coordinate(18.911306, -155.678268);
      assert.equal(coordinate.format(new CoordinateGeoJSON()), '{"type":"Point","coordinates":[-155.678268,18.911306]}');
    });
  });

  it('format-and-output/polyline.md — GeoJSON', () => {
    const polyline = new Polyline();
    polyline.addPoint(new Coordinate(52.5, 13.5));
    polyline.addPoint(new Coordinate(62.5, 14.5));
    const expected = '{"type":"LineString","coordinates":[[13.5,52.5],[14.5,62.5]]}';
    assert.equal(new PolylineGeoJSON().format(polyline), expected);
    assert.equal(polyline.format(new PolylineGeoJSON()), expected);
  });

  it('format-and-output/polygon.md — GeoJSON', () => {
    const polygon = new Polygon();
    polygon.addPoint(new Coordinate(10, 20));
    polygon.addPoint(new Coordinate(20, 40));
    polygon.addPoint(new Coordinate(30, 40));
    polygon.addPoint(new Coordinate(30, 20));
    const expected = '{"type":"Polygon","coordinates":[[[20,10],[40,20],[40,30],[20,30],[20,10]]]}';
    assert.equal(new PolygonGeoJSON().format(polygon), expected);
    assert.equal(polygon.format(new PolygonGeoJSON()), expected);
  });
});
