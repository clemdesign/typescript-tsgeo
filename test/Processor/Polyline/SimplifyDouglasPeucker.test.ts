import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Polygon, Polyline, SimplifyDouglasPeucker} from 'tsgeo';
import {polygon, polyline, positions} from '../../helpers.ts';

describe('SimplifyDouglasPeucker', () => {
  const track: Array<[number, number]> = [[0, 0], [0.01, 1], [0, 2], [0.5, 3], [0, 4]];

  it('simplify() matches the documentation (1500 km: the middle point is removed)', () => {
    const simplified = new SimplifyDouglasPeucker(1500000).simplify(polyline([[10, 10], [20, 20], [30, 10]]));
    assert.equal(simplified.getNumberOfPoints(), 2);
    assert.deepEqual(positions(simplified.getPoints()), [[10, 10], [30, 10]]);
  });

  it('simplify() keeps a point farther than the tolerance (1044 km < 1000 km)', () => {
    assert.equal(new SimplifyDouglasPeucker(1000000).simplify(polyline([[10, 10], [20, 20], [30, 10]])).getNumberOfPoints(), 3);
  });

  it('simplify() removes more points as the tolerance grows', () => {
    const source = polyline(track);
    assert.deepEqual(positions(new SimplifyDouglasPeucker(1000).simplify(source).getPoints()), track);
    assert.deepEqual(positions(new SimplifyDouglasPeucker(10000).simplify(source).getPoints()), [[0, 0], [0, 2], [0.5, 3], [0, 4]]);
    assert.deepEqual(positions(new SimplifyDouglasPeucker(100000).simplify(source).getPoints()), [[0, 0], [0, 4]]);
  });

  it('simplify() returns a new polyline and leaves the source unchanged', () => {
    const source = polyline(track);
    const simplified = new SimplifyDouglasPeucker(100000).simplify(source);
    assert.ok(simplified instanceof Polyline);
    assert.notEqual(simplified, source);
    assert.equal(source.getNumberOfPoints(), 5);
  });

  it('simplify() copies a polyline of fewer than 3 points', () => {
    const source = polyline([[0, 0], [0, 4]]);
    const simplified = new SimplifyDouglasPeucker(100000).simplify(source);
    assert.notEqual(simplified, source);
    assert.deepEqual(positions(simplified.getPoints()), [[0, 0], [0, 4]]);
    assert.equal(new SimplifyDouglasPeucker(1).simplify(new Polyline()).getNumberOfPoints(), 0);
  });

  it('simplifyGeometry() simplifies a polygon into a polygon', () => {
    const source = polygon([[0, 0], [0, 10], [0.1, 10.05], [0, 10.1], [10, 10], [10, 0]]);
    const simplified = new SimplifyDouglasPeucker(20000).simplifyGeometry(source);
    assert.ok(simplified instanceof Polygon);
    assert.deepEqual(positions(simplified.getPoints()), [[0, 0], [0, 10.1], [10, 10], [10, 0]]);
  });

  it('simplifyGeometry() copies a polygon of 3 points or fewer', () => {
    const source = polygon([[0, 0], [0, 10], [10, 10]]);
    const simplified = new SimplifyDouglasPeucker(10000000).simplifyGeometry(source);
    assert.ok(simplified instanceof Polygon);
    assert.notEqual(simplified, source);
    assert.equal(simplified.getPoints().length, 3);
  });

  it('simplifyGeometry() returns any other geometry unchanged', () => {
    const point = new Coordinate(1, 2);
    assert.equal(new SimplifyDouglasPeucker(1).simplifyGeometry(point), point);
  });
});
