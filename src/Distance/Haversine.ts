/**
 * Implementation of distance calculation with http://en.wikipedia.org/wiki/Law_of_haversines
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
  */

import {DistanceInterface} from "./DistanceInterface.js";
import {Coordinate} from "../Coordinate.js";
import {MathMore} from "../Functions/MathMore.js";
import {NotMatchingEllipsoidError} from "../Exception/NotMatchingEllipsoidError.js";

export class Haversine implements DistanceInterface {

  /**
   * @param {Coordinate} point1
   * @param {Coordinate} point2
   *
   * @return number  distance in metres, rounded to the millimetre
   *
   * @throws {NotMatchingEllipsoidError} if the points do not use the same ellipsoid
   */
  getDistance(point1: Coordinate, point2: Coordinate): number {
    if (point1.getEllipsoid().getName() !== point2.getEllipsoid().getName()) {
      throw new NotMatchingEllipsoidError();
    }

    let lat1 = MathMore.deg2rad(point1.getLat());
    let lat2 = MathMore.deg2rad(point2.getLat());
    let lng1 = MathMore.deg2rad(point1.getLng());
    let lng2 = MathMore.deg2rad(point2.getLng());

    let dLat = lat2 - lat1;
    let dLng = lng2 - lng1;

    let radius = point1.getEllipsoid().getArithmeticMeanRadius();

    let distance = 2 * radius * Math.asin(
      Math.sqrt(
        (Math.sin(dLat / 2) ** 2)
        + Math.cos(lat1) * Math.cos(lat2) * (Math.sin(dLng / 2) ** 2)
      )
    );

    return MathMore.round10(distance, -3);

  }
}