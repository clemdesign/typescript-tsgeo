/**
 * TsGeo public API.
 *
 * Everything a consumer needs is exported from here:
 *   import { Coordinate, Vincenty } from "tsgeo";
 *
 * The three geometry-specific GeoJSON formatters and FormatterInterface
 * share the same name in their own files: they are exported here with
 * the geometry as prefix (CoordinateGeoJSON, PolylineGeoJSON, ...).
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link      https://github.com/clemdesign/typescript-tsgeo
 */

// Geometries
export {Coordinate} from "./Coordinate.js";
export {Line} from "./Line.js";
export {Polyline} from "./Polyline.js";
export {Polygon} from "./Polygon.js";
export {Bounds} from "./Bounds.js";
export {Ellipsoid} from "./Ellipsoid.js";
export type {GeometryInterface} from "./GeometryInterface.js";

// Distance calculators
export {Vincenty} from "./Distance/Vincenty.js";
export {Haversine} from "./Distance/Haversine.js";
export type {DistanceInterface} from "./Distance/DistanceInterface.js";

// Bearing calculators
export {BearingEllipsoidal} from "./Bearing/BearingEllipsoidal.js";
export {BearingSpherical} from "./Bearing/BearingSpherical.js";
export {DirectVincentyBearing} from "./Bearing/DirectVincentyBearing.js";
export {InverseVincentyBearing} from "./Bearing/InverseVincentyBearing.js";
export type {BearingInterface} from "./Bearing/BearingInterface.js";

// Coordinate formatters
export {DecimalDegrees} from "./Formatter/Coordinate/DecimalDegrees.js";
export {DecimalMinutes} from "./Formatter/Coordinate/DecimalMinutes.js";
export {DMS} from "./Formatter/Coordinate/DMS.js";
export {GeoJSON as CoordinateGeoJSON} from "./Formatter/Coordinate/GeoJSON.js";
export type {FormatterInterface as CoordinateFormatterInterface} from "./Formatter/Coordinate/FormatterInterface.js";

// Polyline formatters
export {GeoJSON as PolylineGeoJSON} from "./Formatter/Polyline/GeoJSON.js";
export type {FormatterInterface as PolylineFormatterInterface} from "./Formatter/Polyline/FormatterInterface.js";

// Polygon formatters
export {GeoJSON as PolygonGeoJSON} from "./Formatter/Polygon/GeoJSON.js";
export type {FormatterInterface as PolygonFormatterInterface} from "./Formatter/Polygon/FormatterInterface.js";

// Polyline / polygon processors
export {SimplifyDouglasPeucker} from "./Processor/Polyline/SimplifyDouglasPeucker.js";
export {SimplifyBearing} from "./Processor/Polyline/SimplifyBearing.js";
export type {SimplifyInterface} from "./Processor/Polyline/SimplifyInterface.js";

// Utilities
export {PerpendicularDistance} from "./Utility/PerpendicularDistance.js";

// Errors
export {NotConvergingError} from "./Exception/NotConvergingError.js";
export {NotMatchingEllipsoidError} from "./Exception/NotMatchingEllipsoidError.js";
