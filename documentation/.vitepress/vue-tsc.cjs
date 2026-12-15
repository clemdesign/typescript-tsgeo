/**
 * Type-checks the components of the documentation site with vue-tsc.
 *
 * vue-tsc cannot run on TypeScript 7 (the library's compiler): it is given
 * the tsc of TypeScript 6, installed under the "typescript6" alias.
 */
require('vue-tsc').run(require.resolve('typescript6/lib/tsc'));
