/**
 * GeoJSON Polygon Formatter
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
  */

import {Polygon} from "../../Polygon.js";
import {FormatterInterface} from "./FormatterInterface.js";

export class GeoJSON implements FormatterInterface {

  /**
   * @param {Polygon} polygon
   * @returns {string}
   */
  format(polygon: Polygon): string {

    if(polygon.getNumberOfPoints() < 3){
      return "";
    }

    let points = [];

    for(let point of polygon.getPoints()){
      points.push([point.getLng(), point.getLat()]);
    }

    // GeoJSON (RFC 7946, 3.1.6): the first and last positions of a ring are
    // equal. Close the ring unless the polygon already repeats its first point.
    let first = points[0];
    let last = points[points.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      points.push([first[0], first[1]]);
    }

    return JSON.stringify({
      'type': 'Polygon',
      'coordinates': [points]
    });
  }


}