<script setup lang="ts">
/**
 * Simplification comparator: SimplifyDouglasPeucker vs SimplifyBearing on
 * the same track, side by side, each with its own threshold.
 */
import {computed, ref} from 'vue';
import {Coordinate, Polyline, SimplifyBearing, SimplifyDouglasPeucker, Vincenty} from 'tsgeo';
import DemoLink from './DemoLink.vue';
import GeoMap from './GeoMap.vue';
import ResultTable from './ResultTable.vue';
import {COLORS, SIMPLIFY_DOC_TRACK, sampleTrack} from '../demo/presets';
import type {LatLng, MapMarker, MapShape, ResultRow} from '../demo/types';
import {formatDistance, formatMeters} from '../demo/units';

type TrackSource = 'gps' | 'doc' | 'custom';

const props = withDefaults(defineProps<{
  compact?: boolean;
  source?: TrackSource;
}>(), {compact: false, source: 'gps'});

const source = ref<TrackSource>(props.source);
const track = ref<LatLng[]>(trackOf(props.source));
const fitKey = ref(0);

function trackOf(value: TrackSource): LatLng[] {
  if (value === 'gps') return sampleTrack();
  if (value === 'doc') return SIMPLIFY_DOC_TRACK.map(point => ({...point}));
  return [];
}

function changeSource(value: TrackSource): void {
  source.value = value;
  track.value = trackOf(value);
  fitKey.value++;
}

// The tolerance goes from 0 m to 1,000 km: the slider uses a logarithmic scale.
const tolerance = ref(props.source === 'doc' ? 1500000 : 50);
const toleranceSlider = computed({
  get: () => Math.round(Math.log10(tolerance.value + 1) / 6 * 1000),
  set: (value: number) => {
    const meters = 10 ** (value / 1000 * 6) - 1;
    tolerance.value = meters < 100 ? Math.round(meters) : Math.round(meters / 10) * 10;
  },
});
const bearingAngle = ref(10);

const polyline = computed(() => {
  const geometry = new Polyline();
  track.value.forEach(point => geometry.addPoint(new Coordinate(point.lat, point.lng)));
  return geometry;
});

function toLatLngs(geometry: Polyline): LatLng[] {
  return geometry.getPoints().map(point => ({lat: point.getLat(), lng: point.getLng()}));
}

const douglasPeucker = computed(() => new SimplifyDouglasPeucker(tolerance.value).simplify(polyline.value));
const bearing = computed(() => new SimplifyBearing(bearingAngle.value).simplify(polyline.value));

const rows = computed<ResultRow[]>(() => {
  const vincenty = new Vincenty();
  const total = polyline.value.getNumberOfPoints();
  const originalLength = total >= 2 ? polyline.value.getLength(vincenty) : 0;
  const stats = (geometry: Polyline) => {
    const count = geometry.getNumberOfPoints();
    const length = count >= 2 ? geometry.getLength(vincenty) : 0;
    return {count, length};
  };
  const dp = stats(douglasPeucker.value);
  const br = stats(bearing.value);
  const removed = (count: number) => total === 0 ? '—' : `${total - count} (${Math.round((total - count) / total * 100)} %)`;
  return [
    {label: 'Points', cells: [String(total), String(dp.count), String(br.count)]},
    {label: 'Points removed', strong: true, cells: ['—', removed(dp.count), removed(br.count)]},
    {label: 'Length (Vincenty)', cells: [formatDistance(originalLength), formatDistance(dp.length), formatDistance(br.length)]},
    {label: 'Length lost', cells: ['—', formatMeters(originalLength - dp.length), formatMeters(originalLength - br.length)]},
  ];
});

const originalShape = computed<MapShape>(() => ({
  id: 'original', kind: 'line', points: track.value, color: COLORS.original, weight: 5, opacity: 0.7,
}));

function simplifiedLayers(geometry: Polyline, color: string): {markers: MapMarker[]; shapes: MapShape[]} {
  const points = toLatLngs(geometry);
  return {
    markers: points.map((point, index) => ({id: `p${index}`, ...point, color, small: true})),
    shapes: [originalShape.value, {id: 'simplified', kind: 'line', points, color, weight: 2.5}],
  };
}

const dpLayers = computed(() => simplifiedLayers(douglasPeucker.value, COLORS.douglasPeucker));
const bearingLayers = computed(() => simplifiedLayers(bearing.value, COLORS.bearing));

function onMapClick(position: LatLng): void {
  source.value = 'custom';
  track.value.push(position);
}
</script>

<template>
  <div class="demo" :class="{compact}">
    <div class="demo-controls demo-toolbar">
      <label class="demo-field">
        <span>Track</span>
        <select :value="source" @change="changeSource(($event.target as HTMLSelectElement).value as TrackSource)">
          <option value="gps">GPS-like track (120 points)</option>
          <option value="doc">Documentation example (5 points)</option>
          <option value="custom">Draw your own (click on a map)</option>
        </select>
      </label>
      <div class="demo-buttons">
        <button type="button" :disabled="track.length === 0" @click="track.pop(); source = 'custom'">Undo last point</button>
        <button type="button" :disabled="track.length === 0" @click="changeSource('custom')">Clear</button>
      </div>
    </div>

    <div class="demo-columns">
      <section>
        <h4><span class="demo-swatch" :style="{background: COLORS.douglasPeucker}"></span> Douglas-Peucker</h4>
        <label class="demo-field">
          <span>Tolerance: {{ formatMeters(tolerance, 0) }}</span>
          <input v-model.number="toleranceSlider" type="range" min="0" max="1000" step="1"
                 aria-label="Douglas-Peucker tolerance (logarithmic scale)">
        </label>
        <GeoMap :markers="dpLayers.markers" :shapes="dpLayers.shapes" :fit-key="fitKey"
                :height="compact ? '260px' : '340px'" label="Track simplified with Douglas-Peucker"
                @map-click="onMapClick"/>
      </section>
      <section>
        <h4><span class="demo-swatch" :style="{background: COLORS.bearing}"></span> Bearing</h4>
        <label class="demo-field">
          <span>Bearing angle: {{ bearingAngle }}°</span>
          <input v-model.number="bearingAngle" type="range" min="0" max="90" step="1" aria-label="Bearing angle in degrees">
        </label>
        <GeoMap :markers="bearingLayers.markers" :shapes="bearingLayers.shapes" :fit-key="fitKey"
                :height="compact ? '260px' : '340px'" label="Track simplified with the bearing processor"
                @map-click="onMapClick"/>
      </section>
    </div>
    <p class="demo-hint">
      Grey: original track. Colored: simplified track and the points it keeps. Click on a map to add points to the track.
    </p>

    <ResultTable :headers="['Original', 'Douglas-Peucker', 'Bearing']" :rows="rows" caption="Simplification result"/>
    <DemoLink v-if="compact" to="simplify"/>
  </div>
</template>
