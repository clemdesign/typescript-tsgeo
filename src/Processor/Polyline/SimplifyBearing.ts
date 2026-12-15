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

// The class exported by Bearing/BearingEllipsoidal is (wrongly) named BearingSpherical.
import {BearingSpherical as BearingEllipsoidal} from "../../Bearing/BearingEllipsoidal";
import {GeometryInterface} from "../../GeometryInterface";
import {Polygon} from "../../Polygon";
import {Polyline} from "../../Polyline";
import {SimplifyInterface} from "./SimplifyInterface";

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
   * A Polygon is also accepted. Any other geometry is returned unchanged.
   *
   * @param {GeometryInterface} geometry
   * @returns {GeometryInterface}
   */
  simplifyGeometry(geometry: GeometryInterface): GeometryInterface {
    let result: Polyline | Polygon;
    let counterPoints: number;

    if (geometry instanceof Polygon) {
      counterPoints = geometry.getNumberOfPoints();
      result = new Polygon();
      if (counterPoints <= 3) {
        return SimplifyBearing.copy(geometry, result);
      }
    } else if (geometry instanceof Polyline) {
      counterPoints = geometry.getNumberOfPoints();
      result = new Polyline();
      if (counterPoints < 3) {
        return SimplifyBearing.copy(geometry, result);
      }
    } else {
      return geometry;
    }

    let bearingCalc = new BearingEllipsoidal();

    let points = geometry.getPoints();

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
   * Shallow copy of a geometry (equivalent of PHP `clone`).
   */
  private static copy<T extends Polyline | Polygon>(source: Polyline | Polygon, target: T): T {
    for (let point of source.getPoints()) {
      target.addPoint(point);
    }

    return target;
  }
}
