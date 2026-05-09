<script setup>
import { computed } from 'vue'
import { useDecksStore } from '../stores/decks'

const props = defineProps({
  deckId: { type: Number, required: true },
  count: { type: Number, default: 0 },
  type: { type: String, default: 'like' }, // 'like' | 'save'
})

const decks = useDecksStore()
const isActive = computed(() =>
  props.type === 'like' ? decks.likedDecks.has(props.deckId) : decks.savedDecks.has(props.deckId)
)

function toggle() {
  if (props.type === 'like') decks.toggleLike(props.deckId)
  else decks.toggleSave(props.deckId)
}
</script>

<template>
  <button class="action-btn" :class="{ active: isActive }" @click="toggle">
    <svg v-if="type === 'like'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
    <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
    <span v-if="type === 'like'" class="count">{{ count }}</span>
    <span v-else class="label">{{ isActive ? '已收藏' : '收藏' }}</span>
  </button>
</template>

<style scoped>
.action-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 16px; border-radius: var(--radius); font-size: 13px; font-weight: 600;
  cursor: pointer; transition: var(--transition); border: 1px solid var(--border);
  color: var(--fg); background: var(--surface); font-family: var(--font-body);
}
.action-btn:hover { border-color: var(--muted); }
.action-btn.active { color: #ff4466; border-color: #ff4466; }
.action-btn.active svg { fill: #ff4466; }
.count, .label { font-family: var(--font-mono); font-size: 13px; }
</style>
