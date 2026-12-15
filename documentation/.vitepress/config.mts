import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vitepress';

const repository = 'https://github.com/clemdesign/typescript-tsgeo';

/**
 * VitePress configuration of the TsGeo documentation site.
 *
 * The Markdown sources stay in documentation/ as they are: each README.md
 * is served as the index of its folder (the root one as /introduction).
 *
 * The demos import the library as a consumer does (`from 'tsgeo'`): the
 * alias points to the sources of the repository, so the site always shows
 * the current code.
 */
export default defineConfig({
  lang: 'en-US',
  title: 'TsGeo',
  description: 'Geographical coordinates, distances, bearings, polylines and polygons for TypeScript.',
  base: '/typescript-tsgeo/',
  cleanUrls: true,
  lastUpdated: true,

  rewrites: {
    'README.md': 'introduction.md',
    ':section/README.md': ':section/index.md',
  },

  vite: {
    resolve: {
      alias: {
        tsgeo: fileURLToPath(new URL('../../src/index.ts', import.meta.url)),
      },
    },
  },

  head: [
    ['link', {rel: 'icon', type: 'image/svg+xml', href: '/typescript-tsgeo/favicon.svg'}],
  ],

  themeConfig: {
    logo: '/favicon.svg',

    nav: [
      {text: 'Guide', link: '/introduction', activeMatch: '^/(introduction|installation|geometry-resources|usage|format-and-output)'},
      {text: 'Demo', link: '/demo/', activeMatch: '^/demo/'},
      {text: 'Changelog', link: `${repository}/blob/master/CHANGELOG.md`},
    ],

    sidebar: {
      '/demo/': [
        {
          text: 'Demo',
          link: '/demo/',
          items: [
            {text: 'Distances', link: '/demo/distance'},
            {text: 'Bearings', link: '/demo/bearing'},
            {text: 'Formatting', link: '/demo/formatting'},
            {text: 'Polyline and polygon', link: '/demo/geometry'},
            {text: 'Simplification', link: '/demo/simplify'},
          ],
        },
        {text: 'Back to the guide', link: '/introduction'},
      ],
      '/': [
        {
          text: 'Getting started',
          items: [
            {text: 'Introduction', link: '/introduction'},
            {text: 'Installation', link: '/installation'},
          ],
        },
        {
          text: 'Geometry resources',
          link: '/geometry-resources/',
          items: [
            {text: 'Coordinate', link: '/geometry-resources/coordinate'},
            {text: 'Line', link: '/geometry-resources/line'},
            {text: 'Polyline', link: '/geometry-resources/polyline'},
            {text: 'Polygon', link: '/geometry-resources/polygon'},
            {text: 'Ellipsoid', link: '/geometry-resources/ellipsoid'},
          ],
        },
        {
          text: 'Usage',
          link: '/usage/',
          items: [
            {text: 'Line length', link: '/usage/line-length'},
            {text: 'Polyline', link: '/usage/polyline'},
            {text: 'Polygon', link: '/usage/polygon'},
            {text: 'Simplify', link: '/usage/simplify'},
            {text: 'Errors', link: '/usage/errors'},
          ],
        },
        {
          text: 'Format and Output',
          link: '/format-and-output/',
          items: [
            {text: 'Coordinate', link: '/format-and-output/coordinate'},
            {text: 'Polyline', link: '/format-and-output/polyline'},
            {text: 'Polygon', link: '/format-and-output/polygon'},
          ],
        },
      ],
    },

    socialLinks: [
      {icon: 'github', link: repository},
      {icon: 'npm', link: 'https://www.npmjs.com/package/tsgeo'},
    ],

    search: {provider: 'local'},

    editLink: {
      pattern: `${repository}/edit/master/documentation/:path`,
      text: 'Edit this page on GitHub',
    },

    footer: {
      message: 'Released under the MIT License. TsGeo is a TypeScript adaptation of <a href="https://github.com/mjaschen/phpgeo">phpgeo</a> by Marcus Jaschen.',
      copyright: 'Copyright © clemdesign',
    },
  },
});
