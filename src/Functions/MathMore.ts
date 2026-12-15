/**
 * Math function
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
  */

export class MathMore {

  /**
   * @param {number} angle
   * @returns {number}
   */
  static deg2rad(angle: number){
    //  discuss at: http://locutus.io/php/deg2rad/
    // original by: Enrique Gonzalez
    // improved by: Thomas Grainger (http://graingert.co.uk)
    //   example 1: deg2rad(45)
    //   returns 1: 0.7853981633974483
    return ((angle / 180) * Math.PI); // (angle / 180) * Math.PI;
  }

  /**
   * @param {number} angle
   * @returns {number}
   */
  static rad2deg(angle: number){
    //  discuss at: http://locutus.io/php/rad2deg/
    // original by: Enrique Gonzalez
    // improved by: Brett Zamir (http://brett-zamir.me)
    //   example 1: rad2deg(3.141592653589793)
    //   returns 1: 180
    return ((angle / Math.PI) * 180); // (angle / 180) * Math.PI;
  }

  /**
   * Decimal adjustment of a number.
   * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round
   *
   * @param {number}  value The number.
   * @param {number} exp   The exponent (the 10 logarithm of the adjustment base).
   * @return {Number} The adjusted value.
   */
  static round10(value: number, exp: number): number {
    // If the exp is undefined or zero...
    if (typeof exp === 'undefined' || +exp === 0) {
      return Math.round(value);
    }
    value = +value;
    exp = +exp;
    // If the value is not a number or the exp is not an integer...
    if (value === null || isNaN(value) || !(typeof exp === 'number' && exp % 1 === 0)) {
      return NaN;
    }
    // If the value is negative...
    if (value < 0) {
      return -MathMore.round10(-value, exp);
    }
    // Shift
    let value_str = value.toString().split('e');
    value = Math.round(+(value_str[0] + 'e' + (value_str[1] ? (+value_str[1] - exp) : -exp)));
    // Shift back
    value_str = value.toString().split('e');
    return +(value_str[0] + 'e' + (value_str[1] ? (+value_str[1] + exp) : exp));
  }

  /**
   * Returns the floating point remainder (modulo) of the division of the
   * arguments, with the sign of the dividend (like PHP's fmod()).
   *
   * JavaScript's `%` operator already behaves this way on floating point
   * numbers. The former port of locutus' fmod() rounded the result with
   * toFixed(), which throws a RangeError for many inputs (bearings between
   * 180° and 360°, for instance).
   *
   * @param {number} x
   * @param {number} y
   * @returns {number}
   */
  static fmod(x: number, y: number): number {
    return x % y;
  }
}