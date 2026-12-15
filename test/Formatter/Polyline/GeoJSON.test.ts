import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {PolylineGeoJSON} from 'tsgeo';
import {polyline, SAMPLE_POINTS} from '../../helpers.ts';

describe('PolylineGeoJSON', () => {
  it('format() returns a GeoJSON LineString, as documented', () => {
    assert.equal(
      new PolylineGeoJSON().format(polyline([[52.5, 13.5], [62.5, 14.5]])),
      '{"type":"LineString","coordinates":[[13.5,52.5],[14.5,62.5]]}'
    );
  });

  it('format() keeps the order of the points (longitude first)', () => {
    assert.deepEqual(JSON.parse(new PolylineGeoJSON().format(polyline(SAMPLE_POINTS))), {
      type: 'LineString',
      coordinates: [[13.5, 52.5], [12.5, 54.5], [14.5, 55.5]]
    });
  });

  it('is used through Polyline.format()', () => {
    const track = polyline([[52.5, 13.5], [62.5, 14.5]]);
    assert.equal(track.format(new PolylineGeoJSON()), new PolylineGeoJSON().format(track));
  });
});
