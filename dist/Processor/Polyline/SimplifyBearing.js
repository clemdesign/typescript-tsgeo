"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
// The class exported by Bearing/BearingEllipsoidal is (wrongly) named BearingSpherical.
const BearingEllipsoidal_1 = require("../../Bearing/BearingEllipsoidal");
const Polygon_1 = require("../../Polygon");
const Polyline_1 = require("../../Polyline");
class SimplifyBearing {
    /**
     * @param {number} bearingAngle the bearing change threshold in degrees
     */
    constructor(bearingAngle) {
        this.bearingAngle = bearingAngle;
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
    simplifyGeometry(geometry) {
        let result;
        let counterPoints;
        if (geometry instanceof Polygon_1.Polygon) {
            counterPoints = geometry.getNumberOfPoints();
            result = new Polygon_1.Polygon();
            if (counterPoints <= 3) {
                return SimplifyBearing.copy(geometry, result);
            }
        }
        else if (geometry instanceof Polyline_1.Polyline) {
            counterPoints = geometry.getNumberOfPoints();
            result = new Polyline_1.Polyline();
            if (counterPoints < 3) {
                return SimplifyBearing.copy(geometry, result);
            }
        }
        else {
            return geometry;
        }
        let bearingCalc = new BearingEllipsoidal_1.BearingSpherical();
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
            let bearingDifference = Math.min((bearing1 - bearing2 + 360) % 360, (bearing2 - bearing1 + 360) % 360);
            if (bearingDifference > this.bearingAngle) {
                result.addPoint(points[index]);
            }
        } while (index < counterPoints);
        return result;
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
exports.SimplifyBearing = SimplifyBearing;
