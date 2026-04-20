<script setup lang="ts">
import { useGameLogic } from '../../composables/useGameLogic';
import { useStorage } from '../../composables/useStorage';
import { Lightbulb, Eye, Trash2, Snowflake } from 'lucide-vue-next';

const { useHint, useXray, useClear, useFreeze, gameState, resolveFreeze } = useGameLogic();
const { inventory } = useStorage();

const onClear = () => {
    useClear();
};
const onHint = () => {
    useHint();
};
const onXray = () => {
    useXray();
};
const onFreeze = () => {
    if (gameState.value?.isFreezeActive) {
        resolveFreeze(true);
    } else {
        useFreeze();
    }
};

</script>

<template>
  <div class="flex justify-center gap-6">
    <!-- Clear (原版为废纸篓图标，对应清除) -->
    <button 
      @click="onClear"
      class="flex flex-col items-center gap-2 group"
      :disabled="gameState?.isWon"
    >
      <div class="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-rose-400 group-hover:border-rose-900/50 group-active:scale-95 transition-all">
        <Trash2 :size="24" />
      </div>
      <span class="text-xs text-zinc-500 group-hover:text-rose-400/70 transition-colors">清除</span>
    </button>

    <!-- Hint (原版为白炽灯图标，对应探路) -->
    <button 
      @click="onHint"
      class="flex flex-col items-center gap-2 group"
      :class="{ 'opacity-50 pointer-events-none': inventory.hint <= 0 }"
      :disabled="gameState?.isWon"
    >
      <div class="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 relative flex items-center justify-center text-zinc-400 group-hover:text-amber-400 group-hover:border-amber-900/50 group-active:scale-95 transition-all">
        <Lightbulb :size="24" />
        <span class="absolute -top-1 -right-1 bg-zinc-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full text-zinc-400">{{ inventory.hint }}</span>
      </div>
      <span class="text-xs text-zinc-500 group-hover:text-amber-400/70 transition-colors">探路</span>
    </button>

    <!-- Xray 透视 -->
    <button 
      @click="onXray"
      class="flex flex-col items-center gap-2 group"
      :class="{ 'opacity-50 pointer-events-none': inventory.xray <= 0 }"
      :disabled="gameState?.isWon"
    >
      <div class="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 relative flex items-center justify-center text-zinc-400 group-hover:text-violet-400 group-hover:border-violet-900/50 group-active:scale-95 transition-all">
        <Eye :size="24" />
        <span class="absolute -top-1 -right-1 bg-zinc-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full text-zinc-400">{{ inventory.xray }}</span>
      </div>
      <span class="text-xs text-zinc-500 group-hover:text-violet-400/70 transition-colors">透视</span>
    </button>

    <!-- Freeze 冻结/分形 -->
    <button 
      @click="onFreeze"
      class="flex flex-col items-center gap-2 group"
      :class="{ 
          'opacity-50 pointer-events-none': inventory.freeze <= 0 && !gameState?.isFreezeActive,
      }"
      :disabled="gameState?.isWon"
    >
      <div 
        class="w-14 h-14 rounded-2xl bg-zinc-900 border relative flex items-center justify-center transition-all group-active:scale-95"
        :class="gameState?.isFreezeActive ? 'text-sky-400 border-sky-500/50 shadow-[0_0_15px_rgba(56,189,248,0.2)]' : 'border-zinc-800 text-zinc-400 group-hover:text-sky-400 group-hover:border-sky-900/50'"
      >
        <Snowflake :size="24" :class="{'animate-pulse': gameState?.isFreezeActive}" />
        <span v-if="!gameState?.isFreezeActive" class="absolute -top-1 -right-1 bg-zinc-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full text-zinc-400">{{ inventory.freeze }}</span>
      </div>
      <span class="text-xs text-zinc-500 group-hover:text-sky-400/70 transition-colors">冻结</span>
    </button>

  </div>
</template>
