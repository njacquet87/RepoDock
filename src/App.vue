<script setup lang="ts">
import Header from './Components/Header.vue';
import Footer from './Components/Footer.vue';
import Menu from './Components/Menu.vue';
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";

const isDockerRunning = ref(false);

const checkDockerStatus = async () => {
  isDockerRunning.value = await invoke<boolean>("is_docker_running");
}

const updateDockerStatus = (running: boolean) => {
  isDockerRunning.value = running;
}

onMounted(() => {
  checkDockerStatus();
});

</script>

<template>

  <!-- TODO: Create an app icon -->

  <div class="app-shell">
    <Header :is-docker-running="isDockerRunning" />
    <div class="app-layout d-flex flex-column flex-md-row flex-grow-1">
      <Menu :isDockerRunning="isDockerRunning" />
      <div class="view-content flex-grow-1">
        <router-view v-slot="{ Component }">
          <component :is="Component" @docker-status-change="updateDockerStatus" />
        </router-view>
      </div>
    </div>
    <Footer />
  </div>
</template>

<style scoped>
.app-shell {
  background-color: var(--body-bg);
  color: var(--high-contrast-text);
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app-layout {
  min-height: 0;
  overflow: hidden;
}

.view-content {
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding: clamp(1rem, 3vw, 2rem);
}

</style>