<script setup lang="ts">
defineProps<{
  to: string;
  disabled?: boolean;
}>();

</script>

<template>
  <router-link
    v-if="!disabled"
    class="nav-link"
    :to="to"
    active-class="active"
    exact-active-class="active"
  >
    <slot />
  </router-link>
  <span v-else class="nav-link disabled" aria-disabled="true" tabindex="-1">
    <slot />
  </span>
</template>