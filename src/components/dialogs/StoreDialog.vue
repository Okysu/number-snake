<script setup lang="ts">
import { X, Star, Lightbulb, Eye, Snowflake, Search } from 'lucide-vue-next';
import { useStorage } from '../../composables/useStorage';
import { ref } from 'vue';

defineProps<{ show: boolean }>();
const emit = defineEmits(['close']);

const { profile, inventory } = useStorage();

const items = [
  { 
    id: 'hint', 
    name: '探路', 
    desc: '高亮正确下一步', 
    price: 5, 
    icon: Lightbulb, 
    color: 'text-amber-400', 
    bg: 'bg-amber-500/10 border-amber-900/50' 
  },
  { 
    id: 'freeze', 
    name: '冻结', 
    desc: '设立一个时光快照', 
    price: 10, 
    icon: Snowflake, 
    color: 'text-sky-400', 
    bg: 'bg-sky-500/10 border-sky-900/50' 
  },
  { 
    id: 'xray', 
    name: '透视', 
    desc: '3秒全图正确解法', 
    price: 30, 
    icon: Eye, 
    color: 'text-violet-400', 
    bg: 'bg-violet-500/10 border-violet-900/50' 
  }
];

const purchaseMessage = ref('');

const buyItem = (item: any) => {
  if (profile.value.totalStars >= item.price) {
    profile.value.totalStars -= item.price;
    // @ts-ignore
    inventory.value[item.id]++;
    purchaseMessage.value = `成功购买 ${item.name}!`;
    setTimeout(() => {
      purchaseMessage.value = '';
    }, 2000);
  } else {
    purchaseMessage.value = '星级不足';
    setTimeout(() => {
      purchaseMessage.value = '';
    }, 2000);
  }
};

</script>

<template>
  <div v-if="show" class="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full mx-4 relative shadow-[0_0_50px_rgba(39,39,42,0.5)] flex flex-col zoom-in duration-200">
      
      <button @click="emit('close')" class="absolute top-6 right-6 text-zinc-500 hover:text-zinc-200 transition-colors p-1 rounded-lg hover:bg-zinc-800 focus:outline-none">
        <X :size="24" />
      </button>

      <div class="flex items-center gap-3 mb-6 border-b border-zinc-800/60 pb-4">
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-900/50">
          <Star :size="22" class="fill-amber-500" />
        </div>
        <div>
          <h2 class="text-xl font-bold text-slate-100 leading-none">星空补给站</h2>
          <p class="text-xs text-zinc-400 mt-1">当前余额: <span class="font-bold text-amber-400">{{ profile.totalStars }}</span> 星</p>
        </div>
      </div>

      <div class="flex flex-col gap-4">
        <div 
          v-for="item in items" :key="item.id"
          class="bg-zinc-950/50 rounded-2xl p-3 border border-zinc-900 flex items-center justify-between"
        >
           <div class="flex items-center gap-3">
              <div class="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border" :class="[item.color, item.bg]">
                <component :is="item.icon" :size="20" />
              </div>
              <div>
                 <h4 class="font-bold text-sm mb-0.5 text-zinc-200">{{ item.name }}</h4>
                 <p class="text-xs text-zinc-500 leading-relaxed">{{ item.desc }}</p>
              </div>
           </div>
           
           <button 
             @click="buyItem(item)"
             class="shrink-0 ml-2 px-3 py-2 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 border min-w-[4.5rem]"
             :class="profile.totalStars >= item.price 
               ? 'bg-amber-500 text-zinc-950 border-amber-400 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
               : 'bg-zinc-800 text-zinc-400 border-zinc-700 cursor-not-allowed'"
           >
             {{ item.price }} <Star :size="14" :class="profile.totalStars >= item.price ? 'fill-zinc-950' : 'fill-zinc-500 text-zinc-500'" />
           </button>
        </div>
      </div>
      
      <!-- 购买提示占位 -->
      <div class="h-6 mt-4 text-center">
        <p v-if="purchaseMessage" class="text-sm font-bold animate-in fade-in slide-in-from-bottom-2" :class="purchaseMessage.includes('不足') ? 'text-rose-400' : 'text-emerald-400'">
          {{ purchaseMessage }}
        </p>
      </div>

    </div>
  </div>
</template>
