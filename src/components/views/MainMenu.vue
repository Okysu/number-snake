<script setup lang="ts">
import { inject, onMounted, onUnmounted, ref, computed } from 'vue';
import type { Ref } from 'vue';
import type { ViewState } from '../../App.vue';
import { Play, Calendar, Trophy, List, Store, Film, Settings } from 'lucide-vue-next';
import { useStorage } from '../../composables/useStorage';
import { encodeLevelSeed, getRandomSizeForDifficulty } from '../../composables/useLevelGenerator';
import { recommendDifficulty } from '../../utils/starCalc';
import StoreDialog from '../dialogs/StoreDialog.vue';
import DemoDialog from '../dialogs/DemoDialog.vue';
import SettingsDialog from '../dialogs/SettingsDialog.vue';
import gsap from 'gsap';

const currentView = inject('currentView') as Ref<ViewState>;
const selectedMode = inject('selectedMode') as Ref<'daily' | 'random' | 'pack' | null>;
const seedParam = inject('seedParam') as Ref<string>;
const difficultyParam = inject('difficultyParam') as Ref<'easy' | 'normal' | 'hard'>;

const { profile, settings } = useStorage();
const menuContainer = ref<HTMLElement | null>(null);
const showStore = ref(false);
const showDemoDialog = ref(false);
const showSettingsDialog = ref(false);

const recommendedDiff = computed(() => recommendDifficulty(profile.value.totalStars));

const DIFF_LABEL: Record<string, string> = {
  easy: '入门',
  normal: '进阶',
  hard: '极限',
};

const handleDemoSubmit = (seed: string) => {
  seedParam.value = seed;
  difficultyParam.value = 'normal';
  currentView.value = 'Demo';
};

onMounted(() => {
  if (menuContainer.value) {
    gsap.fromTo(
      menuContainer.value.children,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out' }
    );
  }
});

const startRandomGame = () => {
  const difficulty = recommendedDiff.value;
  const payload = Math.random().toString(36).substring(2, 10);
  const size = getRandomSizeForDifficulty(payload, difficulty, settings.value.customSize);
  selectedMode.value = 'random';
  seedParam.value = encodeLevelSeed(difficulty, size, payload);
  difficultyParam.value = difficulty;
  currentView.value = 'Game';
};

const startDailyChallenge = () => {
  const difficulty: 'easy' | 'normal' | 'hard' = 'hard';
  const payload = new Date().toISOString().split('T')[0] ?? '';
  const size = getRandomSizeForDifficulty(payload, difficulty);
  selectedMode.value = 'daily';
  seedParam.value = encodeLevelSeed(difficulty, size, payload);
  difficultyParam.value = difficulty;
  currentView.value = 'Game';
};

const openLevelSelect = () => {
  selectedMode.value = 'pack';
  currentView.value = 'LevelSelect';
};

</script>

<template>
  <div
    class="flex flex-col items-center justify-center w-full h-full p-6 bg-zinc-950 text-zinc-100 font-sans relative z-10"
    ref="menuContainer">
    <!-- Settings Button Top Left -->
    <button @click="showSettingsDialog = true"
      class="absolute top-6 left-6 p-3 text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-full hover:text-emerald-400 hover:border-emerald-400/50 hover:bg-emerald-400/10 transition-all active:scale-95 shadow-[0_0_15px_rgba(0,0,0,0.5)] z-20 focus:outline-none">
      <Settings :size="22" />
    </button>
    
    <!-- Store Button Top Right -->
    <button @click="showStore = true"
      class="absolute top-6 right-6 p-3 text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-full hover:text-amber-400 hover:border-amber-400/50 hover:bg-amber-400/10 transition-all active:scale-95 shadow-[0_0_15px_rgba(0,0,0,0.5)] z-20 focus:outline-none">
      <Store :size="22" />
    </button>

    <div class="mb-16 text-center">
      <div class="flex justify-center mb-4">
        <div
          class="relative w-24 h-24 flex items-center justify-center bg-zinc-900 rounded-3xl shadow-[0_0_40px_rgba(16,185,129,0.2)] border border-emerald-900/50">
          <div class="text-4xl font-bold text-emerald-400">1</div>
          <svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
            <path d="M 30,70 L 70,30" stroke="rgba(52,211,153,0.5)" stroke-width="4" stroke-linecap="round" />
          </svg>
        </div>
      </div>
    </div>

    <div class="w-full max-w-sm space-y-4">
      <button @click="openLevelSelect"
        class="w-full relative group overflow-hidden flex items-center justify-between p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 transition-all active:scale-[0.98]">
        <div class="flex items-center gap-4 relative z-10">
          <div class="p-2 bg-amber-500/10 rounded-xl text-amber-500">
            <List :size="24" />
          </div>
          <div class="text-left">
            <h2 class="text-lg font-semibold">精选关卡</h2>
            <p class="text-xs text-zinc-400">循序渐进的烧脑之旅</p>
          </div>
        </div>
        <Play :size="20" class="text-zinc-600 group-hover:text-amber-400 transition-colors" />
      </button>

      <button @click="startDailyChallenge"
        class="w-full relative group overflow-hidden flex items-center justify-between p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 transition-all active:scale-[0.98]">
        <div class="flex items-center gap-4 relative z-10">
          <div class="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Calendar :size="24" />
          </div>
          <div class="text-left">
            <h2 class="text-lg font-semibold">每日挑战</h2>
            <p class="text-xs text-zinc-400">全球同图，每日更新</p>
          </div>
        </div>
        <Play :size="20" class="text-zinc-600 group-hover:text-emerald-400 transition-colors" />
      </button>

      <button @click="startRandomGame"
        class="w-full group flex items-center justify-between p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 transition-all active:scale-[0.98]">
        <div class="flex items-center gap-4">
          <div class="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Trophy :size="24" />
          </div>
          <div class="text-left">
            <h2 class="text-lg font-semibold">随机试炼</h2>
            <p class="text-xs text-zinc-400">无限生成的未知地图 · 推荐 <span class="text-indigo-400 font-semibold">{{ DIFF_LABEL[recommendedDiff] }}</span></p>
          </div>
        </div>
        <Play :size="20" class="text-zinc-600 group-hover:text-indigo-400 transition-colors" />
      </button>
      <button @click="showDemoDialog = true"
        class="w-full group flex items-center justify-between p-5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 transition-all active:scale-[0.98]">
        <div class="flex items-center gap-4">
          <div class="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Film :size="24" />
          </div>
          <div class="text-left">
            <h2 class="text-lg font-semibold">演示回放</h2>
            <p class="text-xs text-zinc-400">输入 Seed 观看关卡解法</p>
          </div>
        </div>
        <Play :size="20" class="text-zinc-600 group-hover:text-emerald-400 transition-colors" />
      </button>
    </div>

    <!-- Stats -->
    <div class="mt-12 flex gap-8 text-zinc-500 text-sm">
      <div class="flex flex-col items-center">
        <span class="text-xl font-bold text-zinc-300">{{ profile.totalStars }}</span>
        <span>共收集 星</span>
      </div>
      <div class="flex flex-col items-center">
        <span class="text-xl font-bold text-zinc-300">{{ profile.consecutiveLoginDays }}</span>
        <span>连续登录(天)</span>
      </div>
    </div>

    <StoreDialog :show="showStore" @close="showStore = false" />
    <DemoDialog :show="showDemoDialog" @close="showDemoDialog = false" @submit="handleDemoSubmit" />
    <SettingsDialog :show="showSettingsDialog" @close="showSettingsDialog = false" />
  </div>
</template>
