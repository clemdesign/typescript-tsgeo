/**
 * Thrown when an iterative calculation (Vincenty's formulae) does not
 * converge, for instance for nearly antipodal points.
 *
 * Haversine and BearingSpherical never throw it: they can be used as a
 * fallback.
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link      https://github.com/clemdesign/typescript-tsgeo
 */
export class NotConvergingError extends Error {

  constructor(message: string = 'The calculation did not converge') {
    super(message);
    this.name = 'NotConvergingError';
  }
}
