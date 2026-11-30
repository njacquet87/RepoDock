import { createMemoryHistory, createRouter } from 'vue-router'

import HomeView from './Views/HomeView.vue'
import TestView from './Views/TestView.vue'

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', component: HomeView },
  { path: '/test', component: TestView }
]

export const router = createRouter({
  history: createMemoryHistory(),
  routes,
})