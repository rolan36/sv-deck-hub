<script setup>
import { computed } from 'vue'
import { CLASSES } from '../data/classes'

const props = defineProps({
  deck: { type: Object, required: true },
})

const classInfo = computed(() => CLASSES.find(c => c.name === props.deck.class))

const emit = defineEmits(['copy'])

function copyCode() {
  navigator.clipboard.writeText(props.deck.code)
  emit('copy', props.deck.code)
}
</script>

<template>
  <div class="deck-card">
    <div class="deck-top">
      <h3>{{ deck.title }}</h3>
      <span class="tier-badge">{{ deck.tier }}</span>
    </div>
    <div class="deck-meta">
      <span class="class-dot" :style="{ background: classInfo?.color }"></span>
      {{ deck.class }} · @{{ deck.author.name }}
    </div>
    <div class="deck-stats">
      胜率: {{ deck.winRate }}% · 使用场次: {{ deck.matches.toLocaleString() }}
    </div>
    <div class="deck-bottom">
      <button class="btn btn-secondary btn-sm" @click="copyCode">代码: {{ deck.code }}</button>
      <router-link :to="`/deck/${deck.id}`" class="btn btn-primary btn-sm">查看</router-link>
    </div>
  </div>
</template>

<style scoped>
.deck-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  padding: 24px; display: flex; flex-direction: column; gap: 16px; transition: var(--transition);
}
.deck-card:hover { border-color: var(--muted); transform: translateY(-2px); box-shadow: 0 12px 24px -12px rgba(0,0,0,0.08); }
.deck-top { display: flex; justify-content: space-between; align-items: flex-start; }
.deck-top h3 { font-size: 15px; font-weight: 600; line-height: 1.4; }
.tier-badge { font-size: 10px; font-weight: 700; color: var(--muted); flex-shrink: 0; margin-left: 12px; }
.deck-meta { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
.class-dot { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }
.deck-stats { font-size: 13px; color: var(--muted); }
.deck-bottom {
  display: flex; justify-content: space-between;
  border-top: 1px solid var(--border); padding-top: 16px;
}
.btn-sm { padding: 6px 12px; font-size: 12px; }
</style>
