<script setup lang="ts">
/**
 * Distance comparator: Haversine (sphere) vs Vincenty (ellipsoid),
 * on one or several ellipsoids.
 */
import {computed, ref, watch} from 'vue';
import {withBase} from 'vitepress';
import {Coordinate, Ellipsoid, Haversine, NotConvergingError, Vincenty} from 'tsgeo';
import DemoLink from './DemoLink.vue';
import GeoMap from './GeoMap.vue';
import PositionInput from './PositionInput.vue';
import ResultTable from './ResultTable.vue';
import {COLORS, CUSTOM_ELLIPSOIDS, DISTANCE_PRESETS} from '../demo/presets';
import type {LatLng, MapMarker, MapShape, ResultRow} from '../demo/types';
import {formatDistance, formatMeters, formatPercent, isValidPosition} from '../demo/units';

const props = withDefaults(defineProps<{
  /** Reduced version, embedded in a documentation page. */
  compact?: boolean;
  /** Id of the preset shown first (see DISTANCE_PRESETS). */
  preset?: string;
  /** Show the choice of ellipsoids even in the compact version. */
  ellipsoids?: boolean;
}>(), {compact: false, preset: 'hawaii', ellipsoids: false});

const showEllipsoids = !props.compact || props.ellipsoids;

const initial = DISTANCE_PRESETS.find(preset => preset.id === props.preset) ?? DISTANCE_PRESETS[0];

const presetId = ref(initial.id);
const pointA = ref<LatLng>({...initial.from});
const pointB = ref<LatLng>({...initial.to});
const fitKey = ref(0);

const useWgs84 = ref(true);
const useGrs80 = ref(showEllipsoids);
const useCustom = ref(showEllipsoids);
const customId = ref(CUSTOM_ELLIPSOIDS[0].id);

watch(presetId, id => {
  const preset = DISTANCE_PRESETS.find(item => item.id === id);
  if (!preset) return;
  pointA.value = {...preset.from};
  pointB.value = {...preset.to};
  fitKey.value++;
});

/** Leaving the preset values by hand: the select no longer shows a preset. */
function onManualMove(): void {
  presetId.value = '';
}

const ellipsoids = computed(() => {
  const list: {label: string; ellipsoid: Ellipsoid}[] = [];
  if (useWgs84.value) list.push({label: 'WGS-84', ellipsoid: Ellipsoid.createDefault('WGS-84')});
  if (useGrs80.value) list.push({label: 'GRS-80', ellipsoid: Ellipsoid.createDefault('GRS-80')});
  if (useCustom.value) {
    const custom = CUSTOM_ELLIPSOIDS.find(item => item.id === customId.value) ?? CUSTOM_ELLIPSOIDS[0];
    list.push({label: custom.label, ellipsoid: new Ellipsoid(custom.label, custom.a, custom.inverseFlattening)});
  }
  return list;
});

const valid = computed(() => isValidPosition(pointA.value) && isValidPosition(pointB.value));

interface DistanceResult {
  label: string;
  haversine: number;
  /** null when Vincenty's formula did not converge (NotConvergingError). */
  vincenty: number | null;
}

function vincentyDistance(a: Coordinate, b: Coordinate): number | null {
  try {
    return a.getDistance(b, new Vincenty());
  } catch (error) {
    if (error instanceof NotConvergingError) return null;
    throw error;
  }
}

const results = computed<DistanceResult[]>(() => {
  if (!valid.value) return [];
  return ellipsoids.value.map(({label, ellipsoid}) => {
    const a = new Coordinate(pointA.value.lat, pointA.value.lng, ellipsoid);
    const b = new Coordinate(pointB.value.lat, pointB.value.lng, ellipsoid);
    return {
      label,
      haversine: a.getDistance(b, new Haversine()),
      vincenty: vincentyDistance(a, b),
    };
  });
});

const notConverging = computed(() => results.value.some(result => result.vincenty === null));

const rows = computed<ResultRow[]>(() => results.value.map(result => {
  const vincenty = result.vincenty;
  return {
    label: result.label,
    warning: vincenty === null,
    cells: [
      formatDistance(result.haversine),
      vincenty === null ? 'did not converge' : formatDistance(vincenty),
      vincenty === null ? '—' : formatMeters(Math.abs(vincenty - result.haversine)),
      vincenty === null ? '—' : formatPercent(vincenty, result.haversine),
    ],
  };
}));

/** Differences between ellipsoids, with Vincenty (the method that depends on the ellipsoid shape). */
const ellipsoidRows = computed<ResultRow[]>(() => {
  const reference = results.value[0];
  if (!reference || results.value.length < 2) return [];
  return results.value.slice(1).map(result => ({
    label: `${result.label} vs ${reference.label}`,
    cells: [
      formatMeters(result.haversine - reference.haversine),
      result.vincenty !== null && reference.vincenty !== null ? formatMeters(result.vincenty - reference.vincenty) : '—',
    ],
  }));
});

// A marker is only drawn for a valid position: Leaflet throws for NaN (empty input).
const markers = computed<MapMarker[]>(() => [
  {id: 'a', ...pointA.value, color: COLORS.pointA, label: 'A', title: 'Point A (drag me)', draggable: true},
  {id: 'b', ...pointB.value, color: COLORS.pointB, label: 'B', title: 'Point B (drag me)', draggable: true},
].filter(isValidPosition));

const shapes = computed<MapShape[]>(() => valid.value
  ? [{id: 'great-circle', kind: 'line', points: [pointA.value, pointB.value], color: COLORS.spherical, geodesic: true}]
  : []);

function onMarkerMove(id: string, position: LatLng): void {
  if (id === 'a') pointA.value = position;
  else pointB.value = position;
  onManualMove();
}

function onMapClick(position: LatLng): void {
  pointB.value = position;
  onManualMove();
}
</script>

<template>
  <div class="demo" :class="{compact}">
    <div class="demo-controls">
      <label class="demo-field">
        <span>Example</span>
        <select v-model="presetId">
          <option v-if="presetId === ''" value="">Custom points</option>
          <option v-for="preset in DISTANCE_PRESETS" :key="preset.id" :value="preset.id">{{ preset.label }}</option>
        </select>
      </label>
      <div class="demo-row">
        <PositionInput v-model="pointA" label="Point A" :color="COLORS.pointA" @update:model-value="onManualMove"/>
        <PositionInput v-model="pointB" label="Point B" :color="COLORS.pointB" @update:model-value="onManualMove"/>
      </div>
      <fieldset v-if="showEllipsoids" class="demo-options">
        <legend>Ellipsoids</legend>
        <label><input v-model="useWgs84" type="checkbox"> WGS-84 (default)</label>
        <label><input v-model="useGrs80" type="checkbox"> GRS-80</label>
        <label>
          <input v-model="useCustom" type="checkbox"> Custom:
          <select v-model="customId" :disabled="!useCustom" aria-label="Custom ellipsoid">
            <option v-for="item in CUSTOM_ELLIPSOIDS" :key="item.id" :value="item.id">{{ item.label }}</option>
          </select>
        </label>
      </fieldset>
    </div>

    <GeoMap :markers="markers" :shapes="shapes" :fit-key="fitKey" :height="compact ? '280px' : '380px'"
            label="Map with points A and B" @marker-move="onMarkerMove" @map-click="onMapClick"/>
    <p class="demo-hint">Drag the markers, or click on the map to move point B. The line is the great circle between A and B.</p>

    <p v-if="!valid" class="demo-error">Enter valid coordinates to compute the distance.</p>
    <p v-else-if="ellipsoids.length === 0" class="demo-error">Select at least one ellipsoid.</p>
    <template v-else>
      <ResultTable :headers="['Haversine', 'Vincenty', 'Difference', 'Diff. %']" :rows="rows"
                   caption="Distance between A and B"/>
      <div v-if="notConverging" class="demo-warning" role="status">
        <strong>Vincenty did not converge.</strong> For nearly antipodal points, the iteration of Vincenty's formula
        does not converge: <code>getDistance()</code> throws a <code>NotConvergingError</code>. Haversine always gives
        a result: use it as a fallback (see <a :href="withBase('/usage/errors')">Errors</a>).
      </div>
      <ResultTable v-if="showEllipsoids && ellipsoidRows.length > 0" :headers="['Haversine', 'Vincenty']" :rows="ellipsoidRows"
                   caption="Effect of the ellipsoid"/>
    </template>
    <DemoLink v-if="compact" to="distance"/>
  </div>
</template>
