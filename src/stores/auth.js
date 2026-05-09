import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const USERS_KEY = 'sv_users'
const SESSION_KEY = 'sv_session'

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {} } catch { return {} }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) } catch { return null }
}

export const useAuthStore = defineStore('auth', () => {
  const isLoggedIn = ref(false)
  const user = ref(null)

  // Restore session on init
  const session = loadSession()
  if (session) {
    const users = loadUsers()
    if (users[session.name]) {
      isLoggedIn.value = true
      user.value = users[session.name]
    }
  }

  function register(name, password, bio = '') {
    const users = loadUsers()
    if (users[name]) return { ok: false, error: '用户名已存在' }
    if (!name || name.length < 2) return { ok: false, error: '用户名至少2个字符' }
    if (!password || password.length < 4) return { ok: false, error: '密码至少4个字符' }

    const avatar = name.charAt(0).toUpperCase()
    users[name] = {
      name,
      password, // 纯前端 demo，生产环境需要 hash
      avatar,
      bio: bio || '这位玩家很懒，还没有填写简介。',
      decksPublished: 0,
      totalViews: 0,
      followers: 0,
      following: 0,
      createdAt: Date.now(),
    }
    saveUsers(users)

    isLoggedIn.value = true
    user.value = { ...users[name] }
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name }))
    return { ok: true }
  }

  function login(name, password) {
    const users = loadUsers()
    if (!users[name]) return { ok: false, error: '用户不存在' }
    if (users[name].password !== password) return { ok: false, error: '密码错误' }

    isLoggedIn.value = true
    user.value = { ...users[name] }
    localStorage.setItem(SESSION_KEY, JSON.stringify({ name }))
    return { ok: true }
  }

  function logout() {
    isLoggedIn.value = false
    user.value = null
    localStorage.removeItem(SESSION_KEY)
  }

  function updateProfile(data) {
    if (!user.value) return
    const users = loadUsers()
    const u = users[user.value.name]
    if (!u) return
    if (data.bio !== undefined) { u.bio = data.bio; user.value.bio = data.bio }
    saveUsers(users)
  }

  function refreshUser() {
    if (!user.value) return
    const users = loadUsers()
    const u = users[user.value.name]
    if (u) user.value = { ...u }
  }

  return { isLoggedIn, user, register, login, logout, updateProfile, refreshUser }
})
