<script setup lang="ts">
/**
 * Link from a compact demo, embedded in a documentation page, to its full page in the Demo section.
 */
import {withBase} from 'vitepress';

defineProps<{
  /** Page of the Demo section: distance, bearing, formatting, geometry or simplify. */
  to: 'distance' | 'bearing' | 'formatting' | 'geometry' | 'simplify';
}>();
</script>

<template>
  <p class="demo-more">
    <a :href="withBase(`/demo/${to}`)">Try it in the demo →</a>
  </p>
</template>
