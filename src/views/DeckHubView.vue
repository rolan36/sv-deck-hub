<script setup>
import { ref, computed } from 'vue'
import { useDecksStore } from '../stores/decks'
import ClassFilter from '../components/ClassFilter.vue'
import DeckCard from '../components/DeckCard.vue'

const emit = defineEmits(['toast'])
const decks = useDecksStore()
const search = ref('')
const activeClass = ref('全部')
const activeFormat = ref('全部')

const filteredDecks = computed(() => {
  return decks.decks.filter(d => {
    const matchClass = activeClass.value === '全部' || d.class === activeClass.value
    const matchFormat = activeFormat.value === '全部' || (d.format || '无限') === activeFormat.value
    const matchSearch = d.title.toLowerCase().includes(search.value.toLowerCase()) ||
                        d.author.name.toLowerCase().includes(search.value.toLowerCase())
    return matchClass && matchFormat && matchSearch
  })
})

function handleCopy(code) {
  emit('toast', `代码 ${code} 已复制`)
}
</script>

<template>
  <main class="container">
    <header class="page-header">
      <h1>发现最前沿构筑</h1>
      <p class="subtitle">竞技、创意、以及属于你的构筑灵感。</p>
    </header>

    <section class="filter-bar">
      <div class="filter-left">
        <div class="search-container">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" v-model="search" placeholder="按卡组名、作者或关键词搜索..." class="search-input">
        </div>
        <ClassFilter v-model="activeClass" />
      </div>
      <div class="format-filter">
        <button class="fmt-btn" :class="{ active: activeFormat === '全部' }" @click="activeFormat = '全部'">全部</button>
        <button class="fmt-btn" :class="{ active: activeFormat === '指定' }" @click="activeFormat = '指定'">指定</button>
        <button class="fmt-btn" :class="{ active: activeFormat === '无限' }" @click="activeFormat = '无限'">无限</button>
      </div>
    </section>

    <div class="deck-grid">
      <DeckCard v-for="deck in filteredDecks" :key="deck.id" :deck="deck" @copy="handleCopy" />
    </div>

    <div v-if="filteredDecks.length === 0" class="empty-state">
      <p>没有找到匹配的卡组</p>
    </div>
  </main>
</template>

<style scoped>
.page-header { padding: 64px 0 32px; border-bottom: 1px solid var(--border); margin-bottom: 40px; }
.page-header h1 { font-size: 40px; margin-bottom: 8px; letter-spacing: -0.02em; }
.subtitle { color: var(--muted); font-size: 16px; }

.filter-bar { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; gap: 24px; }
.filter-left { display: flex; gap: 16px; align-items: flex-start; }
.search-container { position: relative; max-width: 360px; }

.format-filter { display: flex; gap: 0; }
.fmt-btn {
  padding: 8px 14px; font-size: 12px; font-weight: 600; border: 1px solid var(--border);
  background: var(--surface); color: var(--fg); cursor: pointer; transition: var(--transition);
}
.fmt-btn:first-child { border-radius: 6px 0 0 6px; }
.fmt-btn:last-child { border-radius: 0 6px 6px 0; }
.fmt-btn:not(:first-child) { border-left: none; }
.fmt-btn.active { background: var(--fg); color: var(--surface); border-color: var(--fg); }
.search-input {
  width: 100%; padding: 10px 16px 10px 40px; border-radius: var(--radius);
  border: 1px solid var(--border); background: var(--surface); font-size: 14px;
  font-family: var(--font-body);
}
.search-input:focus { outline: none; border-color: var(--fg); box-shadow: 0 0 0 3px rgba(0,0,0,0.03); }
.search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--muted); }

.deck-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px; padding-bottom: 120px; }
.empty-state { padding: 80px 0; text-align: center; color: var(--muted); }

@media (max-width: 768px) {
  .filter-bar { flex-direction: column; }
  .filter-left { flex-direction: column; }
  .search-container { max-width: 100%; }
  .deck-grid { grid-template-columns: 1fr; }
}
</style>
