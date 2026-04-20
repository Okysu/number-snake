<script setup lang="ts">
import { ref, watch } from 'vue';
import { X, Play } from 'lucide-vue-next';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submit', seed: string): void;
}>();

const inputSeed = ref('');

watch(() => props.show, (newVal) => {
  if (newVal) {
    inputSeed.value = '';
  }
});

const handleSubmit = () => {
  if (inputSeed.value.trim()) {
    emit('submit', inputSeed.value.trim());
    emit('close');
  }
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
          <h2 class="text-xl font-bold text-zinc-100">输入关卡 Seed</h2>
          <button @click="emit('close')" class="p-2 -mr-2 text-zinc-400 hover:text-zinc-100 rounded-full transition-colors">
            <X :size="20" />
          </button>
        </div>

        <div class="space-y-4">
          <p class="text-zinc-400 text-sm">请输入朋友分享的 Seed，或者任意字符串生成一局游戏。</p>
          <input 
            v-model="inputSeed" 
            placeholder="例如: NIENU 或 12345" 
            class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
            @keyup.enter="handleSubmit"
          />
        </div>

        <button 
          @click="handleSubmit"
          :disabled="!inputSeed.trim()"
          class="w-full py-3 bg-emerald-600 text-zinc-50 font-bold rounded-xl hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex justify-center items-center gap-2 active:scale-[0.98]"
        >
          <Play :size="18" fill="currentColor" stroke-width="0" />
          进入关卡
        </button>
      </div>
    </div>
  </div>
</template>
