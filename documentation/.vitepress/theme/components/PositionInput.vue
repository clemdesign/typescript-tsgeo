<script setup lang="ts">
/**
 * Latitude / longitude inputs bound to a position (v-model).
 */
import {computed, useId} from 'vue';
import type {LatLng} from '../demo/types';
import {isValidPosition} from '../demo/units';

const position = defineModel<LatLng>({required: true});

const props = defineProps<{
  label: string;
  color?: string;
}>();

const invalid = computed(() => !isValidPosition(position.value));
const idPrefix = `position-${useId()}`;

function update(key: keyof LatLng, event: Event): void {
  const value = (event.target as HTMLInputElement).valueAsNumber;
  position.value = {...position.value, [key]: value};
}
</script>

<template>
  <fieldset class="demo-position" :class="{invalid}">
    <legend>
      <span v-if="props.color" class="demo-swatch" :style="{background: props.color}"></span>
      {{ props.label }}
    </legend>
    <label :for="`${idPrefix}-lat`">Lat</label>
    <input :id="`${idPrefix}-lat`" type="number" step="0.000001" min="-90" max="90"
           :value="position.lat" @input="update('lat', $event)">
    <label :for="`${idPrefix}-lng`">Lng</label>
    <input :id="`${idPrefix}-lng`" type="number" step="0.000001" min="-180" max="180"
           :value="position.lng" @input="update('lng', $event)">
    <p v-if="invalid" class="demo-error">Latitude must be within -90..90 and longitude within -180..180.</p>
  </fieldset>
</template>
