<script setup lang="ts">
import { inject, onMounted, ref, onUnmounted } from 'vue';
import { useFullscreen } from '@vueuse/core';
import type { Ref } from 'vue';
import type { ViewState } from '../../App.vue';
import { ChevronLeft, HelpCircle, Maximize, Minimize } from 'lucide-vue-next';
import GameBoard from '../game/GameBoard.vue';
import ItemBar from '../ui/ItemBar.vue';
import GameResultDialog from '../dialogs/GameResultDialog.vue';
import HelpDialog from '../dialogs/HelpDialog.vue';
import { useGameLogic } from '../../composables/useGameLogic';
import gsap from 'gsap';

const currentView = inject('currentView') as Ref<ViewState>;
const selectedMode = inject('selectedMode') as Ref<'daily' | 'random' | 'pack' | null>;
const seedParam = inject('seedParam') as Ref<string>;
const difficultyParam = inject('difficultyParam') as Ref<'easy'|'normal'|'hard'>;

const { 
  gameState, 
  currentNumber, 
  initGame 
} = useGameLogic();

const mainContainer = ref<HTMLElement | null>(null);
const showHelp = ref(false);
const { isFullscreen, toggle } = useFullscreen();

const timeMs = ref(0);
let timer: any = null;

const startGame = () => {
  initGame(seedParam.value, difficultyParam.value);
  timeMs.value = 0;
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (gameState.value && !gameState.value.isWon) {
      timeMs.value += 100;
    }
  }, 100);
};

onMounted(() => {
  startGame();
  if (mainContainer.value) {
    gsap.fromTo(mainContainer.value, { opacity: 0 }, { opacity: 1, duration: 0.6 });
  }
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});

const goBack = () => {
  if (selectedMode.value === 'pack') {
    currentView.value = 'LevelSelect';
  } else {
    currentView.value = 'Menu';
  }
};

const getSeedShort = () => {
  return typeof seedParam.value === 'string' ? seedParam.value.substring(0, 5) : '';
};

</script>

<template>
  <div class="flex flex-col h-full w-full max-w-lg mx-auto relative z-10" ref="mainContainer">
    
    <!-- 顶栏 -->
    <div class="flex items-center justify-between p-6 z-20">
      <div class="flex items-center gap-2">
        <button 
          @click="goBack"
          class="p-2 -ml-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-full transition-colors active:scale-95"
        >
          <ChevronLeft :size="24" />
        </button>
        <button 
          @click="toggle"
          class="p-2 text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 rounded-full transition-colors active:scale-95"
        >
          <component :is="isFullscreen ? Minimize : Maximize" :size="20" />
        </button>
      </div>

      <div v-if="gameState" class="text-zinc-500 font-mono text-sm tracking-widest uppercase">
        {{ gameState.gridSize }}x{{ gameState.gridSize }} SEED:{{ getSeedShort() }}
      </div>
      <button 
        @click="showHelp = true"
        class="p-2 -mr-2 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-full transition-colors active:scale-95"
      >
        <HelpCircle :size="24" />
      </button>
    </div>

    <!-- 进度提示 -->
    <div class="px-6 pb-4 flex justify-between items-end z-20" v-if="gameState">
        <div>
          <p class="text-3xl font-bold text-zinc-100 font-mono">
            {{ currentNumber }} <span class="text-lg text-zinc-600">/ {{ gameState.gridSize * gameState.gridSize }}</span>
          </p>
        </div>
        <div class="w-1/2 h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800 relative bottom-1.5">
          <div 
            class="h-full bg-emerald-500 transition-all duration-300 ease-out" 
            :style="{ width: `${(currentNumber / (gameState.gridSize * gameState.gridSize)) * 100}%` }"
          />
        </div>
    </div>

    <!-- 核心游玩区 -->
    <main class="flex-1 flex flex-col justify-center items-center px-4 z-20">
      <div class="w-full aspect-square relative z-10 mx-auto max-w-md touch-none select-none" v-if="gameState">
        <GameBoard />
      </div>
    </main>

    <!-- 底部道具栏 -->
    <ItemBar class="z-20 p-6 pb-10" />

    <!-- 氛围背景 (与 1.tsx 完全一致) -->
    <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-900/10 rounded-full blur-[120px] mix-blend-screen"></div>
        <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-900/10 rounded-full blur-[100px] mix-blend-screen"></div>
    </div>

    <!-- 结算弹窗 -->
    <GameResultDialog v-if="gameState?.isWon" :timeMs="timeMs" @restart="startGame" @back="goBack" />

    <!-- 玩法说明弹窗 -->
    <HelpDialog :show="showHelp" @close="showHelp = false" />
  </div>
</template>
