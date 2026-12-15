import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {BearingEllipsoidal, BearingSpherical, Coordinate, Haversine} from 'tsgeo';
import {assertAngleClose, assertClose, assertPosition} from '../helpers.ts';

describe('BearingSpherical', () => {
  const bearing = new BearingSpherical();
  const ellipsoidal = new BearingEllipsoidal();
  const start = new Coordinate(52.5, 13.5);
  const origin = new Coordinate(0, 0);
  const degreesPerMetre = 180 / Math.PI / BearingSpherical.EARTH_RADIUS;

  it('uses an Earth radius of 6 371 009 m', () => {
    assert.equal(BearingSpherical.EARTH_RADIUS, 6371009.0);
  });

  it('calculateBearing() towards the north and the east', () => {
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(1, 0)), 0, 1e-9);
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(0, 1)), 90, 1e-9);
  });

  it('calculateBearing() towards the north-east agrees with the ellipsoidal bearing', () => {
    const end = new Coordinate(53.5, 15.5);
    assertAngleClose(bearing.calculateBearing(start, end), ellipsoidal.calculateBearing(start, end), 0.5);
  });

  it('calculateBearing() of two equal points is 0', () => {
    assert.equal(bearing.calculateBearing(start, new Coordinate(52.5, 13.5)), 0);
  });

  it('calculateDestination() towards the north moves along the meridian', () => {
    assertPosition(bearing.calculateDestination(start, 0, 100000), 52.5 + 100000 * degreesPerMetre, 13.5, 1e-9);
  });

  it('calculateDestination() with a distance of 0 returns the start point', () => {
    assertPosition(bearing.calculateDestination(start, 0, 0), 52.5, 13.5, 1e-12);
  });

  it('BUG-023: calculateBearing() towards the south and the west', {todo: 'BUG-023'}, () => {
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(-1, 0)), 180, 1e-9);
    assertAngleClose(bearing.calculateBearing(origin, new Coordinate(0, -1)), 270, 1e-9);
    const value = bearing.calculateBearing(origin, new Coordinate(-1, -1));
    assert.ok(value >= 0 && value < 360, `${value}`);
  });

  it('BUG-023: calculateBearing() agrees with the ellipsoidal bearing in every quadrant', {todo: 'BUG-023'}, () => {
    for (const end of [new Coordinate(52.6, 13.4), new Coordinate(51.5, 12.5), new Coordinate(51.5, 14.5), new Coordinate(53.5, 15.5)]) {
      assertAngleClose(bearing.calculateBearing(start, end), ellipsoidal.calculateBearing(start, end), 0.5);
    }
  });

  it('BUG-023: calculateFinalBearing() returns the bearing at the arrival', {todo: 'BUG-023'}, () => {
    assertAngleClose(bearing.calculateFinalBearing(origin, new Coordinate(0, 1)), 90, 1e-9);
    assertAngleClose(bearing.calculateFinalBearing(origin, new Coordinate(0, -1)), 270, 1e-9);
    const end = new Coordinate(52.6, 13.4);
    assertAngleClose(bearing.calculateFinalBearing(start, end), ellipsoidal.calculateFinalBearing(start, end), 0.5);
  });

  it('BUG-022: calculateDestination() lands at the requested distance', {todo: 'BUG-022'}, () => {
    for (const direction of [45, 90, 135, 225, 270, 315]) {
      const destination = bearing.calculateDestination(start, direction, 1000000);
      assertClose(new Haversine().getDistance(start, destination), 1000000, 1);
    }
  });

  it('BUG-022: calculateDestination() towards the east agrees with the ellipsoidal destination', {todo: 'BUG-022'}, () => {
    // 1000 km east: the correct spherical formula lands ≈ 3.2 km from the
    // ellipsoidal destination (shape of the Earth), the current one ≈ 24 km.
    const spherical = bearing.calculateDestination(start, 90, 1000000);
    const reference = ellipsoidal.calculateDestination(start, 90, 1000000);
    const gap = new Haversine().getDistance(spherical, reference);
    assert.ok(gap < 5000, `less than 5 km apart, got ${gap} m`);
  });

  it('BUG-022: calculateDestination() keeps the longitude in [-180, 180]', {todo: 'BUG-022'}, () => {
    assertPosition(bearing.calculateDestination(new Coordinate(0, 179.9), 90, 50000), 0, -179.65084, 0.001);
  });
});
