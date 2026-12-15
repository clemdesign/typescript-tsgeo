import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Ellipsoid} from 'tsgeo';
import type {CoordinateFormatterInterface, DistanceInterface} from 'tsgeo';

describe('Coordinate', () => {
  it('stores latitude and longitude', () => {
    const coordinate = new Coordinate(52.5, 13.5);
    assert.equal(coordinate.getLat(), 52.5);
    assert.equal(coordinate.getLng(), 13.5);
  });

  it('accepts the bounds of latitude and longitude', () => {
    for (const [lat, lng] of [[90, 180], [-90, -180], [0, 0]]) {
      const coordinate = new Coordinate(lat, lng);
      assert.equal(coordinate.getLat(), lat);
      assert.equal(coordinate.getLng(), lng);
    }
  });

  it('uses the WGS-84 ellipsoid by default', () => {
    assert.equal(new Coordinate(0, 0).getEllipsoid().getName(), Ellipsoid.createDefault('WGS-84').getName());
    assert.equal(new Coordinate(0, 0, null).getEllipsoid().getA(), 6378137.0);
  });

  it('keeps the given ellipsoid', () => {
    const ellipsoid = Ellipsoid.createDefault('GRS-80');
    assert.equal(new Coordinate(0, 0, ellipsoid).getEllipsoid(), ellipsoid);
  });

  it('getPoints() returns the coordinate itself', () => {
    const coordinate = new Coordinate(52.5, 13.5);
    assert.deepEqual(coordinate.getPoints(), [coordinate]);
    assert.equal(coordinate.getPoints()[0], coordinate);
  });

  it('getDistance() delegates to the calculator', () => {
    const point1 = new Coordinate(52.5, 13.5);
    const point2 = new Coordinate(52.6, 13.4);
    const calls: Array<[Coordinate, Coordinate]> = [];
    const calculator: DistanceInterface = {
      getDistance(a: Coordinate, b: Coordinate): number {
        calls.push([a, b]);
        return 42;
      }
    };
    assert.equal(point1.getDistance(point2, calculator), 42);
    assert.deepEqual(calls, [[point1, point2]]);
  });

  it('format() delegates to the formatter', () => {
    const coordinate = new Coordinate(52.5, 13.5);
    const formatter: CoordinateFormatterInterface = {
      format: (c: Coordinate) => `${c.getLat()}|${c.getLng()}`
    };
    assert.equal(coordinate.format(formatter), '52.5|13.5');
  });

  it('rejects an out-of-range latitude or longitude', () => {
    assert.throws(() => new Coordinate(90.1, 0), RangeError);
    assert.throws(() => new Coordinate(-90.1, 0), RangeError);
    assert.throws(() => new Coordinate(0, 180.1), RangeError);
    assert.throws(() => new Coordinate(0, -180.1), RangeError);
    assert.throws(() => new Coordinate(100, 200), RangeError);
  });

  it('rejects NaN and infinite values', () => {
    for (const value of [NaN, Infinity, -Infinity]) {
      assert.throws(() => new Coordinate(value, 0), RangeError);
      assert.throws(() => new Coordinate(0, value), RangeError);
    }
  });

  it('the error message gives the invalid value and the bounds', () => {
    assert.throws(() => new Coordinate(100, 0), {
      name: 'RangeError',
      message: 'Invalid latitude 100: expected a number between -90 and 90'
    });
    assert.throws(() => new Coordinate(0, 200), {
      name: 'RangeError',
      message: 'Invalid longitude 200: expected a number between -180 and 180'
    });
    assert.throws(() => new Coordinate(0, NaN), {
      name: 'RangeError',
      message: 'Invalid longitude NaN: expected a number between -180 and 180'
    });
  });
});
