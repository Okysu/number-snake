<script setup lang="ts">
import { ref, provide, onMounted } from 'vue';
import MainMenu from './components/views/MainMenu.vue';
import LevelSelect from './components/views/LevelSelect.vue';
import GameArea from './components/views/GameArea.vue';
import DemoArea from './components/views/DemoArea.vue';
import Toast from './components/ui/Toast.vue';
import { useStorage } from './composables/useStorage';
import { decodeLevelSeed } from './composables/useLevelGenerator';

export type ViewState = 'Menu' | 'LevelSelect' | 'Game' | 'Demo';

const { checkLogin, settings } = useStorage();
checkLogin();

const currentView = ref<ViewState>('Menu');
provide('currentView', currentView);

const selectedMode = ref<'daily' | 'random' | 'pack' | null>(null);
provide('selectedMode', selectedMode);

const seedParam = ref<string>('');
provide('seedParam', seedParam);

const difficultyParam = ref<'easy' | 'normal' | 'hard'>('normal');
provide('difficultyParam', difficultyParam);

const customSizeParam = ref<number | null>(settings.value.customSize);
provide('customSizeParam', customSizeParam);

onMounted(() => {
  customSizeParam.value = settings.value.customSize;
  const urlParams = new URLSearchParams(window.location.search);
  const seed = urlParams.get('seed');
  const difficulty = urlParams.get('difficulty');
  const size = urlParams.get('size');
  if (seed) {
    const decodedSeed = decodeLevelSeed(seed);
    seedParam.value = seed;
    if (decodedSeed) {
      difficultyParam.value = decodedSeed.difficulty;
    } else if (difficulty === 'easy' || difficulty === 'normal' || difficulty === 'hard') {
      difficultyParam.value = difficulty;
    }
    if (!decodedSeed && size) {
      customSizeParam.value = parseInt(size, 10);
    }
    selectedMode.value = seed.startsWith('tutorial-') || seed.startsWith('abyss-') || seed.startsWith('void-') ? 'pack' : 'random';
    currentView.value = 'Game';
  }
});

</script>

<template>
  <main class="w-screen h-screen overflow-hidden bg-zinc-950 text-slate-100 flex flex-col relative">
    <div
      class="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-zinc-950 to-emerald-900/10 pointer-events-none">
    </div>
    <transition name="fade" mode="out-in">
      <MainMenu v-if="currentView === 'Menu'" />
      <LevelSelect v-else-if="currentView === 'LevelSelect'" />
      <GameArea v-else-if="currentView === 'Game'" />
      <DemoArea v-else-if="currentView === 'Demo'" />
    </transition>
    <Toast />
  </main>
</template>

<style scoped></style>
