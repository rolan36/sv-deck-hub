<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDecksStore } from '../stores/decks'
import { CLASSES } from '../data/classes'
import { ALL_CARDS, getCardListImageUrl } from '../data/cards'
import CardItem from '../components/CardItem.vue'
import ManaCurve from '../components/ManaCurve.vue'
import LikeButton from '../components/LikeButton.vue'
import CommentSection from '../components/CommentSection.vue'

const emit = defineEmits(['toast'])
const route = useRoute()
const decks = useDecksStore()

const deck = computed(() => decks.getDeck(route.params.id))
const classInfo = computed(() => deck.value ? CLASSES.find(c => c.name === deck.value.class) : null)

const cardTypeDistribution = computed(() => {
  if (!deck.value) return {}
  const types = {}
  deck.value.cards.forEach(c => {
    const card = ALL_CARDS.find(a => a.id === c.id)
    if (card) {
      const typeName = card.type_name || '未知'
      types[typeName] = (types[typeName] || 0) + c.count
    }
  })
  return types
})

const totalCards = computed(() => {
  return Object.values(cardTypeDistribution.value).reduce((s, v) => s + v, 0)
})

function copyCode() {
  if (!deck.value) return
  navigator.clipboard.writeText(deck.value.code)
  emit('toast', `卡组代码 ${deck.value.code} 已复制`)
}
</script>

<template>
  <main v-if="deck" class="container">
    <!-- Breadcrumb -->
    <nav class="breadcrumb" style="padding: 16px 0;">
      <router-link to="/">卡组广场</router-link>
      <span class="sep">/</span>
      <span class="current">{{ deck.title }}</span>
    </nav>

    <!-- Header -->
    <section class="deck-hero">
      <div class="deck-header-top">
        <div>
          <div class="deck-tags">
            <span class="tag tag-class" :style="{ background: classInfo?.color }">{{ deck.class }} ({{ classInfo?.en }})</span>
            <span class="tag tag-tier">Tier {{ deck.tier.replace('T', '') }}</span>
            <span class="tag tag-format" :class="{ 'is-rotation': deck.format === '指定' }">{{ deck.format || '无限' }}环境</span>
          </div>
          <h1>{{ deck.title }}</h1>
          <div class="author-info">
            由 <strong>@{{ deck.author.name }}</strong> 发布 · 累计使用 {{ (deck.matches / 1000).toFixed(1) }}k 次
          </div>
        </div>
        <div class="winrate">
          <div class="winrate-val">{{ deck.winRate }}%</div>
          <div class="winrate-label">胜率 (Win Rate)</div>
        </div>
      </div>
      <div class="actions">
        <LikeButton :deck-id="deck.id" :count="deck.likes" type="like" />
        <LikeButton :deck-id="deck.id" type="save" />
        <button class="btn btn-secondary" @click="copyCode">复制卡组代码</button>
      </div>
    </section>

    <!-- Content -->
    <div class="main-grid">
      <div class="content-left">
        <section>
          <h2 class="section-title">卡组构筑 (Deck List)</h2>
          <div class="card-grid">
            <CardItem v-for="card in deck.cards" :key="card.id" :card="card" />
          </div>
        </section>

        <!-- Mulligan -->
        <section v-if="deck.mulligan?.length" class="strategy-section">
          <h2 class="section-title">起手留牌 (Mulligan)</h2>
          <div class="mulligan-grid">
            <div v-for="m in deck.mulligan" :key="m.name" class="mulligan-card">
              <div class="mulligan-img">
                <span class="mulligan-tag" :class="m.tagType">{{ m.tag }} ({{ m.tagType === 'keep' ? 'Always' : 'Combo' }})</span>
              </div>
              <div class="mulligan-info">{{ m.name }}</div>
            </div>
          </div>
        </section>

        <!-- Matchups -->
        <section v-if="deck.matchups?.length" class="strategy-section">
          <h2 class="section-title">对局策略 (Matchups)</h2>
          <div v-for="m in deck.matchups" :key="m.opponent" class="matchup-card">
            <div class="matchup-header">Vs {{ m.opponent }}</div>
            <div class="matchup-body">
              <p>{{ m.strategy }}</p>
            </div>
          </div>
        </section>

        <!-- Comments -->
        <CommentSection :deck-id="deck.id" @toast="emit('toast', $event)" />
      </div>

      <!-- Sidebar -->
      <div class="content-right">
        <div class="stats-card">
          <h3>数据分析 (Analytics)</h3>
          <div class="stat-row"><span class="stat-label">平均费用</span><span class="stat-val mono">{{ deck.avgCost }}</span></div>
          <div class="stat-row"><span class="stat-label">使用场次</span><span class="stat-val mono">{{ deck.matches.toLocaleString() }}</span></div>

          <h4 class="sub-title">费用曲线</h4>
          <ManaCurve :curve="deck.curve" :color="classInfo?.color" />

          <h4 class="sub-title">构筑分布</h4>
          <div v-for="(count, type) in cardTypeDistribution" :key="type" class="dist-row">
            <div class="dist-header"><span>{{ type }}</span><span>{{ count }}</span></div>
            <div class="dist-bar"><div class="dist-fill" :style="{ width: `${(count/totalCards)*100}%` }"></div></div>
          </div>
        </div>
      </div>
    </div>
  </main>
  <main v-else class="container" style="padding: 120px 0; text-align: center;">
    <h2>卡组未找到</h2>
    <router-link to="/" class="btn btn-secondary" style="margin-top: 16px;">返回广场</router-link>
  </main>
</template>

<style scoped>
.breadcrumb { font-size: 13px; color: var(--muted); display: flex; align-items: center; gap: 8px; }
.breadcrumb a { color: var(--muted); transition: var(--transition); }
.breadcrumb a:hover { color: var(--fg); }
.sep { opacity: 0.4; }
.current { color: var(--fg); font-weight: 500; }

.deck-hero { padding: 32px 0 40px; border-bottom: 1px solid var(--border); margin-bottom: 40px; }
.deck-header-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
.deck-tags { display: flex; gap: 8px; margin-bottom: 12px; }
.tag { padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: 600; background: var(--border); }
.tag-tier { background: oklch(65% 0.15 40); color: white; }
.tag-format { background: oklch(60% 0.15 25); color: white; }
.tag-format.is-rotation { background: oklch(60% 0.15 240); }
h1 { font-size: 28px; margin-bottom: 8px; }
.author-info { font-size: 14px; color: var(--muted); }
.winrate { text-align: right; }
.winrate-val { font-size: 28px; font-weight: 700; font-family: var(--font-mono); }
.winrate-label { font-size: 12px; color: var(--muted); text-transform: uppercase; }

.actions { display: flex; gap: 12px; }

.main-grid { display: grid; grid-template-columns: 1fr 320px; gap: 48px; margin-bottom: 80px; }
.section-title { font-size: 18px; font-weight: 600; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
.section-title::after { content: ''; flex: 1; height: 1px; background: var(--border); }

.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }

.strategy-section { margin-top: 48px; }
.mulligan-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
.mulligan-card { border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.mulligan-img { height: 70px; background: linear-gradient(45deg, var(--border), var(--bg)); position: relative; }
.mulligan-tag { position: absolute; bottom: 8px; left: 8px; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; color: white; }
.mulligan-tag.keep { background: #44cc44; }
.mulligan-tag.cond { background: #eebb00; }
.mulligan-info { padding: 10px; font-size: 12px; font-weight: 500; text-align: center; }

.matchup-card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 20px; margin-bottom: 12px; }
.matchup-header { font-weight: 600; font-size: 14px; margin-bottom: 8px; }
.matchup-body { font-size: 14px; color: var(--muted); line-height: 1.7; }

/* Sidebar */
.stats-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 24px; position: sticky; top: 88px; }
.stats-card h3 { font-size: 14px; margin-bottom: 20px; }
.stat-row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; }
.stat-label { color: var(--muted); }
.stat-val { font-weight: 600; }
.sub-title { font-size: 12px; color: var(--muted); text-transform: uppercase; margin: 20px 0 12px; letter-spacing: 0.05em; font-weight: 700; }
.dist-row { margin-bottom: 10px; }
.dist-header { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px; }
.dist-bar { height: 4px; background: var(--border); border-radius: 2px; }
.dist-fill { height: 100%; background: var(--fg); border-radius: 2px; transition: var(--transition); }

@media (max-width: 900px) {
  .main-grid { grid-template-columns: 1fr; }
  .stats-card { position: static; }
  .deck-header-top { flex-direction: column; gap: 16px; }
  .winrate { text-align: left; }
}
</style>
