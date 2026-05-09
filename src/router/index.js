import { createRouter, createWebHistory } from 'vue-router'
import DeckHubView from '../views/DeckHubView.vue'
import DeckDetailView from '../views/DeckDetailView.vue'
import DeckBuilderView from '../views/DeckBuilderView.vue'
import ProfileView from '../views/ProfileView.vue'
import MetaView from '../views/MetaView.vue'

const routes = [
  { path: '/', name: 'home', component: DeckHubView },
  { path: '/deck/:id', name: 'deck-detail', component: DeckDetailView },
  { path: '/builder', name: 'builder', component: DeckBuilderView },
  { path: '/profile', name: 'profile', component: ProfileView },
  { path: '/meta', name: 'meta', component: MetaView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 } },
})
