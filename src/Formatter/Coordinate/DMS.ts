/**
 * Coordinate Formatter "DMS"
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
  */

import {Coordinate} from "../../Coordinate.js";
import {FormatterInterface} from "./FormatterInterface.js";
import {StringMore} from "../../Functions/StringMore.js";

export class DMS implements FormatterInterface {
  static UNITS_UTF8 = 'UTF-8';
  static UNITS_ASCII = 'ASCII';

  /**
   * @var string Separator string between latitude and longitude
   */
  protected separator: string = ' ';

  /**
   * Use cardinal letters for N/S and W/E instead of minus sign
   *
   * @var boolean
   */
  protected cardinalLetters: boolean = false;

  /**
   * @var string
   */
  protected unitType: string = DMS.UNITS_UTF8;

  /**
   * @var array
   */
  protected units = {
    'UTF-8': {
      'deg': '°',
      'min': '′',
      'sec': '″',
    },
    'ASCII': {
      'deg': '°',
      'min': '\'',
      'sec': '"',
    }
  };

  /**
   * @param {string} separator
   */
  constructor(separator: string = ' ') {
    this.setSeparator(separator);
    this.useCardinalLetters(false);
    this.setUnits(DMS.UNITS_UTF8);
  }

  /**
   * @param {Coordinate} coordinate
   * @returns {string}
   */
  format(coordinate: Coordinate): string {
    const lat = coordinate.getLat();
    const lng = coordinate.getLng();

    // Round the total number of seconds before splitting it, so that
    // a rounded value carries over to the minutes and degrees (never 60″).
    const latTotalSeconds = Math.round(Math.abs(lat) * 3600);
    const latDegrees      = Math.trunc(latTotalSeconds / 3600);
    const latMinutes      = Math.trunc((latTotalSeconds % 3600) / 60);
    const latSeconds      = latTotalSeconds % 60;

    const lngTotalSeconds = Math.round(Math.abs(lng) * 3600);
    const lngDegrees      = Math.trunc(lngTotalSeconds / 3600);
    const lngMinutes      = Math.trunc((lngTotalSeconds % 3600) / 60);
    const lngSeconds      = lngTotalSeconds % 60;

    const units = (this.units as any)[this.unitType];

    return this.getLatPrefix(lat) +
      StringMore.pad(latDegrees, 2) +
     units['deg'] + " " +
      StringMore.pad(latMinutes, 2) +
     units['min'] + " " +
      StringMore.pad(latSeconds, 2) +
     units['sec'] +
      this.getLatSuffix(lat) +
      this.separator +
      this.getLngPrefix(lng) +
      StringMore.pad(lngDegrees, 3) +
     units['deg'] + " " +
      StringMore.pad(lngMinutes, 2) +
     units['min'] + " " +
      StringMore.pad(lngSeconds, 2) +
     units['sec'] +
      this.getLngSuffix(lng);
  }

  /**
   * @param {string} separator
   * @returns {DecimalDegrees}
   */
  setSeparator(separator: string): DMS {
    this.separator = separator;

    return this;
  }

  /**
   * @param {boolean} value
   * @returns {DecimalMinutes}
   */
  useCardinalLetters(value: boolean): DMS {
    this.cardinalLetters = value;

    return this;
  }

  /**
   * @param {string} type DMS.UNITS_UTF8 or DMS.UNITS_ASCII
   * @returns {DMS}
   * @throws {RangeError} for an unknown units type
   */
  setUnits(type: string): DMS {
    if (!(type in this.units)) {
      throw new RangeError(`Unknown units type "${type}": use DMS.UNITS_UTF8 or DMS.UNITS_ASCII`);
    }

    this.unitType = type;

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