import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Bounds, Coordinate} from 'tsgeo';

describe('Bounds', () => {
  const northWest = new Coordinate(50, 10);
  const southEast = new Coordinate(40, 20);

  it('stores its corners', () => {
    const bounds = new Bounds(northWest, southEast);
    assert.equal(bounds.getNorthWest(), northWest);
    assert.equal(bounds.getSouthEast(), southEast);
  });

  it('getNorth(), getSouth(), getWest(), getEast()', () => {
    const bounds = new Bounds(northWest, southEast);
    assert.equal(bounds.getNorth(), 50);
    assert.equal(bounds.getSouth(), 40);
    assert.equal(bounds.getWest(), 10);
    assert.equal(bounds.getEast(), 20);
  });

  it('getCenter() returns the middle of the bounds', () => {
    const center = new Bounds(northWest, southEast).getCenter();
    assert.ok(center instanceof Coordinate);
    assert.equal(center.getLat(), 45);
    assert.equal(center.getLng(), 15);
  });

  it('getCenter() across the antimeridian: center east of 180°', () => {
    const center = new Bounds(new Coordinate(50, 170), new Coordinate(40, -150)).getCenter();
    assert.equal(center.getLat(), 45);
    assert.equal(center.getLng(), -170);
  });

  it('getCenter() across the antimeridian: center west of 180°', () => {
    const center = new Bounds(new Coordinate(50, 150), new Coordinate(40, -170)).getCenter();
    assert.equal(center.getLng(), 170);
  });

  it('getCenter() across the antimeridian: center on 180°', () => {
    const center = new Bounds(new Coordinate(50, 170), new Coordinate(40, -170)).getCenter();
    assert.equal(center.getLng(), 180);
  });
});
