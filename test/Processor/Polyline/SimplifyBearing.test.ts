import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Polygon, Polyline, SimplifyBearing} from 'tsgeo';
import {polygon, polyline, positions} from '../../helpers.ts';

describe('SimplifyBearing', () => {
  const documentationTrack: Array<[number, number]> = [[52.5, 13.5], [52.6, 13.51], [52.7, 13.52], [52.8, 13.6], [52.9, 13.7]];
  const track: Array<[number, number]> = [[0, 0], [0.01, 1], [0, 2], [0.5, 3], [0, 4]];

  it('simplify() matches the documentation (10°: 3 points kept)', () => {
    const simplified = new SimplifyBearing(10).simplify(polyline(documentationTrack));
    assert.deepEqual(positions(simplified.getPoints()), [[52.5, 13.5], [52.7, 13.52], [52.9, 13.7]]);
  });

  it('simplify() removes more points as the angle grows', () => {
    const source = polyline(track);
    assert.deepEqual(positions(new SimplifyBearing(1).simplify(source).getPoints()), track);
    assert.deepEqual(positions(new SimplifyBearing(10).simplify(source).getPoints()), [[0, 0], [0, 2], [0.5, 3], [0, 4]]);
    assert.deepEqual(positions(new SimplifyBearing(45).simplify(source).getPoints()), [[0, 0], [0.5, 3], [0, 4]]);
  });

  it('simplify() always keeps the first and the last point', () => {
    const simplified = new SimplifyBearing(179).simplify(polyline(track));
    assert.deepEqual(positions(simplified.getPoints()), [[0, 0], [0, 4]]);
  });

  it('simplify() returns a new polyline and leaves the source unchanged', () => {
    const source = polyline(track);
    const simplified = new SimplifyBearing(45).simplify(source);
    assert.ok(simplified instanceof Polyline);
    assert.notEqual(simplified, source);
    assert.equal(source.getNumberOfPoints(), 5);
  });

  it('simplify() copies a polyline of fewer than 3 points', () => {
    const source = polyline([[0, 0], [0, 4]]);
    const simplified = new SimplifyBearing(10).simplify(source);
    assert.notEqual(simplified, source);
    assert.deepEqual(positions(simplified.getPoints()), [[0, 0], [0, 4]]);
    assert.equal(new SimplifyBearing(10).simplify(new Polyline()).getNumberOfPoints(), 0);
  });

  it('simplifyGeometry() simplifies a polygon into a polygon', () => {
    const source = polygon([[0, 0], [0, 5], [0, 10], [10, 10], [10, 0]]);
    const simplified = new SimplifyBearing(10).simplifyGeometry(source);
    assert.ok(simplified instanceof Polygon);
    assert.deepEqual(positions(simplified.getPoints()), [[0, 0], [0, 10], [10, 10], [10, 0]]);
  });

  it('simplifyGeometry() copies a polygon of 3 points or fewer', () => {
    const source = polygon([[0, 0], [0, 10], [10, 10]]);
    const simplified = new SimplifyBearing(10).simplifyGeometry(source);
    assert.ok(simplified instanceof Polygon);
    assert.notEqual(simplified, source);
    assert.equal(simplified.getPoints().length, 3);
  });

  it('simplifyGeometry() returns any other geometry unchanged', () => {
    const point = new Coordinate(1, 2);
    assert.equal(new SimplifyBearing(10).simplifyGeometry(point), point);
  });

  it('a turn on a repeated point is kept', () => {
    // north, the same point twice (GPS stop), then east: the corner must stay
    const source = polyline([[52.5, 13.5], [52.6, 13.5], [52.6, 13.5], [52.6, 13.7]]);
    const simplified = new SimplifyBearing(10).simplify(source);
    assert.deepEqual(positions(simplified.getPoints()), [[52.5, 13.5], [52.6, 13.5], [52.6, 13.7]]);
  });

  it('a repeated point on a straight track adds no turn', () => {
    // eastwards, the same point twice: a zero-length segment has no direction
    const source = polyline([[52.6, 13.3], [52.6, 13.5], [52.6, 13.5], [52.6, 13.7]]);
    const simplified = new SimplifyBearing(10).simplify(source);
    assert.deepEqual(positions(simplified.getPoints()), [[52.6, 13.3], [52.6, 13.7]]);
  });

  it('repeated points are removed, the last point is kept', () => {
    const source = polyline([[0, 0], [0, 0], [0, 1], [0, 1]]);
    assert.deepEqual(positions(new SimplifyBearing(10).simplify(source).getPoints()), [[0, 0], [0, 1]]);
  });
});
