import { create } from 'zustand';
import { Achievement } from '../types';
import { INITIAL_ACHIEVEMENTS } from '../data/achievements';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { vibrationService } from '../services/vibrationService';
import { useUserStore } from './userStore';

interface ToastNotificationItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
}

interface AchievementStore {
  achievements: Achievement[];
  activeToasts: ToastNotificationItem[];
  
  // Actions
  unlockAchievement: (id: string) => boolean;
  updateProgress: (id: string, progress: number) => void;
  incrementProgress: (id: string, amount?: number) => void;
  removeToast: (id: string) => void;
  getUnlockedCount: () => number;
  getTotalCount: () => number;
  resetAchievements: () => void;
}

const savedAchievements = storageService.get<Achievement[]>('achievements', INITIAL_ACHIEVEMENTS);

// Merge with initial in case new achievements were added to registry
const mergedAchievements = INITIAL_ACHIEVEMENTS.map((initial) => {
  const existing = savedAchievements.find((a) => a.id === initial.id);
  if (existing) {
    return { ...initial, ...existing };
  }
  return initial;
});

export const useAchievementStore = create<AchievementStore>((set, get) => ({
  achievements: mergedAchievements,
  activeToasts: [],

  unlockAchievement: (id: string) => {
    const { achievements, activeToasts } = get();
    const achievementIndex = achievements.findIndex((a) => a.id === id);
    if (achievementIndex === -1) return false;

    const target = achievements[achievementIndex];
    if (target.unlockedAt) return false; // Already unlocked

    const now = new Date().toISOString();
    const updated = [...achievements];
    updated[achievementIndex] = {
      ...target,
      unlockedAt: now,
      progress: target.maxProgress,
    };

    // Feedback
    soundService.playAchievement();
    vibrationService.record();

    // Reward XP
    useUserStore.getState().addXp(target.xpReward, `Logro: ${target.title}`);

    // Push notification toast
    const toast: ToastNotificationItem = {
      id: `${id}_${Date.now()}`,
      title: target.title,
      description: target.description,
      icon: target.icon,
      xpReward: target.xpReward,
    };

    set({
      achievements: updated,
      activeToasts: [...activeToasts, toast],
    });

    storageService.set('achievements', updated);
    return true;
  },

  updateProgress: (id: string, progress: number) => {
    const { achievements } = get();
    const target = achievements.find((a) => a.id === id);
    if (!target || target.unlockedAt) return;

    if (progress >= target.maxProgress) {
      get().unlockAchievement(id);
    } else {
      const updated = achievements.map((a) => (a.id === id ? { ...a, progress } : a));
      set({ achievements: updated });
      storageService.set('achievements', updated);
    }
  },

  incrementProgress: (id: string, amount = 1) => {
    const { achievements } = get();
    const target = achievements.find((a) => a.id === id);
    if (!target || target.unlockedAt) return;
    get().updateProgress(id, target.progress + amount);
  },

  removeToast: (id: string) => {
    set({
      activeToasts: get().activeToasts.filter((t) => t.id !== id),
    });
  },

  getUnlockedCount: () => {
    return get().achievements.filter((a) => Boolean(a.unlockedAt)).length;
  },

  getTotalCount: () => {
    return get().achievements.length;
  },

  resetAchievements: () => {
    set({
      achievements: INITIAL_ACHIEVEMENTS,
      activeToasts: [],
    });
    storageService.set('achievements', INITIAL_ACHIEVEMENTS);
  },
}));
