/**
 * Shared types of the interactive demos.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

/** A point drawn on the map. */
export interface MapMarker extends LatLng {
  id: string;
  color: string;
  /** Short text shown inside the pin (one or two characters). */
  label?: string;
  /** Text shown when hovering the pin. */
  title?: string;
  draggable?: boolean;
  /** Smaller pin, used for the vertices of a geometry. */
  small?: boolean;
}

/** A line or a polygon drawn on the map. */
export interface MapShape {
  id: string;
  points: LatLng[];
  color: string;
  kind: 'line' | 'polygon';
  dashed?: boolean;
  weight?: number;
  opacity?: number;
  /** Draw each segment as a great circle instead of a straight line on the projection. */
  geodesic?: boolean;
}

/** One row of a comparison table. */
export interface ResultRow {
  label: string;
  cells: string[];
  /** Rendered with a warning style. */
  warning?: boolean;
  /** Rendered in bold (totals, differences). */
  strong?: boolean;
}
