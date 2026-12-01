<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";

const volumes = ref<string[]>([]);
const isLoading = ref(false);
const isRefreshing = ref(false);

//TODO: Add a function to get the list of volumes from Docker

</script>

<template>
  <main>
    <h1>Liste des volumes Docker</h1>
    <p>Cette fonctionnalité est en cours de développement.</p>
  </main>
</template>