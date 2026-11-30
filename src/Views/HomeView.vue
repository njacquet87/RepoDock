<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";
import Link from '../Components/Link.vue'
import AppButton from '../Components/AppButton.vue';

const greetMsg = ref("");

async function greet() {
  if (greetMsg.value !== "") {
    greetMsg.value = "";
  } else {
    greetMsg.value = await invoke("greet");
  }
}

</script>

<template>
  <main>
    <h1>Hello, World!</h1>

    <AppButton @click="greet">Greet</AppButton>
    <AppButton variant="success">Valider</AppButton>
    <AppButton variant="warning">Annuler</AppButton>
    <AppButton variant="danger">Supprimer</AppButton>
    
    <p>{{ greetMsg }}</p>

    <Link to="/test">test</Link>

  </main>
</template>

<style scoped>
</style>