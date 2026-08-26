import { MemoryDifficulty, MemoryDifficultyConfig } from './memory.types';

export interface CardTemplate {
  pairId: string;
  icon: string;
  label: string;
  color: string;
  bgLight: string;
  borderColor: string;
}

export const MEMORY_CARD_TEMPLATES: CardTemplate[] = [
  {
    pairId: 'joystick',
    icon: '🕹️',
    label: 'Mando Retro',
    color: '#a855f7',
    bgLight: 'bg-purple-500/20',
    borderColor: 'border-purple-500/40',
  },
  {
    pairId: 'ghost',
    icon: '👻',
    label: 'Fantasma Arcade',
    color: '#ec4899',
    bgLight: 'bg-pink-500/20',
    borderColor: 'border-pink-500/40',
  },
  {
    pairId: 'gem',
    icon: '💎',
    label: 'Diamante Radiante',
    color: '#06b6d4',
    bgLight: 'bg-cyan-500/20',
    borderColor: 'border-cyan-500/40',
  },
  {
    pairId: 'rocket',
    icon: '🚀',
    label: 'Cohete Espacial',
    color: '#f97316',
    bgLight: 'bg-orange-500/20',
    borderColor: 'border-orange-500/40',
  },
  {
    pairId: 'star',
    icon: '⭐',
    label: 'Estrella Dorada',
    color: '#eab308',
    bgLight: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500/40',
  },
  {
    pairId: 'alien',
    icon: '👾',
    label: 'Marciano Píxel',
    color: '#22c55e',
    bgLight: 'bg-emerald-500/20',
    borderColor: 'border-emerald-500/40',
  },
  {
    pairId: 'crown',
    icon: '👑',
    label: 'Corona Real',
    color: '#fbbf24',
    bgLight: 'bg-amber-500/20',
    borderColor: 'border-amber-500/40',
  },
  {
    pairId: 'heart',
    icon: '💖',
    label: 'Vida Extra',
    color: '#f43f5e',
    bgLight: 'bg-rose-500/20',
    borderColor: 'border-rose-500/40',
  },
  {
    pairId: 'fire',
    icon: '🔥',
    label: 'Llama Fuego',
    color: '#ef4444',
    bgLight: 'bg-red-500/20',
    borderColor: 'border-red-500/40',
  },
  {
    pairId: 'lightning',
    icon: '⚡',
    label: 'Rayo Eléctrico',
    color: '#38bdf8',
    bgLight: 'bg-sky-500/20',
    borderColor: 'border-sky-500/40',
  },
  {
    pairId: 'pizza',
    icon: '🍕',
    label: 'Porción de Pizza',
    color: '#ea580c',
    bgLight: 'bg-orange-600/20',
    borderColor: 'border-orange-600/40',
  },
  {
    pairId: 'skull',
    icon: '💀',
    label: 'Calavera Píxel',
    color: '#94a3b8',
    bgLight: 'bg-slate-500/20',
    borderColor: 'border-slate-500/40',
  },
];

export const DIFFICULTY_CONFIGS: Record<MemoryDifficulty, MemoryDifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Fácil (4 parejas)',
    pairsCount: 4,
    totalCards: 8,
    columnsDesktop: 4,
    columnsMobile: 4,
    multiplier: 1.0,
  },
  medium: {
    id: 'medium',
    label: 'Medio (8 parejas)',
    pairsCount: 8,
    totalCards: 16,
    columnsDesktop: 4,
    columnsMobile: 4,
    multiplier: 1.5,
  },
  hard: {
    id: 'hard',
    label: 'Difícil (12 parejas)',
    pairsCount: 12,
    totalCards: 24,
    columnsDesktop: 6,
    columnsMobile: 4,
    multiplier: 2.2,
  },
};
