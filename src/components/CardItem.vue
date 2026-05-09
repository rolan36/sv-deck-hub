<script setup>
import { computed } from 'vue'
import { ALL_CARDS, getCardListImageUrl } from '../data/cards'
import { CLASSES } from '../data/classes'

const CDN = 'https://shadowverse-wb.com/uploads/card_image/chs/card'

const props = defineProps({
  card: { type: Object, required: true },  // { id, count }
})

const cardInfo = computed(() => ALL_CARDS.find(c => c.id === props.card.id))
const classInfo = computed(() => {
  if (!cardInfo.value) return null
  return CLASSES.find(c => c.id === cardInfo.value.class)
})

function onImgError(e) {
  const img = e.target
  const hash = img.dataset.hash
  if (hash && !img.src.includes(CDN)) {
    img.src = `${CDN}/${hash}.png`
  }
}
</script>

<template>
  <div v-if="cardInfo" class="card-item">
    <div class="card-left">
      <div class="card-cost">{{ cardInfo.cost }}</div>
      <img v-if="cardInfo.card_image_hash" class="card-thumb" :src="getCardListImageUrl(cardInfo.card_image_hash)" :data-hash="cardInfo.card_image_hash" :alt="cardInfo.name" loading="lazy" referrerpolicy="no-referrer" @error="onImgError" />
      <div class="card-text">
        <span class="card-name">{{ cardInfo.name }}</span>
        <span class="card-type">{{ cardInfo.type_name }}</span>
      </div>
    </div>
    <div class="card-count" :style="{ color: classInfo?.color || 'var(--fg)' }">×{{ card.count }}</div>
  </div>
</template>

<style scoped>
.card-item {
  background: var(--surface); border: 1px solid var(--border); border-radius: 6px;
  padding: 8px 12px; display: flex; align-items: center; justify-content: space-between;
  transition: var(--transition); cursor: default;
}
.card-item:hover { border-color: var(--muted); background: var(--bg); }
.card-left { display: flex; align-items: center; gap: 10px; overflow: hidden; }
.card-cost {
  width: 20px; height: 20px; border-radius: 50%; background: var(--fg); color: var(--surface);
  font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono); flex-shrink: 0;
}
.card-thumb { width: 28px; height: 36px; object-fit: cover; border-radius: 3px; flex-shrink: 0; background: var(--border); }
.card-text { display: flex; flex-direction: column; min-width: 0; }
.card-name { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card-type { font-size: 10px; color: var(--muted); }
.card-count { font-family: var(--font-mono); font-weight: 700; font-size: 14px; flex-shrink: 0; }
</style>
