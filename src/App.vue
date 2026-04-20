<script setup lang="ts">
import { ref, provide } from 'vue';
import MainMenu from './components/views/MainMenu.vue';
import LevelSelect from './components/views/LevelSelect.vue';
import GameArea from './components/views/GameArea.vue';
import { useStorage } from './composables/useStorage';

export type ViewState = 'Menu' | 'LevelSelect' | 'Game';

const { checkLogin } = useStorage();
checkLogin();

const currentView = ref<ViewState>('Menu');
provide('currentView', currentView);

const selectedMode = ref<'daily' | 'random' | 'pack' | null>(null);
provide('selectedMode', selectedMode);

const seedParam = ref<string>('');
provide('seedParam', seedParam);

const difficultyParam = ref<'easy' | 'normal' | 'hard'>('normal');
provide('difficultyParam', difficultyParam);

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
    </transition>
  </main>
</template>

<style scoped></style>
