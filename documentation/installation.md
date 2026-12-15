# Installation

Installing the **TsGeo** library can be done in one of two ways. NPM installation method enables you to quickly and easily install the library with a simple terminal command, while the manual method enables you to do so via a zip file with more possibilities.

## NPM Installation (Preferred)

**TsGeo** requires [Node.js](https://nodejs.org/) 22 or later. The simplest way to install this library is via the package manager (NPM) through your system's Terminal (also called the command line). From the root of your project install type:

    npm install tsgeo

This will install the TsGeo library **compiled javascript** version (ES modules and CommonJS, with TypeScript declarations) into your `/node_modules/tsgeo` of your project.

Every class is exported from the package root:

```typescript
import {Coordinate, Vincenty} from "tsgeo";
```

CommonJS projects can use `const {Coordinate, Vincenty} = require("tsgeo");`.

## Manual Installation

To install this library, just download the zip version of the following [repository](https://github.com/clemdesign/typescript-tsgeo) and unzip the content of `/src` sub-directory in your application project.

You have possibilities to improve source directly in your project.

If you want the **compiled javascript** version, build it from the unzipped repository:

    npm ci
    npm run build

The compiled files are then in `/dist/esm` (ES modules) and `/dist/cjs` (CommonJS).

---

[← Previous: Introduction](README.md) | [Contents](README.md) | [Next: Geometry resources →](geometry-resources/README.md)
