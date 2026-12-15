import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, DMS} from 'tsgeo';

describe('DMS', () => {
  const coordinate = new Coordinate(18.911306, -155.678268);

  it('defines the unit types', () => {
    assert.equal(DMS.UNITS_UTF8, 'UTF-8');
    assert.equal(DMS.UNITS_ASCII, 'ASCII');
  });

  it('format() with the default options matches the documentation', () => {
    assert.equal(new DMS().format(coordinate), '18° 54′ 41″ -155° 40′ 42″');
  });

  it('format() with a separator, cardinal letters and ASCII units matches the documentation', () => {
    const formatter = new DMS();
    formatter.setSeparator(', ').useCardinalLetters(true);
    formatter.setUnits(DMS.UNITS_ASCII);
    assert.equal(formatter.format(coordinate), '18° 54\' 41" N, 155° 40\' 42" W');
  });

  it('format() with cardinal letters in the southern and eastern hemispheres', () => {
    assert.equal(new DMS().useCardinalLetters(true).format(new Coordinate(-18.911306, 155.678268)), '18° 54′ 41″ S 155° 40′ 42″ E');
  });

  it('format() pads degrees, minutes and seconds', () => {
    assert.equal(new DMS().format(new Coordinate(0.5, -0.5)), '00° 30′ 00″ -000° 30′ 00″');
  });

  it('the constructor takes the separator', () => {
    assert.equal(new DMS(' / ').format(new Coordinate(0.5, -0.5)), '00° 30′ 00″ / -000° 30′ 00″');
  });

  it('setSeparator(), useCardinalLetters() and setUnits() return the formatter', () => {
    const formatter = new DMS();
    assert.equal(formatter.setSeparator(' '), formatter);
    assert.equal(formatter.useCardinalLetters(false), formatter);
    assert.equal(formatter.setUnits(DMS.UNITS_UTF8), formatter);
  });

  it('prefixes: a minus sign without cardinal letters, nothing with them', () => {
    const formatter = new DMS();
    assert.equal(formatter.getLatPrefix(-1), '-');
    assert.equal(formatter.getLatPrefix(1), '');
    assert.equal(formatter.getLngPrefix(-1), '-');
    assert.equal(formatter.getLngPrefix(0), '');
    formatter.useCardinalLetters(true);
    assert.equal(formatter.getLatPrefix(-1), '');
    assert.equal(formatter.getLngPrefix(-1), '');
  });

  it('suffixes: cardinal letters only when enabled', () => {
    const formatter = new DMS();
    assert.equal(formatter.getLatSuffix(-1), '');
    assert.equal(formatter.getLngSuffix(-1), '');
    formatter.useCardinalLetters(true);
    assert.equal(formatter.getLatSuffix(1), ' N');
    assert.equal(formatter.getLatSuffix(-1), ' S');
    assert.equal(formatter.getLngSuffix(1), ' E');
    assert.equal(formatter.getLngSuffix(-1), ' W');
  });

  it('setUnits() can be chained', () => {
    assert.equal(new DMS().setUnits(DMS.UNITS_ASCII).useCardinalLetters(true).format(new Coordinate(18.911306, -155.678268)), '18° 54\' 41" N 155° 40\' 42" W');
  });

  it('setUnits() rejects an unknown unit type', () => {
    assert.throws(() => new DMS().setUnits('foo'), RangeError);
  });

  it('format() never shows 60 seconds', () => {
    assert.equal(new DMS().format(new Coordinate(10.9999999, 20.9999999)), '11° 00′ 00″ 021° 00′ 00″');
  });

  it('format() carries a rounded second over to the minutes', () => {
    assert.equal(new DMS().format(new Coordinate(43.05, 1.01)), '43° 03′ 00″ 001° 00′ 36″');
    assert.equal(new DMS().format(new Coordinate(10.4999999, 20.4999999)), '10° 30′ 00″ 020° 30′ 00″');
  });

  it('format() carries over in the southern and western hemispheres', () => {
    assert.equal(new DMS().format(new Coordinate(-10.9999999, -20.9999999)), '-11° 00′ 00″ -021° 00′ 00″');
    assert.equal(new DMS().useCardinalLetters(true).format(new Coordinate(-10.9999999, -179.9999999)), '11° 00′ 00″ S 180° 00′ 00″ W');
  });

  it('format() keeps the sign of a value rounded to zero', () => {
    assert.equal(new DMS().format(new Coordinate(-0.00001, -0.00001)), '-00° 00′ 00″ -000° 00′ 00″');
  });
});
