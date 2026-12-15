import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {BearingEllipsoidal, Coordinate, Ellipsoid, Vincenty} from 'tsgeo';
import {assertAngleClose, assertClose, assertPosition, assertThrowsNamed, NEAR_ANTIPODAL} from '../helpers.ts';

// BUG-019 (`throw null` when the direct formula does not converge) has no
// test: no realistic input makes that iteration fail (see the phase 1 report).

describe('BearingEllipsoidal', () => {
  const bearing = new BearingEllipsoidal();
  const start = new Coordinate(52.5, 13.5);
  const end = new Coordinate(52.6, 13.4);
  const origin = new Coordinate(0, 0);

  it('calculateBearing() returns the initial bearing', () => {
    assertClose(bearing.calculateBearing(start, end), 328.6738629601505, 1e-9);
  });

  it('calculateFinalBearing() returns the final bearing', () => {
    assertClose(bearing.calculateFinalBearing(start, end), 328.5944744941315, 1e-9);
  });

  it('calculateBearing() towards the four cardinal points', () => {
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(1, 0)), 0, 1e-9);
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(0, 1)), 90, 1e-9);
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(-1, 0)), 180, 1e-9);
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(0, -1)), 270, 1e-9);
  });

  it('bearings are in [0, 360)', () => {
    for (const [lat, lng] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const value = bearing.calculateBearing(origin, new Coordinate(lat, lng));
      assert.ok(value >= 0 && value < 360, `${value}`);
    }
  });

  it('calculateDestination() returns the documented kind of result', () => {
    assertPosition(bearing.calculateDestination(start, 90, 10000), 52.49990838353939, 13.647253007951635, 1e-9);
  });

  it('calculateDestination() in the four directions (100 km)', () => {
    assertPosition(bearing.calculateDestination(start, 0, 100000), 53.398591, 13.5, 1e-6);
    assertPosition(bearing.calculateDestination(start, 90, 100000), 52.490839, 14.972328, 1e-6);
    assertPosition(bearing.calculateDestination(start, 180, 100000), 51.601272, 13.5, 1e-6);
    assertPosition(bearing.calculateDestination(start, 270, 100000), 52.490839, 12.027672, 1e-6);
  });

  it('calculateDestination() lands at the requested distance (Vincenty)', () => {
    for (const direction of [0, 45, 135, 225, 315]) {
      const destination = bearing.calculateDestination(start, direction, 1000000);
      assertClose(new Vincenty().getDistance(start, destination), 1000000, 0.002);
      assertAngleClose(bearing.calculateBearing(start, destination), direction, 1e-6);
    }
  });

  it('calculateDestination() with a distance of 0 returns the start point', () => {
    assertPosition(bearing.calculateDestination(start, 45, 0), 52.5, 13.5, 1e-12);
  });

  it('calculateDestination() across the antimeridian keeps the longitude in [-180, 180]', () => {
    assertPosition(bearing.calculateDestination(new Coordinate(0, 179.9), 90, 50000), 0, -179.65084235794023, 1e-9);
  });

  it('calculateDestination() keeps the ellipsoid of the start point', () => {
    const grs80 = Ellipsoid.createDefault('GRS-80');
    assert.equal(bearing.calculateDestination(new Coordinate(52.5, 13.5, grs80), 45, 1000).getEllipsoid(), grs80);
  });

  it('calculateDestinationFinalBearing() returns the bearing at the destination', () => {
    assertClose(bearing.calculateDestinationFinalBearing(start, 0, 100000), 0, 1e-9);
    assertClose(bearing.calculateDestinationFinalBearing(start, 90, 100000), 91.168029, 1e-6);
    assertClose(bearing.calculateDestinationFinalBearing(start, 270, 100000), 268.831971, 1e-6);
  });

  it('calculateDestinationFinalBearing() agrees with calculateFinalBearing()', () => {
    const destination = bearing.calculateDestination(start, 60, 500000);
    assertClose(bearing.calculateDestinationFinalBearing(start, 60, 500000), bearing.calculateFinalBearing(start, destination), 1e-6);
  });

  it('BUG-028: calculateBearing() of two equal points is 0', {todo: 'BUG-028'}, () => {
    assert.equal(bearing.calculateBearing(start, new Coordinate(52.5, 13.5)), 0);
    assert.equal(bearing.calculateFinalBearing(start, new Coordinate(52.5, 13.5)), 0);
  });

  it('BUG-021: calculateBearing() throws NotConvergingError for nearly antipodal points', {todo: 'BUG-021'}, () => {
    assertThrowsNamed(() => bearing.calculateBearing(...NEAR_ANTIPODAL), 'NotConvergingError');
    assertThrowsNamed(() => bearing.calculateFinalBearing(...NEAR_ANTIPODAL), 'NotConvergingError');
  });

  it('BUG-032: calculateDestination() does not throw a RangeError for extreme values', {todo: 'BUG-032 (À trier)'}, () => {
    assert.doesNotThrow(() => bearing.calculateDestination(new Coordinate(10, 10), 271, 1e300));
  });
});
