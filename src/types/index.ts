export type GameId = 
  | 'snake'
  | 'tetris'
  | 'tictactoe'
  | 'memory'
  | 'minesweeper'
  | 'pong'
  | '2048'
  | 'breakout'
  | 'rock-paper-scissors'
  | 'space-invaders';

export type GameCategory = 'all' | 'favorites' | 'arcade' | 'puzzle' | 'strategy' | 'classics' | 'action';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'variable';
export type DifficultyFilter = 'all' | 'easy' | 'medium' | 'hard';

export type GameSortOption = 'recommended' | 'name_asc' | 'name_desc' | 'popular' | 'highscore' | 'recent';

export interface GameControlItem {
  key: string;
  action: string;
}

export interface GameControls {
  desktop: GameControlItem[];
  mobile: string;
}

export interface GameItem {
  id: GameId;
  slug: string;
  name: string;
  shortDescription: string;
  tagline: string;
  description: string;
  howToPlay: string[];
  category: Exclude<GameCategory, 'all' | 'favorites'>;
  difficulty: DifficultyLevel;
  difficultyLabel: 'Fácil' | 'Medio' | 'Difícil' | 'Variable';
  icon: string; // Lucide icon name
  accentColor: {
    primary: string; // e.g. '#22c55e'
    tailwind: string; // e.g. 'emerald'
    bgLight: string;
    border: string;
    glow: string;
  };
  controls: GameControls;
  features: string[];
  isAvailable: boolean;
  releaseOrder: number;
  tags: string[];
  recommended?: boolean;
}

export interface GameScore {
  id: string;
  gameId: GameId;
  score: number;
  date: string; // ISO string
  durationSecs?: number;
  difficulty?: string;
  result?: 'win' | 'loss' | 'draw' | 'completed';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'gameplay' | 'milestone' | 'streak' | 'mastery';
  gameId?: GameId;
  xpReward: number;
  icon: string;
  unlockedAt?: string; // ISO string if unlocked
  progress: number;
  maxProgress: number;
  isSecret?: boolean;
}

export interface UserProfile {
  name: string;
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  lastPlayedDate: string | null; // YYYY-MM-DD
  totalGamesPlayed: number;
  totalWins: number;
  createdAt: string;
}

export interface DailyChallenge {
  id: string;
  date: string; // YYYY-MM-DD
  gameId: GameId;
  title: string;
  description: string;
  targetMetric: 'score' | 'wins' | 'games_played' | 'reach_2048' | 'clear_lines';
  targetValue: number;
  currentProgress: number;
  xpReward: number;
  completed: boolean;
}

export type ThemeMode = 'dark' | 'light' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  sound: boolean;
  music: boolean;
  vibration: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface LeaderboardEntry {
  id: string;
  gameId: GameId;
  playerName: string;
  score: number;
  avatar: string;
  date: string;
  isLocal: boolean;
  rank?: number;
}
