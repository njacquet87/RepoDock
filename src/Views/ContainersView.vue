<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";
import Refresh from '../Components/Icons/Refresh.vue';
import Start from '../Components/Icons/Start.vue';
import Stop from '../Components/Icons/Stop.vue';
import Delete from '../Components/Icons/Delete.vue';
import Follow from '../Components/Icons/Follow.vue';
import { openUrl } from "@tauri-apps/plugin-opener";

interface DockerContainer {
  ID: string;
  Names: string;
  Image: string;
  State: string;
  Status: string;
  Ports: string;
}

const containers = ref<DockerContainer[]>([]);
const isLoading = ref(false);
const isRefreshing = ref(false);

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

const isContainerNotRunning = (container: DockerContainer): boolean => {
  return container.State !== "running";
}

const startContainer = async (containerId: string) => {
  try {
    await invoke("start_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors du démarrage du conteneur ${containerId} :`, error);
  }
}

const stopContainer = async (containerId: string) => {
  try {
    await invoke("stop_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors de l'arrêt du conteneur ${containerId} :`, error);
  }
}

const restartContainer = async (containerId: string) => {
  try {
    await invoke("restart_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors du redémarrage du conteneur ${containerId} :`, error);
  }
}

const removeContainer = async (containerId: string) => {
  try {
    await invoke("remove_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors de la suppression du conteneur ${containerId} :`, error);
  }
}

const followContainerPort = async (container: DockerContainer) => {
  if (!container.Ports) {
    console.error(`Le conteneur ${container.ID} n'a pas de ports exposés.`);
    return;
  }

  const portMatch = container.Ports.match(/(\d+)->/);
  if (!portMatch) {
    console.error(`Impossible d'extraire le port du conteneur ${container.ID}.`);
    return;
  }

  const port = portMatch[1];
  const url = `http://localhost:${port}`;

  try {
    await openUrl(url);
  } catch (error) {
    console.error(`Impossible d'ouvrir l'URL ${url} pour le conteneur ${container.ID} :`, error);
  }
}

onMounted(() => {
  getContainers();
});
</script>

<template>
  <main>
    <h1>Liste des conteneurs Docker</h1>

    <div v-if="isLoading">
      <p>Chargement des conteneurs...</p>
    </div>

    <div v-else-if="containers.length === 0">
      <p>Aucun conteneur trouvé.</p>
    </div>

    <div v-else class="gap-3 align-items-center mb-4">
      Nombre de conteneurs : {{ containers.length }}
      <div class="d-flex align-items-center gap-1">
        Rechager les conteneurs
        <Refresh @refresh="refreshContainers" />
      </div>
    </div>

    <div v-if="isRefreshing">
      <p>Rafraîchissement des conteneurs...</p>
    </div>

    <div v-else-if="containers.length > 0 && !isRefreshing && !isLoading" class="table-container table-responsive">
      <table class="table table-hover align-middle data-table w-100" style="table-layout: fixed;">
        <thead class="table-light sticky-top">
          <tr>
            <th style="width: 5%;">ID</th>
            <th style="width: 5%;">Nom</th>
            <th style="width: 4%;">Image</th>
            <th style="width: 3%;">État</th>
            <th style="width: 4%;">Status</th>
            <th style="width: 6%;">Ports</th>
            <th style="width: 5%;">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="container in containers" :key="container.ID">
            <td class="text-truncate">{{ container.ID ? container.ID : 'Aucun ID' }}</td>
            <td class="text-truncate">{{ container.Names ? container.Names : 'Aucun nom' }}</td>
            <td class="text-truncate">{{ container.Image ? container.Image : 'Aucune image' }}</td>
            <td class="text-truncate">{{ container.State ? container.State : 'Aucun état' }}</td>
            <td class="text-truncate">{{ container.Status ? container.Status : 'Aucun status' }}</td>
            <td class="text-truncate">{{ container.Ports ? container.Ports : 'Aucun port' }}</td>
            <td>
              <div class="d-flex gap-3">
                <Start v-if="isContainerNotRunning(container)" @start="startContainer(container.ID)" />
                <Stop v-else @stop="stopContainer(container.ID)" />
                <Refresh @refresh="restartContainer(container.ID)" />
                <Follow :disabled="isContainerNotRunning(container)" @follow="followContainerPort(container)" />
                <Delete @delete="removeContainer(container.ID)" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- TODO: Add modals for each icons (when clicked and when the action is triggered) -->
    <!-- TODO: can select and manage multiple containers with selection -->
    <!-- TODO: Add search and filter functionality -->
    <!-- TODO: Can click on images -->

  </main>
</template>

<style>

.table-container {
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  background-color: var(--subtle-background);
}

.data-table {
  --bs-table-color: var(--high-contrast-text);
  --bs-table-bg: var(--ui-element-background);
  --bs-table-border-color: var(--ui-border);
  --bs-table-striped-color: var(--high-contrast-text);
  --bs-table-striped-bg: var(--subtle-background);
  --bs-table-hover-color: var(--high-contrast-text);
  --bs-table-hover-bg: var(--hovered-ui-background);
  color: var(--high-contrast-text);
}

.data-table thead th {
  color: var(--high-contrast-text);
  border-color: var(--ui-border);
  background-color: var(--solid-background);
  font-weight: 600;
}

.data-table tbody td {
  border-color: var(--ui-border);
  background-color: var(--subtle-background);
  color: var(--high-contrast-text);
  height: 100%;
}

.data-table tbody tr:last-child td {
  border-bottom: 0;
}

</style>