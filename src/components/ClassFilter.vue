<script setup>
import { CLASSES } from '../data/classes'

const props = defineProps({
  modelValue: { type: String, default: '全部' },
})

const emit = defineEmits(['update:modelValue'])

const allFilters = ['全部', ...CLASSES.map(c => c.name)]

function getClassColor(name) {
  const cls = CLASSES.find(c => c.name === name)
  return cls ? cls.color : 'transparent'
}
</script>

<template>
  <div class="class-filters">
    <div
      v-for="f in allFilters"
      :key="f"
      class="filter-pill"
      :class="{ active: modelValue === f }"
      @click="emit('update:modelValue', f)"
    >
      <span v-if="f !== '全部'" class="class-dot" :style="{ background: getClassColor(f) }"></span>
      {{ f }}
    </div>
  </div>
</template>

<style scoped>
.class-filters { display: flex; gap: 6px; flex-wrap: wrap; }
.filter-pill {
  display: flex; align-items: center; gap: 6px; padding: 6px 12px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 6px;
  font-size: 13px; color: var(--muted); cursor: pointer; transition: var(--transition); font-weight: 500;
}
.filter-pill:hover { border-color: var(--muted); }
.filter-pill.active { background: var(--fg); color: var(--surface); border-color: var(--fg); }
.class-dot { width: 8px; height: 8px; border-radius: 2px; }
</style>
