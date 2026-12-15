/**
 * Interface for Polyline simplification processors
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link
 */

import {Polyline} from "../../Polyline.js";

export interface SimplifyInterface {

  /**
   * @param {Polyline} polyline
   * @returns {Polyline}
   */
  simplify(polyline: Polyline): Polyline;
}
