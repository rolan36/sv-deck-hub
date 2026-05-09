<script setup>
import { ref } from 'vue'

const isFollowing = ref(false)

const emit = defineEmits(['toast'])

function toggle() {
  isFollowing.value = !isFollowing.value
  emit('toast', isFollowing.value ? '已关注' : '已取消关注')
}
</script>

<template>
  <button class="follow-btn" :class="{ following: isFollowing }" @click="toggle">
    {{ isFollowing ? '已关注' : '关注' }}
  </button>
</template>

<style scoped>
.follow-btn {
  padding: 8px 24px; border-radius: 6px; font-size: 13px; font-weight: 600;
  cursor: pointer; transition: var(--transition); border: 1px solid var(--fg);
  color: var(--surface); background: var(--fg); font-family: var(--font-body);
}
.follow-btn.following {
  background: var(--surface); color: var(--fg); border-color: var(--border);
}
.follow-btn:hover { opacity: 0.85; }
</style>
