<script setup lang="ts">
import Header from './Components/Header.vue';
import Footer from './Components/Footer.vue';

</script>

<template>
  <main>
    <Header />
    <router-view />
    <Footer />
  </main>
</template>

<style scoped>
main {
    background-color: var(--body-bg);
    color: var(--indigo-12);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

</style>