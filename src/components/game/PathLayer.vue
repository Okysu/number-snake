<script setup lang="ts">
import { computed } from 'vue';
import { useGameLogic } from '../../composables/useGameLogic';

const { gameState, solutionPath } = useGameLogic();

// 使用 0-100 面板的绝对数值坐标
const getPointCoord = (r: number, c: number) => {
  if (!gameState.value) return '0,0';
  const size = gameState.value.gridSize;
  const x = (c + 0.5) / size * 100;
  const y = (r + 0.5) / size * 100;
  return `${x},${y}`;
};

const pathPoints = computed(() => {
  if (!gameState.value || gameState.value.path.length === 0) return '';
  const pts = gameState.value.path.map(p => getPointCoord(p.r, p.c));
  return pts.join(', ');
});

const frozenPathPoints = computed(() => {
  if (!gameState.value || !gameState.value.frozenPath || gameState.value.frozenPath.length === 0) return '';
  const pts = gameState.value.frozenPath.map(p => getPointCoord(p.r, p.c));
  return pts.join(', ');
});

const solutionPathPoints = computed(() => {
  if (!gameState.value || !gameState.value.xrayActiveUntil) return '';
  const pts = solutionPath.value.map(p => getPointCoord(p.r, p.c));
  return pts.join(', ');
});

const hintPathPoints = computed(() => {
  const state = gameState.value;
  if (!state || !state.hintCells || state.hintCells.length === 0 || state.path.length === 0) return '';
  const last = state.path[state.path.length - 1];
  if (!last) return '';
  const nextTarget = state.hintCells[0];
  if (!nextTarget) return '';
  
  return `${getPointCoord(last.r, last.c)}, ${getPointCoord(nextTarget.r, nextTarget.c)}`;
});

</script>

<template>
  <svg 
    v-if="gameState"
    class="absolute inset-0 w-full h-full pointer-events-none z-10"
    style="filter: drop-shadow(0 0 4px rgba(52,211,153,0.5))"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
  >
    <!-- Solution Path (Xray) -->
    <polyline 
      v-if="solutionPathPoints"
      :points="solutionPathPoints"
      fill="none"
      stroke="rgba(167, 139, 250, 0.5)" 
      stroke-width="3"
      vector-effect="non-scaling-stroke"
      stroke-linecap="round" 
      stroke-linejoin="round"
      stroke-dasharray="8 8"
    />

    <!-- Frozen Path -->
    <polyline 
      v-if="frozenPathPoints"
      :points="frozenPathPoints"
      fill="none"
      stroke="rgba(82, 82, 91, 0.8)" 
      stroke-width="3"
      vector-effect="non-scaling-stroke"
      stroke-linecap="round" 
      stroke-linejoin="round"
      stroke-dasharray="6 4"
    />

    <!-- Hint Next Step Path -->
    <polyline 
      v-if="hintPathPoints"
      :points="hintPathPoints"
      fill="none"
      stroke="rgba(251, 191, 36, 0.8)" 
      stroke-width="3"
      vector-effect="non-scaling-stroke"
      stroke-linecap="round" 
      stroke-linejoin="round"
      stroke-dasharray="10 6"
      class="animate-pulse"
    />

    <!-- Main Path -->
    <polyline 
      :points="pathPoints"
      fill="none"
      stroke="#34d399" 
      stroke-width="4"
      vector-effect="non-scaling-stroke"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="transition-all duration-150 ease-out"
    />
  </svg>
</template>
