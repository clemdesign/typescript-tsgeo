<script setup lang="ts">
/**
 * Bearing comparator: BearingSpherical vs BearingEllipsoidal.
 *
 * - "Between two points": initial and final bearings from A to B.
 * - "Destination": point reached from A with a bearing and a distance.
 */
import {computed, ref} from 'vue';
import {BearingEllipsoidal, BearingSpherical, Coordinate, Haversine, Vincenty} from 'tsgeo';
import DemoLink from './DemoLink.vue';
import GeoMap from './GeoMap.vue';
import PositionInput from './PositionInput.vue';
import ResultTable from './ResultTable.vue';
import {COLORS, DISTANCE_PRESETS} from '../demo/presets';
import type {LatLng, MapMarker, MapShape, ResultRow} from '../demo/types';
import {
  angleDifference, formatAngle, formatMeters, formatPosition, isValidPosition, normalizeLng,
} from '../demo/units';

const props = withDefaults(defineProps<{
  compact?: boolean;
  mode?: 'inverse' | 'direct';
}>(), {compact: false, mode: 'inverse'});

const parisNewYork = DISTANCE_PRESETS.find(preset => preset.id === 'paris-new-york')!;

const mode = ref<'inverse' | 'direct'>(props.mode);
const pointA = ref<LatLng>({...parisNewYork.from});
const pointB = ref<LatLng>({...parisNewYork.to});
const bearing = ref(45);
const distanceKm = ref(1000);
const fitKey = ref(0);

const spherical = new BearingSpherical();
const ellipsoidal = new BearingEllipsoidal();

const validA = computed(() => isValidPosition(pointA.value));
const validB = computed(() => isValidPosition(pointB.value));

function coordinate(position: LatLng): Coordinate {
  return new Coordinate(position.lat, position.lng);
}

/** BearingEllipsoidal returns -999 when Vincenty's inverse formula does not converge (BUG-021). */
function isFailure(value: number): boolean {
  return value === -999 || !Number.isFinite(value);
}

/** Result of a library call that may throw (BUG-019, BUG-023). */
type Attempt<T> = {ok: true; value: T} | {ok: false; error: string};

function attempt<T>(call: () => T): Attempt<T> {
  try {
    return {ok: true, value: call()};
  } catch (error) {
    return {ok: false, error: error instanceof Error ? error.name : String(error)};
  }
}

/** Text of a bearing cell: the angle, or why there is none. */
function bearingCell(result: Attempt<number>): string {
  if (!result.ok) return `error (${result.error})`;
  if (isFailure(result.value)) return `${result.value} (did not converge)`;
  return formatAngle(result.value);
}

function isValidBearing(result: Attempt<number>): result is {ok: true; value: number} {
  return result.ok && !isFailure(result.value);
}

/** Set when a BearingSpherical method threw an error (BUG-023). */
const sphericalError = computed(() => {
  const inverseResult = mode.value === 'inverse' ? inverse.value : null;
  const directResult = mode.value === 'direct' ? direct.value : null;
  return (inverseResult !== null && (!inverseResult.sphericalInitial.ok || !inverseResult.sphericalFinal.ok))
    || (directResult !== null && !directResult.sphericalFinal.ok);
});

// --- Between two points -----------------------------------------------------

const inverse = computed(() => {
  if (!validA.value || !validB.value) return null;
  const a = coordinate(pointA.value);
  const b = coordinate(pointB.value);
  return {
    sphericalInitial: attempt(() => spherical.calculateBearing(a, b)),
    sphericalFinal: attempt(() => spherical.calculateFinalBearing(a, b)),
    ellipsoidalInitial: attempt(() => ellipsoidal.calculateBearing(a, b)),
    ellipsoidalFinal: attempt(() => ellipsoidal.calculateFinalBearing(a, b)),
  };
});

const inverseFailed = computed(() => inverse.value !== null
  && [inverse.value.ellipsoidalInitial, inverse.value.ellipsoidalFinal].some(result => result.ok && isFailure(result.value)));

const inverseRows = computed<ResultRow[]>(() => {
  const result = inverse.value;
  if (!result) return [];
  const row = (label: string, sphericalValue: Attempt<number>, ellipsoidalValue: Attempt<number>): ResultRow => {
    const both = isValidBearing(sphericalValue) && isValidBearing(ellipsoidalValue);
    return {
      label,
      warning: !isValidBearing(sphericalValue) || !isValidBearing(ellipsoidalValue),
      cells: [
        bearingCell(sphericalValue),
        bearingCell(ellipsoidalValue),
        both ? formatAngle(angleDifference(sphericalValue.value, ellipsoidalValue.value)) : '—',
      ],
    };
  };
  return [
    row('Initial bearing (at A)', result.sphericalInitial, result.ellipsoidalInitial),
    row('Final bearing (at B)', result.sphericalFinal, result.ellipsoidalFinal),
  ];
});

// --- Destination ------------------------------------------------------------

const validDirect = computed(() => validA.value
  && Number.isFinite(bearing.value) && Number.isFinite(distanceKm.value) && distanceKm.value >= 0);

const direct = computed(() => {
  if (!validDirect.value) return null;
  const start = coordinate(pointA.value);
  const distance = distanceKm.value * 1000;
  const sphericalDestination = spherical.calculateDestination(start, bearing.value, distance);
  // BearingEllipsoidal throws null when the direct formula does not converge (BUG-019)
  const ellipsoidalDestination = attempt(() => ellipsoidal.calculateDestination(start, bearing.value, distance));
  const ellipsoidalFinal = attempt(() => ellipsoidal.calculateDestinationFinalBearing(start, bearing.value, distance));
  const sphericalPosition = {lat: sphericalDestination.getLat(), lng: normalizeLng(sphericalDestination.getLng())};
  const ellipsoidalPosition = ellipsoidalDestination.ok
    ? {lat: ellipsoidalDestination.value.getLat(), lng: normalizeLng(ellipsoidalDestination.value.getLng())}
    : null;
  return {
    distance,
    sphericalPosition,
    ellipsoidalPosition,
    sphericalFinal: attempt(() => spherical.calculateFinalBearing(start, coordinate(sphericalPosition))),
    ellipsoidalFinal,
    // Check: the destination must be at the requested distance from the start
    sphericalCheck: start.getDistance(coordinate(sphericalPosition), new Haversine()),
    ellipsoidalCheck: ellipsoidalPosition ? start.getDistance(coordinate(ellipsoidalPosition), new Vincenty()) : NaN,
    gap: ellipsoidalPosition
      ? coordinate(sphericalPosition).getDistance(coordinate(ellipsoidalPosition), new Vincenty())
      : NaN,
  };
});

/** Relative error tolerated by the check (Haversine and Vincenty round to the millimeter). */
const CHECK_TOLERANCE = 0.001;

const sphericalCheckFailed = computed(() => {
  const result = direct.value;
  return result !== null && result.distance > 0
    && Math.abs(result.sphericalCheck - result.distance) / result.distance > CHECK_TOLERANCE;
});

const directRows = computed<ResultRow[]>(() => {
  const result = direct.value;
  if (!result) return [];
  const ellipsoidalPosition = result.ellipsoidalPosition;
  return [
    {
      label: 'Destination',
      cells: [formatPosition(result.sphericalPosition), ellipsoidalPosition ? formatPosition(ellipsoidalPosition) : 'did not converge'],
    },
    {
      label: 'Final bearing (at destination)',
      warning: !isValidBearing(result.sphericalFinal),
      cells: [bearingCell(result.sphericalFinal), ellipsoidalPosition ? bearingCell(result.ellipsoidalFinal) : '—'],
    },
    {
      label: 'Check: distance from the start',
      warning: sphericalCheckFailed.value,
      cells: [formatMeters(result.sphericalCheck), ellipsoidalPosition ? formatMeters(result.ellipsoidalCheck) : '—'],
    },
    {
      label: 'Gap between the two destinations',
      strong: true,
      cells: [Number.isFinite(result.gap) ? formatMeters(result.gap, 1) : '—', ''],
    },
  ];
});

// --- Map ----------------------------------------------------------------------

const markers = computed<MapMarker[]>(() => {
  const list: MapMarker[] = [
    {id: 'a', ...pointA.value, color: COLORS.pointA, label: 'A', title: 'Start point A (drag me)', draggable: true},
  ];
  if (mode.value === 'inverse') {
    list.push({id: 'b', ...pointB.value, color: COLORS.pointB, label: 'B', title: 'Point B (drag me)', draggable: true});
  } else if (direct.value) {
    list.push({id: 'spherical', ...direct.value.sphericalPosition, color: COLORS.spherical, label: 'S', title: 'Spherical destination'});
    if (direct.value.ellipsoidalPosition) {
      list.push({id: 'ellipsoidal', ...direct.value.ellipsoidalPosition, color: COLORS.ellipsoidal, label: 'E', title: 'Ellipsoidal destination'});
    }
  }
  return list;
});

const shapes = computed<MapShape[]>(() => {
  if (mode.value === 'inverse') {
    return validA.value && validB.value
      ? [{id: 'ab', kind: 'line', points: [pointA.value, pointB.value], color: COLORS.pointA, geodesic: true}]
      : [];
  }
  const result = direct.value;
  if (!result) return [];
  const list: MapShape[] = [
    {id: 'to-spherical', kind: 'line', points: [pointA.value, result.sphericalPosition], color: COLORS.spherical, geodesic: true},
  ];
  if (result.ellipsoidalPosition) {
    list.push({id: 'to-ellipsoidal', kind: 'line', points: [pointA.value, result.ellipsoidalPosition], color: COLORS.ellipsoidal, geodesic: true, dashed: true});
  }
  return list;
});

function setMode(value: 'inverse' | 'direct'): void {
  mode.value = value;
  fitKey.value++;
}

function onMarkerMove(id: string, position: LatLng): void {
  if (id === 'a') pointA.value = position;
  if (id === 'b') pointB.value = position;
}

function onMapClick(position: LatLng): void {
  if (mode.value === 'inverse') pointB.value = position;
  else pointA.value = position;
}
</script>

<template>
  <div class="demo" :class="{compact}">
    <div class="demo-tabs" role="tablist" aria-label="Bearing calculation">
      <button type="button" role="tab" :aria-selected="mode === 'inverse'" :class="{active: mode === 'inverse'}"
              @click="setMode('inverse')">Bearing between two points</button>
      <button type="button" role="tab" :aria-selected="mode === 'direct'" :class="{active: mode === 'direct'}"
              @click="setMode('direct')">Destination from a point</button>
    </div>

    <div class="demo-controls">
      <div class="demo-row">
        <PositionInput v-model="pointA" :label="mode === 'inverse' ? 'Point A' : 'Start point A'" :color="COLORS.pointA"/>
        <PositionInput v-if="mode === 'inverse'" v-model="pointB" label="Point B" :color="COLORS.pointB"/>
        <fieldset v-else class="demo-options">
          <legend>Move</legend>
          <label class="demo-field">
            <span>Bearing: {{ bearing }}°</span>
            <input v-model.number="bearing" type="range" min="0" max="359" step="1" aria-label="Bearing in degrees">
          </label>
          <label class="demo-field">
            <span>Distance (km)</span>
            <input v-model.number="distanceKm" type="number" min="0" max="20000" step="10">
          </label>
        </fieldset>
      </div>
    </div>

    <GeoMap :markers="markers" :shapes="shapes" :fit-key="fitKey" :height="compact ? '280px' : '380px'"
            label="Map of the bearing calculation" @marker-move="onMarkerMove" @map-click="onMapClick"/>
    <p v-if="mode === 'inverse'" class="demo-hint">Drag the markers, or click on the map to move point B.</p>
    <p v-else class="demo-hint">
      Drag A or click on the map to move the start point.
      <span class="demo-swatch" :style="{background: COLORS.spherical}"></span> S: spherical destination,
      <span class="demo-swatch" :style="{background: COLORS.ellipsoidal}"></span> E: ellipsoidal destination.
    </p>

    <template v-if="mode === 'inverse'">
      <p v-if="!inverse" class="demo-error">Enter valid coordinates.</p>
      <template v-else>
        <ResultTable :headers="['Spherical', 'Ellipsoidal (Vincenty)', 'Difference']" :rows="inverseRows"
                     caption="Bearings from A to B"/>
        <div v-if="inverseFailed" class="demo-warning" role="status">
          <strong>Vincenty did not converge.</strong> For nearly antipodal points, <code>BearingEllipsoidal</code>
          currently returns <code>-999</code> instead of a bearing. Use <code>BearingSpherical</code> for such points.
        </div>
      </template>
    </template>
    <template v-else>
      <p v-if="!direct" class="demo-error">Enter a valid start point, bearing and distance.</p>
      <template v-else>
        <ResultTable :headers="['Spherical', 'Ellipsoidal (Vincenty)']" :rows="directRows"
                     :caption="`Destination from A, bearing ${bearing}°, ${distanceKm} km`"/>
        <div v-if="sphericalCheckFailed" class="demo-warning" role="status">
          <strong>Known issue in TsGeo 2.0.0.</strong> The spherical destination is not at the requested distance:
          the longitude computed by <code>BearingSpherical.calculateDestination()</code> is wrong when the bearing
          is neither 0° nor 180°. Use <code>BearingEllipsoidal</code> to compute destinations.
        </div>
      </template>
    </template>
    <div v-if="sphericalError" class="demo-warning" role="status">
      <strong>Known issue in TsGeo 2.0.0.</strong> <code>BearingSpherical</code> throws a <code>RangeError</code>:
      <code>calculateFinalBearing()</code> always fails, and <code>calculateBearing()</code> fails for bearings
      between 180° and 360° (westwards). Use <code>BearingEllipsoidal</code> meanwhile.
    </div>
    <DemoLink v-if="compact" to="bearing"/>
  </div>
</template>
