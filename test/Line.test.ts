import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Haversine, Line, Vincenty} from 'tsgeo';

describe('Line', () => {
  const point1 = new Coordinate(52.5, 13.5);
  const point2 = new Coordinate(52.6, 13.4);

  it('stores its two points', () => {
    const line = new Line(point1, point2);
    assert.equal(line.getPoint1(), point1);
    assert.equal(line.getPoint2(), point2);
    assert.deepEqual(line.getPoints(), [point1, point2]);
  });

  it('setPoint1() and setPoint2() replace the points', () => {
    const line = new Line(point1, point2);
    const other1 = new Coordinate(10, 10);
    const other2 = new Coordinate(20, 20);
    line.setPoint1(other1);
    line.setPoint2(other2);
    assert.equal(line.getPoint1(), other1);
    assert.equal(line.getPoint2(), other2);
  });

  it('getLength() returns the documented length (Vincenty)', () => {
    assert.equal(new Line(point1, point2).getLength(new Vincenty()), 13032.296);
  });

  it('getLength() with Haversine', () => {
    assert.equal(new Line(point1, point2).getLength(new Haversine()), 13013.849);
  });

  it('getLength() of a line whose points are equal is 0', () => {
    assert.equal(new Line(point1, new Coordinate(52.5, 13.5)).getLength(new Vincenty()), 0);
  });

  it('getReverse() returns a new line with swapped points', () => {
    const line = new Line(point1, point2);
    const reverse = line.getReverse();
    assert.notEqual(reverse, line);
    assert.equal(reverse.getPoint1(), point2);
    assert.equal(reverse.getPoint2(), point1);
    assert.equal(line.getPoint1(), point1, 'the original line is unchanged');
    assert.equal(reverse.getLength(new Vincenty()), 13032.296);
  });
});
