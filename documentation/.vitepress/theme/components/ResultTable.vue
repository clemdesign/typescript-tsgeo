<script setup lang="ts">
/**
 * Comparison table: one column per method, one row per measure.
 */
import type {ResultRow} from '../demo/types';

defineProps<{
  headers: string[];
  rows: ResultRow[];
  caption?: string;
}>();
</script>

<template>
  <div class="demo-table-wrapper">
    <table class="demo-table">
      <caption v-if="caption">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col"></th>
          <th v-for="header in headers" :key="header" scope="col">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.label" :class="{warning: row.warning, strong: row.strong}">
          <th scope="row">{{ row.label }}</th>
          <td v-for="(cell, index) in row.cells" :key="index">{{ cell }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
