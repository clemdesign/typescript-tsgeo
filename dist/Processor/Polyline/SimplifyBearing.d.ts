import { GeometryInterface } from "../../GeometryInterface";
import { Polyline } from "../../Polyline";
import { SimplifyInterface } from "./SimplifyInterface";
export declare class SimplifyBearing implements SimplifyInterface {
    private bearingAngle;
    /**
     * @param {number} bearingAngle the bearing change threshold in degrees
     */
    constructor(bearingAngle: number);
    /**
     * @param {Polyline} polyline
     * @returns {Polyline}
     */
    simplify(polyline: Polyline): Polyline;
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
    simplifyGeometry(geometry: GeometryInterface): GeometryInterface;
    /**
     * Shallow copy of a geometry (equivalent of PHP `clone`).
     */
    private static copy<T>(source, target);
}
