<script setup lang="ts">
import { useToast } from '../../composables/useToast';
const { isVisible, message } = useToast();
</script>

<template>
  <transition name="toast-fade">
    <div v-if="isVisible" class="fixed top-12 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-emerald-500 text-zinc-950 font-bold rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)] whitespace-nowrap text-sm pointer-events-none">
      {{ message }}
    </div>
  </transition>
</template>

<style scoped>
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px);
}
</style>
