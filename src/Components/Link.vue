<script setup lang="ts">
defineProps<{
  to: string;
}>();

</script>

<template>
  <router-link class="router" :to="to">
    <slot />
  </router-link>
</template>

<style scoped>
.router {
    color: var(--indigo-11);
    text-decoration: underline;
    cursor: pointer;
}

.router:hover {
    color: var(--indigo-12);
}
</style>