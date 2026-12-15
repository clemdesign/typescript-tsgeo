/**
 * Coordinate Formatter "DecimalMinutes"
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
  */

import {Coordinate} from "../../Coordinate.js";
import {FormatterInterface} from "./FormatterInterface.js";
import {StringMore} from "../../Functions/StringMore.js";

export class DecimalMinutes implements FormatterInterface {
  static UNITS_UTF8 = 'UTF-8';
  static UNITS_ASCII = 'ASCII';

  /**
   * @var string Separator string between latitude and longitude
   */
  protected separator:string = ' ';

  /**
   * Use cardinal letters for N/S and W/E instead of minus sign
   *
   * @var boolean
   */
  protected cardinalLetters: boolean = false;

  /**
   * @var string
   */
  protected unitType: string = DecimalMinutes.UNITS_UTF8;

  /**
   * @type {number}
   */
  protected digits = 3;

  /**
   * @var string
   */
  protected decimalPoint = '.';

  /**
   * @var array
   */
  protected units = {
    'UTF-8': {
      'deg': '°',
      'min': '′',
    },
    'ASCII': {
      'deg': '°',
      'min': '\'',
    }
  };

  /**
   * @param {string} separator
   */
  constructor(separator: string = ' ') {
    this.setSeparator(separator);
    this.useCardinalLetters(false);
    this.setUnits(DecimalMinutes.UNITS_UTF8);
  }

  /**
   * @param {Coordinate} coordinate
   * @returns {string}
   */
  format(coordinate: Coordinate): string {
    const lat = coordinate.getLat();
    const lng = coordinate.getLng();

    const [latDegrees, latMinutes] = this.splitDegrees(lat);
    const [lngDegrees, lngMinutes] = this.splitDegrees(lng);

    const units = (this.units as any)[this.unitType];

    return this.getLatPrefix(lat) +
      StringMore.pad(latDegrees, 2) +
      units['deg'] + " " +
      StringMore.number_format(latMinutes, this.digits, this.decimalPoint, this.decimalPoint) +
      units['min'] +
      this.getLatSuffix(lat) +
      this.separator +
      this.getLngPrefix(lng) +
      StringMore.pad(lngDegrees, 3) +
      units['deg'] + " " +
      StringMore.number_format(lngMinutes, this.digits, this.decimalPoint, this.decimalPoint) +
      units['min'] +
      this.getLngSuffix(lng);
  }

  /**
   * Splits the absolute value into whole degrees and minutes, the minutes
   * being rounded to the number of decimals first: a value rounded to
   * 60 minutes carries over to the next degree.
   *
   * @param {number} value
   * @returns {[number, number]} degrees and minutes
   */
  protected splitDegrees(value: number): [number, number] {
    const factor    = Math.pow(10, Math.abs(this.digits));
    const total     = Math.round(Math.abs(value) * 60 * factor);
    const perDegree = 60 * factor;

    return [Math.trunc(total / perDegree), (total % perDegree) / factor];
  }

  /**
   * @param {string} separator
   * @returns {DecimalDegrees}
   */
  setSeparator(separator: string): DecimalMinutes {
    this.separator = separator;

    return this;
  }

  /**
   * @param {boolean} value
   * @returns {DecimalMinutes}
   */
  useCardinalLetters(value: boolean): DecimalMinutes {
    this.cardinalLetters = value;

    return this;
  }

  /**
   * @param {string} type DecimalMinutes.UNITS_UTF8 or DecimalMinutes.UNITS_ASCII
   * @returns {DecimalMinutes}
   * @throws {RangeError} for an unknown units type
   */
  setUnits(type: string): DecimalMinutes {
    if (!(type in this.units)) {
      throw new RangeError(`Unknown units type "${type}": use DecimalMinutes.UNITS_UTF8 or DecimalMinutes.UNITS_ASCII`);
    }

    this.unitType = type;

    return this;
  }

  /**
   * @param {number} digits
   * @returns {DecimalMinutes}
   */
  setDigits(digits: number): DecimalMinutes {
    this.digits = digits;

    return this;
  }

  /**
   * @param {string} decimalPoint
   * @returns {DecimalMinutes}
   */
  setDecimalPoint(decimalPoint: string): DecimalMinutes {
    this.decimalPoint = decimalPoint;

    return this;
  }

  /**
   * @param {number} lat
   * @returns {string}
   */
  getLatPrefix(lat: number): string {
    if (this.cardinalLetters || lat >= 0) {
      return '';
    }

    return '-';
  }

  /**
   * @param {number} lng
   * @returns {string}
   */
  getLngPrefix(lng: number): string {
    if (this.cardinalLetters || lng >= 0) {
      return '';
    }

    return '-';
  }

  /**
   * @param {number} lat
   * @returns {string}
   */
  getLatSuffix(lat: number): string {
    if (!this.cardinalLetters) {
      return '';
    }

    if (lat >= 0) {
      return ' N';
    }

    return ' S';
  }

  /**
   * @param {number} lng
   * @returns {string}
   */
  getLngSuffix(lng: number): string {
    if (!this.cardinalLetters) {
      return '';
    }

    if (lng >= 0) {
      return ' E';
    }

    return ' W';
  }
}