<script setup>
import { ref } from 'vue'
import NavBar from './components/NavBar.vue'

const toast = ref({ show: false, msg: '' })
let toastTimer = null

function showToast(msg) {
  toast.value = { show: true, msg }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value.show = false }, 2000)
}
</script>

<template>
  <NavBar @toast="showToast" />
  <router-view v-slot="{ Component }">
    <transition name="fade" mode="out-in">
      <component :is="Component" @toast="showToast" />
    </transition>
  </router-view>
  <div id="toast" :class="{ show: toast.show }">{{ toast.msg }}</div>
</template>

<style>
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
