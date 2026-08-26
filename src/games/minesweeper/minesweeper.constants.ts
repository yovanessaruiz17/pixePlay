import { MinesweeperDifficulty, MinesweeperConfig } from './minesweeper.types';

export const DIFFICULTY_CONFIGS: Record<MinesweeperDifficulty, MinesweeperConfig> = {
  beginner: {
    id: 'beginner',
    label: 'Principiante',
    rows: 9,
    cols: 9,
    totalMines: 10,
    multiplier: 1.0,
  },
  intermediate: {
    id: 'intermediate',
    label: 'Intermedio',
    rows: 16,
    cols: 16,
    totalMines: 40,
    multiplier: 2.0,
  },
  expert: {
    id: 'expert',
    label: 'Experto',
    rows: 16,
    cols: 30,
    totalMines: 99,
    multiplier: 3.5,
  },
};

export const NUMBER_COLORS: Record<number, string> = {
  1: 'text-blue-400 font-bold',
  2: 'text-emerald-400 font-bold',
  3: 'text-rose-400 font-bold',
  4: 'text-purple-400 font-extrabold',
  5: 'text-amber-400 font-extrabold',
  6: 'text-cyan-400 font-extrabold',
  7: 'text-pink-400 font-black',
  8: 'text-slate-300 font-black',
};
