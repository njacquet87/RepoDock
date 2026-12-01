<script setup lang="ts">
import { openUrl } from '@tauri-apps/plugin-opener';

const actualYear = new Date().getFullYear();
const githubUrl = "https://github.com/njacquet87/RepoDock";

const openGithub = async () => {
    try {
        await openUrl(githubUrl);
    } catch (error) {
        console.error("Impossible d'ouvrir le dépôt GitHub :", error);
    }
};

</script>

<template>
    <footer class="d-flex gap-2 align-items-center">
        <p class="mb-0">{{ actualYear }} RepoDock.</p>
        <a :href="githubUrl" aria-label="Ouvrir le dépôt RepoDock sur GitHub" @click.prevent="openGithub">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-github">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
            </svg>
        </a>
    </footer>
</template>

<style scoped>
footer {
    background-color: var(--app-background);
    padding: 1.5vw;
    position: sticky;
    bottom: 0;
    border-top: 1px solid var(--ui-border);
}

a {
    color: var(--high-contrast-text);
}

a:hover {
    color: var(--low-contrast-text);
}

</style>