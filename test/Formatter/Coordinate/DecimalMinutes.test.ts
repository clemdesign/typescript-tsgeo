import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, DecimalMinutes} from 'tsgeo';

describe('DecimalMinutes', () => {
  const coordinate = new Coordinate(43.62310, -70.20787);

  it('defines the unit types', () => {
    assert.equal(DecimalMinutes.UNITS_UTF8, 'UTF-8');
    assert.equal(DecimalMinutes.UNITS_ASCII, 'ASCII');
  });

  it('format() with the default options matches the documentation', () => {
    assert.equal(new DecimalMinutes().format(coordinate), '43° 37.386′ -070° 12.472′');
  });

  it('format() with a separator, cardinal letters and ASCII units matches the documentation', () => {
    const formatter = new DecimalMinutes();
    formatter.setSeparator(', ').useCardinalLetters(true);
    formatter.setUnits(DecimalMinutes.UNITS_ASCII);
    assert.equal(formatter.format(coordinate), '43° 37.386\' N, 070° 12.472\' W');
  });

  it('format() with cardinal letters in the southern and eastern hemispheres', () => {
    assert.equal(new DecimalMinutes().useCardinalLetters(true).format(new Coordinate(-43.62310, 70.20787)), '43° 37.386′ S 070° 12.472′ E');
  });

  it('format() pads the degrees (2 digits for latitude, 3 for longitude)', () => {
    assert.equal(new DecimalMinutes().format(new Coordinate(5.5, 5.5)), '05° 30.000′ 005° 30.000′');
  });

  it('the constructor takes the separator', () => {
    assert.equal(new DecimalMinutes(' / ').format(coordinate), '43° 37.386′ / -070° 12.472′');
  });

  it('setDigits() changes the number of decimals of the minutes', () => {
    const formatter = new DecimalMinutes();
    assert.equal(formatter.setDigits(1), formatter);
    assert.equal(formatter.format(coordinate), '43° 37.4′ -070° 12.5′');
  });

  it('setDecimalPoint() changes the decimal point', () => {
    const formatter = new DecimalMinutes();
    assert.equal(formatter.setDecimalPoint(','), formatter);
    assert.equal(formatter.format(coordinate), '43° 37,386′ -070° 12,472′');
  });

  it('setSeparator(), useCardinalLetters() and setUnits() return the formatter', () => {
    const formatter = new DecimalMinutes();
    assert.equal(formatter.setSeparator(' '), formatter);
    assert.equal(formatter.useCardinalLetters(false), formatter);
    assert.equal(formatter.setUnits(DecimalMinutes.UNITS_UTF8), formatter);
  });

  it('prefixes: a minus sign without cardinal letters, nothing with them', () => {
    const formatter = new DecimalMinutes();
    assert.equal(formatter.getLatPrefix(-1), '-');
    assert.equal(formatter.getLatPrefix(1), '');
    assert.equal(formatter.getLngPrefix(-1), '-');
    assert.equal(formatter.getLngPrefix(0), '');
    formatter.useCardinalLetters(true);
    assert.equal(formatter.getLatPrefix(-1), '');
    assert.equal(formatter.getLngPrefix(-1), '');
  });

  it('suffixes: cardinal letters only when enabled', () => {
    const formatter = new DecimalMinutes();
    assert.equal(formatter.getLatSuffix(-1), '');
    assert.equal(formatter.getLngSuffix(-1), '');
    formatter.useCardinalLetters(true);
    assert.equal(formatter.getLatSuffix(1), ' N');
    assert.equal(formatter.getLatSuffix(-1), ' S');
    assert.equal(formatter.getLngSuffix(1), ' E');
    assert.equal(formatter.getLngSuffix(-1), ' W');
  });

  it('setUnits() can be chained', () => {
    assert.equal(new DecimalMinutes().setUnits(DecimalMinutes.UNITS_ASCII).useCardinalLetters(true).format(new Coordinate(43.62310, -70.20787)), '43° 37.386\' N 070° 12.472\' W');
  });

  it('setUnits() rejects an unknown unit type', () => {
    assert.throws(() => new DecimalMinutes().setUnits('foo'), RangeError);
  });

  it('format() never shows 60 minutes', () => {
    assert.equal(new DecimalMinutes().format(new Coordinate(52.9999999, 13.99999999)), '53° 0.000′ 014° 0.000′');
  });

  it('format() carries over according to setDigits()', () => {
    const formatter = new DecimalMinutes().setDigits(1);
    assert.equal(formatter.format(new Coordinate(52.9995, 13.9995)), '53° 0.0′ 014° 0.0′');
    assert.equal(formatter.format(new Coordinate(52.99, 13.99)), '52° 59.4′ 013° 59.4′');
    assert.equal(new DecimalMinutes().setDigits(0).format(new Coordinate(52.995, 13.995)), '53° 0′ 014° 0′');
  });

  it('format() carries over in the southern and western hemispheres', () => {
    assert.equal(new DecimalMinutes().format(new Coordinate(-52.9999999, -179.9999999)), '-53° 0.000′ -180° 0.000′');
    assert.equal(new DecimalMinutes().useCardinalLetters(true).format(new Coordinate(-52.9999999, -13.99999999)), '53° 0.000′ S 014° 0.000′ W');
  });
});
