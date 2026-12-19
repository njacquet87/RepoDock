<script setup lang="ts">

withDefaults(defineProps<{
  spinning?: boolean;
  size?: number;
}>(), {
  spinning: false,
});

const emit = defineEmits<{
  (e: 'refresh'): void;
}>();

const refresh = () => {
  emit('refresh');
};

</script>

<template>
    <div @click="refresh" class="icon refresh-icon" :style="size ? { width: `${size}px`, height: `${size}px` } : undefined">
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="currentColor" class="bi bi-arrow-repeat" :class="{ 'is-spinning': spinning }" viewBox="0 0 16 16">
            <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41m-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9"/>
            <path fill-rule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5 5 0 0 0 8 3M3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9z"/>
        </svg>
    </div>
</template>

<style scoped>
.refresh-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.is-spinning {
  animation: refresh-spin 0.9s linear infinite;
}

@keyframes refresh-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>