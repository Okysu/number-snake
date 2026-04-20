<script setup lang="ts">
import { inject } from 'vue';
import type { Ref } from 'vue';
import { X, Settings2, Grid2x2 } from 'lucide-vue-next';
import { useStorage } from '../../composables/useStorage';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const customSizeParam = inject('customSizeParam') as Ref<number | null>;
const { settings } = useStorage();

const sizes = [
  { label: '默认', value: null },
  { label: '6x6', value: 6 },
  { label: '7x7', value: 7 },
  { label: '8x8', value: 8 },
  { label: '9x9', value: 9 },
];

const selectSize = (size: number | null) => {
  customSizeParam.value = size;
  settings.value.customSize = size;
};

</script>

<template>
  <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <!-- Backdrop -->
    <div 
      class="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      @click="emit('close')"
    ></div>

    <!-- Modal Content -->
    <div 
      class="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
    >
      <div class="px-6 py-6 space-y-6">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2 text-zinc-100">
            <Settings2 :size="20" class="text-zinc-400" />
            <h2 class="text-xl font-bold">游戏设置</h2>
          </div>
          <button @click="emit('close')" class="p-2 -mr-2 text-zinc-400 hover:text-zinc-100 rounded-full transition-colors">
            <X :size="20" />
          </button>
        </div>

        <div class="space-y-4">
          <div class="flex items-center gap-2 mb-2">
            <Grid2x2 :size="16" class="text-zinc-400" />
            <span class="text-zinc-300 font-medium text-sm">随机试炼尺寸</span>
          </div>
          
          <div class="grid grid-cols-5 gap-2">
            <button 
              v-for="s in sizes" 
              :key="s.label"
              @click="selectSize(s.value)"
              class="py-2 text-xs font-bold rounded-lg transition-all border active:scale-95"
              :class="customSizeParam === s.value 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700 hover:text-zinc-200'"
            >
              {{ s.label }}
            </button>
          </div>
          <p class="text-xs text-zinc-500 pt-1">
            只有“随机试炼”模式会生效，精选关卡与每日挑战使用固定尺寸。
          </p>
        </div>

        <button 
          @click="emit('close')"
          class="w-full py-3 bg-zinc-800 text-zinc-100 font-bold rounded-xl hover:bg-zinc-700 transition-colors active:scale-[0.98]"
        >
          完成
        </button>
      </div>
    </div>
  </div>
</template>
