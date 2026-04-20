<script setup lang="ts">
import { HelpCircle, X, Trash2, Lightbulb, Eye, Snowflake } from 'lucide-vue-next';

defineProps<{ show: boolean }>();
const emit = defineEmits(['close']);

</script>

<template>
  <div v-if="show" class="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full mx-4 relative shadow-[0_0_50px_rgba(39,39,42,0.5)] flex flex-col max-h-[85vh] overflow-hidden zoom-in duration-200">
      
      <button @click="emit('close')" class="absolute top-6 right-6 text-zinc-500 hover:text-zinc-200 transition-colors p-1 rounded-lg hover:bg-zinc-800 focus:outline-none">
        <X :size="24" />
      </button>

      <div class="flex items-center gap-3 mb-6 border-b border-zinc-800/60 pb-4">
        <div class="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-300">
          <HelpCircle :size="22" />
        </div>
        <h2 class="text-xl font-bold text-slate-100">规则与道具指南</h2>
      </div>

      <div class="flex-1 overflow-y-auto no-scrollbar pr-2 pb-4 space-y-6">
        
        <!-- 玩法核心 -->
        <section>
          <h3 class="text-sm font-bold text-zinc-500 tracking-widest uppercase mb-3 ml-1">基础玩法</h3>
          <div class="bg-zinc-950/50 rounded-2xl p-4 border border-zinc-900 space-y-3">
            <p class="text-sm text-zinc-300 leading-relaxed font-medium">
              <span class="text-emerald-400 font-bold px-1">1. 填满全局</span> 从数字 1 出发，滑动连线手指，确保你的路径填满所有格子。<br/>
              <span class="text-emerald-400 font-bold px-1">2. 步数约束</span> 如果地图上有预设的检查点（如数字 14），你必须要在恰好第 14 步时滑入该格。<br/>
              <span class="text-emerald-400 font-bold px-1">3. 原路撤回</span> 向后滑回上一个格子，可以像倒带一样连续撤销走过的错误路径。
            </p>
          </div>
        </section>

        <!-- 道具解说 -->
        <section>
          <h3 class="text-sm font-bold text-zinc-500 tracking-widest uppercase mb-3 ml-1">道具效果详细</h3>
          <div class="space-y-3">
            <div class="bg-zinc-950/50 rounded-2xl p-3 border border-zinc-900 flex items-start gap-4">
               <div class="shrink-0 w-12 h-12 rounded-xl bg-zinc-900 border border-rose-900/50 flex items-center justify-center text-rose-400">
                 <Trash2 :size="20" />
               </div>
               <div>
                  <h4 class="font-bold text-rose-400 text-sm mb-0.5">清 除 (无消耗)</h4>
                  <p class="text-xs text-zinc-400 leading-relaxed">彻底清除当前的所有连线，重新从数字 1 所在的起点开始。</p>
               </div>
            </div>

            <div class="bg-zinc-950/50 rounded-2xl p-3 border border-zinc-900 flex items-start gap-4">
               <div class="shrink-0 w-12 h-12 rounded-xl bg-zinc-900 border border-amber-900/50 flex items-center justify-center text-amber-400">
                 <Lightbulb :size="20" />
               </div>
               <div>
                  <h4 class="font-bold text-amber-400 text-sm mb-0.5">探 路</h4>
                  <p class="text-xs text-zinc-400 leading-relaxed">点按后，当前所在格子的周围会出现虚线框，高亮所有的“正确下一步”，帮助你避开死胡同。</p>
               </div>
            </div>

            <div class="bg-zinc-950/50 rounded-2xl p-3 border border-zinc-900 flex items-start gap-4">
               <div class="shrink-0 w-12 h-12 rounded-xl bg-zinc-900 border border-violet-900/50 flex items-center justify-center text-violet-400">
                 <Eye :size="20" />
               </div>
               <div>
                  <h4 class="font-bold text-violet-400 text-sm mb-0.5">透 视</h4>
                  <p class="text-xs text-zinc-400 leading-relaxed">直接动用宇宙之力！在接下来的 3 秒钟内，会在底板上绘制出包含检查点在内的全局唯一通关虚线路径。</p>
               </div>
            </div>

            <div class="bg-zinc-950/50 rounded-2xl p-3 border border-zinc-900 flex items-start gap-4">
               <div class="shrink-0 w-12 h-12 rounded-xl bg-zinc-900 border border-sky-900/50 flex items-center justify-center text-sky-400">
                 <Snowflake :size="20" />
               </div>
               <div>
                  <h4 class="font-bold text-sky-400 text-sm mb-0.5">冻 结 (快照存档)</h4>
                  <p class="text-xs text-zinc-400 leading-relaxed">觉得后面的路很危险？打个快照！之后如果你后悔了，无论走多远都能点击解冻按钮，瞬间时光倒流回到冻结位置。如果走通了，再次点击解除冻结即可。</p>
               </div>
            </div>
          </div>
        </section>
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
