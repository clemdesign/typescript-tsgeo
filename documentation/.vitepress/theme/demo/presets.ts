/**
 * Data sets of the interactive demos.
 *
 * The documentation examples are reused when they exist, so that the demos
 * show the same values as the code snippets.
 */

import type {LatLng} from './types';

export interface PointPairPreset {
  id: string;
  label: string;
  from: LatLng;
  to: LatLng;
}

export const DISTANCE_PRESETS: PointPairPreset[] = [
  {
    id: 'hawaii',
    label: 'Mauna Kea → Haleakala (documentation example)',
    from: {lat: 19.820664, lng: -155.468066},
    to: {lat: 20.709722, lng: -156.253333},
  },
  {
    id: 'line-length',
    label: 'Line length example (documentation)',
    from: {lat: 52.5, lng: 13.5},
    to: {lat: 52.6, lng: 13.4},
  },
  {
    id: 'short',
    label: 'Eiffel Tower → Louvre (short distance)',
    from: {lat: 48.858370, lng: 2.294481},
    to: {lat: 48.860611, lng: 2.337644},
  },
  {
    id: 'paris-new-york',
    label: 'Paris → New York (long distance)',
    from: {lat: 48.856613, lng: 2.352222},
    to: {lat: 40.712776, lng: -74.005974},
  },
  {
    id: 'meridian',
    label: 'Equator → North Pole (along a meridian)',
    from: {lat: 0, lng: 0},
    to: {lat: 90, lng: 0},
  },
  {
    id: 'antipodal',
    label: 'Near-antipodal points',
    from: {lat: 0, lng: 0},
    to: {lat: 0.5, lng: 179.7},
  },
];

export interface EllipsoidPreset {
  id: string;
  label: string;
  /** Semi-major axis, in meters. */
  a: number;
  /** Inverse flattening (1/f), as expected by the Ellipsoid class. */
  inverseFlattening: number;
}

/** Ellipsoids that can be used as "custom" ellipsoid, besides the built-in WGS-84 and GRS-80. */
export const CUSTOM_ELLIPSOIDS: EllipsoidPreset[] = [
  {id: 'clarke-1866', label: 'Clarke 1866', a: 6378206.4, inverseFlattening: 294.9786982},
  {id: 'international-1924', label: 'International 1924 (Hayford)', a: 6378388.0, inverseFlattening: 297.0},
  {id: 'airy-1830', label: 'Airy 1830', a: 6377563.396, inverseFlattening: 299.3249646},
  {id: 'bessel-1841', label: 'Bessel 1841', a: 6377397.155, inverseFlattening: 299.1528128},
];

/** Polyline and polygon of the documentation (Usage > Polyline, Usage > Polygon). */
export const SAMPLE_GEOMETRY: LatLng[] = [
  {lat: 52.5, lng: 13.5},
  {lat: 54.5, lng: 12.5},
  {lat: 55.5, lng: 14.5},
];

/** A point inside SAMPLE_GEOMETRY, for the point-in-polygon test. */
export const SAMPLE_INSIDE_POINT: LatLng = {lat: 54.2, lng: 13.4};

/**
 * A GPS-like track of 120 points: a winding road with some measurement noise.
 * Generated (deterministic), so that the demos always show the same result.
 */
export function sampleTrack(): LatLng[] {
  const points: LatLng[] = [];
  const count = 120;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const lat = 45.90 + 0.10 * t + 0.012 * Math.sin(t * Math.PI * 5);
    const lng = 6.12 + 0.07 * Math.sin(t * Math.PI * 2) + 0.03 * t;
    // pseudo-random noise of a few meters, deterministic
    const noiseLat = 0.00004 * Math.sin(i * 12.9898);
    const noiseLng = 0.00004 * Math.cos(i * 78.233);
    points.push({
      lat: Math.round((lat + noiseLat) * 1e6) / 1e6,
      lng: Math.round((lng + noiseLng) * 1e6) / 1e6,
    });
  }
  return points;
}

/** Track of the documentation example (Usage > Simplify > Bearing). */
export const SIMPLIFY_DOC_TRACK: LatLng[] = [
  {lat: 52.5, lng: 13.5},
  {lat: 52.6, lng: 13.51},
  {lat: 52.7, lng: 13.52},
  {lat: 52.8, lng: 13.6},
  {lat: 52.9, lng: 13.7},
];

/** Colors of the demos (readable on light and dark themes, distinct for color-blind people). */
export const COLORS = {
  pointA: '#2563eb',
  pointB: '#ea580c',
  spherical: '#0d9488',
  ellipsoidal: '#9333ea',
  original: '#94a3b8',
  douglasPeucker: '#2563eb',
  bearing: '#ea580c',
  geometry: '#2563eb',
  bounds: '#64748b',
  inside: '#16a34a',
  outside: '#dc2626',
};
