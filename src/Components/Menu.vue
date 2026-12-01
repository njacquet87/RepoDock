<script setup lang="ts">
import Link from '../Components/Link.vue'

defineProps<{
    isDockerRunning: boolean;
}>();

</script>

<template>
    <aside class="app-sidebar" aria-label="Navigation principale">
        <nav>
            <ul class="nav flex-row flex-wrap flex-md-column gap-2">
                <li><Link to="/home">Accueil</Link></li>
                <li><Link to="/containers" :disabled="!isDockerRunning">Conteneurs</Link></li>
                <li><Link to="/images" :disabled="!isDockerRunning">Images</Link></li>
                <li><Link to="/network" :disabled="!isDockerRunning">Réseau</Link></li>
                <li><Link to="/volumes" :disabled="!isDockerRunning">Volumes</Link></li>
                <li><Link to="/stats" :disabled="!isDockerRunning">Statistiques</Link></li>
            </ul>
        </nav>
    </aside>
</template>

<style scoped>

.app-sidebar {
    width: 16rem;
    background-color: var(--subtle-background);
    border-radius-top-right: 0.75rem;
    border-radius-bottom-right: 0.75rem;
    padding: 1vw;
    border-right: 1px solid var(--ui-border);    
}

.app-sidebar .nav-link {
    color: var(--low-contrast-text);
    border: 1px solid transparent;
    border-radius: 0.5rem;
    padding: 0.65rem 0.85rem;
    text-decoration: underline;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.app-sidebar .nav-link:hover:not(.disabled) {
    color: var(--high-contrast-text);
    background-color: var(--hovered-ui-background);
    border-color: var(--hovered-ui-border);
}

.app-sidebar .nav-link.active {
    color: var(--high-contrast-text);
    background-color: var(--active-ui-background);
    border-color: var(--ui-border);
}

.app-sidebar .nav-link.disabled {
    color: var(--low-contrast-text);
    opacity: 0.45;
    cursor: not-allowed;
}

</style>