<script setup lang="ts">

withDefaults(defineProps<{
    disabled?: boolean,
}>(), {
    disabled: false,
});

const emit = defineEmits<{
  (e: 'follow'): void;
}>();

const refresh = () => {
  emit('follow');
};

</script>

<template>
    <div @click="refresh" class="follow" :class="{ 'disabled': disabled }">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-arrow-up-right-square-fill" viewBox="0 0 16 16">
            <path d="M14 0a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zM5.904 10.803 10 6.707v2.768a.5.5 0 0 0 1 0V5.5a.5.5 0 0 0-.5-.5H6.525a.5.5 0 1 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 .707.707"/>
        </svg>
    </div>
</template>

<style scoped> 
.follow {
    cursor: pointer;
}

.disabled {
    cursor: not-allowed;
    opacity: 0.5;
}
</style>