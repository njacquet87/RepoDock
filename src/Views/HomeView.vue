<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";
import Link from '../Components/Link.vue'
import AppButton from '../Components/AppButton.vue';

interface DockerContainer {
  ID: string;
  Names: string;
  Image: string;
  State: string;
  Status: string;
  Ports: string;
}

const isDockerRunning = ref(false);
const containers = ref<DockerContainer[]>([]);
const isStarting = ref(false);
const isStopping = ref(false);
const isRefreshing = ref(false);
const isLoading = ref(false);

const checkDockerStatus = async () => {
  isDockerRunning.value = await invoke("is_docker_running");
}

const getContainers = async () => {
  isLoading.value = true;

  try {
    const result = await invoke("get_containers");
    containers.value = result as DockerContainer[];
  } catch (error) {
    console.error("Erreur lors de la récupération des conteneurs Docker :", error);
  } finally {
    isLoading.value = false;
  }
}

const startDocker = async () => {
  isStarting.value = true;

  try {
    await invoke("start_docker");
    await getContainers();
    checkDockerStatus();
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
    checkDockerStatus();
  } catch (error) {
    console.error("Erreur lors de l'arrêt de Docker :", error);
  } finally {
    isStopping.value = false;
  }
}

const refreshContainers = async () => {
  isRefreshing.value = true;

  try {
    await getContainers();
  } catch (error) {
    console.error("Erreur lors du rafraîchissement des conteneurs :", error);
  } finally {
    isRefreshing.value = false;
  }
}

onMounted(() => {
  checkDockerStatus();
  getContainers();
});

</script>

<template>
  <main>
    <div v-if="isDockerRunning">
      <h1>Bienvenue sur RepoDock</h1>
      <p>Docker est en cours d'exécution.</p>
      <AppButton @click="stopDocker" :variant="'danger'" :disabled="isStopping" :width="200">{{ isStopping ? 'Arrêt en cours...' : 'Arrêter Docker' }}</AppButton>
      <AppButton @click="refreshContainers" :disabled="isRefreshing" :width="200">{{ isRefreshing ? 'Rafraîchissement en cours...' : 'Rafraîchir les conteneurs' }}</AppButton>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Image</th>
            <th>État</th>
            <th>Status</th>
            <th>Ports</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="container in containers" :key="container.ID">
            <td>{{ container.ID }}</td>
            <td>{{ container.Names }}</td>
            <td>{{ container.Image }}</td>
            <td>{{ container.State }}</td>
            <td>{{ container.Status }}</td>
            <td>{{ container.Ports }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else>
      <h1>Docker n'est pas en cours d'exécution</h1>
      <AppButton @click="startDocker" :variant="'success'" :disabled="isStarting" :width="200">{{ isStarting ? 'Démarrage en cours...' : 'Démarrer Docker' }}</AppButton>
      
    </div>

    <Link to="/test">test</Link>

  </main>
</template>

<style scoped>
</style>