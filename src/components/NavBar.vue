<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const emit = defineEmits(['login', 'logout', 'toast'])
const auth = useAuthStore()
const route = useRoute()
const showDropdown = ref(false)
const showPublishModal = ref(false)
const showAuthModal = ref(false)
const authMode = ref('login') // 'login' | 'register'

const loginForm = ref({ name: '', password: '' })
const registerForm = ref({ name: '', password: '', bio: '' })
const authError = ref('')

const CLASSES_LIST = [
  { name: '精灵', en: 'Forest', color: '#44cc44' },
  { name: '皇家护卫', en: 'Sword', color: '#eebb00' },
  { name: '巫师', en: 'Rune', color: '#9966ff' },
  { name: '龙族', en: 'Dragon', color: '#ff6600' },
  { name: '梦魇', en: 'Shadow', color: '#9020ff' },
  { name: '主教', en: 'Haven', color: '#ddccaa' },
  { name: '超越者', en: 'Portal', color: '#55aacc' },
]

function openAuth(mode) {
  authMode.value = mode
  authError.value = ''
  loginForm.value = { name: '', password: '' }
  registerForm.value = { name: '', password: '', bio: '' }
  showAuthModal.value = true
}

function handleLogin() {
  const { name, password } = loginForm.value
  const result = auth.login(name, password)
  if (result.ok) {
    showAuthModal.value = false
    emit('toast', `欢迎回来, ${auth.user.name}`)
  } else {
    authError.value = result.error
  }
}

function handleRegister() {
  const { name, password, bio } = registerForm.value
  const result = auth.register(name, password, bio)
  if (result.ok) {
    showAuthModal.value = false
    emit('toast', `注册成功，欢迎 ${auth.user.name}`)
  } else {
    authError.value = result.error
  }
}

function toggleDropdown() { showDropdown.value = !showDropdown.value }
function closeDropdown() { showDropdown.value = false }
function handleLogout() { auth.logout(); closeDropdown(); emit('toast', '已退出登录') }
</script>

<template>
  <nav>
    <div class="container nav-content">
      <router-link to="/" class="logo">
        <div class="logo-box">S</div>DECK HUB
      </router-link>
      <div class="nav-actions">
        <router-link to="/" class="nav-link" :class="{ active: route.path === '/' }">卡组广场</router-link>
        <router-link to="/meta" class="nav-link" :class="{ active: route.path === '/meta' }">环境排行</router-link>

        <template v-if="!auth.isLoggedIn">
          <button class="btn btn-secondary" @click="openAuth('login')">登录</button>
          <button class="btn btn-primary" @click="openAuth('register')">注册</button>
        </template>
        <template v-else>
          <div class="user-menu">
            <div class="user-avatar logged-in" @click="toggleDropdown">{{ auth.user.avatar }}</div>
            <div v-if="showDropdown" class="user-dropdown">
              <router-link to="/profile" class="dropdown-item" @click="closeDropdown">个人中心</router-link>
              <div class="dropdown-divider"></div>
              <a href="#" class="dropdown-item" @click.prevent="handleLogout">退出登录</a>
            </div>
          </div>
          <button class="btn btn-primary" @click="showPublishModal = true">发布卡组</button>
        </template>
      </div>
    </div>
  </nav>

  <!-- 登录/注册弹窗 -->
  <Teleport to="body">
    <div v-if="showAuthModal" class="modal-overlay" @click.self="showAuthModal = false">
      <div class="modal-card auth-card">
        <button class="modal-close" @click="showAuthModal = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div class="modal-header">
          <h2>{{ authMode === 'login' ? '登录' : '注册账号' }}</h2>
        </div>

        <!-- Tab 切换 -->
        <div class="auth-tabs">
          <div class="auth-tab" :class="{ active: authMode === 'login' }" @click="authMode = 'login'; authError = ''">登录</div>
          <div class="auth-tab" :class="{ active: authMode === 'register' }" @click="authMode = 'register'; authError = ''">注册</div>
        </div>

        <!-- 登录表单 -->
        <form v-if="authMode === 'login'" @submit.prevent="handleLogin" class="auth-form">
          <div class="form-group">
            <label>用户名</label>
            <input type="text" v-model="loginForm.name" placeholder="输入用户名" required autocomplete="username">
          </div>
          <div class="form-group">
            <label>密码</label>
            <input type="password" v-model="loginForm.password" placeholder="输入密码" required autocomplete="current-password">
          </div>
          <div v-if="authError" class="auth-error">{{ authError }}</div>
          <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 12px;">登录</button>
        </form>

        <!-- 注册表单 -->
        <form v-if="authMode === 'register'" @submit.prevent="handleRegister" class="auth-form">
          <div class="form-group">
            <label>用户名</label>
            <input type="text" v-model="registerForm.name" placeholder="2个字符以上" required autocomplete="username">
          </div>
          <div class="form-group">
            <label>密码</label>
            <input type="password" v-model="registerForm.password" placeholder="4个字符以上" required autocomplete="new-password">
          </div>
          <div class="form-group">
            <label>个人简介 (选填)</label>
            <textarea v-model="registerForm.bio" placeholder="介绍一下自己..." rows="2"></textarea>
          </div>
          <div v-if="authError" class="auth-error">{{ authError }}</div>
          <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 12px;">注册</button>
        </form>
      </div>
    </div>
  </Teleport>

  <!-- 发布弹窗 -->
  <Teleport to="body">
    <div v-if="showPublishModal" class="modal-overlay" @click.self="showPublishModal = false">
      <div class="modal-card">
        <button class="modal-close" @click="showPublishModal = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div class="modal-header">
          <h2>发布卡组</h2>
          <p>请选择你想要构筑的职业</p>
        </div>
        <div class="class-grid">
          <router-link
            v-for="cls in CLASSES_LIST"
            :key="cls.name"
            :to="`/builder?class=${cls.name}&locked=true`"
            class="class-select-btn"
            @click="showPublishModal = false"
          >
            <span class="class-dot" :style="{ background: cls.color }"></span>
            {{ cls.name }} ({{ cls.en }})
          </router-link>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
nav {
  position: fixed; top: 0; left: 0; right: 0; height: 64px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--border);
  z-index: 1000; display: flex; align-items: center;
}
.nav-content { display: flex; justify-content: space-between; align-items: center; width: 100%; }
.logo { font-size: 16px; font-weight: 700; display: flex; align-items: center; gap: 10px; color: var(--fg); text-transform: uppercase; letter-spacing: 0.05em; }
.logo-box { width: 28px; height: 28px; background: var(--fg); color: var(--surface); display: flex; align-items: center; justify-content: center; border-radius: 6px; font-size: 14px; }
.nav-actions { display: flex; gap: 12px; align-items: center; }
.nav-link { font-size: 14px; color: var(--muted); font-weight: 500; transition: var(--transition); }
.nav-link:hover, .nav-link.active { color: var(--fg); }

.user-menu { position: relative; }
.user-avatar {
  width: 32px; height: 32px; border-radius: 50%; background: var(--border);
  border: 1px solid var(--border); cursor: pointer; display: flex;
  align-items: center; justify-content: center; font-size: 12px; font-weight: 600;
}
.user-dropdown {
  position: absolute; top: 100%; right: 0; margin-top: 8px; width: 160px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 8px;
  display: flex; flex-direction: column; padding: 4px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1); z-index: 1100;
}
.dropdown-item { padding: 10px 12px; font-size: 13px; color: var(--fg); border-radius: 4px; }
.dropdown-item:hover { background: var(--bg); }
.dropdown-divider { height: 1px; background: var(--border); margin: 4px 0; }

/* Modal shared */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.1); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center; z-index: 2000;
}
.modal-card {
  background: var(--surface); width: 440px; max-width: 90vw; border-radius: 16px; padding: 32px;
  box-shadow: 0 20px 50px -10px rgba(0,0,0,0.1); border: 1px solid var(--border); position: relative;
}
.modal-close { position: absolute; top: 16px; right: 16px; border: none; background: none; cursor: pointer; color: var(--muted); }
.modal-header { margin-bottom: 24px; text-align: center; }
.modal-header h2 { font-family: var(--font-display); font-size: 24px; margin-bottom: 8px; }
.modal-header p { color: var(--muted); font-size: 14px; }
.class-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.class-select-btn {
  display: flex; align-items: center; gap: 10px; padding: 14px;
  border: 1px solid var(--border); border-radius: 10px;
  color: var(--fg); font-size: 14px; font-weight: 600; transition: var(--transition);
}
.class-select-btn:hover { border-color: var(--fg); background: var(--bg); }
.class-dot { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }

/* Auth form */
.auth-tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
.auth-tab {
  flex: 1; text-align: center; padding: 10px; font-size: 14px; font-weight: 600;
  color: var(--muted); cursor: pointer; border-bottom: 2px solid transparent;
  transition: var(--transition);
}
.auth-tab.active { color: var(--fg); border-bottom-color: var(--fg); }

.auth-form { display: flex; flex-direction: column; gap: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; color: var(--muted); }
.form-group input, .form-group textarea {
  width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius);
  font-size: 14px; font-family: var(--font-body); background: var(--bg);
}
.form-group input:focus, .form-group textarea:focus { outline: none; border-color: var(--fg); }

.auth-error { color: #ff4466; font-size: 13px; text-align: center; background: oklch(97% 0.05 0); padding: 8px; border-radius: 6px; }
</style>
