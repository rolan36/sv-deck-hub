<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useDecksStore } from '../stores/decks'
import { CLASSES } from '../data/classes'
import { ALL_CARDS, getCardListImageUrl } from '../data/cards'

const CDN = 'https://shadowverse-wb.com/uploads/card_image/chs/card'

const emit = defineEmits(['toast'])
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const decks = useDecksStore()

const currentClass = ref(CLASSES[4])
const isLocked = ref(false)
const myDeck = ref([])
const search = ref('')
const activeCosts = ref(new Set())
const deckName = ref('我的竞技构筑')
const showClassDropdown = ref(false)
const battleFormat = ref('无限')  // '指定' | '无限'

const FORMATS = [
  { key: '指定', label: '指定 (Rotation)', color: '#44aaff' },
  { key: '无限', label: '无限 (Unlimited)', color: '#ff6644' },
]

const classColor = computed(() => currentClass.value.color)

const filteredCards = computed(() => {
  return ALL_CARDS.filter(card => {
    const matchClass = card.class === currentClass.value.id || card.class === 0
    const matchFormat = battleFormat.value === '无限' || card.is_include_rotation
    const matchSearch = card.name.toLowerCase().includes(search.value.toLowerCase()) ||
                        (card.name_ruby || '').toLowerCase().includes(search.value.toLowerCase())
    const matchCost = activeCosts.value.size === 0 ||
      (activeCosts.value.has(7) ? card.cost >= 7 : activeCosts.value.has(card.cost))
    return matchClass && matchFormat && matchSearch && matchCost && !card.is_token
  })
})

const deckCount = computed(() => myDeck.value.length)

const manaCurve = computed(() => {
  const curve = new Array(8).fill(0)
  myDeck.value.forEach(c => curve[Math.min(c.cost, 7)]++)
  return curve
})

const groupedDeck = computed(() => {
  const groups = {}
  myDeck.value.forEach(c => {
    if (!groups[c.id]) groups[c.id] = { ...c, count: 0 }
    groups[c.id].count++
  })
  return Object.values(groups).sort((a, b) => a.cost - b.cost)
})

function init() {
  const params = new URLSearchParams(route.query)
  const targetClass = params.get('class')
  isLocked.value = params.get('locked') === 'true'
  if (targetClass) {
    const found = CLASSES.find(c => c.name === targetClass)
    if (found) currentClass.value = found
  }
}

function selectClass(cls) {
  if (isLocked.value) return
  currentClass.value = cls
  showClassDropdown.value = false
  myDeck.value = []
}

function toggleCost(cost) {
  if (activeCosts.value.has(cost)) activeCosts.value.delete(cost)
  else activeCosts.value.add(cost)
}

function addToDeck(card) {
  if (myDeck.value.length >= 40) { emit('toast', '卡组已满'); return }
  const maxCount = card.deck_enabled_num || 3
  const count = myDeck.value.filter(d => d.id === card.id).length
  if (count >= maxCount) return
  myDeck.value.push({ ...card })
}

function removeFromDeck(id) {
  const idx = myDeck.value.findIndex(d => d.id === id)
  if (idx > -1) myDeck.value.splice(idx, 1)
}

function getCardCount(id) {
  return myDeck.value.filter(d => d.id === id).length
}

function saveDeck() {
  if (!auth.isLoggedIn) {
    emit('toast', '请先登录后再保存')
    return
  }

  const result = decks.saveDeck({
    name: deckName.value || '未命名卡组',
    class: currentClass.value.name,
    format: battleFormat.value,
    cards: myDeck.value,
    userName: auth.user.name,
  })

  if (result.ok) {
    emit('toast', `卡组「${deckName.value}」已保存并发布！`)
    router.push(`/deck/${result.deckId}`)
  } else {
    emit('toast', result.error)
  }
}

function exportCode() {
  // Generate a simple code from card IDs
  const cardIds = myDeck.value.map(c => c.id).join(',')
  navigator.clipboard.writeText(cardIds)
  emit('toast', `卡组数据已复制 (${myDeck.value.length}张)`)
}

onMounted(init)

function onImgError(e) {
  const img = e.target
  const hash = img.dataset.hash
  if (hash && !img.src.includes(CDN)) {
    img.src = `${CDN}/${hash}.png`
  }
}
</script>

<template>
  <div class="builder-layout">
    <!-- Top Bar -->
    <div class="top-bar">
      <div class="builder-title">
        <a href="#" @click.prevent="router.push('/')" class="back-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          返回
        </a>
        <input type="text" v-model="deckName" placeholder="卡组命名..." class="deck-name-input">
      </div>

      <div class="top-bar-right">
        <div class="format-toggle">
          <button v-for="fmt in FORMATS" :key="fmt.key" class="format-btn" :class="{ active: battleFormat === fmt.key }" :style="battleFormat === fmt.key ? { background: fmt.color, borderColor: fmt.color } : {}" @click="battleFormat = fmt.key">
            {{ fmt.label }}
          </button>
        </div>
        <div class="class-selector">
          <div class="class-active-btn" :class="{ 'is-locked': isLocked }" @click="!isLocked && (showClassDropdown = !showClassDropdown)">
            <svg v-if="isLocked" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="margin-right: 4px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span class="class-dot" :style="{ background: classColor }"></span>
            <span>{{ currentClass.name }} ({{ currentClass.en }})</span>
            <svg v-if="!isLocked" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>
          </div>
          <div v-if="showClassDropdown" class="class-dropdown">
            <div v-for="cls in CLASSES" :key="cls.name" class="class-option" @click="selectClass(cls)">
              <span class="class-dot" :style="{ background: cls.color }"></span>
              {{ cls.name }} ({{ cls.en }})
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Workspace -->
    <div class="workspace">
      <!-- Card Pool -->
      <section class="card-pool">
        <div class="filter-section">
          <div class="search-box">
            <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" v-model="search" placeholder="搜索卡牌...">
          </div>
          <div class="cost-filters">
            <div v-for="c in [0,1,2,3,4,5,6,7]" :key="c" class="cost-btn" :class="{ active: activeCosts.has(c) }" @click="toggleCost(c)">
              {{ c === 7 ? '7+' : c }}
            </div>
          </div>
        </div>

        <div class="grid-container">
          <div class="card-grid">
            <div v-for="card in filteredCards" :key="card.id" class="pool-card" :class="{ selected: getCardCount(card.id) > 0 }" @click="addToDeck(card)">
              <div class="card-image-stub">
                <img v-if="card.card_image_hash" :src="getCardListImageUrl(card.card_image_hash)" :data-hash="card.card_image_hash" :alt="card.name" loading="lazy" referrerpolicy="no-referrer" @error="onImgError" />
                <div v-if="getCardCount(card.id) > 0" class="card-badge">{{ getCardCount(card.id) }}</div>
              </div>
              <div class="card-info">
                <span class="card-name">{{ card.name }}</span>
                <div class="card-meta"><span>{{ card.type_name }}</span><span class="mono">{{ card.cost }} PP</span></div>
              </div>
            </div>
            <div v-if="filteredCards.length === 0" class="empty-pool">无匹配卡片</div>
          </div>
        </div>
      </section>

      <!-- Deck Sidebar -->
      <aside class="deck-sidebar">
        <div class="deck-status-header">
          <div class="deck-count">
            <div><span class="deck-count-num mono">{{ deckCount }}</span><span class="mono total">/ 40</span></div>
            <div class="progress-label">卡组进度</div>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" :style="{ width: `${(deckCount / 40) * 100}%`, background: deckCount === 40 ? '#44cc44' : classColor }"></div>
          </div>
          <div class="mana-preview">
            <div v-for="(val, i) in manaCurve" :key="i" class="mana-p-bar" :style="{ height: `${Math.max((val/15)*100, 5)}%`, background: val > 0 ? classColor : undefined }"></div>
          </div>
          <div class="mana-labels">
            <span v-for="i in 8" :key="i">{{ i }}</span>
          </div>
        </div>

        <div class="active-list">
          <div v-if="myDeck.length === 0" class="empty-deck">点击卡牌开始构筑</div>
          <div v-for="c in groupedDeck" :key="c.id" class="active-item" @click="removeFromDeck(c.id)">
            <div class="item-left"><div class="item-cost">{{ c.cost }}</div><span class="item-name">{{ c.name }}</span></div>
            <span class="item-count mono" :style="{ color: classColor }">×{{ c.count }}</span>
          </div>
        </div>

        <div class="bottom-actions">
          <button class="btn btn-secondary" @click="exportCode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            代码
          </button>
          <button class="btn btn-primary" @click="saveDeck">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
            保存
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.builder-layout { display: flex; flex-direction: column; height: calc(100vh - 64px); overflow: hidden; }

/* Top Bar */
.top-bar {
  height: 56px; background: var(--surface); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; padding: 0 24px; flex-shrink: 0;
}
.builder-title { display: flex; align-items: center; gap: 16px; }
.back-btn { color: var(--muted); font-size: 13px; display: flex; align-items: center; gap: 6px; font-weight: 500; }
.deck-name-input {
  background: transparent; border: 1px solid transparent; font-size: 16px; font-weight: 600;
  padding: 4px 8px; border-radius: 4px; font-family: var(--font-display); width: 200px;
  color: var(--fg);
}
.deck-name-input:focus { border-color: var(--border); outline: none; background: var(--bg); }

/* Class Selector */
.top-bar-right { display: flex; align-items: center; gap: 12px; }
.format-toggle { display: flex; gap: 0; }
.format-btn {
  padding: 6px 12px; font-size: 12px; font-weight: 600; border: 1px solid var(--border);
  background: var(--surface); color: var(--fg); cursor: pointer; transition: var(--transition);
}
.format-btn:first-child { border-radius: 6px 0 0 6px; }
.format-btn:last-child { border-radius: 0 6px 6px 0; border-left: none; }
.format-btn.active { color: white; }
.format-selector { position: relative; }
.class-active-btn {
  display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600;
  padding: 6px 12px; border: 1px solid var(--border); border-radius: 6px; cursor: pointer; transition: var(--transition);
}
.class-active-btn:hover:not(.is-locked) { background: var(--bg); }
.class-active-btn.is-locked { cursor: default; background: var(--bg); border-style: dashed; opacity: 0.8; }
.class-dropdown {
  position: absolute; top: 100%; right: 0; margin-top: 8px; width: 160px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1); padding: 6px; z-index: 1100;
}
.class-option {
  display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 4px;
  font-size: 13px; cursor: pointer; transition: var(--transition);
}
.class-option:hover { background: var(--bg); }
.class-dot { width: 8px; height: 8px; border-radius: 2px; }

/* Workspace */
.workspace { display: grid; grid-template-columns: 1fr 340px; flex: 1; overflow: hidden; }

/* Card Pool */
.card-pool { display: flex; flex-direction: column; overflow: hidden; border-right: 1px solid var(--border); }
.filter-section { padding: 16px 24px; border-bottom: 1px solid var(--border); display: flex; gap: 16px; align-items: center; }
.search-box { flex: 1; position: relative; }
.search-box input { width: 100%; padding: 8px 12px 8px 36px; border-radius: var(--radius); border: 1px solid var(--border); background: var(--bg); font-size: 13px; font-family: var(--font-body); }
.search-box input:focus { outline: none; border-color: var(--fg); }
.search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--muted); }
.cost-filters { display: flex; gap: 4px; }
.cost-btn {
  width: 30px; height: 30px; border-radius: 4px; border: 1px solid var(--border);
  display: flex; align-items: center; justify-content: center; font-size: 11px;
  font-family: var(--font-mono); font-weight: 600; cursor: pointer; transition: var(--transition);
  background: var(--surface); color: var(--fg);
}
.cost-btn.active { background: var(--fg); color: var(--surface); border-color: var(--fg); }

.grid-container { flex: 1; overflow-y: auto; padding: 24px; }
.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; }
.pool-card { cursor: pointer; transition: var(--transition); }
.pool-card:hover { transform: translateY(-4px); }
.card-image-stub {
  aspect-ratio: 3/4; background: linear-gradient(135deg, var(--border), var(--bg));
  border-radius: 8px; border: 1px solid var(--border); position: relative; overflow: hidden;
}
.card-image-stub img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pool-card.selected .card-image-stub { border-width: 2px; }
.card-badge {
  position: absolute; top: 6px; right: 6px;
  color: white; width: 22px; height: 22px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700;
  background: var(--class-color, var(--accent));
}
.card-info { margin-top: 6px; font-size: 11px; }
.card-name { font-weight: 600; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card-meta { display: flex; justify-content: space-between; opacity: 0.6; font-size: 10px; margin-top: 2px; }
.empty-pool {
  grid-column: 1/-1; padding: 60px; text-align: center; color: var(--muted);
  font-size: 13px; border: 1px dashed var(--border); border-radius: 8px;
}

/* Sidebar */
.deck-sidebar { display: flex; flex-direction: column; background: var(--surface); overflow: hidden; }
.deck-status-header { padding: 20px 24px; border-bottom: 1px solid var(--border); }
.deck-count { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; }
.deck-count-num { font-size: 28px; font-weight: 700; }
.total { color: var(--muted); font-size: 14px; }
.progress-label { font-size: 10px; color: var(--muted); text-transform: uppercase; font-weight: 700; }

.progress-bar-track { height: 4px; background: var(--border); border-radius: 2px; margin-bottom: 16px; }
.progress-bar-fill { height: 100%; border-radius: 2px; transition: width 0.3s ease; }

.mana-preview { height: 36px; display: flex; align-items: flex-end; gap: 3px; margin-bottom: 6px; }
.mana-p-bar { flex: 1; background: var(--border); border-radius: 1px; min-height: 2px; transition: var(--transition); }
.mana-labels { display: flex; justify-content: space-between; font-size: 9px; color: var(--muted); font-family: var(--font-mono); }

.active-list { flex: 1; overflow-y: auto; padding: 4px; }
.active-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; border-radius: 6px; transition: var(--transition); cursor: pointer;
}
.active-item:hover { background: var(--bg); }
.item-left { display: flex; align-items: center; }
.item-cost {
  width: 16px; height: 16px; border-radius: 50%; background: var(--fg); color: var(--surface);
  font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono); margin-right: 8px;
}
.item-name { font-size: 12px; font-weight: 500; }
.item-count { font-weight: 700; font-size: 13px; }
.empty-deck { padding: 40px 0; text-align: center; color: var(--muted); font-size: 12px; }

.bottom-actions { padding: 20px; border-top: 1px solid var(--border); display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

@media (max-width: 768px) {
  .workspace { grid-template-columns: 1fr; }
  .deck-sidebar { max-height: 40vh; }
  .builder-layout { height: auto; overflow: auto; }
}
</style>
