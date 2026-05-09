<script setup>
import { computed } from 'vue'
import { useMetaStore } from '../stores/meta'
import { useDecksStore } from '../stores/decks'
import { CLASSES } from '../data/classes'

const metaStore = useMetaStore()
const decksStore = useDecksStore()
const meta = computed(() => metaStore.meta)

function getClassColor(name) {
  return CLASSES.find(c => c.name === name)?.color || 'var(--muted)'
}

function tierColor(tier) {
  const colors = { S: '#ff4466', A: '#ff9900', B: '#44cc44', C: 'var(--muted)' }
  return colors[tier] || 'var(--muted)'
}

const topDecks = computed(() => {
  return [...decksStore.decks].sort((a, b) => b.winRate - a.winRate).slice(0, 5)
})
</script>

<template>
  <main class="container">
    <header class="page-header">
      <h1>环境排行</h1>
      <p class="subtitle">当前无限环境 Meta 分析与职业排行</p>
    </header>

    <!-- Class Tier List -->
    <section class="tier-section">
      <h2 class="section-title">职业强度排行</h2>
      <div class="tier-list">
        <div v-for="(cls, i) in meta.classUsage" :key="cls.class" class="tier-item">
          <div class="tier-rank" :style="{ color: tierColor(cls.tier) }">#{{ i + 1 }}</div>
          <div class="tier-info">
            <div class="tier-header">
              <span class="class-dot" :style="{ background: getClassColor(cls.class) }"></span>
              <span class="tier-name">{{ cls.class }}</span>
              <span class="tier-badge" :style="{ background: tierColor(cls.tier), color: 'white' }">Tier {{ cls.tier }}</span>
            </div>
            <div class="tier-bars">
              <div class="tier-bar-group">
                <span class="bar-label">使用率 {{ cls.usage }}%</span>
                <div class="bar-track"><div class="bar-fill" :style="{ width: `${cls.usage}%`, background: getClassColor(cls.class) }"></div></div>
              </div>
              <div class="tier-bar-group">
                <span class="bar-label">胜率 {{ cls.winRate }}%</span>
                <div class="bar-track"><div class="bar-fill" :style="{ width: `${cls.winRate}%`, background: tierColor(cls.tier) }"></div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Hot Decks Trend -->
    <section class="trend-section">
      <h2 class="section-title">热门趋势</h2>
      <div class="trend-grid">
        <div v-for="deck in meta.hotDecks" :key="deck.title" class="trend-card">
          <span class="class-dot" :style="{ background: getClassColor(deck.class) }"></span>
          <div class="trend-info">
            <span class="trend-name">{{ deck.title }}</span>
            <span class="trend-class">{{ deck.class }}</span>
          </div>
          <span class="trend-growth" :class="{ positive: deck.growth.startsWith('+'), negative: deck.growth.startsWith('-') }">{{ deck.growth }}</span>
        </div>
      </div>
    </section>

    <!-- Top Decks -->
    <section class="top-section">
      <h2 class="section-title">胜率排行</h2>
      <div class="top-grid">
        <router-link v-for="(deck, i) in topDecks" :key="deck.id" :to="`/deck/${deck.id}`" class="top-card">
          <div class="top-rank" :class="{ gold: i === 0, silver: i === 1, bronze: i === 2 }">{{ i + 1 }}</div>
          <div class="top-info">
            <h3>{{ deck.title }}</h3>
            <div class="top-meta">
              <span class="class-dot" :style="{ background: getClassColor(deck.class) }"></span>
              {{ deck.class }} · @{{ deck.author.name }}
            </div>
          </div>
          <div class="top-winrate">
            <span class="winrate-val mono">{{ deck.winRate }}%</span>
            <span class="winrate-label">胜率</span>
          </div>
        </router-link>
      </div>
    </section>
  </main>
</template>

<style scoped>
.page-header { padding: 64px 0 32px; border-bottom: 1px solid var(--border); margin-bottom: 48px; }
.page-header h1 { font-size: 36px; margin-bottom: 8px; }
.subtitle { color: var(--muted); font-size: 16px; }

.section-title { font-size: 20px; font-weight: 600; margin-bottom: 24px; }

/* Tier List */
.tier-section { margin-bottom: 64px; }
.tier-list { display: flex; flex-direction: column; gap: 16px; }
.tier-item {
  display: flex; gap: 20px; padding: 20px 24px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  transition: var(--transition); align-items: center;
}
.tier-item:hover { border-color: var(--muted); }
.tier-rank { font-size: 24px; font-weight: 800; font-family: var(--font-mono); width: 48px; text-align: center; flex-shrink: 0; }
.tier-info { flex: 1; }
.tier-header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.tier-name { font-size: 16px; font-weight: 700; }
.tier-badge { padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; }
.class-dot { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }
.tier-bars { display: flex; flex-direction: column; gap: 8px; }
.tier-bar-group { display: flex; align-items: center; gap: 12px; }
.bar-label { font-size: 12px; color: var(--muted); width: 110px; font-family: var(--font-mono); }
.bar-track { flex: 1; height: 6px; background: var(--border); border-radius: 3px; max-width: 300px; }
.bar-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }

/* Trend */
.trend-section { margin-bottom: 64px; }
.trend-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.trend-card {
  display: flex; align-items: center; gap: 12px; padding: 16px 20px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px;
  transition: var(--transition);
}
.trend-card:hover { border-color: var(--muted); }
.trend-info { flex: 1; }
.trend-name { font-size: 14px; font-weight: 600; display: block; }
.trend-class { font-size: 12px; color: var(--muted); }
.trend-growth { font-size: 14px; font-weight: 700; font-family: var(--font-mono); }
.trend-growth.positive { color: #44cc44; }
.trend-growth.negative { color: #ff4466; }

/* Top Decks */
.top-section { margin-bottom: 80px; }
.top-grid { display: flex; flex-direction: column; gap: 8px; }
.top-card {
  display: flex; align-items: center; gap: 20px; padding: 20px 24px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
  transition: var(--transition);
}
.top-card:hover { border-color: var(--muted); transform: translateX(4px); }
.top-rank {
  width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 800; font-family: var(--font-mono); background: var(--border); color: var(--fg); flex-shrink: 0;
}
.top-rank.gold { background: #ffd700; color: #333; }
.top-rank.silver { background: #c0c0c0; color: #333; }
.top-rank.bronze { background: #cd7f32; color: white; }
.top-info { flex: 1; }
.top-info h3 { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
.top-meta { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); }
.top-winrate { text-align: right; }
.winrate-val { font-size: 20px; font-weight: 700; display: block; }
.winrate-label { font-size: 11px; color: var(--muted); }

@media (max-width: 768px) {
  .tier-item { flex-direction: column; align-items: flex-start; }
  .tier-rank { width: auto; text-align: left; }
  .bar-track { max-width: 100%; }
}
</style>
