<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'success' | 'danger' | 'warning',
  type?: 'button' | 'submit' | 'reset',
  disabled?: boolean,
  width?: number,
}>(), {
  variant: 'primary',
  type: 'button',
  disabled: false,
  width: 150,
});
</script>

<template>
  <button class="btn" :class="`btn--${variant}`" :type="type" :disabled="disabled" :style="{ width: `${width}px` }">
    <slot />
  </button>
</template>

<style scoped>
.btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background-color: var(--bg);
  font: inherit;
  cursor: pointer;
  transition: opacity 0.15s, background-color 0.15s;
}

.btn:hover:not(:disabled) {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
}

.btn:active:not(:disabled) {
  background-color: var(--bg-active);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Each variant defines its own variables */
.btn--primary {
  --bg: var(--indigo-3);
  --bg-hover: var(--indigo-4);
  --bg-active: var(--indigo-5);
  --border: var(--indigo-7);
  --border-hover: var(--indigo-8);
}

.btn--success {
  --bg: var(--green-3);
  --bg-hover: var(--green-4);
  --bg-active: var(--green-5);
  --border: var(--green-7);
  --border-hover: var(--green-8);
}

.btn--danger {
  --bg: var(--red-3);
  --bg-hover: var(--red-4);
  --bg-active: var(--red-5);
  --border: var(--red-7);
  --border-hover: var(--red-8);
}

.btn--warning {
  --bg: var(--yellow-3);
  --bg-hover: var(--yellow-4);
  --bg-active: var(--yellow-5);
  --border: var(--yellow-7);
  --border-hover: var(--yellow-8);
}
</style>