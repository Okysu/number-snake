<script setup lang="ts">
import { inject, onMounted } from 'vue';
import type { Ref } from 'vue';
import { Star } from 'lucide-vue-next';
import { useStorage } from '../../composables/useStorage';

const props = defineProps<{
  timeMs: number
}>();

const emit = defineEmits(['restart', 'back']);

const seedParam = inject('seedParam') as Ref<string>;
const selectedMode = inject('selectedMode') as Ref<string>;

const { profile, levelRecords } = useStorage();

onMounted(() => {
  // Update overall stats
  profile.value.totalStars += 3;
  profile.value.totalTime += Math.floor(props.timeMs / 1000);

  // If this is a pack level, mark it as cleared to unlock the next level
  if (selectedMode.value === 'pack' && seedParam.value) {
     const previousRecord = levelRecords.value[seedParam.value];
     if (!previousRecord || !previousRecord.cleared) {
        levelRecords.value[seedParam.value] = {
           cleared: true,
           stars: 3,
           bestTime: props.timeMs
        };
     } else if (props.timeMs < previousRecord.bestTime) {
        previousRecord.bestTime = props.timeMs;
     }
  }
});

const onContinue = () => {
  emit('back'); // Or restart depending on flow! Let's go back to menu by default
};

</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-300">
    <div class="bg-zinc-900 p-8 rounded-3xl border border-emerald-900 shadow-[0_0_50px_rgba(16,185,129,0.15)] flex flex-col items-center max-w-sm w-full mx-4 text-center zoom-in duration-300">
      <div class="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-6">
        <Star :size="32" class="fill-emerald-400" />
      </div>
      <h2 class="text-2xl font-bold text-zinc-100 mb-2">关卡完成!</h2>
      <p class="text-zinc-400 mb-8">步数精确，路径完美无瑕。</p>
      
      <div class="grid grid-cols-2 gap-4 w-full mb-8">
        <div class="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
          <p class="text-xs text-zinc-500 mb-1">用时</p>
          <p class="text-xl text-zinc-200 font-mono">{{ Math.floor(timeMs / 1000) }}s</p>
        </div>
        <div class="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
          <p class="text-xs text-zinc-500 mb-1">获得星级</p>
          <div class="flex justify-center gap-1 text-emerald-400 mt-1">
            <Star :size="16" class="fill-emerald-400" />
            <Star :size="16" class="fill-emerald-400" />
            <Star :size="16" class="fill-emerald-400" />
          </div>
        </div>
      </div>

      <button 
        @click="onContinue"
        class="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-xl transition-colors active:scale-95"
      >
        继续前进
      </button>
    </div>
  </div>
</template>
