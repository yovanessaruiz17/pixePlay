import { create } from 'zustand';
import confetti from 'canvas-confetti';
import { UserProfile } from '../types';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { vibrationService } from '../services/vibrationService';

interface UserStore extends UserProfile {
  xpToNextLevel: number;
  currentLevelXp: number;
  nextLevelXp: number;
  addXp: (amount: number, reason?: string) => { leveledUp: boolean; newLevel: number };
  recordGamePlayed: (isWin?: boolean) => void;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'avatar'>>) => void;
  resetProgress: () => void;
}

// XP Formula: Level n requires (n - 1)^2 * 100 total XP
export function getLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(xp / 100)) + 1);
}

export function getXpForLevel(level: number): number {
  if (level <= 1) return 0;
  return (level - 1) * (level - 1) * 100;
}

function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getYesterdayString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Jugador Pixel',
  avatar: '👾',
  xp: 0,
  level: 1,
  streak: 1,
  lastPlayedDate: getTodayString(),
  totalGamesPlayed: 0,
  totalWins: 0,
  createdAt: new Date().toISOString(),
};

const savedProfile = storageService.get<UserProfile>('user_profile', DEFAULT_PROFILE);

function calculateLevelProgress(xp: number) {
  const level = getLevelFromXp(xp);
  const currentLevelBaseXp = getXpForLevel(level);
  const nextLevelBaseXp = getXpForLevel(level + 1);
  const currentLevelXp = xp - currentLevelBaseXp;
  const xpToNextLevel = nextLevelBaseXp - currentLevelBaseXp;
  return { level, currentLevelXp, nextLevelXp: xpToNextLevel, xpToNextLevel };
}

const initialProgress = calculateLevelProgress(savedProfile.xp);

export const useUserStore = create<UserStore>((set, get) => ({
  ...savedProfile,
  level: initialProgress.level,
  currentLevelXp: initialProgress.currentLevelXp,
  nextLevelXp: initialProgress.nextLevelXp,
  xpToNextLevel: initialProgress.xpToNextLevel,

  addXp: (amount: number, _reason?: string) => {
    const state = get();
    const newXp = Math.max(0, state.xp + amount);
    const oldLevel = state.level;
    const progress = calculateLevelProgress(newXp);
    const leveledUp = progress.level > oldLevel;

    if (leveledUp) {
      soundService.playLevelUp();
      vibrationService.record();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#3b82f6', '#8b5cf6', '#ec4899', '#eab308'],
        });
      } catch {}
    }

    const updatedProfile: UserProfile = {
      name: state.name,
      avatar: state.avatar,
      xp: newXp,
      level: progress.level,
      streak: state.streak,
      lastPlayedDate: state.lastPlayedDate,
      totalGamesPlayed: state.totalGamesPlayed,
      totalWins: state.totalWins,
      createdAt: state.createdAt,
    };

    set({
      xp: newXp,
      level: progress.level,
      currentLevelXp: progress.currentLevelXp,
      nextLevelXp: progress.nextLevelXp,
      xpToNextLevel: progress.xpToNextLevel,
    });

    storageService.set('user_profile', updatedProfile);
    return { leveledUp, newLevel: progress.level };
  },

  recordGamePlayed: (isWin = false) => {
    const state = get();
    const today = getTodayString();
    const yesterday = getYesterdayString();
    let newStreak = state.streak;

    if (!state.lastPlayedDate) {
      newStreak = 1;
    } else if (state.lastPlayedDate === today) {
      // Already played today, maintain streak
      newStreak = Math.max(1, state.streak);
    } else if (state.lastPlayedDate === yesterday) {
      // Consecutive day!
      newStreak = state.streak + 1;
    } else {
      // Missed a day or first time
      newStreak = 1;
    }

    const updated = {
      totalGamesPlayed: state.totalGamesPlayed + 1,
      totalWins: isWin ? state.totalWins + 1 : state.totalWins,
      streak: newStreak,
      lastPlayedDate: today,
    };

    set(updated);
    storageService.set('user_profile', {
      ...get(),
      ...updated,
    });
  },

  updateProfile: (updates) => {
    set(updates);
    storageService.set('user_profile', {
      ...get(),
      ...updates,
    });
  },

  resetProgress: () => {
    set(DEFAULT_PROFILE);
    const progress = calculateLevelProgress(0);
    set({
      currentLevelXp: progress.currentLevelXp,
      nextLevelXp: progress.nextLevelXp,
      xpToNextLevel: progress.xpToNextLevel,
    });
    storageService.set('user_profile', DEFAULT_PROFILE);
  },
}));
