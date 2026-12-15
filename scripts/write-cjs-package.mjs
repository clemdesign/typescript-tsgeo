// Marks dist/cjs as CommonJS: the root package.json declares "type": "module",
// so Node (and TypeScript) would otherwise read dist/cjs/*.js and *.d.ts as ESM.
import { writeFileSync } from "node:fs";

writeFileSync(
  new URL("../dist/cjs/package.json", import.meta.url),
  JSON.stringify({ type: "commonjs" }, null, 2) + "\n",
);
