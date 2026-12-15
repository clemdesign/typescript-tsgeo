<script setup lang="ts">
/**
 * Formatting comparator: one coordinate rendered by every coordinate
 * formatter, each with its own options; GeoJSON of a polyline and a polygon.
 */
import {computed, ref} from 'vue';
import {
  Coordinate, CoordinateGeoJSON, DecimalDegrees, DecimalMinutes, DMS, Polygon, PolygonGeoJSON, Polyline, PolylineGeoJSON,
} from 'tsgeo';
import DemoLink from './DemoLink.vue';
import GeoMap from './GeoMap.vue';
import PositionInput from './PositionInput.vue';
import {COLORS, SAMPLE_GEOMETRY} from '../demo/presets';
import type {LatLng, MapMarker} from '../demo/types';
import {isValidPosition} from '../demo/units';

const props = withDefaults(defineProps<{
  compact?: boolean;
}>(), {compact: false});

const position = ref<LatLng>({lat: 18.911306, lng: -155.678268});
const valid = computed(() => isValidPosition(position.value));
const coordinate = computed(() => new Coordinate(position.value.lat, position.value.lng));

/** Separators offered in the select boxes (the formatters accept any string). */
const SEPARATORS = [' ', ', ', '; ', ' / '];
const separatorLabel = (separator: string) => JSON.stringify(separator);

// Decimal degrees
const ddSeparator = ref(' ');
const ddDigits = ref(5);
const ddOutput = computed(() => coordinate.value.format(new DecimalDegrees(ddSeparator.value, ddDigits.value)));
const ddCode = computed(() => `new DecimalDegrees(${JSON.stringify(ddSeparator.value)}, ${ddDigits.value})`);

// Decimal minutes
const dmSeparator = ref(' ');
const dmCardinal = ref(false);
const dmAscii = ref(false);
const dmDigits = ref(3);
const dmDecimalPoint = ref('.');
const dmOutput = computed(() => {
  const formatter = new DecimalMinutes(dmSeparator.value)
    .useCardinalLetters(dmCardinal.value)
    .setDigits(dmDigits.value)
    .setDecimalPoint(dmDecimalPoint.value);
  formatter.setUnits(dmAscii.value ? DecimalMinutes.UNITS_ASCII : DecimalMinutes.UNITS_UTF8);
  return coordinate.value.format(formatter);
});
const dmCode = computed(() => {
  let code = `new DecimalMinutes(${JSON.stringify(dmSeparator.value)})`;
  if (dmCardinal.value) code += '\n  .useCardinalLetters(true)';
  if (dmDigits.value !== 3) code += `\n  .setDigits(${dmDigits.value})`;
  if (dmDecimalPoint.value !== '.') code += `\n  .setDecimalPoint(${JSON.stringify(dmDecimalPoint.value)})`;
  if (dmAscii.value) code += '\n  .setUnits(DecimalMinutes.UNITS_ASCII)';
  return code;
});

// Degrees, minutes, seconds
const dmsSeparator = ref(' ');
const dmsCardinal = ref(false);
const dmsAscii = ref(false);
const dmsOutput = computed(() => {
  const formatter = new DMS(dmsSeparator.value).useCardinalLetters(dmsCardinal.value);
  formatter.setUnits(dmsAscii.value ? DMS.UNITS_ASCII : DMS.UNITS_UTF8);
  return coordinate.value.format(formatter);
});
const dmsCode = computed(() => {
  let code = `new DMS(${JSON.stringify(dmsSeparator.value)})`;
  if (dmsCardinal.value) code += '\n  .useCardinalLetters(true)';
  if (dmsAscii.value) code += '\n  .setUnits(DMS.UNITS_ASCII)';
  return code;
});

// GeoJSON
const geoJsonOutput = computed(() => coordinate.value.format(new CoordinateGeoJSON()));

const polyline = new Polyline();
const polygon = new Polygon();
for (const point of SAMPLE_GEOMETRY) {
  polyline.addPoint(new Coordinate(point.lat, point.lng));
  polygon.addPoint(new Coordinate(point.lat, point.lng));
}
const polylineGeoJson = polyline.format(new PolylineGeoJSON());
const polygonGeoJson = polygon.format(new PolygonGeoJSON());

const markers = computed<MapMarker[]>(() => valid.value
  ? [{id: 'point', ...position.value, color: COLORS.pointA, title: 'Coordinate (drag me)', draggable: true}]
  : []);

function onMove(_id: string, value: LatLng): void {
  position.value = value;
}
</script>

<template>
  <div class="demo" :class="{compact}">
    <div class="demo-split">
      <div class="demo-controls">
        <PositionInput v-model="position" label="Coordinate" :color="COLORS.pointA"/>
        <p class="demo-hint">Drag the marker or click on the map to change the coordinate.</p>
      </div>
      <GeoMap :markers="markers" :height="compact ? '220px' : '260px'" label="Map of the coordinate"
              @marker-move="onMove" @map-click="value => onMove('point', value)"/>
    </div>

    <p v-if="!valid" class="demo-error">Enter a valid coordinate.</p>
    <div v-else class="demo-cards">
      <section class="demo-card">
        <h4>DecimalDegrees</h4>
        <div class="demo-card-options">
          <label>Separator
            <select v-model="ddSeparator">
              <option v-for="separator in SEPARATORS" :key="separator" :value="separator">{{ separatorLabel(separator) }}</option>
            </select>
          </label>
          <label>Digits <input v-model.number="ddDigits" type="number" min="0" max="10"></label>
        </div>
        <output class="demo-output">{{ ddOutput }}</output>
        <pre v-if="!compact" class="demo-code"><code>{{ ddCode }}</code></pre>
      </section>

      <section class="demo-card">
        <h4>DecimalMinutes</h4>
        <div class="demo-card-options">
          <label>Separator
            <select v-model="dmSeparator">
              <option v-for="separator in SEPARATORS" :key="separator" :value="separator">{{ separatorLabel(separator) }}</option>
            </select>
          </label>
          <label><input v-model="dmCardinal" type="checkbox"> Cardinal letters</label>
          <label><input v-model="dmAscii" type="checkbox"> ASCII units</label>
          <label v-if="!compact">Digits <input v-model.number="dmDigits" type="number" min="0" max="10"></label>
          <label v-if="!compact">Decimal point
            <select v-model="dmDecimalPoint">
              <option value=".">"."</option>
              <option value=",">","</option>
            </select>
          </label>
        </div>
        <output class="demo-output">{{ dmOutput }}</output>
        <pre v-if="!compact" class="demo-code"><code>{{ dmCode }}</code></pre>
      </section>

      <section class="demo-card">
        <h4>DMS</h4>
        <div class="demo-card-options">
          <label>Separator
            <select v-model="dmsSeparator">
              <option v-for="separator in SEPARATORS" :key="separator" :value="separator">{{ separatorLabel(separator) }}</option>
            </select>
          </label>
          <label><input v-model="dmsCardinal" type="checkbox"> Cardinal letters</label>
          <label><input v-model="dmsAscii" type="checkbox"> ASCII units</label>
        </div>
        <output class="demo-output">{{ dmsOutput }}</output>
        <pre v-if="!compact" class="demo-code"><code>{{ dmsCode }}</code></pre>
      </section>

      <section class="demo-card">
        <h4>CoordinateGeoJSON</h4>
        <div class="demo-card-options"><span class="demo-muted">No option</span></div>
        <output class="demo-output">{{ geoJsonOutput }}</output>
        <pre v-if="!compact" class="demo-code"><code>new CoordinateGeoJSON()</code></pre>
      </section>
    </div>

    <template v-if="!compact">
      <h4 class="demo-subtitle">Polyline and polygon GeoJSON</h4>
      <p class="demo-hint">Geometry of the documentation examples: (52.5, 13.5), (54.5, 12.5), (55.5, 14.5).</p>
      <div class="demo-cards">
        <section class="demo-card">
          <h4>PolylineGeoJSON</h4>
          <output class="demo-output">{{ polylineGeoJson }}</output>
        </section>
        <section class="demo-card">
          <h4>PolygonGeoJSON</h4>
          <output class="demo-output">{{ polygonGeoJson }}</output>
        </section>
      </div>
    </template>
    <DemoLink v-if="compact" to="formatting"/>
  </div>
</template>
