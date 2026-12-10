<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";
import AppButton from '../Components/AppButton.vue';

const isDockerRunning = ref(false);
const isStarting = ref(false);
const isStopping = ref(false);
const isRestarting = ref(false);
const emit = defineEmits<{
  (event: "docker-status-change", running: boolean): void;
}>();

const checkDockerStatus = async () => {
  isDockerRunning.value = await invoke<boolean>("is_docker_running");
  emit("docker-status-change", isDockerRunning.value);
}

const startDocker = async () => {
  isStarting.value = true;

  try {
    await invoke("start_docker");
    await checkDockerStatus();
  } catch (error) {
    console.error("Erreur lors du démarrage de Docker :", error);
  } finally {
    isStarting.value = false;
  }
}

const stopDocker = async () => {
  isStopping.value = true;

  try {
    await invoke("stop_docker");
    await checkDockerStatus();
  } catch (error) {
    console.error("Erreur lors de l'arrêt de Docker :", error);
  } finally {
    isStopping.value = false;
  }
}

const restartDocker = async () => {
  isRestarting.value = true;

  try {
    await invoke("restart_docker");
    await checkDockerStatus();
  } catch (error) {
    console.error("Erreur lors du redémarrage de Docker :", error);
  } finally {
    isRestarting.value = false;
  }
}

onMounted(() => {
  checkDockerStatus();
});

</script>

<template>
  <main class="d-flex flex-column align-items-center gap-3">
    <div v-if="isDockerRunning">
      <h1>Bienvenue sur RepoDock</h1>
      <div class="d-flex flex-column align-items-center gap-3">
        <p>Docker est en cours d'exécution.</p>
        <div class="d-flex gap-3">
          <AppButton @click="stopDocker" :variant="'danger'" :disabled="isStopping" :width="200">{{ isStopping ? 'Arrêt en cours...' : 'Arrêter Docker' }}</AppButton>
          <AppButton @click="restartDocker" :variant="'warning'" :disabled="isRestarting" :width="200">{{ isRestarting ? 'Redémarrage en cours...' : 'Redémarrer Docker' }}</AppButton>
        </div>
      </div>
    </div>
    <div v-else>
      <h1>Bienvenue sur RepoDock</h1>
      <div class="d-flex flex-column align-items-center gap-3">
        <p>Docker n'est pas en cours d'exécution.</p>
        <AppButton @click="startDocker" :variant="'success'" :disabled="isStarting" :width="200">{{ isStarting ? 'Démarrage en cours...' : 'Démarrer Docker' }}</AppButton>
      </div>
    </div>
  </main>
</template>