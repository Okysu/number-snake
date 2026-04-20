<script setup lang="ts">
import { useGameLogic } from '../../composables/useGameLogic';

const { gameState, currentNumber } = useGameLogic();

// Helper to determine cell outer classes
const getCellClass = (r: number, c: number) => {
  if (!gameState.value) return '';
  const cell = gameState.value.grid[r]![c]!;
  
  const inPath = cell.isActive;
  const isHead = inPath && cell.currentNumber === currentNumber.value;
  const isCheckpoint = cell.isPreset;
  const isHint = gameState.value.hintCells?.some(p => p.r === r && p.c === c);
  
  let bgClass = "bg-zinc-900 border border-zinc-800";

  if (inPath) {
    bgClass = isHead ? "bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)] border-emerald-400" : "bg-emerald-900/40 border-emerald-700/50";
  } else if (isHint) {
    bgClass = "bg-amber-500/20 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)] animate-pulse z-20";
  } else if (isCheckpoint) {
    bgClass = "bg-zinc-800 border-zinc-700 hover:bg-zinc-800/80";
  }

  return `${bgClass} ${isHead || isHint ? 'scale-110 z-30' : 'scale-100'}`;
};

const getTextClass = (r: number, c: number) => {
  if (!gameState.value) return '';
  const cell = gameState.value.grid[r]![c]!;
  
  const inPath = cell.isActive;
  const isHead = inPath && cell.currentNumber === currentNumber.value;
  const isCheckpoint = cell.isPreset;
  const isHint = gameState.value.hintCells?.some(p => p.r === r && p.c === c);
  const isStart = isCheckpoint && cell.presetNumber === 1;

  if (inPath) {
    return isHead ? "text-zinc-950 font-bold" : "text-emerald-300";
  } else if (isHint) {
    return "text-amber-400 font-bold drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]";
  } else if (isCheckpoint) {
    return isStart ? "text-emerald-400 font-bold animate-pulse" : "text-zinc-400 font-semibold";
  }
  return "text-zinc-600";
};

const getNumber = (r: number, c: number) => {
  if (!gameState.value) return '';
  const cell = gameState.value.grid[r]![c]!;
  if (cell.isActive) return cell.currentNumber;
  if (cell.isPreset) return cell.presetNumber;
  return '';
};

</script>

<template>
  <div 
    class="grid w-full h-full gap-2 p-2 relative z-20"
    :style="{ 
      gridTemplateColumns: `repeat(${gameState?.gridSize || 5}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${gameState?.gridSize || 5}, minmax(0, 1fr))`
    }"
    v-if="gameState"
  >
    <template v-for="(row, r) in gameState.grid" :key="`row-${r}`">
      <div 
        v-for="(cell, c) in row" :key="`cell-${r}-${c}`"
        :data-r="r"
        :data-c="c"
        class="relative flex items-center justify-center rounded-xl transition-all duration-200"
        :class="getCellClass(r, c)"
      >
        <div class="pointer-events-none select-none text-xl sm:text-2xl transition-colors duration-150" :class="getTextClass(r, c)">
          {{ getNumber(r, c) }}
        </div>
        
        <!-- 空白格子的装饰点 -->
        <div v-if="!cell.isActive && !cell.isPreset" class="w-1.5 h-1.5 rounded-full bg-zinc-800 pointer-events-none absolute"></div>
      </div>
    </template>
  </div>
</template>
