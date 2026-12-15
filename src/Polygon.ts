/**
 * Polygon Implementation
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
  */

import {GeometryInterface} from "./GeometryInterface.js";
import {DistanceInterface} from "./Distance/DistanceInterface.js";
import {FormatterInterface} from "./Formatter/Polygon/FormatterInterface.js";
import {Coordinate} from "./Coordinate.js";
import {Line} from "./Line.js";
import {MathMore} from "./Functions/MathMore.js";

export class Polygon implements GeometryInterface {

  points: Array<Coordinate> = [];

  /**
   * @param {Coordinate} point
   */
  addPoint(point: Coordinate) {
    this.points.push(point);
  }

  /**
   * @return array
   */
  getPoints(): Array<Coordinate> {
    return this.points;
  }

  /**
   * Return all polygon point's latitudes.
   *
   * @return number[]
   */
  getLats(): Array<number> {
    let lats = [];

    for (let point of this.points) {
      lats.push(point.getLat())
    }

    return lats;
  }

  /**
   * Return all polygon point's longitudes.
   *
   * @returns {Array<number>}
   */
  getLngs(): Array<number> {
    let lngs = [];

    for (let point of this.points) {
      lngs.push(point.getLng())
    }

    return lngs;
  }

  /**
   * @returns {number}
   */
  getNumberOfPoints(): number {
    return this.points.length;
  }

  /**
   *
   * @param {FormatterInterface} formatter
   * @returns {string}
   */
  format(formatter: FormatterInterface) {
    return formatter.format(this);
  }

  /**
   * @return array
   */
  getSegments(): Array<Line> {
    let segments: Array<Line> = [];

    if (this.points.length < 2) {
      return segments;
    }

    let previousPoint = this.points[0];

    let passLoop = true;
    for (let point of this.points) {
      if (!passLoop) {
      segments.push(new Line(previousPoint, point));
      previousPoint = point;
    }
      passLoop = false;
    }

    // to close the polygon we have to add the final segment between
    // the last point and the first point
    segments.push(new Line(this.points[this.points.length - 1], this.points[0]));

    return segments;
  }

  /**
   * Determine if given geometry is contained inside the polygon. This is
   * assumed to be true, if each point of the geometry is inside the polygon.
   *
   * Edge cases:
   *
   * - it's not detected when a line between two points is outside the polygon
   * - @see contains() for more restrictions
   *
   * @param {GeometryInterface} geometry
   * @returns {boolean}
   */
  containsGeometry(geometry: GeometryInterface): boolean {
    let geometryInPolygon = true;

    /** @var Coordinate point */
    for (let point of geometry.getPoints()) {
      geometryInPolygon = geometryInPolygon && this.contains(point);
    }

    return geometryInPolygon;
  }

  /**
   * Determine if given point is contained inside the polygon. Uses the PNPOLY
   * algorithm by W. Randolph Franklin. Therfore some edge cases may not give the
   * expected results, e. g. if the point resides on the polygon boundary.
   *
   * @see http://www.ecse.rpi.edu/Homepages/wrf/Research/Short_Notes/pnpoly.html
   *
   * For special cases this calculation leads to wrong results:
   *
   * - if the polygons spans over the longitude boundaries at 180/-180 degrees
   *
   * @param {Coordinate} point
   * @returns {boolean}
   */
  contains(point: Coordinate): boolean {
    let numberOfPoints = this.getNumberOfPoints();
    let polygonLats = this.getLats();
    let polygonLngs = this.getLngs();

    let polygonContainsPoint = false;

    for (let node = 0, altNode = (numberOfPoints - 1); node < numberOfPoints; altNode = node++) {
      if ((polygonLngs[node] > point.getLng() != (polygonLngs[altNode] > point.getLng()))
        && (point.getLat() < (polygonLats[altNode] - polygonLats[node])
          * (point.getLng() - polygonLngs[node])
          / (polygonLngs[altNode] - polygonLngs[node])
          + polygonLats[node]
        )
      ) {
        polygonContainsPoint = !polygonContainsPoint;
      }
    }

    return polygonContainsPoint;
  }

  /**
   * Calculates the polygon perimeter.
   *
   /**
   *
   * @param {DistanceInterface} calculator instance of distance calculation class
   * @returns {number}
   */
  getPerimeter(calculator: DistanceInterface): number {
    let perimeter = 0.0;

    if (this.points.length < 2) {
      return perimeter;
    }

    for (let segment of this.getSegments()) {
      perimeter += segment.getLength(calculator);
    }

    return perimeter;
  }

  /**
   * Calculates the polygon area, in square metres.
   *
   * The polygon is taken on a sphere whose radius is the arithmetic mean
   * radius of the first point's ellipsoid, with great circle edges (as the
   * segment lengths). The area is its spherical excess (Van Oosterom and
   * Strackee formula, summed over a fan of triangles): it does not depend on
   * the first point nor on the orientation of the polygon. Other ellipsoid
   * parameters are ignored.
   *
   * The polygon must be simple (no crossing edges) and smaller than a
   * hemisphere.
   *
   * @return number
   */
  getArea(): number {
    if (this.getNumberOfPoints() <= 2) {
      return 0;
    }

    let radius = this.points[0].getEllipsoid().getArithmeticMeanRadius();
    let vectors = this.points.map((point) => Polygon.toUnitVector(point));
    let first = vectors[0];
    let solidAngle = 0;

    for (let i = 1; i < vectors.length - 1; i++) {
      let b = vectors[i];
      let c = vectors[i + 1];
      // signed solid angle of the spherical triangle (first, b, c)
      let tripleProduct = first[0] * (b[1] * c[2] - b[2] * c[1])
        - first[1] * (b[0] * c[2] - b[2] * c[0])
        + first[2] * (b[0] * c[1] - b[1] * c[0]);
      let denominator = 1 + Polygon.dot(first, b) + Polygon.dot(b, c) + Polygon.dot(first, c);
      solidAngle += 2 * Math.atan2(tripleProduct, denominator);
    }

    return Math.abs(solidAngle) * radius ** 2;
  }

  private static toUnitVector(point: Coordinate): [number, number, number] {
    let lat = MathMore.deg2rad(point.getLat());
    let lng = MathMore.deg2rad(point.getLng());

    return [Math.cos(lat) * Math.cos(lng), Math.cos(lat) * Math.sin(lng), Math.sin(lat)];
  }

  private static dot(a: [number, number, number], b: [number, number, number]): number {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  /**
   * Create a new polygon with reversed order of points, i. e. reversed
   * polygon direction.
   *
   * @return Polygon
   */
  getReverse(): Polygon {
    let reversed = new Polygon();
    let points_reversed = this.points.slice().reverse();

    for (let point of points_reversed) {
      reversed.addPoint(point);
    }

    return reversed;
  }
}