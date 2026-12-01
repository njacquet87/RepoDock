import { createMemoryHistory, createRouter } from 'vue-router'

import HomeView from './Views/HomeView.vue'
import ContainersView from './Views/ContainersView.vue'
import ImagesView from './Views/ImagesView.vue'
import NetworkView from './Views/NetworkView.vue'
import VolumesView from './Views/VolumesView.vue'
import StatsView from './Views/StatsView.vue'


const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', component: HomeView },
  { path: '/containers', component: ContainersView },
  { path: '/images', component: ImagesView },
  { path: '/network', component: NetworkView },
  { path: '/volumes', component: VolumesView },
  { path: '/stats', component: StatsView },
]

export const router = createRouter({
  history: createMemoryHistory(),
  routes,
})