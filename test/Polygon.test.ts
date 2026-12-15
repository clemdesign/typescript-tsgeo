import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Ellipsoid, Haversine, Polygon, Vincenty} from 'tsgeo';
import type {PolygonFormatterInterface} from 'tsgeo';
import {assertClose, polygon, polyline, positions, SAMPLE_POINTS} from './helpers.ts';

describe('Polygon', () => {
  const square: Array<[number, number]> = [[10, 20], [20, 40], [30, 40], [30, 20]];

  it('is empty when created', () => {
    const shape = new Polygon();
    assert.deepEqual(shape.getPoints(), []);
    assert.equal(shape.getNumberOfPoints(), 0);
    assert.deepEqual(shape.getSegments(), []);
    assert.equal(shape.getPerimeter(new Vincenty()), 0);
    assert.equal(shape.getArea(), 0);
  });

  it('addPoint(), getLats() and getLngs()', () => {
    const shape = polygon(SAMPLE_POINTS);
    assert.equal(shape.getNumberOfPoints(), 3);
    assert.deepEqual(shape.getLats(), [52.5, 54.5, 55.5]);
    assert.deepEqual(shape.getLngs(), [13.5, 12.5, 14.5]);
  });

  it('getSegments() closes the polygon (last point to first point)', () => {
    const segments = polygon(SAMPLE_POINTS).getSegments();
    assert.equal(segments.length, 3);
    assert.deepEqual(positions(segments[2].getPoints()), [[55.5, 14.5], [52.5, 13.5]]);
  });

  it('getSegments() lengths match the documentation', () => {
    const lengths = polygon(SAMPLE_POINTS).getSegments().map((segment) => segment.getLength(new Vincenty()));
    assert.deepEqual(lengths, [232265.833, 169616.743, 340283.134]);
  });

  it('getPerimeter() matches the documentation (742.165710 km)', () => {
    assertClose(polygon(SAMPLE_POINTS).getPerimeter(new Vincenty()), 742165.710, 1e-6);
    assertClose(polygon(SAMPLE_POINTS).getPerimeter(new Haversine()), 741136.884, 1e-6);
  });

  it('getPerimeter() of a single point is 0; of two points, back and forth', () => {
    assert.equal(polygon([[0, 0]]).getPerimeter(new Haversine()), 0);
    assertClose(polygon([[0, 0], [0, 1]]).getPerimeter(new Haversine()), 2 * 111195.08, 1e-6);
  });

  it('getArea() matches the documentation (17 805.024642 km²)', () => {
    assertClose(polygon(SAMPLE_POINTS).getArea(), 17805024642.397728, 1e-2);
  });

  it('getArea() of an octant of the sphere is πR²/2 (spherical area)', () => {
    const radius = Ellipsoid.createDefault().getArithmeticMeanRadius();
    assertClose(polygon([[0, 0], [0, 90], [90, 0]]).getArea(), Math.PI * radius ** 2 / 2, 1);
  });

  it('getArea() of a concave polygon does not depend on the first point', () => {
    const area = polygon([[0, 0], [0, 2], [1, 1], [2, 2], [2, 0]]).getArea();
    assertClose(area, 37089265294.70888, 1e-2);
    assertClose(polygon([[1, 1], [2, 2], [2, 0], [0, 0], [0, 2]]).getArea(), area, 1e-2);
  });

  it('getArea() of fewer than 3 points is 0', () => {
    assert.equal(polygon([[0, 0], [0, 1]]).getArea(), 0);
  });

  it('getArea() of a polygon whose points are all equal is 0', () => {
    assert.equal(polygon([[1, 1], [1, 1], [1, 1]]).getArea(), 0);
  });

  it('getArea() does not depend on the orientation (positive value)', () => {
    const area = polygon([[0, 0], [0, 1], [1, 1], [1, 0]]).getArea();
    const reverse = polygon([[1, 0], [1, 1], [0, 1], [0, 0]]).getArea();
    assert.ok(area > 0);
    assertClose(reverse, area, 1e-3);
  });

  it('getArea() does not depend on the first point', () => {
    const shape = polygon(SAMPLE_POINTS);
    assertClose(shape.getReverse().getArea(), shape.getArea(), 1);
  });

  it('contains() tells whether a point is inside', () => {
    const shape = polygon(square);
    assert.equal(shape.contains(new Coordinate(20, 30)), true);
    assert.equal(shape.contains(new Coordinate(25, 39)), true);
    assert.equal(shape.contains(new Coordinate(5, 30)), false);
    assert.equal(shape.contains(new Coordinate(20, 45)), false);
    assert.equal(polygon(SAMPLE_POINTS).contains(new Coordinate(54.2, 13.4)), true);
  });

  it('contains() is false for an empty polygon', () => {
    assert.equal(new Polygon().contains(new Coordinate(0, 0)), false);
  });

  it('containsGeometry() is true only if every point is inside', () => {
    const shape = polygon(square);
    assert.equal(shape.containsGeometry(polyline([[15, 25], [25, 35]])), true);
    assert.equal(shape.containsGeometry(polyline([[15, 25], [35, 35]])), false);
    assert.equal(shape.containsGeometry(new Coordinate(20, 30)), true);
    assert.equal(shape.containsGeometry(polygon([[15, 25], [25, 25], [25, 35]])), true);
  });

  it('getReverse() returns a new polygon with the points in reverse order', () => {
    const shape = polygon(SAMPLE_POINTS);
    const reverse = shape.getReverse();
    assert.notEqual(reverse, shape);
    assert.deepEqual(positions(reverse.getPoints()), [[55.5, 14.5], [54.5, 12.5], [52.5, 13.5]]);
    assert.deepEqual(positions(shape.getPoints()), SAMPLE_POINTS, 'the original polygon is unchanged');
    assert.deepEqual(reverse.getSegments().map((segment) => segment.getLength(new Vincenty())), [169616.743, 232265.833, 340283.134]);
  });

  it('format() delegates to the formatter', () => {
    const formatter: PolygonFormatterInterface = {format: (p: Polygon) => `${p.getNumberOfPoints()} points`};
    assert.equal(polygon(square).format(formatter), '4 points');
  });
});
