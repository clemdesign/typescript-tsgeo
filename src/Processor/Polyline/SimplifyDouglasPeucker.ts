/**
 * Simplify Polyline with the Douglas-Peucker-Algorithm
 *
 * The Algorithm is described here:
 * http://en.wikipedia.org/wiki/Ramer%E2%80%93Douglas%E2%80%93Peucker_algorithm
 *
 * The formula for the Perpendicular Distance is described here:
 * http://biodiversityinformatics.amnh.org/open_source/pdc/documentation.php
 *
 * Adaptation of phpgeo `Location\Processor\Polyline\SimplifyDouglasPeucker`.
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
 */

import {Coordinate} from "../../Coordinate.js";
import {GeometryInterface} from "../../GeometryInterface.js";
import {Line} from "../../Line.js";
import {Polygon} from "../../Polygon.js";
import {Polyline} from "../../Polyline.js";
import {PerpendicularDistance} from "../../Utility/PerpendicularDistance.js";
import {SimplifyInterface} from "./SimplifyInterface.js";

export class SimplifyDouglasPeucker implements SimplifyInterface {

  protected tolerance: number;

  /**
   * @param {number} tolerance the perpendicular distance threshold in meters
   */
  constructor(tolerance: number) {
    this.tolerance = tolerance;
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
   * Simplify a Polyline or a Polygon. Any other geometry is returned unchanged.
   *
   * @param {GeometryInterface} geometry
   * @returns {GeometryInterface}
   */
  simplifyGeometry(geometry: GeometryInterface): GeometryInterface {
    let result: Polyline | Polygon;

    if (geometry instanceof Polygon) {
      if (geometry.getNumberOfPoints() <= 3) {
        return SimplifyDouglasPeucker.copy(geometry, new Polygon());
      }
      result = new Polygon();
    } else if (geometry instanceof Polyline) {
      if (geometry.getNumberOfPoints() < 3) {
        return SimplifyDouglasPeucker.copy(geometry, new Polyline());
      }
      result = new Polyline();
    } else {
      return geometry;
    }

    for (let point of this.douglasPeucker(geometry.getPoints())) {
      result.addPoint(point);
    }

    return result;
  }

  /**
   * @param {Array<Coordinate>} line
   * @returns {Array<Coordinate>}
   */
  protected douglasPeucker(line: Array<Coordinate>): Array<Coordinate> {
    let distanceMax = 0;
    let index = 0;

    let lineSize = line.length;

    let pdCalc = new PerpendicularDistance();

    for (let i = 1; i <= lineSize - 2; i++) {
      let distance = pdCalc.getPerpendicularDistance(line[i], new Line(line[0], line[lineSize - 1]));

      if (distance > distanceMax) {
        index = i;
        distanceMax = distance;
      }
    }

    if (distanceMax > this.tolerance) {
      let lineSplitFirst = line.slice(0, index + 1);
      let lineSplitSecond = line.slice(index, lineSize);

      let resultsSplit1 = lineSplitFirst.length > 2
        ? this.douglasPeucker(lineSplitFirst)
        : lineSplitFirst;

      let resultsSplit2 = lineSplitSecond.length > 2
        ? this.douglasPeucker(lineSplitSecond)
        : lineSplitSecond;

      resultsSplit1.pop();

      return resultsSplit1.concat(resultsSplit2);
    }

    return [line[0], line[lineSize - 1]];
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
