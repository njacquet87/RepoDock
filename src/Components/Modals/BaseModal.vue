<script setup lang="ts">
import AppButton from '../AppButton.vue';

defineProps<{
  title: string,
  subtitle?: string,
  confirmText: string,
  cancelText: string,
  disabled?: boolean
}>();

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();
</script>

<template>
    <div class="modal-backdrop fade show"></div>
    <div class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true" @click.self="!disabled && emit('cancel')">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header text-center border-bottom-0">
                    <h5 class="modal-title">{{ title }}</h5>
                </div>
                <div v-if="subtitle" class="modal-body text-center">
                    <p class="small">{{ subtitle }}</p>
                </div>
                <div class="modal-footer align-items-center justify-content-center border-top-0">
                    <AppButton :variant="'danger'" :disabled="disabled" @click="emit('cancel')">{{ cancelText }}</AppButton>
                    <AppButton :variant="'success'" :disabled="disabled" @click="emit('confirm')">{{ confirmText }}</AppButton>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.modal {
  --bs-modal-bg: var(--body-bg);
  --bs-modal-color: var(--high-contrast-text);
  --bs-modal-border-color: grey;
}
</style>