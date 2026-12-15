import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {Coordinate, Haversine, Polyline, Vincenty} from 'tsgeo';
import type {PolylineFormatterInterface} from 'tsgeo';
import {polyline, positions, SAMPLE_POINTS} from './helpers.ts';

describe('Polyline', () => {
  it('is empty when created', () => {
    const track = new Polyline();
    assert.deepEqual(track.getPoints(), []);
    assert.equal(track.getNumberOfPoints(), 0);
    assert.deepEqual(track.getSegments(), []);
    assert.equal(track.getLength(new Vincenty()), 0);
  });

  it('addPoint() appends points in order', () => {
    const track = new Polyline();
    const first = new Coordinate(52.5, 13.5);
    const second = new Coordinate(54.5, 12.5);
    track.addPoint(first);
    track.addPoint(second);
    assert.deepEqual(track.getPoints(), [first, second]);
    assert.equal(track.getNumberOfPoints(), 2);
  });

  it('getLats() and getLngs() list the latitudes and longitudes', () => {
    const track = polyline(SAMPLE_POINTS);
    assert.deepEqual(track.getLats(), [52.5, 54.5, 55.5]);
    assert.deepEqual(track.getLngs(), [13.5, 12.5, 14.5]);
    assert.deepEqual(new Polyline().getLats(), []);
  });

  it('getSegments() returns one line per pair of consecutive points', () => {
    const track = polyline(SAMPLE_POINTS);
    const segments = track.getSegments();
    assert.equal(segments.length, 2);
    assert.deepEqual(positions(segments[0].getPoints()), [[52.5, 13.5], [54.5, 12.5]]);
    assert.deepEqual(positions(segments[1].getPoints()), [[54.5, 12.5], [55.5, 14.5]]);
    assert.equal(segments[0].getPoint2(), segments[1].getPoint1());
  });

  it('a single point has no segment and no length', () => {
    const track = polyline([[52.5, 13.5]]);
    assert.deepEqual(track.getSegments(), []);
    assert.equal(track.getLength(new Vincenty()), 0);
  });

  it('getSegments() lengths match the documentation', () => {
    const lengths = polyline(SAMPLE_POINTS).getSegments().map((segment) => segment.getLength(new Vincenty()));
    assert.deepEqual(lengths, [232265.833, 169616.743]);
  });

  it('getLength() is the sum of the segments (documentation: 401.882576 km)', () => {
    const track = polyline(SAMPLE_POINTS);
    assert.ok(Math.abs(track.getLength(new Vincenty()) - 401882.576) < 1e-6);
    assert.ok(Math.abs(track.getLength(new Haversine()) - 401218.815) < 1e-6);
  });

  it('getReverse() returns a new polyline with the points in reverse order', () => {
    const track = polyline(SAMPLE_POINTS);
    const reverse = track.getReverse();
    assert.notEqual(reverse, track);
    assert.deepEqual(positions(reverse.getPoints()), [[55.5, 14.5], [54.5, 12.5], [52.5, 13.5]]);
    assert.deepEqual(positions(track.getPoints()), SAMPLE_POINTS, 'the original polyline is unchanged');
    assert.deepEqual(reverse.getSegments().map((segment) => segment.getLength(new Vincenty())), [169616.743, 232265.833]);
  });

  it('format() delegates to the formatter', () => {
    const track = polyline(SAMPLE_POINTS);
    const formatter: PolylineFormatterInterface = {format: (p: Polyline) => `${p.getNumberOfPoints()} points`};
    assert.equal(track.format(formatter), '3 points');
  });
});
