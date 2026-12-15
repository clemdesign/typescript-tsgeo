import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Ellipsoid, Line, PerpendicularDistance} from 'tsgeo';
import {assertClose} from '../helpers.ts';

describe('PerpendicularDistance', () => {
  const calculator = new PerpendicularDistance();
  const oneDegree = Ellipsoid.createDefault().getArithmeticMeanRadius() * Math.PI / 180;
  const equator = new Line(new Coordinate(0, 0), new Coordinate(0, 1));

  it('getPerpendicularDistance() of the documentation example (≈ 1044 km)', () => {
    const line = new Line(new Coordinate(10, 10), new Coordinate(30, 10));
    assertClose(calculator.getPerpendicularDistance(new Coordinate(20, 20), line), 1044264.773569, 1e-3);
  });

  it('a point one degree from the equator is one degree away', () => {
    assertClose(calculator.getPerpendicularDistance(new Coordinate(1, 0.5), equator), oneDegree, 1e-6);
  });

  it('the distance is positive on both sides of the line', () => {
    assertClose(calculator.getPerpendicularDistance(new Coordinate(-1, 0.5), equator), oneDegree, 1e-6);
  });

  it('works with negative longitudes', () => {
    const line = new Line(new Coordinate(0, -1), new Coordinate(0, -0.1));
    assertClose(calculator.getPerpendicularDistance(new Coordinate(1, -0.5), line), oneDegree, 1e-6);
  });

  it('a point on the line is at distance 0', () => {
    assertClose(calculator.getPerpendicularDistance(new Coordinate(0, 0.5), equator), 0, 1e-6);
  });

  it('a degenerate line (equal points) gives 0', () => {
    const line = new Line(new Coordinate(10, 10), new Coordinate(10, 10));
    assert.equal(calculator.getPerpendicularDistance(new Coordinate(20, 20), line), 0);
  });
});
