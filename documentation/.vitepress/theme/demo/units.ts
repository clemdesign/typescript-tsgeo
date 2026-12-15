/**
 * Display helpers of the interactive demos: distances, angles, differences.
 */

import type {LatLng} from './types';

const numberFormat = (digits: number) => new Intl.NumberFormat('en-US', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});

/** Brings a longitude back into -180 .. 180 (Leaflet returns wrapped values when panning around the world). */
export function normalizeLng(lng: number): number {
  return ((lng + 180) % 360 + 360) % 360 - 180;
}

export function clampLat(lat: number): number {
  return Math.max(-90, Math.min(90, lat));
}

/** Rounds a position to 6 decimals (≈ 0.1 m), enough for the inputs. */
export function roundPosition(position: LatLng): LatLng {
  return {
    lat: Math.round(clampLat(position.lat) * 1e6) / 1e6,
    lng: Math.round(normalizeLng(position.lng) * 1e6) / 1e6,
  };
}

export function isValidPosition(position: LatLng): boolean {
  return Number.isFinite(position.lat) && Number.isFinite(position.lng)
    && position.lat >= -90 && position.lat <= 90
    && position.lng >= -180 && position.lng <= 180;
}

/** "128,130.850 m" below 1,000 km, "5,837.241 km" above. */
export function formatDistance(meters: number): string {
  if (Math.abs(meters) >= 1000000) {
    return `${numberFormat(3).format(meters / 1000)} km`;
  }
  return `${numberFormat(3).format(meters)} m`;
}

/** Always in meters, for the differences between two methods. */
export function formatMeters(meters: number, digits = 3): string {
  return `${numberFormat(digits).format(meters)} m`;
}

export function formatArea(squareMeters: number): string {
  return `${numberFormat(3).format(squareMeters / 1e6)} km²`;
}

export function formatAngle(degrees: number, digits = 6): string {
  return `${numberFormat(digits).format(degrees)}°`;
}

/** Relative difference of b compared with a, in percent. */
export function formatPercent(a: number, b: number): string {
  if (a === 0) {
    return '—';
  }
  return `${numberFormat(4).format(((b - a) / a) * 100)} %`;
}

/** Smallest difference between two bearings, in degrees (0 .. 180). */
export function angleDifference(a: number, b: number): number {
  const difference = Math.abs(a - b) % 360;
  return difference > 180 ? 360 - difference : difference;
}

export function formatPosition(position: LatLng, digits = 6): string {
  return `${position.lat.toFixed(digits)}, ${position.lng.toFixed(digits)}`;
}
