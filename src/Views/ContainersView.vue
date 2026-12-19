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

const USE_MOCK_CONTAINERS = true;

const mockContainers: DockerContainer[] = [
  { ID: "a1b2c3d4e501", Names: "repodock-frontend", Image: "node:20-alpine", State: "running", Status: "Up 3 hours", Ports: "0.0.0.0:5173->5173/tcp" },
  { ID: "a1b2c3d4e502", Names: "repodock-api", Image: "rust:1.82-slim", State: "running", Status: "Up 3 hours (healthy)", Ports: "0.0.0.0:8080->8080/tcp" },
  { ID: "a1b2c3d4e503", Names: "postgres-main", Image: "postgres:16-alpine", State: "running", Status: "Up 5 days (healthy)", Ports: "0.0.0.0:5432->5432/tcp" },
  { ID: "a1b2c3d4e504", Names: "redis-cache", Image: "redis:7-alpine", State: "running", Status: "Up 5 days", Ports: "0.0.0.0:6379->6379/tcp" },
  { ID: "a1b2c3d4e505", Names: "nginx-reverse-proxy", Image: "nginx:1.27-alpine", State: "running", Status: "Up 2 days", Ports: "0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp" },
  { ID: "a1b2c3d4e506", Names: "grafana-monitoring", Image: "grafana/grafana:11.2.0", State: "running", Status: "Up 1 day", Ports: "0.0.0.0:3000->3000/tcp" },
  { ID: "a1b2c3d4e507", Names: "prometheus-metrics", Image: "prom/prometheus:v2.54.1", State: "running", Status: "Up 1 day", Ports: "0.0.0.0:9090->9090/tcp" },
  { ID: "a1b2c3d4e508", Names: "mailpit-dev", Image: "axllent/mailpit:latest", State: "running", Status: "Up 6 hours", Ports: "0.0.0.0:1025->1025/tcp, 0.0.0.0:8025->8025/tcp" },
  { ID: "a1b2c3d4e509", Names: "minio-storage", Image: "minio/minio:latest", State: "running", Status: "Up 4 days", Ports: "0.0.0.0:9000->9000/tcp, 0.0.0.0:9001->9001/tcp" },
  { ID: "a1b2c3d4e510", Names: "rabbitmq-broker", Image: "rabbitmq:3.13-management-alpine", State: "exited", Status: "Exited (0) 3 hours ago", Ports: "" },
  { ID: "a1b2c3d4e511", Names: "keycloak-auth", Image: "quay.io/keycloak/keycloak:25.0", State: "running", Status: "Up 12 hours", Ports: "0.0.0.0:8180->8080/tcp" },
  { ID: "a1b2c3d4e512", Names: "elasticsearch-search", Image: "docker.elastic.co/elasticsearch/elasticsearch:8.15.0", State: "exited", Status: "Exited (137) 1 day ago", Ports: "" },
  { ID: "a1b2c3d4e513", Names: "kibana-logs", Image: "docker.elastic.co/kibana/kibana:8.15.0", State: "exited", Status: "Exited (0) 1 day ago", Ports: "" },
  { ID: "a1b2c3d4e514", Names: "adminer-db-ui", Image: "adminer:4.8.1", State: "running", Status: "Up 45 minutes", Ports: "0.0.0.0:8081->8080/tcp" },
  { ID: "a1b2c3d4e515", Names: "pgadmin-workspace", Image: "dpage/pgadmin4:8.11", State: "paused", Status: "Up 8 hours (Paused)", Ports: "0.0.0.0:5050->80/tcp" },
  { ID: "a1b2c3d4e516", Names: "mariadb-legacy", Image: "mariadb:10.11", State: "exited", Status: "Exited (0) 2 weeks ago", Ports: "" },
  { ID: "a1b2c3d4e517", Names: "mongo-analytics", Image: "mongo:7.0", State: "running", Status: "Up 2 days", Ports: "0.0.0.0:27017->27017/tcp" },
  { ID: "a1b2c3d4e518", Names: "meilisearch-index", Image: "getmeili/meilisearch:v1.10", State: "running", Status: "Up 9 hours", Ports: "0.0.0.0:7700->7700/tcp" },
  { ID: "a1b2c3d4e519", Names: "traefik-edge", Image: "traefik:v3.1", State: "exited", Status: "Exited (0) 5 days ago", Ports: "" },
  { ID: "a1b2c3d4e520", Names: "portainer-agent", Image: "portainer/portainer-ce:2.21.2", State: "running", Status: "Up 7 days", Ports: "0.0.0.0:9443->9443/tcp" },
  { ID: "a1b2c3d4e521", Names: "worker-emails-01", Image: "ghcr.io/example/email-worker:1.4.2", State: "running", Status: "Up 4 hours", Ports: "" },
  { ID: "a1b2c3d4e522", Names: "worker-emails-02", Image: "ghcr.io/example/email-worker:1.4.2", State: "running", Status: "Up 4 hours", Ports: "" },
  { ID: "a1b2c3d4e523", Names: "worker-billing-sync", Image: "ghcr.io/example/billing-sync:2.1.0", State: "restarting", Status: "Restarting (1) 12 seconds ago", Ports: "" },
  { ID: "a1b2c3d4e524", Names: "worker-pdf-generator", Image: "ghcr.io/example/pdf-gen:0.9.5", State: "running", Status: "Up 18 minutes", Ports: "0.0.0.0:4001->4000/tcp" },
  { ID: "a1b2c3d4e525", Names: "cron-daily-backup", Image: "alpine:3.20", State: "exited", Status: "Exited (0) 6 hours ago", Ports: "" },
  { ID: "a1b2c3d4e526", Names: "storybook-design-system", Image: "node:20-slim", State: "running", Status: "Up 2 hours", Ports: "0.0.0.0:6006->6006/tcp" },
  { ID: "a1b2c3d4e527", Names: "docs-vitepress", Image: "node:20-alpine", State: "exited", Status: "Exited (143) 4 days ago", Ports: "" },
  { ID: "a1b2c3d4e528", Names: "python-ml-notebook", Image: "jupyter/scipy-notebook:latest", State: "running", Status: "Up 3 hours", Ports: "0.0.0.0:8888->8888/tcp" },
  { ID: "a1b2c3d4e529", Names: "qdrant-vector-db", Image: "qdrant/qdrant:v1.11.3", State: "running", Status: "Up 2 days", Ports: "0.0.0.0:6333->6333/tcp, 0.0.0.0:6334->6334/tcp" },
  { ID: "a1b2c3d4e530", Names: "ollama-local-llm", Image: "ollama/ollama:0.3.12", State: "exited", Status: "Exited (0) 10 hours ago", Ports: "" },
  { ID: "a1b2c3d4e531", Names: "open-webui", Image: "ghcr.io/open-webui/open-webui:main", State: "exited", Status: "Exited (0) 10 hours ago", Ports: "" },
  { ID: "a1b2c3d4e532", Names: "n8n-automation", Image: "docker.n8n.io/n8nio/n8n:1.60.1", State: "running", Status: "Up 1 day", Ports: "0.0.0.0:5678->5678/tcp" },
  { ID: "a1b2c3d4e533", Names: "gitea-local-git", Image: "gitea/gitea:1.22.2", State: "running", Status: "Up 6 days", Ports: "0.0.0.0:3001->3000/tcp, 0.0.0.0:2222->22/tcp" },
  { ID: "a1b2c3d4e534", Names: "sonarqube-analysis", Image: "sonarqube:10.6-community", State: "exited", Status: "Exited (0) 3 days ago", Ports: "" },
  { ID: "a1b2c3d4e535", Names: "jaeger-tracing", Image: "jaegertracing/all-in-one:1.60", State: "running", Status: "Up 1 day", Ports: "0.0.0.0:16686->16686/tcp" },
  { ID: "a1b2c3d4e536", Names: "caddy-static-server", Image: "caddy:2.8-alpine", State: "running", Status: "Up 30 minutes", Ports: "0.0.0.0:8088->80/tcp" },
  { ID: "a1b2c3d4e537", Names: "redis-commander", Image: "rediscommander/redis-commander:latest", State: "running", Status: "Up 5 days", Ports: "0.0.0.0:8082->8081/tcp" },
  { ID: "a1b2c3d4e538", Names: "kafka-broker-very-long-service-name-test", Image: "confluentinc/cp-kafka:7.7.0", State: "created", Status: "Created", Ports: "" },
  { ID: "a1b2c3d4e539", Names: "clickhouse-events", Image: "clickhouse/clickhouse-server:24.8", State: "running", Status: "Up 14 hours", Ports: "0.0.0.0:8123->8123/tcp, 0.0.0.0:9009->9000/tcp" },
  { ID: "a1b2c3d4e540", Names: "vault-secrets-dev", Image: "hashicorp/vault:1.17", State: "exited", Status: "Exited (0) 1 week ago", Ports: "" },
];

const containers = ref<DockerContainer[]>([]);
const isLoading = ref(false);
const isRefreshing = ref(false);

const {
  filters,
  availableNumbers,
  availableStates,
  availableStatuses,
  filteredContainers,
  hasActiveFilters,
  resetFilters,
} = useContainerFilters(containers);

const fetchContainers = async () => {
  try {
    if (USE_MOCK_CONTAINERS) {
      containers.value = mockContainers.map((container) => ({ ...container }));
      return;
    }

    const result = await invoke("get_containers");
    containers.value = result as DockerContainer[];
  } catch (error) {
    console.error("Erreur lors de la récupération des conteneurs Docker :", error);
  }
}

const getContainers = async () => {
  isLoading.value = true;

  try {
    await fetchContainers();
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
    await fetchContainers();
  } finally {
    isRefreshing.value = false;
  }
}

const isContainerNotRunning = (container: DockerContainer): boolean => {
  return container.State !== "running";
}

const startContainer = async (containerId: string) => {
  if (USE_MOCK_CONTAINERS) {
    const container = containers.value.find((item) => item.ID === containerId);
    if (container) {
      container.State = "running";
      container.Status = "Up just now";
    }
    return;
  }

  try {
    await invoke("start_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors du démarrage du conteneur ${containerId} :`, error);
  }
}

const stopContainer = async (containerId: string) => {
  if (USE_MOCK_CONTAINERS) {
    const container = containers.value.find((item) => item.ID === containerId);
    if (container) {
      container.State = "exited";
      container.Status = "Exited (0) just now";
    }
    return;
  }

  try {
    await invoke("stop_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors de l'arrêt du conteneur ${containerId} :`, error);
  }
}

const restartContainer = async (containerId: string) => {
  if (USE_MOCK_CONTAINERS) {
    const container = containers.value.find((item) => item.ID === containerId);
    if (container) {
      container.State = "running";
      container.Status = "Up 1 second";
    }
    return;
  }

  try {
    await invoke("restart_container", { containerId });
    await getContainers();
  } catch (error) {
    console.error(`Erreur lors du redémarrage du conteneur ${containerId} :`, error);
  }
}

const removeContainer = async (containerId: string) => {
  if (USE_MOCK_CONTAINERS) {
    containers.value = containers.value.filter((item) => item.ID !== containerId);
    return;
  }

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
                <Stop v-else @stop="stopContainer(container.ID)" />
                <Refresh @refresh="restartContainer(container.ID)" />
                <Follow :disabled="isContainerNotRunning(container)" @follow="followContainerPort(container)" />
                <Delete @delete="removeContainer(container.ID)" />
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
              <button
                type="button"
                class="table-filter-reset"
                :disabled="!hasActiveFilters"
                @click="resetFilters"
              >
                Réinitialiser
              </button>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- TODO: Add modals for each icons (when clicked and when the action is triggered) -->
    <!-- TODO: can select and manage multiple containers with selection -->
    <!-- TODO: Can click on images -->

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