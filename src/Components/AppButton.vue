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
  color: var(--color);
  box-shadow: 1.5px 5px 0 var(--border);
}

.btn:hover:not(:disabled) {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--color-hover);
}

.btn:active:not(:disabled) {
  background-color: var(--bg-active);
  box-shadow: none;
  transform: translateY(5px);

}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Each variant defines its own variables */
.btn--primary {
  --bg: var(--color-3);
  --bg-hover: var(--color-4);
  --bg-active: var(--color-5);
  --border: var(--color-7);
  --border-hover: var(--color-8);
  --color: var(--color-11);
  --color-hover: var(--color-12);
}

.btn--success {
  --bg: var(--green-3);
  --bg-hover: var(--green-4);
  --bg-active: var(--green-5);
  --border: var(--green-7);
  --border-hover: var(--green-8);
  --color: var(--green-11);
  --color-hover: var(--green-12);
}

.btn--danger {
  --bg: var(--red-3);
  --bg-hover: var(--red-4);
  --bg-active: var(--red-5);
  --border: var(--red-7);
  --border-hover: var(--red-8);
  --color: var(--red-11);
  --color-hover: var(--red-12);
}

.btn--warning {
  --bg: var(--yellow-3);
  --bg-hover: var(--yellow-4);
  --bg-active: var(--yellow-5);
  --border: var(--yellow-7);
  --border-hover: var(--yellow-8);
  --color: var(--yellow-11);
  --color-hover: var(--yellow-12);
}
</style>