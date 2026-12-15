"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
const Line_1 = require("../../Line");
const Polygon_1 = require("../../Polygon");
const Polyline_1 = require("../../Polyline");
const PerpendicularDistance_1 = require("../../Utility/PerpendicularDistance");
class SimplifyDouglasPeucker {
    /**
     * @param {number} tolerance the perpendicular distance threshold in meters
     */
    constructor(tolerance) {
        this.tolerance = tolerance;
    }
    /**
     * @param {Polyline} polyline
     * @returns {Polyline}
     */
    simplify(polyline) {
        let result = this.simplifyGeometry(polyline);
        if (!(result instanceof Polyline_1.Polyline)) {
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
    simplifyGeometry(geometry) {
        let result;
        if (geometry instanceof Polygon_1.Polygon) {
            if (geometry.getNumberOfPoints() <= 3) {
                return SimplifyDouglasPeucker.copy(geometry, new Polygon_1.Polygon());
            }
            result = new Polygon_1.Polygon();
        }
        else if (geometry instanceof Polyline_1.Polyline) {
            if (geometry.getNumberOfPoints() < 3) {
                return SimplifyDouglasPeucker.copy(geometry, new Polyline_1.Polyline());
            }
            result = new Polyline_1.Polyline();
        }
        else {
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
    douglasPeucker(line) {
        let distanceMax = 0;
        let index = 0;
        let lineSize = line.length;
        let pdCalc = new PerpendicularDistance_1.PerpendicularDistance();
        for (let i = 1; i <= lineSize - 2; i++) {
            let distance = pdCalc.getPerpendicularDistance(line[i], new Line_1.Line(line[0], line[lineSize - 1]));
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
    static copy(source, target) {
        for (let point of source.getPoints()) {
            target.addPoint(point);
        }
        return target;
    }
}
exports.SimplifyDouglasPeucker = SimplifyDouglasPeucker;
