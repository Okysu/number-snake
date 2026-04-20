import { useLocalStorage } from '@vueuse/core';
import type { UserProfile, LevelRecord, DailyRecord, ItemInventory, Settings } from '../types/game';
import { computeTotalStars } from '../utils/starCalc';

export function useStorage() {
  const profile = useLocalStorage<UserProfile>('number-snake-profile', {
    totalStars: 0,
    totalTime: 0,
    consecutiveLoginDays: 0,
    lastLoginDate: '',
  });

  const levelRecords = useLocalStorage<Record<string, LevelRecord>>('number-snake-levels', {});
  const dailyRecords = useLocalStorage<Record<string, DailyRecord>>('number-snake-daily', {});

  const inventory = useLocalStorage<ItemInventory>('number-snake-inventory', {
    hint: 3,
    xray: 1,
    clear: 999,
    freeze: 2,
  });

  const settings = useLocalStorage<Settings>('number-snake-settings', {
    sound: true,
    vibration: true,
    theme: 'dark',
    customSize: null,
  });

  const achievements = useLocalStorage<string[]>('number-snake-achievements', []);

  // 同步连续登录天数
  const checkLogin = () => {
    const today: string = new Date().toISOString().split('T')[0] ?? '';
    if (profile.value.lastLoginDate !== today) {
      const lastLogin = profile.value.lastLoginDate;
      if (lastLogin) {
        const lastDate = new Date(lastLogin);
        const currentDate = new Date(today);
        const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          profile.value.consecutiveLoginDays += 1;
        } else {
          profile.value.consecutiveLoginDays = 1;
        }
      } else {
        profile.value.consecutiveLoginDays = 1;
      }
      profile.value.lastLoginDate = today;
    }
  };

  const syncTotalStars = () => {
    profile.value.totalStars = computeTotalStars(levelRecords.value);
  };

  return {
    profile,
    levelRecords,
    dailyRecords,
    inventory,
    settings,
    achievements,
    checkLogin,
    syncTotalStars,
  };
}
