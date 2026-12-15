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
import { Coordinate } from "../Coordinate";
import { Line } from "../Line";
export declare class PerpendicularDistance {
    /**
     * @param {Coordinate} point
     * @param {Line} line
     * @returns {number} distance in meters
     */
    getPerpendicularDistance(point: Coordinate, line: Line): number;
    /**
     * @param {number} latitude
     * @returns {number}
     */
    protected deg2radLatitude(latitude: number): number;
    /**
     * @param {number} longitude
     * @returns {number}
     */
    protected deg2radLongitude(longitude: number): number;
}
