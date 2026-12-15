/**
 * Simplify Polyline by removing points whose bearing change
 * is smaller than a threshold angle.
 *
 * Adaptation of phpgeo `Location\Processor\Polyline\SimplifyBearing`.
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
 */

import {BearingEllipsoidal} from "../../Bearing/BearingEllipsoidal.js";
import {Coordinate} from "../../Coordinate.js";
import {GeometryInterface} from "../../GeometryInterface.js";
import {Polygon} from "../../Polygon.js";
import {Polyline} from "../../Polyline.js";
import {SimplifyInterface} from "./SimplifyInterface.js";

export class SimplifyBearing implements SimplifyInterface {

  private bearingAngle: number;

  /**
   * @param {number} bearingAngle the bearing change threshold in degrees
   */
  constructor(bearingAngle: number) {
    this.bearingAngle = bearingAngle;
  }

  /**
   * @param {Polyline} polyline
   * @returns {Polyline}
   */
  simplify(polyline: Polyline): Polyline {
    let result = this.simplifyGeometry(polyline);

    if (!(result instanceof Polyline)) {
      throw new Error('Result is no Polyline');
    }

    return result;
  }

  /**
   * Simplifies the given polyline
   *
   * 1. calculate the bearing angle between the first two points p1 and p2: b1
   * 2. calculate the bearing angle between the next two points p2 and p3: b2
   * 3. calculate the difference between b1 and b2: deltaB; if deltaB is
   *    smaller than the threshold angle, remove the middle point p2
   * 4. start again at (1.) as long as the polyline contains more points
   *
   * Consecutive equal points (a stop on a GPS track) are removed first: a
   * zero-length segment has no bearing.
   *
   * A Polygon is also accepted. Any other geometry is returned unchanged.
   *
   * @param {GeometryInterface} geometry
   * @returns {GeometryInterface}
   */
  simplifyGeometry(geometry: GeometryInterface): GeometryInterface {
    let result: Polyline | Polygon;
    let minimumPoints: number;

    if (geometry instanceof Polygon) {
      result = new Polygon();
      minimumPoints = 4;
    } else if (geometry instanceof Polyline) {
      result = new Polyline();
      minimumPoints = 3;
    } else {
      return geometry;
    }

    // a repeated point makes a zero-length segment, which has no bearing:
    // keep only the first of consecutive equal points
    let points = SimplifyBearing.removeRepeatedPoints(geometry.getPoints());
    let counterPoints = points.length;

    if (counterPoints < minimumPoints) {
      for (let point of points) {
        result.addPoint(point);
      }
      return result;
    }

    let bearingCalc = new BearingEllipsoidal();

    let index = 0;

    // add the first point to the resulting polyline
    result.addPoint(points[index]);

    do {
      index++;

      // preserve the last point of the original polyline
      if (index === counterPoints - 1) {
        result.addPoint(points[index]);
        break;
      }

      let bearing1 = bearingCalc.calculateBearing(points[index - 1], points[index]);
      let bearing2 = bearingCalc.calculateBearing(points[index], points[index + 1]);

      let bearingDifference = Math.min(
        (bearing1 - bearing2 + 360) % 360,
        (bearing2 - bearing1 + 360) % 360
      );

      if (bearingDifference > this.bearingAngle) {
        result.addPoint(points[index]);
      }
    } while (index < counterPoints);

    return result;
  }

  /**
   * Removes consecutive equal points (same latitude and longitude).
   */
  private static removeRepeatedPoints(points: Array<Coordinate>): Array<Coordinate> {
    let result: Array<Coordinate> = [];

    for (let point of points) {
      let previous = result[result.length - 1];
      if (previous === undefined || previous.getLat() !== point.getLat() || previous.getLng() !== point.getLng()) {
        result.push(point);
      }
    }

    return result;
  }
}
