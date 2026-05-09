<script setup>
const props = defineProps({
  curve: { type: Array, default: () => [] },
  color: { type: String, default: 'var(--fg)' },
  height: { type: String, default: '60px' },
  barClass: { type: String, default: '' },
})

function barHeight(val) {
  if (!props.curve.length) return '2px'
  const max = Math.max(...props.curve, 1)
  return `${Math.max((val / max) * 100, 3)}%`
}
</script>

<template>
  <div class="mana-curve" :style="{ height }">
    <div
      v-for="(val, i) in curve"
      :key="i"
      class="curve-bar"
      :class="barClass"
      :style="{ height: barHeight(val), background: val > 0 ? color : undefined }"
    ></div>
  </div>
  <div class="curve-labels">
    <span v-for="i in curve.length" :key="i">{{ i }}</span>
  </div>
</template>

<style scoped>
.mana-curve { display: flex; align-items: flex-end; gap: 4px; }
.curve-bar {
  flex: 1; background: var(--border); border-radius: 2px 2px 0 0;
  min-height: 2px; transition: var(--transition);
}
.curve-bar:hover { opacity: 0.8; }
.curve-labels { display: flex; justify-content: space-between; font-size: 10px; color: var(--muted); font-family: var(--font-mono); margin-top: 4px; }
</style>
