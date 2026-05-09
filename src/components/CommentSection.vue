<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useDecksStore } from '../stores/decks'

const props = defineProps({
  deckId: { type: Number, required: true },
})

const emit = defineEmits(['toast'])
const auth = useAuthStore()
const decks = useDecksStore()
const newComment = ref('')

const comments = computed(() => {
  const deck = decks.getDeck(props.deckId)
  return deck ? deck.comments : []
})

function submitComment() {
  if (!auth.isLoggedIn) { emit('toast', '请先登录'); return }
  if (!newComment.value.trim()) return
  decks.addComment(props.deckId, newComment.value.trim(), auth.user)
  newComment.value = ''
  emit('toast', '评论已发布')
}
</script>

<template>
  <section class="comment-section">
    <h2 class="section-title">讨论区 ({{ comments.length }})</h2>

    <!-- 输入框 -->
    <div class="comment-input" v-if="auth.isLoggedIn">
      <div class="avatar">{{ auth.user.avatar }}</div>
      <div class="input-area">
        <textarea v-model="newComment" placeholder="分享你对这套卡组的看法..." rows="3"></textarea>
        <button class="btn btn-primary" :disabled="!newComment.trim()" @click="submitComment">发布评论</button>
      </div>
    </div>
    <div v-else class="login-hint">
      <p>登录后即可参与讨论</p>
    </div>

    <!-- 评论列表 -->
    <div class="comment-list">
      <div v-for="c in comments" :key="c.id" class="comment-item">
        <div class="avatar">{{ c.avatar }}</div>
        <div class="comment-body">
          <div class="comment-header">
            <span class="username">@{{ c.user }}</span>
            <span class="time">{{ c.time }}</span>
          </div>
          <p class="comment-text">{{ c.text }}</p>
        </div>
      </div>
      <div v-if="comments.length === 0" class="empty">
        暂无评论，来发表第一条吧
      </div>
    </div>
  </section>
</template>

<style scoped>
.comment-section { margin-top: 48px; }
.section-title { font-size: 18px; font-weight: 600; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
.section-title::after { content: ''; flex: 1; height: 1px; background: var(--border); }

.comment-input { display: flex; gap: 16px; margin-bottom: 32px; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%; background: var(--fg); color: var(--surface);
  display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0;
}
.input-area { flex: 1; }
textarea {
  width: 100%; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius);
  background: var(--surface); font-size: 14px; font-family: var(--font-body); resize: vertical;
  margin-bottom: 8px;
}
textarea:focus { outline: none; border-color: var(--fg); }

.login-hint { padding: 24px; text-align: center; color: var(--muted); font-size: 14px; background: var(--surface); border: 1px dashed var(--border); border-radius: var(--radius); margin-bottom: 24px; }

.comment-list { display: flex; flex-direction: column; gap: 0; }
.comment-item { display: flex; gap: 12px; padding: 20px 0; border-bottom: 1px solid var(--border); }
.comment-item:last-child { border-bottom: none; }
.comment-body { flex: 1; }
.comment-header { display: flex; align-items: center; gap: 12px; margin-bottom: 6px; }
.username { font-size: 13px; font-weight: 600; }
.time { font-size: 12px; color: var(--muted); }
.comment-text { font-size: 14px; line-height: 1.6; }
.empty { padding: 40px; text-align: center; color: var(--muted); font-size: 13px; }
</style>
