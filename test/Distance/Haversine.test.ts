import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Ellipsoid, Haversine} from 'tsgeo';
import {assertClose, assertThrowsNamed, HALEAKALA, MAUNA_KEA, NEAR_ANTIPODAL} from '../helpers.ts';

describe('Haversine', () => {
  const haversine = new Haversine();
  const meanRadius = Ellipsoid.createDefault().getArithmeticMeanRadius();

  it('getDistance() matches the documentation (Mauna Kea → Haleakala)', () => {
    assert.equal(haversine.getDistance(MAUNA_KEA, HALEAKALA), 128384.515);
  });

  it('getDistance() is symmetric', () => {
    assert.equal(haversine.getDistance(HALEAKALA, MAUNA_KEA), 128384.515);
  });

  it('getDistance() of one degree along the equator is R·π/180 (mean radius)', () => {
    assertClose(haversine.getDistance(new Coordinate(0, 0), new Coordinate(0, 1)), meanRadius * Math.PI / 180, 0.0005);
  });

  it('getDistance() from pole to pole is R·π', () => {
    assertClose(haversine.getDistance(new Coordinate(90, 0), new Coordinate(-90, 0)), meanRadius * Math.PI, 0.0005);
  });

  it('getDistance() of nearly antipodal points (no convergence issue)', () => {
    const distance = haversine.getDistance(...NEAR_ANTIPODAL);
    assert.ok(distance > 19900000 && distance < meanRadius * Math.PI, `${distance}`);
  });

  it('getDistance() of two equal points is 0', () => {
    assert.equal(haversine.getDistance(new Coordinate(52.5, 13.5), new Coordinate(52.5, 13.5)), 0);
  });

  it('getDistance() uses the radius of the points\' ellipsoid', () => {
    const sphere = new Ellipsoid('Sphere', 1000, Infinity);
    assertClose(haversine.getDistance(new Coordinate(0, 0, sphere), new Coordinate(0, 90, sphere)), 1000 * Math.PI / 2, 0.0005);
  });

  it('BUG-026: getDistance() throws NotMatchingEllipsoidError for different ellipsoids', {todo: 'BUG-026'}, () => {
    const grs80 = new Coordinate(52.6, 13.4, Ellipsoid.createDefault('GRS-80'));
    assertThrowsNamed(() => haversine.getDistance(new Coordinate(52.5, 13.5), grs80), 'NotMatchingEllipsoidError');
  });
});
