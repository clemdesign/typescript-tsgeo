import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Ellipsoid} from 'tsgeo';
import {assertClose} from './helpers.ts';

describe('Ellipsoid', () => {
  it('stores name, semi-major axis and inverse flattening', () => {
    const ellipsoid = new Ellipsoid('Clarke 1866', 6378206.4, 294.978698214);
    assert.equal(ellipsoid.getName(), 'Clarke 1866');
    assert.equal(ellipsoid.getA(), 6378206.4);
    assert.equal(ellipsoid.getF(), 294.978698214);
  });

  it('createDefault() returns WGS-84 by default', () => {
    const ellipsoid = Ellipsoid.createDefault();
    assert.equal(ellipsoid.getName(), 'World Geodetic System  1984');
    assert.equal(ellipsoid.getA(), 6378137.0);
    assert.equal(ellipsoid.getF(), 298.257223563);
  });

  it('createDefault() returns GRS-80', () => {
    const ellipsoid = Ellipsoid.createDefault('GRS-80');
    assert.equal(ellipsoid.getName(), 'Geodetic Reference System 1980');
    assert.equal(ellipsoid.getA(), 6378137.0);
    assert.equal(ellipsoid.getF(), 298.257222100);
  });

  it('createFromArray() builds an ellipsoid from a configuration', () => {
    const ellipsoid = Ellipsoid.createFromArray({name: 'Airy 1830', a: 6377563.396, f: 299.3249646});
    assert.ok(ellipsoid instanceof Ellipsoid);
    assert.equal(ellipsoid.getName(), 'Airy 1830');
    assert.equal(ellipsoid.getA(), 6377563.396);
    assert.equal(ellipsoid.getF(), 299.3249646);
  });

  it('exposes the predefined configurations', () => {
    assert.deepEqual(Object.keys(Ellipsoid.configs), ['WGS-84', 'GRS-80']);
  });

  it('getB() returns the semi-minor axis', () => {
    assertClose(Ellipsoid.createDefault('WGS-84').getB(), 6356752.314245, 1e-6);
    assertClose(Ellipsoid.createDefault('GRS-80').getB(), 6356752.314140, 1e-6);
  });

  it('getArithmeticMeanRadius() returns (2a + b) / 3', () => {
    const ellipsoid = Ellipsoid.createDefault();
    assertClose(ellipsoid.getArithmeticMeanRadius(), 6371008.771415, 1e-6);
    assertClose(ellipsoid.getArithmeticMeanRadius(), (2 * ellipsoid.getA() + ellipsoid.getB()) / 3, 1e-6);
  });

  it('createDefault() rejects an unknown name with a clear error', () => {
    assert.throws(() => Ellipsoid.createDefault('foo'), RangeError);
    assert.throws(() => Ellipsoid.createDefault('foo'), /Unknown ellipsoid "foo": use one of "WGS-84", "GRS-80"/);
    assert.throws(() => Ellipsoid.createDefault('toString'), RangeError);
  });
});
