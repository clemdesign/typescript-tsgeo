/**
 * Shared helpers for the TsGeo test suite.
 *
 * The tests import the library through its package name ("tsgeo"): Node
 * resolves it to the built package (dist/esm), so the suite exercises what
 * is published. Run them with `npm test` (build + node --test).
 */
import assert from 'node:assert/strict';
import {Coordinate, Polygon, Polyline} from 'tsgeo';

/**
 * Asserts that `actual` equals `expected` within `tolerance` (absolute).
 */
export function assertClose(actual: number, expected: number, tolerance: number, message?: string): void {
  assert.ok(
    Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    message ?? `expected ${expected} ± ${tolerance}, got ${actual}`
  );
}

/**
 * Asserts that an angle in degrees equals `expected` within `tolerance`,
 * modulo 360 (359.9999 and 0 are close).
 */
export function assertAngleClose(actual: number, expected: number, tolerance: number, message?: string): void {
  const difference = Math.abs(((actual - expected) % 360 + 540) % 360 - 180);
  assert.ok(
    Number.isFinite(actual) && difference <= tolerance,
    message ?? `expected angle ${expected}° ± ${tolerance}, got ${actual}°`
  );
}

/**
 * Asserts that a coordinate is at the given position (degrees).
 */
export function assertPosition(actual: Coordinate, lat: number, lng: number, tolerance: number): void {
  assertClose(actual.getLat(), lat, tolerance, `latitude: expected ${lat} ± ${tolerance}, got ${actual.getLat()}`);
  assertClose(actual.getLng(), lng, tolerance, `longitude: expected ${lng} ± ${tolerance}, got ${actual.getLng()}`);
}

/**
 * Asserts that a function throws an error whose `name` is `name`
 * (the error classes planned for phase 2 do not exist yet: compared by name).
 */
export function assertThrowsNamed(fn: () => unknown, name: string): void {
  assert.throws(fn, (error: unknown) => error instanceof Error && error.name === name);
}

export function coordinates(points: Array<[number, number]>): Array<Coordinate> {
  return points.map(([lat, lng]) => new Coordinate(lat, lng));
}

export function polyline(points: Array<[number, number]>): Polyline {
  const result = new Polyline();
  for (const point of coordinates(points)) {
    result.addPoint(point);
  }
  return result;
}

export function polygon(points: Array<[number, number]>): Polygon {
  const result = new Polygon();
  for (const point of coordinates(points)) {
    result.addPoint(point);
  }
  return result;
}

export function positions(points: Array<Coordinate>): Array<[number, number]> {
  return points.map((point) => [point.getLat(), point.getLng()]);
}

/** Mauna Kea and Haleakala summits: the documentation's distance example. */
export const MAUNA_KEA = new Coordinate(19.820664, -155.468066);
export const HALEAKALA = new Coordinate(20.709722, -156.253333);

/** Nearly antipodal points: Vincenty's iteration does not converge (BUG-018, BUG-021). */
export const NEAR_ANTIPODAL: [Coordinate, Coordinate] = [new Coordinate(0, 0), new Coordinate(0.5, 179.7)];

/** Documentation example for Line, Polyline and Polygon. */
export const SAMPLE_POINTS: Array<[number, number]> = [[52.5, 13.5], [54.5, 12.5], [55.5, 14.5]];
