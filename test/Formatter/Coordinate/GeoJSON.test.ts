import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, CoordinateGeoJSON} from 'tsgeo';

describe('CoordinateGeoJSON', () => {
  it('format() returns a GeoJSON Point (longitude first), as documented', () => {
    assert.equal(
      new CoordinateGeoJSON().format(new Coordinate(18.911306, -155.678268)),
      '{"type":"Point","coordinates":[-155.678268,18.911306]}'
    );
  });

  it('format() returns valid JSON', () => {
    assert.deepEqual(JSON.parse(new CoordinateGeoJSON().format(new Coordinate(-10, 20))), {type: 'Point', coordinates: [20, -10]});
  });
});
