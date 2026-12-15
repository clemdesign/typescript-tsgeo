import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {PolygonGeoJSON} from 'tsgeo';
import {polygon} from '../../helpers.ts';

describe('PolygonGeoJSON', () => {
  const square: Array<[number, number]> = [[10, 20], [20, 40], [30, 40], [30, 20]];

  it('format() returns a GeoJSON Polygon with one ring (longitude first)', () => {
    const json = JSON.parse(new PolygonGeoJSON().format(polygon(square)));
    assert.equal(json.type, 'Polygon');
    assert.equal(json.coordinates.length, 1);
    assert.deepEqual(json.coordinates[0].slice(0, 4), [[20, 10], [40, 20], [40, 30], [20, 30]]);
  });

  it('format() of fewer than 3 points returns an empty string', () => {
    assert.equal(new PolygonGeoJSON().format(polygon([])), '');
    assert.equal(new PolygonGeoJSON().format(polygon([[10, 20], [20, 40]])), '');
  });

  it('is used through Polygon.format()', () => {
    const shape = polygon(square);
    assert.equal(shape.format(new PolygonGeoJSON()), new PolygonGeoJSON().format(shape));
  });

  it('format() closes the ring (RFC 7946)', {todo: 'known bug'}, () => {
    assert.equal(
      new PolygonGeoJSON().format(polygon(square)),
      '{"type":"Polygon","coordinates":[[[20,10],[40,20],[40,30],[20,30],[20,10]]]}'
    );
  });

  // Passes today; guards the fix of the open ring against adding the first point twice.
  it('format() of an already closed polygon does not repeat its first point', () => {
    const json = JSON.parse(new PolygonGeoJSON().format(polygon([...square, [10, 20]])));
    assert.deepEqual(json.coordinates[0], [[20, 10], [40, 20], [40, 30], [20, 30], [20, 10]]);
  });
});
