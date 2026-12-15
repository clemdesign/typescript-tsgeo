import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Ellipsoid, Vincenty} from 'tsgeo';
import {assertThrowsNamed, HALEAKALA, MAUNA_KEA, NEAR_ANTIPODAL} from '../helpers.ts';

describe('Vincenty', () => {
  const vincenty = new Vincenty();

  it('getDistance() matches the documentation (Mauna Kea → Haleakala)', () => {
    assert.equal(vincenty.getDistance(MAUNA_KEA, HALEAKALA), 128130.850);
  });

  it('getDistance() is symmetric', () => {
    assert.equal(vincenty.getDistance(HALEAKALA, MAUNA_KEA), 128130.850);
  });

  it('getDistance() is rounded to the millimetre', () => {
    const distance = vincenty.getDistance(new Coordinate(52.5, 13.5), new Coordinate(52.6, 13.4));
    assert.equal(distance, 13032.296);
    assert.equal(Math.round(distance * 1000) / 1000, distance);
  });

  it('getDistance() of one degree along the equator', () => {
    assert.equal(vincenty.getDistance(new Coordinate(0, 0), new Coordinate(0, 1)), 111319.491);
  });

  it('getDistance() across the antimeridian', () => {
    assert.equal(vincenty.getDistance(new Coordinate(0, 179.5), new Coordinate(0, -179.5)), 111319.491);
  });

  it('getDistance() from pole to pole', () => {
    assert.equal(vincenty.getDistance(new Coordinate(90, 0), new Coordinate(-90, 0)), 20003931.459);
  });

  it('getDistance() of two equal points is 0', () => {
    assert.equal(vincenty.getDistance(new Coordinate(52.5, 13.5), new Coordinate(52.5, 13.5)), 0);
  });

  it('getDistance() with another ellipsoid shared by both points', () => {
    const clarke = new Ellipsoid('Clarke 1866', 6378206.4, 294.978698214);
    const distance = vincenty.getDistance(new Coordinate(48.856613, 2.352222, clarke), new Coordinate(40.712776, -74.005974, clarke));
    const wgs84 = vincenty.getDistance(new Coordinate(48.856613, 2.352222), new Coordinate(40.712776, -74.005974));
    assert.ok(Math.abs(distance - wgs84 - 165.5) < 0.1, `Clarke 1866 vs WGS-84: ${distance - wgs84} m`);
  });

  it('BUG-018: getDistance() throws NotConvergingError for nearly antipodal points', {todo: 'BUG-018'}, () => {
    assertThrowsNamed(() => vincenty.getDistance(...NEAR_ANTIPODAL), 'NotConvergingError');
  });

  it('BUG-026: getDistance() throws NotMatchingEllipsoidError for different ellipsoids', {todo: 'BUG-026'}, () => {
    const grs80 = new Coordinate(52.6, 13.4, Ellipsoid.createDefault('GRS-80'));
    assertThrowsNamed(() => vincenty.getDistance(new Coordinate(52.5, 13.5), grs80), 'NotMatchingEllipsoidError');
  });
});
