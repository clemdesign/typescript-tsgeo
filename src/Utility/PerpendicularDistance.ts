/**
 * Calculate the perpendicular distance between a Line and a Point
 * with a simple spherical model.
 *
 * Adaptation of phpgeo `Location\Utility\PerpendicularDistance`.
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
 */

import {Coordinate} from "../Coordinate.js";
import {Line} from "../Line.js";
import {MathMore} from "../Functions/MathMore.js";

export class PerpendicularDistance {

  /**
   * @param {Coordinate} point
   * @param {Line} line
   * @returns {number} distance in meters
   */
  getPerpendicularDistance(point: Coordinate, line: Line): number {
    let ellipsoidRadius = point.getEllipsoid().getArithmeticMeanRadius();

    let firstLinePointLat = this.deg2radLatitude(line.getPoint1().getLat());
    let firstLinePointLng = this.deg2radLongitude(line.getPoint1().getLng());

    let firstLinePointX = ellipsoidRadius * Math.cos(firstLinePointLng) * Math.sin(firstLinePointLat);
    let firstLinePointY = ellipsoidRadius * Math.sin(firstLinePointLng) * Math.sin(firstLinePointLat);
    let firstLinePointZ = ellipsoidRadius * Math.cos(firstLinePointLat);

    let secondLinePointLat = this.deg2radLatitude(line.getPoint2().getLat());
    let secondLinePointLng = this.deg2radLongitude(line.getPoint2().getLng());

    let secondLinePointX = ellipsoidRadius * Math.cos(secondLinePointLng) * Math.sin(secondLinePointLat);
    let secondLinePointY = ellipsoidRadius * Math.sin(secondLinePointLng) * Math.sin(secondLinePointLat);
    let secondLinePointZ = ellipsoidRadius * Math.cos(secondLinePointLat);

    let pointLat = this.deg2radLatitude(point.getLat());
    let pointLng = this.deg2radLongitude(point.getLng());

    let pointX = ellipsoidRadius * Math.cos(pointLng) * Math.sin(pointLat);
    let pointY = ellipsoidRadius * Math.sin(pointLng) * Math.sin(pointLat);
    let pointZ = ellipsoidRadius * Math.cos(pointLat);

    let normalizedX = firstLinePointY * secondLinePointZ - firstLinePointZ * secondLinePointY;
    let normalizedY = firstLinePointZ * secondLinePointX - firstLinePointX * secondLinePointZ;
    let normalizedZ = firstLinePointX * secondLinePointY - firstLinePointY * secondLinePointX;

    let length = Math.sqrt(normalizedX * normalizedX + normalizedY * normalizedY + normalizedZ * normalizedZ);

    if (length === 0.0) {
      return 0;
    }

    normalizedX /= length;
    normalizedY /= length;
    normalizedZ /= length;

    let thetaPoint = normalizedX * pointX + normalizedY * pointY + normalizedZ * pointZ;

    length = Math.sqrt(pointX * pointX + pointY * pointY + pointZ * pointZ);

    thetaPoint /= length;

    let distance = Math.abs((Math.PI / 2) - Math.acos(thetaPoint));

    return distance * ellipsoidRadius;
  }

  /**
   * @param {number} latitude
   * @returns {number}
   */
  protected deg2radLatitude(latitude: number): number {
    return MathMore.deg2rad(90 - latitude);
  }

  /**
   * @param {number} longitude
   * @returns {number}
   */
  protected deg2radLongitude(longitude: number): number {
    if (longitude > 0) {
      return MathMore.deg2rad(longitude);
    }

    return MathMore.deg2rad(longitude + 360);
  }
}
