<script setup lang="ts">
defineProps<{
  isDockerRunning: boolean;
}>();
</script>

<template>
  <header>
    <div class="d-flex align-items-center">
      <img src="../../src-tauri/icons/128x128.png" alt="RepoDock Logo" width="64" height="64" class="me-2" />
      <h1 class="h3">RepoDock</h1>
    </div>
    <span class="docker-status" :class="{ 'is-running': isDockerRunning, 'is-stopped': !isDockerRunning }" role="status" aria-live="polite">
      <span class="status-dot" aria-hidden="true"></span>
      {{ isDockerRunning ? 'Docker actif' : 'Docker arrêté' }}
    </span>
  </header>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: var(--app-background);
    padding: 1.5vw;
    position: sticky;
    top: 0;
    border-bottom: 1px solid var(--ui-border);
}

h1 {
    margin: 0;
}

.docker-status {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
}

.docker-status.is-running {
    color: var(--green-11);
}

.docker-status.is-stopped {
    color: var(--red-11);
}

.status-dot {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background-color: currentColor;
}

</style>