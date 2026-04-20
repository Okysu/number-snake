import { ref } from 'vue';

const isVisible = ref(false);
const message = ref('');
let timer: any = null;

export function useToast() {
  const showToast = (msg: string, duration = 2000) => {
    message.value = msg;
    isVisible.value = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      isVisible.value = false;
    }, duration);
  };

  return {
    isVisible,
    message,
    showToast
  };
}
