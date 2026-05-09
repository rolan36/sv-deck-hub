import { defineStore } from 'pinia'
import { ref } from 'vue'
import { MOCK_META } from '../data/mockDecks'

export const useMetaStore = defineStore('meta', () => {
  const meta = ref(MOCK_META)
  return { meta }
})
