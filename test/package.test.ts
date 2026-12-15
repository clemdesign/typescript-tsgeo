/**
 * The published entry points: `import` (dist/esm) and `require` (dist/cjs)
 * expose the same classes, and both builds compute the same results.
 */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {describe, it} from 'node:test';
import * as esm from 'tsgeo';

const require = createRequire(import.meta.url);
const cjs = require('tsgeo');

const RUNTIME_EXPORTS = [
  'BearingEllipsoidal', 'BearingSpherical', 'Bounds', 'Coordinate', 'CoordinateGeoJSON', 'DMS',
  'DecimalDegrees', 'DecimalMinutes', 'DirectVincentyBearing', 'Ellipsoid', 'Haversine',
  'InverseVincentyBearing', 'Line', 'NotConvergingError', 'NotMatchingEllipsoidError', 'PerpendicularDistance', 'Polygon', 'PolygonGeoJSON', 'Polyline',
  'PolylineGeoJSON', 'SimplifyBearing', 'SimplifyDouglasPeucker', 'Vincenty'
];

describe('Package', () => {
  it('the ESM entry point exports every class', () => {
    assert.deepEqual(Object.keys(esm).sort(), RUNTIME_EXPORTS);
  });

  it('the CommonJS entry point exports the same classes', () => {
    assert.deepEqual(Object.keys(cjs).filter((key) => key !== '__esModule').sort(), RUNTIME_EXPORTS);
  });

  it('the CommonJS entry point is the dist/cjs build', () => {
    assert.match(require.resolve('tsgeo'), /dist[\\/]cjs[\\/]index\.js$/);
  });

  it('both builds compute the same distance', () => {
    const esmDistance = new esm.Coordinate(19.820664, -155.468066).getDistance(new esm.Coordinate(20.709722, -156.253333), new esm.Vincenty());
    const cjsDistance = new cjs.Coordinate(19.820664, -155.468066).getDistance(new cjs.Coordinate(20.709722, -156.253333), new cjs.Vincenty());
    assert.equal(esmDistance, 128130.850);
    assert.equal(cjsDistance, esmDistance);
  });

  it('each build throws its own error classes, recognised by instanceof and by name', () => {
    for (const build of [esm, cjs]) {
      const grs80 = build.Ellipsoid.createDefault('GRS-80');
      assert.throws(
        () => new build.Vincenty().getDistance(new build.Coordinate(0, 0), new build.Coordinate(1, 1, grs80)),
        (error: unknown) => error instanceof build.NotMatchingEllipsoidError && error instanceof Error
          && (error as Error).name === 'NotMatchingEllipsoidError'
      );
      assert.throws(
        () => new build.Vincenty().getDistance(new build.Coordinate(0, 0), new build.Coordinate(0.5, 179.7)),
        (error: unknown) => error instanceof build.NotConvergingError && (error as Error).name === 'NotConvergingError'
      );
    }
  });
});
