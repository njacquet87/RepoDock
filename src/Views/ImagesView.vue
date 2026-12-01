<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { onMounted } from "vue";

const images = ref<string[]>([]);
const isLoading = ref(false);
const isRefreshing = ref(false);

//TODO: Add a function to get the list of images from Docker

</script>

<template>
  <main>
    <h1>Liste des images Docker</h1>
    <p>Cette fonctionnalité est en cours de développement.</p>
  </main>
</template>