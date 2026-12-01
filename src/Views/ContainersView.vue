<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";
import Refresh from '../Components/Refresh.vue';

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

    <div v-else class="d-flex">
      <Refresh @refresh="refreshContainers" />
      <p>Nombre de conteneurs : {{ containers.length }}</p>
    </div>

    <div v-if="isRefreshing">
      <p>Rafraîchissement des conteneurs...</p>
    </div>

    <div v-else-if="containers.length > 0">
      <div class="table-responsive table-container">
        <table class="table table-striped table-hover data-table align-middle mb-0">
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
    </div>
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
    background-color: var(--solid-background);
    font-weight: 600;
    white-space: nowrap;
}

.data-table tbody td {
    vertical-align: middle;
    background-color: var(--subtle-background);
    color: var(--high-contrast-text);
}

</style>