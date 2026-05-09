<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useDecksStore } from '../stores/decks'
import { CLASSES } from '../data/classes'

const emit = defineEmits(['toast'])
const auth = useAuthStore()
const decks = useDecksStore()
const activeTab = ref('builds')

const user = computed(() => auth.user)

const myDecks = computed(() => {
  if (!user.value) return []
  return decks.getUserDecks(user.value.name)
})

const savedDeckList = computed(() => {
  return decks.decks.filter(d => decks.savedDecks.has(d.id))
})

function getClassColor(name) {
  return CLASSES.find(c => c.name === name)?.color || 'var(--muted)'
}

// Edit profile
const editBio = ref('')
const isEditing = ref(false)

function startEdit() {
  editBio.value = user.value?.bio || ''
  isEditing.value = true
}

function saveBio() {
  auth.updateProfile({ bio: editBio.value })
  isEditing.value = false
  emit('toast', '个人简介已更新')
}

function handleDelete(deckId) {
  if (!confirm('确定删除这套卡组？')) return
  decks.deleteDeck(deckId)
  auth.refreshUser()
  emit('toast', '卡组已删除')
}
</script>

<template>
  <main v-if="auth.isLoggedIn" class="container">
    <div class="main-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="profile-avatar">{{ user.avatar }}</div>
        <h1 class="username">{{ user.name }}</h1>
        <p class="bio">{{ user.bio }}</p>

        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-value mono">{{ myDecks.length }}</span>
            <span class="stat-label">Decks Published</span>
          </div>
          <div class="stat-card">
            <span class="stat-value mono">{{ myDecks.reduce((s, d) => s + d.likes, 0) }}</span>
            <span class="stat-label">Total Likes</span>
          </div>
          <div class="stat-card">
            <span class="stat-value mono">{{ user.followers }}</span>
            <span class="stat-label">Followers</span>
          </div>
        </div>
      </aside>

      <!-- Content -->
      <section class="content-area">
        <div class="tabs">
          <div class="tab" :class="{ active: activeTab === 'builds' }" @click="activeTab = 'builds'">我的构筑</div>
          <div class="tab" :class="{ active: activeTab === 'saved' }" @click="activeTab = 'saved'">收藏夹</div>
          <div class="tab" :class="{ active: activeTab === 'settings' }" @click="activeTab = 'settings'">设置</div>
        </div>

        <!-- My Decks -->
        <div v-if="activeTab === 'builds'" class="deck-list">
          <div v-for="deck in myDecks" :key="deck.id" class="deck-item">
            <div class="deck-preview">
              <div class="deck-class-badge" :style="{ background: getClassColor(deck.class) }"></div>
            </div>
            <div class="deck-info">
              <span class="status-tag" :class="deck.isUserCreated ? 'status-published' : 'status-mock'">
                {{ deck.isUserCreated ? (deck.tier === 'NEW' ? '新发布' : '已发布') : '示例' }}
              </span>
              <h3>{{ deck.title }}</h3>
              <div class="deck-tags">
                <span>{{ deck.class }}</span>
                <span v-if="deck.likes > 0">{{ deck.likes }} 赞</span>
                <span v-if="deck.matches > 0">{{ deck.matches }} 场</span>
              </div>
            </div>
            <div class="deck-actions">
              <router-link :to="`/deck/${deck.id}`" class="btn btn-primary">查看</router-link>
              <button v-if="deck.isUserCreated" class="btn btn-danger" @click="handleDelete(deck.id)">删除</button>
            </div>
          </div>
          <div v-if="myDecks.length === 0" class="empty">
            <p>还没有发布过卡组</p>
            <router-link to="/builder" class="btn btn-primary" style="margin-top: 16px;">去构筑</router-link>
          </div>
        </div>

        <!-- Saved Decks -->
        <div v-if="activeTab === 'saved'" class="deck-list">
          <div v-for="deck in savedDeckList" :key="deck.id" class="deck-item">
            <div class="deck-preview">
              <div class="deck-class-badge" :style="{ background: getClassColor(deck.class) }"></div>
            </div>
            <div class="deck-info">
              <span class="status-tag status-saved">已收藏</span>
              <h3>{{ deck.title }}</h3>
              <div class="deck-tags">
                <span>@{{ deck.author.name }}</span>
                <span>{{ deck.class }}</span>
              </div>
            </div>
            <div class="deck-actions">
              <router-link :to="`/deck/${deck.id}`" class="btn btn-primary">查看</router-link>
            </div>
          </div>
          <div v-if="savedDeckList.length === 0" class="empty">还没有收藏过卡组</div>
        </div>

        <!-- Settings -->
        <div v-if="activeTab === 'settings'" class="settings-section">
          <div class="setting-group">
            <h3>个人信息</h3>
            <div class="setting-row">
              <label>用户名</label>
              <input type="text" :value="user.name" disabled>
            </div>
            <div class="setting-row">
              <label>个人简介</label>
              <div v-if="isEditing">
                <textarea v-model="editBio" rows="3" placeholder="介绍一下自己..."></textarea>
                <div style="display: flex; gap: 8px; margin-top: 8px;">
                  <button class="btn btn-primary" @click="saveBio">保存</button>
                  <button class="btn btn-secondary" @click="isEditing = false">取消</button>
                </div>
              </div>
              <div v-else class="bio-edit">
                <p>{{ user.bio }}</p>
                <button class="btn btn-secondary" style="margin-top: 8px;" @click="startEdit">编辑简介</button>
              </div>
            </div>
          </div>
          <div class="setting-group">
            <h3>账号管理</h3>
            <button class="btn btn-danger" @click="auth.logout(); $router.push('/')">退出登录</button>
          </div>
        </div>
      </section>
    </div>
  </main>
  <main v-else class="container" style="padding: 120px 0; text-align: center;">
    <h2>请先登录</h2>
    <p style="color: var(--muted); margin-top: 8px;">登录后查看个人中心</p>
    <router-link to="/" class="btn btn-secondary" style="margin-top: 16px;">返回广场</router-link>
  </main>
</template>

<style scoped>
.main-layout { display: grid; grid-template-columns: 280px 1fr; gap: 64px; padding: 60px 0 100px; }

.sidebar { position: sticky; top: 140px; height: fit-content; }
.profile-avatar {
  width: 80px; height: 80px; border-radius: 20px; background: var(--fg); color: var(--surface);
  display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 700; margin-bottom: 24px;
}
.username { font-size: 24px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.02em; }
.bio { font-size: 14px; color: var(--muted); margin-bottom: 32px; line-height: 1.6; }

.stats-grid { display: grid; gap: 20px; }
.stat-card { border-top: 1px solid var(--border); padding-top: 16px; }
.stat-value { font-size: 20px; font-weight: 700; display: block; }
.stat-label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.1em; }

.tabs { display: flex; gap: 40px; border-bottom: 1px solid var(--border); margin-bottom: 40px; }
.tab { padding: 16px 0; font-size: 15px; font-weight: 600; color: var(--muted); cursor: pointer; position: relative; transition: var(--transition); }
.tab.active { color: var(--fg); }
.tab.active::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; height: 2px; background: var(--fg); }

.deck-list { display: grid; gap: 24px; }
.deck-item {
  display: grid; grid-template-columns: 140px 1fr 180px; gap: 24px;
  padding: 24px; background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--radius); transition: var(--transition); align-items: center;
}
.deck-item:hover { transform: translateX(4px); border-color: var(--muted); box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05); }

.deck-preview { aspect-ratio: 16/10; background: var(--bg); border-radius: 8px; position: relative; overflow: hidden; }
.deck-class-badge { position: absolute; top: 8px; left: 8px; width: 8px; height: 8px; border-radius: 50%; }

.deck-info h3 { font-size: 16px; font-weight: 700; margin-bottom: 4px; }
.deck-tags { display: flex; gap: 12px; font-size: 12px; color: var(--muted); font-weight: 500; margin-top: 8px; }
.deck-tags span { display: flex; align-items: center; gap: 4px; }

.status-tag { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; display: inline-block; }
.status-published { background: oklch(95% 0.1 150); color: oklch(40% 0.1 150); }
.status-mock { background: var(--border); color: var(--muted); }
.status-saved { background: oklch(95% 0.05 255); color: oklch(45% 0.15 255); }

.deck-actions { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.deck-actions .btn { width: 80px; text-align: center; justify-content: center; }
.btn-danger { background: var(--surface); border-color: #ff4444; color: #ff4444; }
.btn-danger:hover { background: #fff0f0; }

.empty { padding: 60px; text-align: center; color: var(--muted); font-size: 14px; }

.settings-section { max-width: 500px; }
.setting-group { margin-bottom: 40px; }
.setting-group h3 { font-size: 16px; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
.setting-row { margin-bottom: 16px; }
.setting-row label { display: block; font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 6px; }
.setting-row input, .setting-row textarea {
  width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius);
  font-size: 14px; font-family: var(--font-body); background: var(--surface);
}
.setting-row input:focus, .setting-row textarea:focus { outline: none; border-color: var(--fg); }
.bio-edit p { font-size: 14px; color: var(--muted); line-height: 1.6; }

@media (max-width: 900px) {
  .main-layout { grid-template-columns: 1fr; }
  .sidebar { position: static; margin-bottom: 40px; }
  .deck-item { grid-template-columns: 1fr; }
  .deck-actions { flex-direction: row; justify-content: flex-start; margin-top: 16px; }
}
</style>
