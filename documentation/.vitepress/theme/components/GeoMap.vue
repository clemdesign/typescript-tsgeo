<script setup lang="ts">
/**
 * Leaflet map used by every demo.
 *
 * Leaflet needs `window`: it is imported in onMounted only, so that the
 * page can still be rendered at build time (server-side rendering).
 * Markers are updated in place: a marker being dragged is never moved or
 * given a new icon by a re-render (replacing the icon element under the
 * pointer would stop the drag); lines and polygons are redrawn on each change.
 */
import {nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue';
import type * as Leaflet from 'leaflet';
import type {LatLng, MapMarker, MapShape} from '../demo/types';
import {roundPosition} from '../demo/units';

const props = withDefaults(defineProps<{
  markers?: MapMarker[];
  shapes?: MapShape[];
  height?: string;
  /** Change this value to fit the map to the markers and shapes again. */
  fitKey?: string | number;
  /** Accessible description of the map. */
  label?: string;
}>(), {
  markers: () => [],
  shapes: () => [],
  height: '360px',
  fitKey: 0,
  label: 'Interactive map',
});

const emit = defineEmits<{
  (e: 'marker-move', id: string, position: LatLng): void;
  (e: 'map-click', position: LatLng): void;
}>();

const container = ref<HTMLElement | null>(null);
const loading = ref(true);

let L: typeof Leaflet | null = null;
let map: Leaflet.Map | null = null;
let shapeLayer: Leaflet.LayerGroup | null = null;
let resizeObserver: ResizeObserver | null = null;
const leafletMarkers = new Map<string, Leaflet.Marker>();
/** Appearance of the icon of each marker, to replace an icon only when it changes. */
const iconKeys = new Map<string, string>();
const dragging = new Set<string>();

function iconKey(marker: MapMarker): string {
  return [marker.color, marker.label ?? '', marker.small ? 1 : 0, marker.draggable ? 1 : 0].join('|');
}

/** Points of a great circle between two positions (spherical interpolation). */
function greatCircle(from: LatLng, to: LatLng, steps = 64): LatLng[] {
  const rad = Math.PI / 180;
  const φ1 = from.lat * rad, λ1 = from.lng * rad, φ2 = to.lat * rad, λ2 = to.lng * rad;
  const d = 2 * Math.asin(Math.sqrt(
    Math.sin((φ2 - φ1) / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin((λ2 - λ1) / 2) ** 2,
  ));
  if (d < 1e-9 || Math.abs(d - Math.PI) < 1e-9) {
    return [from, to];
  }
  const points: LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
    const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
    const z = A * Math.sin(φ1) + B * Math.sin(φ2);
    points.push({lat: Math.atan2(z, Math.sqrt(x * x + y * y)) / rad, lng: Math.atan2(y, x) / rad});
  }
  return points;
}

/** Keeps consecutive longitudes continuous, so that a line crossing ±180° is not drawn across the whole map. */
function unwrap(points: LatLng[]): Leaflet.LatLngTuple[] {
  const result: Leaflet.LatLngTuple[] = [];
  let previous: number | null = null;
  for (const point of points) {
    let lng = point.lng;
    if (previous !== null) {
      while (lng - previous > 180) lng -= 360;
      while (lng - previous < -180) lng += 360;
    }
    result.push([point.lat, lng]);
    previous = lng;
  }
  return result;
}

function shapePoints(shape: MapShape): LatLng[] {
  if (!shape.geodesic || shape.points.length < 2) {
    return shape.points;
  }
  const points = [...shape.points];
  if (shape.kind === 'polygon') {
    points.push(shape.points[0]);
  }
  const result: LatLng[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const segment = greatCircle(points[i], points[i + 1]);
    result.push(...(i === 0 ? segment : segment.slice(1)));
  }
  return result;
}

function markerIcon(marker: MapMarker): Leaflet.DivIcon {
  const size = marker.small ? 14 : 24;
  return L!.divIcon({
    className: 'geo-map-pin-wrapper',
    html: `<span class="geo-map-pin${marker.small ? ' small' : ''}${marker.draggable ? ' draggable' : ''}" style="--pin-color:${marker.color}">${marker.label ?? ''}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function drawMarkers(): void {
  if (!map || !L) return;
  const ids = new Set(props.markers.map(marker => marker.id));
  for (const [id, leafletMarker] of leafletMarkers) {
    if (!ids.has(id)) {
      leafletMarker.remove();
      leafletMarkers.delete(id);
      iconKeys.delete(id);
      dragging.delete(id);
    }
  }
  for (const marker of props.markers) {
    let leafletMarker = leafletMarkers.get(marker.id);
    if (!leafletMarker) {
      leafletMarker = L.marker([marker.lat, marker.lng], {
        icon: markerIcon(marker),
        draggable: marker.draggable ?? false,
        title: marker.title ?? '',
        keyboard: marker.draggable ?? false,
        autoPan: true,
      });
      const id = marker.id;
      leafletMarker.on('dragstart', () => dragging.add(id));
      leafletMarker.on('drag', event => {
        emit('marker-move', id, roundPosition((event.target as Leaflet.Marker).getLatLng()));
      });
      leafletMarker.on('dragend', event => {
        dragging.delete(id);
        emit('marker-move', id, roundPosition((event.target as Leaflet.Marker).getLatLng()));
        // Apply what was skipped during the drag (e.g. a new color), even if the position did not change.
        void nextTick(drawMarkers);
      });
      leafletMarker.addTo(map);
      leafletMarkers.set(marker.id, leafletMarker);
      iconKeys.set(marker.id, iconKey(marker));
    } else if (!dragging.has(marker.id)) {
      // The icon and the position of a dragged marker are updated after the drop (next re-render).
      const key = iconKey(marker);
      if (iconKeys.get(marker.id) !== key) {
        leafletMarker.setIcon(markerIcon(marker));
        iconKeys.set(marker.id, key);
      }
      const current = leafletMarker.getLatLng();
      if (current.lat !== marker.lat || current.lng !== marker.lng) {
        leafletMarker.setLatLng([marker.lat, marker.lng]);
      }
    }
  }
}

function drawShapes(): void {
  if (!map || !L || !shapeLayer) return;
  shapeLayer.clearLayers();
  for (const shape of props.shapes) {
    if (shape.points.length < 2) continue;
    const options: Leaflet.PolylineOptions = {
      color: shape.color,
      weight: shape.weight ?? 3,
      opacity: shape.opacity ?? 0.9,
      dashArray: shape.dashed ? '6 6' : undefined,
      interactive: false,
    };
    const latLngs = unwrap(shapePoints(shape));
    if (shape.kind === 'polygon') {
      L.polygon(latLngs, {...options, fillOpacity: 0.12}).addTo(shapeLayer);
    } else {
      L.polyline(latLngs, options).addTo(shapeLayer);
    }
  }
}

function fit(): void {
  if (!map || !L) return;
  const points: Leaflet.LatLngTuple[] = [
    ...props.markers.map(marker => [marker.lat, marker.lng] as Leaflet.LatLngTuple),
    ...props.shapes.flatMap(shape => unwrap(shape.points)),
  ];
  if (points.length === 0) {
    map.setView([20, 0], 1);
  } else if (points.length === 1) {
    map.setView(points[0], 10);
  } else {
    map.fitBounds(L.latLngBounds(points), {padding: [30, 30], maxZoom: 15});
  }
}

onMounted(async () => {
  L = (await import('leaflet')).default;
  if (!container.value) return;
  // The mouse wheel scrolls the page; it zooms the map only once the map has been clicked.
  map = L.map(container.value, {worldCopyJump: true, zoomSnap: 0.5, scrollWheelZoom: false});
  map.on('focus click', () => map?.scrollWheelZoom.enable());
  map.on('blur mouseout', () => map?.scrollWheelZoom.disable());
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  shapeLayer = L.layerGroup().addTo(map);
  map.on('click', event => emit('map-click', roundPosition(event.latlng)));
  drawShapes();
  drawMarkers();
  fit();
  loading.value = false;
  resizeObserver = new ResizeObserver(() => map?.invalidateSize());
  resizeObserver.observe(container.value);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  map?.remove();
  map = null;
  leafletMarkers.clear();
  iconKeys.clear();
  dragging.clear();
});

watch(() => props.markers, drawMarkers, {deep: true});
watch(() => props.shapes, drawShapes, {deep: true});
watch(() => props.fitKey, fit);
</script>

<template>
  <div class="geo-map" :style="{height}">
    <div ref="container" class="geo-map-canvas" role="application" :aria-label="label"></div>
    <div v-if="loading" class="geo-map-loading">Loading map…</div>
  </div>
</template>
