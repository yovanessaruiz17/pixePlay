import { create } from 'zustand';
import { GameId, GameScore, GameCategory, GameSortOption, DifficultyFilter } from '../types';
import { storageService } from '../services/storageService';
import { soundService } from '../services/soundService';
import { vibrationService } from '../services/vibrationService';

interface GameStore {
  favorites: GameId[];
  highScores: Partial<Record<GameId, number>>;
  history: GameScore[];
  searchQuery: string;
  selectedCategory: GameCategory;
  selectedDifficulty: DifficultyFilter;
  sortBy: GameSortOption;
  
  // Actions
  toggleFavorite: (gameId: GameId) => boolean;
  isFavorite: (gameId: GameId) => boolean;
  saveScore: (scoreData: Omit<GameScore, 'id' | 'date'>) => { isNewRecord: boolean; previousBest: number };
  getBestScore: (gameId: GameId) => number;
  getHighestOverallScore: () => number;
  getGamePlayCount: (gameId: GameId) => number;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: GameCategory) => void;
  setSelectedDifficulty: (difficulty: DifficultyFilter) => void;
  setSortBy: (sort: GameSortOption) => void;
  resetFilters: () => void;
  clearHistory: () => void;
  resetAllGameData: () => void;
}

// Starting stats default to clean 0 / empty per specification
const savedFavorites = storageService.get<GameId[]>('favorites', []);
const savedHighScores = storageService.get<Partial<Record<GameId, number>>>('high_scores', {});
const savedHistory = storageService.get<GameScore[]>('game_history', []);

export const useGameStore = create<GameStore>((set, get) => ({
  favorites: savedFavorites,
  highScores: savedHighScores,
  history: savedHistory,
  searchQuery: '',
  selectedCategory: 'all',
  selectedDifficulty: 'all',
  sortBy: 'recommended',

  toggleFavorite: (gameId: GameId) => {
    const { favorites } = get();
    const exists = favorites.includes(gameId);
    const updated = exists ? favorites.filter((id) => id !== gameId) : [...favorites, gameId];
    
    soundService.playClick();
    vibrationService.tap();

    set({ favorites: updated });
    storageService.set('favorites', updated);
    return !exists;
  },

  isFavorite: (gameId: GameId) => {
    return get().favorites.includes(gameId);
  },

  saveScore: ({ gameId, score, durationSecs, difficulty, result }) => {
    const { highScores, history } = get();
    const currentBest = highScores[gameId] ?? 0;
    const isNewRecord = score > currentBest;

    const newHighScore = isNewRecord ? score : currentBest;
    const updatedHighScores = { ...highScores, [gameId]: newHighScore };

    const newEntry: GameScore = {
      id: `${gameId}_${Date.now()}`,
      gameId,
      score,
      date: new Date().toISOString(),
      durationSecs,
      difficulty,
      result,
    };

    // Keep recent 50 sessions
    const updatedHistory = [newEntry, ...history].slice(0, 50);

    set({
      highScores: updatedHighScores,
      history: updatedHistory,
    });

    storageService.set('high_scores', updatedHighScores);
    storageService.set('game_history', updatedHistory);

    return { isNewRecord, previousBest: currentBest };
  },

  getBestScore: (gameId: GameId) => {
    return get().highScores[gameId] ?? 0;
  },

  getHighestOverallScore: () => {
    const scores = Object.values(get().highScores);
    if (scores.length === 0) return 0;
    return Math.max(...scores.map((s) => s ?? 0));
  },

  getGamePlayCount: (gameId: GameId) => {
    return get().history.filter((item) => item.gameId === gameId).length;
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedCategory: (category: GameCategory) => set({ selectedCategory: category }),
  setSelectedDifficulty: (difficulty: DifficultyFilter) => set({ selectedDifficulty: difficulty }),
  setSortBy: (sort: GameSortOption) => set({ sortBy: sort }),

  resetFilters: () => set({
    searchQuery: '',
    selectedCategory: 'all',
    selectedDifficulty: 'all',
    sortBy: 'recommended',
  }),

  clearHistory: () => {
    set({ history: [] });
    storageService.set('game_history', []);
  },

  resetAllGameData: () => {
    set({
      favorites: [],
      highScores: {},
      history: [],
      searchQuery: '',
      selectedCategory: 'all',
      selectedDifficulty: 'all',
      sortBy: 'recommended',
    });
    storageService.set('favorites', []);
    storageService.set('high_scores', {});
    storageService.set('game_history', []);
  },
}));
