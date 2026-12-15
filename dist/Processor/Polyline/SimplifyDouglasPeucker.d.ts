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
import { Coordinate } from "../../Coordinate";
import { GeometryInterface } from "../../GeometryInterface";
import { Polyline } from "../../Polyline";
import { SimplifyInterface } from "./SimplifyInterface";
export declare class SimplifyDouglasPeucker implements SimplifyInterface {
    protected tolerance: number;
    /**
     * @param {number} tolerance the perpendicular distance threshold in meters
     */
    constructor(tolerance: number);
    /**
     * @param {Polyline} polyline
     * @returns {Polyline}
     */
    simplify(polyline: Polyline): Polyline;
    /**
     * Simplify a Polyline or a Polygon. Any other geometry is returned unchanged.
     *
     * @param {GeometryInterface} geometry
     * @returns {GeometryInterface}
     */
    simplifyGeometry(geometry: GeometryInterface): GeometryInterface;
    /**
     * @param {Array<Coordinate>} line
     * @returns {Array<Coordinate>}
     */
    protected douglasPeucker(line: Array<Coordinate>): Array<Coordinate>;
    /**
     * Shallow copy of a geometry (equivalent of PHP `clone`).
     */
    private static copy<T>(source, target);
}
