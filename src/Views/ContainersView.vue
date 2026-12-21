<script setup lang="ts">
import { onMounted, ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import Refresh from '../Components/Icons/Refresh.vue';
import Start from '../Components/Icons/Start.vue';
import Stop from '../Components/Icons/Stop.vue';
import Delete from '../Components/Icons/Delete.vue';
import Follow from '../Components/Icons/Follow.vue';
import { openUrl } from "@tauri-apps/plugin-opener";
import { useContainerFilters, type DockerContainer } from "../composables/useContainerFilters";
import BaseModal from '../Components/Modals/BaseModal.vue';

const containers = ref<DockerContainer[]>([]);
const isLoading = ref(false);
const isRefreshing = ref(false);
const isFollowing = ref(false);
const isDeleting = ref(false);
const containerToDelete = ref<DockerContainer | null>(null);
const url = ref('');
const isStopping = ref(false);
const containerToStop = ref<DockerContainer | null>(null);

const {
  filters,
  availableNumbers,
  availableStates,
  availableStatuses,
  filteredContainers,
  hasActiveFilters,
  resetFilters,
} = useContainerFilters(containers);

const getContainers = async () => {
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
  if (isRefreshing.value || isLoading.value) {
    return;
  }

  isRefreshing.value = true;

  try {
    await getContainers();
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

const openStopModal = (container: DockerContainer) => {
  containerToStop.value = container;
  isStopping.value = true;
}

const closeStopModal = () => {
  containerToStop.value = null;
  isStopping.value = false;
}

const stopContainer = async (container: DockerContainer) => {
  try {
    await invoke("stop_container", { containerId: container.ID });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors de l'arrêt du conteneur ${container.ID} :`, error);
  } finally {
    closeStopModal();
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

const openDeleteModal = (container: DockerContainer) => {
  containerToDelete.value = container;
  isDeleting.value = true;
}

const closeDeleteModal = () => {
  containerToDelete.value = null;
  isDeleting.value = false;
}

const removeContainer = async (container: DockerContainer) => {
  try {
    await invoke("remove_container", {  containerId: container.ID });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors de la suppression du conteneur ${container.ID} :`, error);
  } finally {
    closeDeleteModal();
  }
}

const followContainerPort = (container: DockerContainer) => {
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
  url.value = `http://localhost:${port}`;
  isFollowing.value = true;
}

const confirmFollowUrl = async () => {
  const targetUrl = url.value;
  isFollowing.value = false;

  try {
    await openUrl(targetUrl);
  } catch (error) {
    console.error(`Impossible d'ouvrir l'URL ${targetUrl} :`, error);
  }
}

onMounted(() => {
  getContainers();
});
</script>

<template>
  <main class="containers-view">
    <h1>Liste des conteneurs Docker</h1>

    <div v-if="isLoading">
      <p>Chargement des conteneurs...</p>
    </div>

    <div v-else-if="containers.length === 0">
      <p>Aucun conteneur trouvé.</p>
    </div>

    <div v-else class="d-flex flex-wrap align-items-center gap-3 mb-3">
      <span class="pill flex-shrink-0">
        <div v-if="hasActiveFilters">
          {{ filteredContainers.length }} / {{ containers.length }} conteneurs
        </div>
        <div v-else>
          {{ containers.length }} conteneurs
        </div>
      </span>
      <button type="button" class="refresh-btn flex-shrink-0" :disabled="isRefreshing" @click="refreshContainers">
        <Refresh :spinning="isRefreshing" :size="18" />
        <span>{{ isRefreshing ? 'Actualisation…' : 'Actualiser' }}</span>
      </button>
      <div>
        Dernière actualisation : {{ new Date().toLocaleTimeString() }}
      </div>
    </div>

    <div v-if="containers.length > 0 && !isLoading" class="table-container table-responsive" :class="{ 'is-refreshing': isRefreshing }" :aria-busy="isRefreshing">
      <table class="table table-hover align-middle data-table w-100" :class="{ 'is-refreshing': isRefreshing }" :inert="isRefreshing" style="table-layout: fixed;">
        <thead class="table-light sticky-top">
          <tr>
            <th class="w-1">N°</th>
            <th class="w-2">ID</th>
            <th class="w-3">Nom</th>
            <th class="w-3">Image</th>
            <th class="w-2">État</th>
            <th class="w-2">Status</th>
            <th class="w-2">Ports</th>
            <th class="w-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredContainers.length === 0">
            <td colspan="8" class="text-center py-4 empty-filter-row">
              Aucun conteneur ne correspond aux filtres sélectionnés.
            </td>
          </tr>
          <tr v-for="container in filteredContainers" :key="container.ID">
            <td>{{ container.number }}</td>
            <td class="text-truncate">{{ container.ID ? container.ID : 'Aucun ID' }}</td>
            <td class="text-truncate">{{ container.Names ? container.Names : 'Aucun nom' }}</td>
            <td class="text-truncate">{{ container.Image ? container.Image : 'Aucune image' }}</td>
            <td class="text-truncate">{{ container.State ? container.State : 'Aucun état' }}</td>
            <td class="text-truncate">{{ container.Status ? container.Status : 'Aucun status' }}</td>
            <td class="text-truncate">{{ container.Ports ? container.Ports : 'Aucun port' }}</td>
            <td>
              <div class="d-flex gap-3">
                <Start v-if="isContainerNotRunning(container)" @start="startContainer(container.ID)" />
                <Stop v-else @stop="openStopModal(container)" />
                <Refresh @refresh="restartContainer(container.ID)" />
                <Follow :disabled="isContainerNotRunning(container)" @follow="followContainerPort(container)" />
                <Delete @delete="openDeleteModal(container)" />
              </div>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>
              <select v-model="filters.number" class="table-filter-control" aria-label="Filtrer par numéro">
                <option value="">Tous</option>
                <option v-for="num in availableNumbers" :key="num" :value="num">
                  {{ num }}
                </option>
              </select>
            </td>
            <td>
              <input v-model="filters.id" type="search" class="table-filter-control" placeholder="ID..." aria-label="Rechercher par ID" />
            </td>
            <td>
              <input v-model="filters.name" type="search" class="table-filter-control" placeholder="Nom..." aria-label="Rechercher par nom" />
            </td>
            <td>
              <input v-model="filters.image" type="search" class="table-filter-control" placeholder="Image..." aria-label="Rechercher par image" />
            </td>
            <td>
              <select v-model="filters.state" class="table-filter-control" aria-label="Filtrer par état">
                <option value="">Tous</option>
                <option v-for="state in availableStates" :key="state" :value="state">
                  {{ state }}
                </option>
              </select>
            </td>
            <td>
              <select v-model="filters.status" class="table-filter-control" aria-label="Filtrer par status">
                <option value="">Tous</option>
                <option v-for="status in availableStatuses" :key="status" :value="status">
                  {{ status }}
                </option>
              </select>
            </td>
            <td>
              <input v-model="filters.ports" type="search" class="table-filter-control" placeholder="Port..." aria-label="Rechercher par port" />
            </td>
            <td>
              <button type="button" class="table-filter-reset" :disabled="!hasActiveFilters" @click="resetFilters">
                Réinitialiser
              </button>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <BaseModal v-if="isFollowing" :title="`Voulez-vous vraiment aller à l'adresse ${url} ?`" :subtitle="`Votre navigateur va ouvrir cette adresse dans un nouvel onglet.`" confirmText="Oui" cancelText="Non" @confirm="confirmFollowUrl" @cancel="isFollowing = false"/>
    <BaseModal v-if="isDeleting && containerToDelete" :title="`Supprimer « ${containerToDelete.Names || containerToDelete.ID} » ?`" subtitle="Cette action est irréversible." confirmText="Supprimer" cancelText="Non" @confirm="removeContainer(containerToDelete)" @cancel="closeDeleteModal"/>
    <BaseModal v-if="isStopping && containerToStop" :title="`Arrêter « ${containerToStop.Names || containerToStop.ID} » ?`" confirmText="Arrêter" cancelText="Non" @confirm="stopContainer(containerToStop)" @cancel="closeStopModal"/>

    <!-- TODO: can select and manage multiple containers with selection and modal to confirm -->
    <!-- TODO: add toaster -->
    <!-- TODO: Can click on images with modal to confirm -->

  </main>
</template>

<style>

.containers-view {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.containers-view h1 {
  flex-shrink: 0;
}

.pill,
.refresh-btn {
  display: flex;
  align-items: center;
  padding: 0.4rem 0.85rem;
  font-size: 0.85rem;
  background-color: var(--ui-element-background);
  border: 1px solid var(--ui-border);
}

.pill {
  border-radius: 999px;
  color: var(--low-contrast-text);
}

.refresh-btn {
  gap: 0.45rem;
  border-radius: 0.5rem;
  color: var(--high-contrast-text);
  font: inherit;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s, opacity 0.15s;
}

.refresh-btn:hover:not(:disabled) {
  background-color: var(--hovered-ui-background);
  border-color: var(--hovered-ui-border);
}

.refresh-btn:disabled {
  opacity: 0.7;
}

.table-container.is-refreshing,
.refresh-btn:disabled,
.refresh-btn:disabled .icon {
  cursor: wait;
}

.table-container {
  flex: 0 1 auto;
  min-height: 0;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  background-color: var(--subtle-background);
  overflow: auto;
}

.data-table {
  --bs-table-color: var(--high-contrast-text);
  --bs-table-bg: var(--ui-element-background);
  --bs-table-border-color: var(--ui-border);
  --bs-table-hover-color: var(--high-contrast-text);
  --bs-table-hover-bg: var(--hovered-ui-background);
  color: var(--high-contrast-text);
  margin-bottom: 0;
  border-collapse: separate;
  border-spacing: 0;
}

.data-table.is-refreshing {
  pointer-events: none;
  user-select: none;
}

.data-table.is-refreshing tbody,
.data-table.is-refreshing tfoot {
  opacity: 0.6;
}

.data-table tbody,
.data-table tfoot {
  transition: opacity 0.2s ease;
}

.data-table thead th,
.data-table tfoot td {
  position: sticky;
  z-index: 1;
  backdrop-filter: blur(12px);
  background-clip: padding-box;
}

.data-table thead th {
  top: 0;
  color: var(--high-contrast-text);
  background-color: color-mix(in srgb, var(--solid-background) 75%, transparent);
  font-weight: 600;
  border-bottom: 0;
}

.data-table tbody td {
  border-color: var(--ui-border);
  background-color: var(--subtle-background);
  color: var(--high-contrast-text);
  padding: 1vw 0.5rem;
}

.data-table tbody tr:last-child td,
.data-table tfoot td {
  border-bottom: 0;
}

.data-table tfoot td {
  bottom: -1px;
  padding: 0.5rem 0.45rem;
  border-top: 1px solid var(--ui-border);
  background-color: color-mix(in srgb, var(--color-3) 75%, transparent);
}

.table-filter-control,
.table-filter-reset {
  width: 100%;
  min-width: 0;
  padding: 0.35rem 0.5rem;
  font-size: 0.85rem;
  color: var(--high-contrast-text);
  background-color: var(--subtle-background);
  border: 1px solid var(--ui-border);
  border-radius: 0.45rem;
  outline: none;
  transition: border-color 0.15s, background-color 0.15s;
}

.table-filter-control::placeholder,
select.table-filter-control {
  color: color-mix(in srgb, var(--low-contrast-text) 65%, transparent);
}

.table-filter-control:focus {
  border-color: var(--hovered-solid-background);
  background-color: var(--app-background);
}

select.table-filter-control {
  appearance: none;
  color-scheme: dark;
  padding-right: 1.35rem;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 16 16' fill='none' stroke='%239eb1ff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 5l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.45rem center;
  background-size: 0.7rem;
  cursor: pointer;
}

.table-filter-control option {
  background-color: var(--subtle-background);
  color: var(--high-contrast-text);
}

.table-filter-reset {
  cursor: pointer;
  color: var(--low-contrast-text);
}

.table-filter-reset:hover:not(:disabled) {
  color: var(--high-contrast-text);
  background-color: var(--hovered-ui-background);
  border-color: var(--hovered-ui-border);
}

.table-filter-reset:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.empty-filter-row {
  color: var(--low-contrast-text);
  font-style: italic;
}

</style>