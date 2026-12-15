import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, DecimalDegrees} from 'tsgeo';

describe('DecimalDegrees', () => {
  const coordinate = new Coordinate(19.820664, -155.468066);

  it('format() with the default options matches the documentation', () => {
    assert.equal(new DecimalDegrees().format(coordinate), '19.82066 -155.46807');
  });

  it('format() with a separator and a number of digits matches the documentation', () => {
    assert.equal(new DecimalDegrees(', ', 3).format(coordinate), '19.821, -155.468');
  });

  it('format() with 0 digits rounds to the degree', () => {
    assert.equal(new DecimalDegrees(' ', 0).format(coordinate), '20 -155');
  });

  it('format() of small and negative values', () => {
    assert.equal(new DecimalDegrees().format(new Coordinate(-0.123456, 0.000004)), '-0.12346 0');
  });

  it('setSeparator() changes the separator and returns the formatter', () => {
    const formatter = new DecimalDegrees();
    assert.equal(formatter.setSeparator(' / '), formatter);
    assert.equal(formatter.format(coordinate), '19.82066 / -155.46807');
  });

  it('is used through Coordinate.format()', () => {
    assert.equal(coordinate.format(new DecimalDegrees()), '19.82066 -155.46807');
  });
});
