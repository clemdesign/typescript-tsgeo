<script setup lang="ts">
/**
 * Polyline / polygon comparator: lengths and perimeters with Haversine and
 * Vincenty, polygon area, point-in-polygon test, bounds and GeoJSON.
 * The geometry is drawn by clicking on the map.
 */
import {computed, ref} from 'vue';
import {Bounds, Coordinate, Haversine, Polygon, PolygonGeoJSON, Polyline, PolylineGeoJSON, Vincenty} from 'tsgeo';
import DemoLink from './DemoLink.vue';
import GeoMap from './GeoMap.vue';
import ResultTable from './ResultTable.vue';
import {COLORS, SAMPLE_GEOMETRY, SAMPLE_INSIDE_POINT} from '../demo/presets';
import type {LatLng, MapMarker, MapShape, ResultRow} from '../demo/types';
import {formatArea, formatDistance, formatMeters, formatPercent, formatPosition} from '../demo/units';

const props = withDefaults(defineProps<{
  compact?: boolean;
  mode?: 'polyline' | 'polygon';
}>(), {compact: false, mode: 'polygon'});

const mode = ref<'polyline' | 'polygon'>(props.mode);
const points = ref<LatLng[]>(SAMPLE_GEOMETRY.map(point => ({...point})));
const testPoint = ref<LatLng>({...SAMPLE_INSIDE_POINT});
const showBounds = ref(!props.compact);
const fitKey = ref(0);

const minimumPoints = computed(() => mode.value === 'polygon' ? 3 : 2);
const enoughPoints = computed(() => points.value.length >= minimumPoints.value);

function toCoordinate(point: LatLng): Coordinate {
  return new Coordinate(point.lat, point.lng);
}

const polyline = computed(() => {
  const geometry = new Polyline();
  points.value.forEach(point => geometry.addPoint(toCoordinate(point)));
  return geometry;
});

const polygon = computed(() => {
  const geometry = new Polygon();
  points.value.forEach(point => geometry.addPoint(toCoordinate(point)));
  return geometry;
});

const measures = computed(() => {
  if (!enoughPoints.value) return null;
  const haversine = new Haversine();
  const vincenty = new Vincenty();
  if (mode.value === 'polyline') {
    const geometry = polyline.value;
    return {
      haversine: geometry.getLength(haversine),
      vincenty: geometry.getLength(vincenty),
      reversed: geometry.getReverse().getLength(vincenty),
      segments: geometry.getSegments().map(segment => ({h: segment.getLength(haversine), v: segment.getLength(vincenty)})),
    };
  }
  const geometry = polygon.value;
  return {
    haversine: geometry.getPerimeter(haversine),
    vincenty: geometry.getPerimeter(vincenty),
    reversed: geometry.getReverse().getPerimeter(vincenty),
    segments: geometry.getSegments().map(segment => ({h: segment.getLength(haversine), v: segment.getLength(vincenty)})),
  };
});

const lengthRows = computed<ResultRow[]>(() => {
  const result = measures.value;
  if (!result) return [];
  const rows: ResultRow[] = result.segments.map((segment, index) => ({
    label: `Segment ${index + 1}`,
    cells: [formatDistance(segment.h), formatDistance(segment.v), formatMeters(Math.abs(segment.v - segment.h))],
  }));
  rows.push({
    label: mode.value === 'polygon' ? 'Perimeter' : 'Length',
    strong: true,
    cells: [formatDistance(result.haversine), formatDistance(result.vincenty), `${formatMeters(Math.abs(result.vincenty - result.haversine))} (${formatPercent(result.vincenty, result.haversine)})`],
  });
  if (!props.compact) {
    rows.push({
      label: 'Reversed geometry',
      cells: ['', formatDistance(result.reversed), result.reversed === result.vincenty ? 'same as forward' : formatMeters(result.reversed - result.vincenty)],
    });
  }
  return rows;
});

const area = computed(() => mode.value === 'polygon' && enoughPoints.value ? polygon.value.getArea() : null);
const contains = computed(() => mode.value === 'polygon' && enoughPoints.value
  ? polygon.value.contains(toCoordinate(testPoint.value))
  : null);

const bounds = computed(() => {
  if (points.value.length < 2) return null;
  const lats = points.value.map(point => point.lat);
  const lngs = points.value.map(point => point.lng);
  return new Bounds(
    new Coordinate(Math.max(...lats), Math.min(...lngs)),
    new Coordinate(Math.min(...lats), Math.max(...lngs)),
  );
});

const geoJson = computed(() => mode.value === 'polygon'
  ? polygon.value.format(new PolygonGeoJSON())
  : polyline.value.format(new PolylineGeoJSON()));

const markers = computed<MapMarker[]>(() => {
  const list: MapMarker[] = points.value.map((point, index) => ({
    id: `vertex-${index}`, ...point, color: COLORS.geometry, label: String(index + 1),
    title: `Point ${index + 1} (drag me)`, draggable: true,
  }));
  if (mode.value === 'polygon') {
    list.push({
      id: 'test', ...testPoint.value, color: contains.value ? COLORS.inside : COLORS.outside, label: 'P',
      title: 'Test point P (drag me)', draggable: true,
    });
  }
  return list;
});

const shapes = computed<MapShape[]>(() => {
  const list: MapShape[] = [];
  if (points.value.length >= 2) {
    list.push({id: 'geometry', kind: mode.value === 'polygon' ? 'polygon' : 'line', points: points.value, color: COLORS.geometry});
  }
  if (showBounds.value && bounds.value) {
    const b = bounds.value;
    list.push({
      id: 'bounds', kind: 'polygon', color: COLORS.bounds, dashed: true, weight: 1.5,
      points: [
        {lat: b.getNorth(), lng: b.getWest()}, {lat: b.getNorth(), lng: b.getEast()},
        {lat: b.getSouth(), lng: b.getEast()}, {lat: b.getSouth(), lng: b.getWest()},
      ],
    });
  }
  return list;
});

function onMarkerMove(id: string, position: LatLng): void {
  if (id === 'test') {
    testPoint.value = position;
    return;
  }
  const index = Number(id.replace('vertex-', ''));
  points.value[index] = position;
}

function onMapClick(position: LatLng): void {
  points.value.push(position);
}

function undo(): void {
  points.value.pop();
}

function clear(): void {
  points.value = [];
}

function reset(): void {
  points.value = SAMPLE_GEOMETRY.map(point => ({...point}));
  testPoint.value = {...SAMPLE_INSIDE_POINT};
  fitKey.value++;
}
</script>

<template>
  <div class="demo" :class="{compact}">
    <div class="demo-controls demo-toolbar">
      <div class="demo-tabs" role="tablist" aria-label="Geometry type">
        <button type="button" role="tab" :aria-selected="mode === 'polyline'" :class="{active: mode === 'polyline'}"
                @click="mode = 'polyline'">Polyline</button>
        <button type="button" role="tab" :aria-selected="mode === 'polygon'" :class="{active: mode === 'polygon'}"
                @click="mode = 'polygon'">Polygon</button>
      </div>
      <div class="demo-buttons">
        <button type="button" :disabled="points.length === 0" @click="undo">Undo last point</button>
        <button type="button" :disabled="points.length === 0" @click="clear">Clear</button>
        <button type="button" @click="reset">Documentation example</button>
        <label v-if="!compact"><input v-model="showBounds" type="checkbox"> Show bounds</label>
      </div>
    </div>

    <GeoMap :markers="markers" :shapes="shapes" :fit-key="fitKey" :height="compact ? '300px' : '400px'"
            label="Map of the geometry" @marker-move="onMarkerMove" @map-click="onMapClick"/>
    <p class="demo-hint">
      Click on the map to add a point, drag the numbered points to move them.
      <template v-if="mode === 'polygon'">Drag P to test whether a point is inside the polygon.</template>
    </p>

    <p v-if="!enoughPoints" class="demo-error">
      A {{ mode }} needs at least {{ minimumPoints }} points: click on the map to add some.
    </p>
    <template v-else>
      <ResultTable :headers="['Haversine', 'Vincenty', 'Difference']" :rows="lengthRows"
                   :caption="mode === 'polygon' ? 'Segments and perimeter' : 'Segments and length'"/>

      <dl class="demo-facts">
        <template v-if="mode === 'polygon'">
          <div>
            <dt>Area (<code>getArea()</code>)</dt>
            <dd>{{ formatArea(area ?? 0) }}</dd>
          </div>
          <div>
            <dt>P inside the polygon (<code>contains()</code>)</dt>
            <dd :class="contains ? 'demo-yes' : 'demo-no'">{{ contains ? 'Yes' : 'No' }}</dd>
          </div>
        </template>
        <div v-if="bounds && !compact">
          <dt>Bounds (north-west / south-east)</dt>
          <dd>{{ formatPosition({lat: bounds.getNorth(), lng: bounds.getWest()}, 4) }} / {{ formatPosition({lat: bounds.getSouth(), lng: bounds.getEast()}, 4) }}</dd>
        </div>
        <div v-if="bounds && !compact">
          <dt>Center of the bounds (<code>getCenter()</code>)</dt>
          <dd>{{ formatPosition({lat: bounds.getCenter().getLat(), lng: bounds.getCenter().getLng()}, 4) }}</dd>
        </div>
      </dl>
      <p v-if="mode === 'polygon' && !compact" class="demo-hint">
        The area uses a spherical approximation on the mean radius of the ellipsoid: there is no ellipsoidal alternative to compare with.
      </p>

      <details v-if="!compact" class="demo-details">
        <summary>GeoJSON ({{ mode === 'polygon' ? 'PolygonGeoJSON' : 'PolylineGeoJSON' }})</summary>
        <output class="demo-output">{{ geoJson }}</output>
      </details>
    </template>
    <DemoLink v-if="compact" to="geometry"/>
  </div>
</template>
