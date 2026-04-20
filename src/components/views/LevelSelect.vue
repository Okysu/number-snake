<script setup lang="ts">
import { inject, ref, computed, onMounted } from 'vue';
import type { Ref } from 'vue';
import type { ViewState } from '../../App.vue';
import { ChevronLeft, Star, Lock } from 'lucide-vue-next';
import { useStorage } from '../../composables/useStorage';
import { resolvePackLevelProfile } from '../../config/levelProfiles';
import gsap from 'gsap';

const currentView = inject('currentView') as Ref<ViewState>;
const seedParam = inject('seedParam') as Ref<string>;
const difficultyParam = inject('difficultyParam') as Ref<'easy'|'normal'|'hard'>;

const { levelRecords } = useStorage();

const goBack = () => {
  currentView.value = 'Menu';
};

const playLevel = (packId: string, levelIdx: number, diff: 'easy'|'normal'|'hard') => {
  seedParam.value = `${packId}-${levelIdx}`;
  difficultyParam.value = diff;
  currentView.value = 'Game';
};

const packs = [
  { id: 'tutorial', name: '序章：觉醒', count: 10, difficulty: 'easy' as const },
  { id: 'abyss', name: '深渊：探索', count: 12, difficulty: 'normal' as const },
  { id: 'void', name: '虚空：极境', count: 15, difficulty: 'hard' as const },
];

const DIFF_LABEL: Record<string, string> = {
  easy: '入门',
  normal: '进阶',
  hard: '极限',
};

const container = ref<HTMLElement | null>(null);

onMounted(() => {
  if (container.value) {
    gsap.fromTo(
      container.value.children, 
      { x: -20, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power2.out' }
    );
  }
});

const getLevelStatus = (packId: string, idx: number) => {
  const record = levelRecords.value[`${packId}-${idx}`];
  return record || { cleared: false, stars: 0, bestTime: 0 };
};

const getLevelProfile = (packId: string, idx: number) => {
  return resolvePackLevelProfile(`${packId}-${idx}`);
};

const isLevelUnlocked = (packId: string, idx: number) => {
  if (packId === 'tutorial' && idx === 1) return true;
  
  if (idx > 1) {
    return getLevelStatus(packId, idx - 1).cleared;
  }
  
  const packIdx = packs.findIndex(p => p.id === packId);
  if (packIdx > 0) {
    const prevPack = packs[packIdx - 1];
    if (prevPack) {
      return getLevelStatus(prevPack.id, prevPack.count).cleared;
    }
  }
  
  return false;
};

const getPackStats = (packId: string, count: number) => {
  let cleared = 0;
  let totalStars = 0;
  for (let i = 1; i <= count; i++) {
    const s = getLevelStatus(packId, i);
    if (s.cleared) {
      cleared++;
      totalStars += s.stars;
    }
  }
  return { cleared, totalStars, totalPossibleStars: count * 3 };
};

const findNextLevel = (packId: string, count: number) => {
  for (let i = 1; i <= count; i++) {
    if (isLevelUnlocked(packId, i) && !getLevelStatus(packId, i).cleared) return i;
  }
  return 0;
};

const isNextUnlocked = computed(() => {
  for (const pack of packs) {
    const next = findNextLevel(pack.id, pack.count);
    if (next > 0) return `${pack.id}-${next}`;
  }
  return '';
});

</script>

<template>
  <div class="flex-1 flex flex-col h-full relative z-10 overflow-hidden bg-zinc-950 font-sans">
    
    <!-- 氛围背景 -->
    <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-900/10 rounded-full blur-[120px] mix-blend-screen"></div>
        <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-900/10 rounded-full blur-[100px] mix-blend-screen"></div>
    </div>

    <div class="h-full flex flex-col max-w-lg mx-auto w-full relative z-10 overflow-hidden">
      <!-- 固定的高级顶栏 -->
      <div class="flex items-center justify-between p-6 z-20 sticky top-0 bg-gradient-to-b from-zinc-950/90 to-transparent backdrop-blur-md">
        <button 
          @click="goBack"
          class="p-2 -ml-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-full transition-colors active:scale-95"
        >
          <ChevronLeft :size="24" />
        </button>
        <div class="text-zinc-500 font-bold uppercase tracking-widest text-lg">
          精选关卡
        </div>
        <div class="w-10"></div> <!-- 占位平衡 -->
      </div>

      <!-- 可滚动区域 -->
      <div class="flex-1 overflow-y-auto px-6 pb-20 no-scrollbar" ref="container">
        <div class="flex flex-col gap-10 mt-2">
          <section v-for="pack in packs" :key="pack.id" class="flex flex-col gap-4">
            
            <div class="flex items-end justify-between border-b border-zinc-800/60 pb-3">
              <div>
                <h2 class="text-xl font-extrabold text-slate-100 tracking-wide">{{ pack.name }}</h2>
                <div class="flex items-center gap-3 mt-1.5">
                  <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 uppercase tracking-widest border border-zinc-700/50 shadow-inner">
                    {{ DIFF_LABEL[pack.difficulty] ?? pack.difficulty }}
                  </span>
                  <span class="text-xs text-zinc-500">{{ getPackStats(pack.id, pack.count).cleared }} / {{ pack.count }} 已通关</span>
                </div>
              </div>
              <div class="flex flex-col items-end gap-1">
                <div class="flex items-center gap-0.5 text-amber-400">
                  <Star :size="11" class="fill-amber-400" />
                  <span class="text-xs font-bold">{{ getPackStats(pack.id, pack.count).totalStars }}</span>
                  <span class="text-[10px] text-zinc-600">/{{ getPackStats(pack.id, pack.count).totalPossibleStars }}</span>
                </div>
                <div class="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :style="{ width: `${(getPackStats(pack.id, pack.count).cleared / pack.count) * 100}%` }"
                    :class="getPackStats(pack.id, pack.count).cleared === pack.count ? 'bg-emerald-500' : 'bg-amber-500/70'"
                  ></div>
                </div>
              </div>
            </div>
            
            <div class="grid grid-cols-4 sm:grid-cols-5 gap-3">
              <button 
                v-for="i in pack.count" :key="i"
                @click="isLevelUnlocked(pack.id, i) ? playLevel(pack.id, i, pack.difficulty) : null"
                :disabled="!isLevelUnlocked(pack.id, i)"
                class="aspect-square relative rounded-2xl border transition-all flex flex-col items-center justify-center gap-1.5 focus:outline-none"
                :class="[
                  getLevelStatus(pack.id, i).cleared 
                    ? 'border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)] active:scale-95' 
                    : isLevelUnlocked(pack.id, i)
                      ? `${isNextUnlocked === pack.id + '-' + i ? 'border-amber-400 bg-amber-400/15 shadow-[0_0_25px_rgba(251,191,36,0.25)] animate-pulse' : 'border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]'} active:scale-95`
                      : 'border-zinc-800 bg-zinc-900/50 opacity-50 cursor-not-allowed'
                ]"
              >
                <!-- 渲染状态 -->
                <span 
                  class="font-extrabold text-xl font-mono leading-none" 
                  :class="getLevelStatus(pack.id, i).cleared ? 'text-emerald-400' : (isLevelUnlocked(pack.id, i) ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'text-zinc-600')"
                >
                  {{ i }}
                </span>

                <span
                  v-if="isLevelUnlocked(pack.id, i) && getLevelProfile(pack.id, i)"
                  class="text-[9px] font-semibold uppercase tracking-widest text-zinc-500"
                >
                  {{ getLevelProfile(pack.id, i)?.size }}x{{ getLevelProfile(pack.id, i)?.size }}
                </span>
                 
                <div class="flex justify-center gap-[2px] w-full" v-if="getLevelStatus(pack.id, i).cleared">
                  <Star 
                    v-for="s in 3" :key="s" 
                    :size="10" 
                    :class="s <= getLevelStatus(pack.id, i).stars ? 'fill-emerald-400 text-emerald-400' : 'text-zinc-700'" 
                  />
                </div>
                <div class="flex justify-center w-full" v-else-if="!isLevelUnlocked(pack.id, i)">
                  <Lock :size="12" class="text-zinc-700" />
                </div>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
