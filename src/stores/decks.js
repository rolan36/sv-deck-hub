import { defineStore } from 'pinia'
import { ref } from 'vue'
import { MOCK_DECKS } from '../data/mockDecks'
import { ALL_CARDS } from '../data/cards'
import { CLASSES } from '../data/classes'

const USER_DECKS_KEY = 'sv_user_decks'

function loadUserDecks() {
  try { return JSON.parse(localStorage.getItem(USER_DECKS_KEY)) || [] } catch { return [] }
}

function saveUserDecks(decks) {
  localStorage.setItem(USER_DECKS_KEY, JSON.stringify(decks))
}

export const useDecksStore = defineStore('decks', () => {
  const likedDecks = ref(new Set())
  const savedDecks = ref(new Set())

  // Merge mock decks + user-created decks
  const userDecks = ref(loadUserDecks())
  const decks = ref([...MOCK_DECKS, ...userDecks.value])

  function toggleLike(deckId) {
    if (likedDecks.value.has(deckId)) {
      likedDecks.value.delete(deckId)
      const deck = decks.value.find(d => d.id === deckId)
      if (deck) deck.likes--
    } else {
      likedDecks.value.add(deckId)
      const deck = decks.value.find(d => d.id === deckId)
      if (deck) deck.likes++
    }
  }

  function toggleSave(deckId) {
    if (savedDecks.value.has(deckId)) {
      savedDecks.value.delete(deckId)
    } else {
      savedDecks.value.add(deckId)
    }
  }

  function getDeck(id) {
    return decks.value.find(d => d.id === Number(id))
  }

  function addComment(deckId, text, user) {
    const deck = decks.value.find(d => d.id === deckId)
    if (deck) {
      deck.comments.push({
        id: Date.now(),
        user: user.name,
        avatar: user.avatar,
        text,
        time: '刚刚',
      })
    }
  }

  // --- Real save/publish ---

  function saveDeck({ name, class: className, format, cards, userName }) {
    if (!cards.length) return { ok: false, error: '卡组为空' }
    if (cards.length !== 40) return { ok: false, error: `卡组需要40张，当前${cards.length}张` }

    const classInfo = CLASSES.find(c => c.name === className) || CLASSES[0]
    const curve = new Array(8).fill(0)
    cards.forEach(c => curve[Math.min(c.cost, 7)]++)

    // Group cards for storage
    const grouped = {}
    cards.forEach(c => {
      if (!grouped[c.id]) grouped[c.id] = { id: c.id, count: 0 }
      grouped[c.id].count++
    })
    const cardList = Object.values(grouped)

    const totalCost = cards.reduce((s, c) => s + c.cost, 0)
    const deckId = Date.now()

    const deck = {
      id: deckId,
      title: name,
      class: className,
      format: format || '无限',
      tier: 'NEW',
      winRate: 0,
      matches: 0,
      author: { name: userName, avatar: userName.charAt(0).toUpperCase() },
      code: Math.random().toString(36).substring(2, 6),
      avgCost: +(totalCost / cards.length).toFixed(1),
      curve,
      cards: cardList,
      likes: 0,
      comments: [],
      mulligan: [],
      matchups: [],
      isUserCreated: true,
      createdAt: Date.now(),
    }

    userDecks.value.push(deck)
    saveUserDecks(userDecks.value)
    decks.value = [...MOCK_DECKS, ...userDecks.value]
    return { ok: true, deckId }
  }

  function deleteDeck(deckId) {
    userDecks.value = userDecks.value.filter(d => d.id !== deckId)
    saveUserDecks(userDecks.value)
    decks.value = [...MOCK_DECKS, ...userDecks.value]
    likedDecks.value.delete(deckId)
    savedDecks.value.delete(deckId)
  }

  function getUserDecks(userName) {
    return decks.value.filter(d => d.author.name === userName)
  }

  return {
    decks, likedDecks, savedDecks,
    toggleLike, toggleSave, getDeck, addComment,
    saveDeck, deleteDeck, getUserDecks,
  }
})
