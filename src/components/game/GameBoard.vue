<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useGameLogic } from '../../composables/useGameLogic';
import { useVibrate } from '@vueuse/core';
import GridLayer from './GridLayer.vue';
import PathLayer from './PathLayer.vue';

const { gameState, attemptEnter } = useGameLogic();
const { vibrate, isSupported } = useVibrate();

const boardRef = ref<HTMLElement | null>(null);
const isDrawing = ref(false);

const handlePointerDown = (e: PointerEvent) => {
  isDrawing.value = true;
  processPointerEvent(e);
};

const handlePointerMove = (e: PointerEvent) => {
  if (!isDrawing.value) return;
  processPointerEvent(e);
};

const handlePointerUp = () => {
  isDrawing.value = false;
};

const processPointerEvent = (e: PointerEvent) => {
  if (!gameState.value) return;
  
  const el = document.elementFromPoint(e.clientX, e.clientY);
  if (el && el.hasAttribute('data-r') && el.hasAttribute('data-c')) {
    const r = parseInt(el.getAttribute('data-r')!, 10);
    const c = parseInt(el.getAttribute('data-c')!, 10);
    
    const size = gameState.value.gridSize;
    if (r >= 0 && r < size && c >= 0 && c < size) {
      const prevLen = gameState.value.path.length;
      attemptEnter(r, c);
      const newLen = gameState.value.path.length;
      
      if (newLen !== prevLen && isSupported.value) {
        vibrate(newLen > prevLen ? 30 : 50);
      }
    }
  }
};

onMounted(() => {
  window.addEventListener('pointerup', handlePointerUp);
});

onUnmounted(() => {
  window.removeEventListener('pointerup', handlePointerUp);
});
</script>

<template>
  <div 
    class="w-full h-full relative touch-none"
    ref="boardRef"
    @pointerdown.prevent="handlePointerDown"
    @pointermove.prevent="handlePointerMove"
  >
    <GridLayer />
    <PathLayer />
  </div>
</template>
