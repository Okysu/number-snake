<script setup lang="ts">
import { inject, onMounted, onUnmounted, ref } from 'vue';
import type { Ref } from 'vue';
import type { ViewState } from '../../App.vue';
import { ChevronLeft, Play, Pause } from 'lucide-vue-next';
import GameBoard from '../game/GameBoard.vue';
import { useGameLogic } from '../../composables/useGameLogic';
import gsap from 'gsap';

const currentView = inject('currentView') as Ref<ViewState>;
const seedParam = inject('seedParam') as Ref<string>;
const difficultyParam = inject('difficultyParam') as Ref<'easy' | 'normal' | 'hard'>;

const { initGame, gameState, solutionPath } = useGameLogic();

const mainContainer = ref<HTMLElement | null>(null);

const demoLoaded = ref(false);
const demoPlaying = ref(false);
const demoMax = ref(0);
const demoProgress = ref(0);
let demoTimer: any = null;

onMounted(() => {
  if (mainContainer.value) {
    gsap.fromTo(mainContainer.value, { opacity: 0 }, { opacity: 1, duration: 0.6 });
  }

  // Load level based on Seed
  initGame(seedParam.value, difficultyParam.value || 'normal');

  if (gameState.value && solutionPath.value) {
    demoMax.value = solutionPath.value.length;
    demoProgress.value = 0;
    demoLoaded.value = true;
    demoPlaying.value = false;
    updateDemoBoard(0);
  }
});

const goBack = () => {
  currentView.value = 'Menu';
};

const updateDemoBoard = (progress: number) => {
  if (!gameState.value || !solutionPath.value) return;

  for (const row of gameState.value.grid) {
    for (const cell of row) {
      if (cell) {
        cell.isActive = false;
        cell.currentNumber = null;
      }
    }
  }

  const currentPath = solutionPath.value.slice(0, progress);
  gameState.value.path = currentPath;

  for (let i = 0; i < currentPath.length; i++) {
    const p = currentPath[i];
    if (!p) continue;
    const cell = gameState.value.grid[p.r]?.[p.c];
    if (cell) {
      cell.isActive = true;
      cell.currentNumber = i + 1;
    }
  }
};

const onDemoSliderChange = () => {
  if (demoPlaying.value) pauseDemo();
  updateDemoBoard(Number(demoProgress.value));
};

const toggleDemoPlay = () => {
  if (demoPlaying.value) pauseDemo();
  else playDemo();
};

const playDemo = () => {
  demoPlaying.value = true;
  if (demoProgress.value >= demoMax.value) {
    demoProgress.value = 0;
  }
  demoTimer = setInterval(() => {
    if (demoProgress.value < demoMax.value) {
      demoProgress.value = Number(demoProgress.value) + 1;
      updateDemoBoard(demoProgress.value);
    } else {
      pauseDemo();
    }
  }, 300);
};

const pauseDemo = () => {
  demoPlaying.value = false;
  if (demoTimer) clearInterval(demoTimer);
};

onUnmounted(() => {
  if (demoTimer) clearInterval(demoTimer);
});

</script>

<template>
  <div class="flex flex-col h-full w-full max-w-lg mx-auto relative z-10" ref="mainContainer">

    <!-- 顶栏 -->
    <div class="flex items-center justify-between p-6 z-20">
      <div class="flex items-center gap-2">
        <button @click="goBack"
          class="p-2 -ml-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-full transition-colors active:scale-95">
          <ChevronLeft :size="24" />
        </button>
      </div>
      <div v-if="gameState" class="text-zinc-500 font-mono text-sm tracking-widest uppercase">
        SEED:{{ seedParam }}
      </div>
      <div class="w-10"></div> <!-- 占位平衡 -->
    </div>

    <!-- 核心游玩区 (仅供演示) -->
    <main class="flex-1 flex flex-col justify-center items-center px-4 z-20">
      <div class="w-full aspect-square relative z-10 mx-auto max-w-md touch-none pointer-events-none" v-if="gameState">
        <GameBoard />
      </div>
    </main>

    <!-- 演示控制台 -->
    <div class="p-6 pb-12 z-20">
      <div class="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl">
        <h3 class="text-zinc-100 font-bold mb-4">自动演示进度</h3>
        <div class="flex items-center gap-4">
          <button @click="toggleDemoPlay"
            class="w-12 h-12 flex items-center justify-center bg-emerald-500/20 text-emerald-400 rounded-full hover:bg-emerald-500/30 transition-colors flex-shrink-0 active:scale-95">
            <Pause v-if="demoPlaying" :size="22" fill="currentColor" stroke-width="0" />
            <Play v-else :size="22" fill="currentColor" stroke-width="0" class="ml-1" />
          </button>
          <input type="range" min="0" :max="demoMax" v-model="demoProgress" @input="onDemoSliderChange"
            class="flex-1 h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 transition-colors" />
          <span class="text-sm font-mono text-right text-zinc-400 whitespace-nowrap flex-shrink-0 min-w-[4.5rem]">{{ demoProgress }} / {{ demoMax }}</span>
        </div>
      </div>
    </div>

    <!-- 氛围背景 -->
    <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-900/10 rounded-full blur-[120px] mix-blend-screen">
      </div>
      <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-900/10 rounded-full blur-[100px] mix-blend-screen">
      </div>
    </div>
  </div>
</template>
