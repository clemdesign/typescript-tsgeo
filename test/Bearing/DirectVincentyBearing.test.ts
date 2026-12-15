import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, DirectVincentyBearing} from 'tsgeo';

describe('DirectVincentyBearing', () => {
  it('stores the destination and the final bearing', () => {
    const destination = new Coordinate(52.6, 13.4);
    const result = new DirectVincentyBearing(destination, 328.59);
    assert.equal(result.getDestination(), destination);
    assert.equal(result.getBearingFinal(), 328.59);
  });
});
