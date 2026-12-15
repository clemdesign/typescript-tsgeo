/**
 * Thrown when a calculation involves coordinates that do not use the same
 * ellipsoid.
 *
 * @author    clemdesign <contact@clemdesign.fr>
 * @license   https://opensource.org/licenses/MIT
 * @link      https://github.com/clemdesign/typescript-tsgeo
 */
export class NotMatchingEllipsoidError extends Error {

  constructor(message: string = 'The ellipsoids of both points do not match') {
    super(message);
    this.name = 'NotMatchingEllipsoidError';
  }
}
