/**
 * Theme of the documentation site: VitePress default theme, plus the
 * interactive demo components, usable in any Markdown page.
 */
import type {Theme} from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import 'leaflet/dist/leaflet.css';
import './style.css';
import CompareBearing from './components/CompareBearing.vue';
import CompareDistance from './components/CompareDistance.vue';
import CompareFormat from './components/CompareFormat.vue';
import CompareGeometry from './components/CompareGeometry.vue';
import CompareSimplify from './components/CompareSimplify.vue';

export default {
  extends: DefaultTheme,
  enhanceApp({app}) {
    app.component('CompareDistance', CompareDistance);
    app.component('CompareBearing', CompareBearing);
    app.component('CompareFormat', CompareFormat);
    app.component('CompareGeometry', CompareGeometry);
    app.component('CompareSimplify', CompareSimplify);
  },
} satisfies Theme;
