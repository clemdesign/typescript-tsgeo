import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {InverseVincentyBearing} from 'tsgeo';

describe('InverseVincentyBearing', () => {
  it('stores the distance and the initial and final bearings', () => {
    const result = new InverseVincentyBearing(13032.296, 328.67, 328.59);
    assert.equal(result.getDistance(), 13032.296);
    assert.equal(result.getBearingInitial(), 328.67);
    assert.equal(result.getBearingFinal(), 328.59);
  });
});
