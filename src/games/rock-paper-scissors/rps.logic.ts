import { RPSChoice, RPSRoundResult, RPSGameMode } from './rps.types';

export const CHOICES: RPSChoice[] = ['rock', 'paper', 'scissors'];

export interface ChoiceMeta {
  id: RPSChoice;
  label: string;
  emoji: string;
  beats: RPSChoice;
  losesTo: RPSChoice;
  verb: string;
  color: string;
  bgLight: string;
  borderColor: string;
}

export const CHOICE_DETAILS: Record<RPSChoice, ChoiceMeta> = {
  rock: {
    id: 'rock',
    label: 'Piedra',
    emoji: '✊',
    beats: 'scissors',
    losesTo: 'paper',
    verb: 'aplasta a',
    color: '#f97316',
    bgLight: 'bg-orange-500/15',
    borderColor: 'border-orange-500/30',
  },
  paper: {
    id: 'paper',
    label: 'Papel',
    emoji: '✋',
    beats: 'rock',
    losesTo: 'scissors',
    verb: 'envuelve a',
    color: '#3b82f6',
    bgLight: 'bg-blue-500/15',
    borderColor: 'border-blue-500/30',
  },
  scissors: {
    id: 'scissors',
    label: 'Tijera',
    emoji: '✌️',
    beats: 'paper',
    losesTo: 'rock',
    verb: 'corta a',
    color: '#ec4899',
    bgLight: 'bg-pink-500/15',
    borderColor: 'border-pink-500/30',
  },
};

export function determineWinner(playerChoice: RPSChoice, cpuChoice: RPSChoice): RPSRoundResult {
  if (playerChoice === cpuChoice) {
    return 'draw';
  }

  if (CHOICE_DETAILS[playerChoice].beats === cpuChoice) {
    return 'win';
  }

  return 'loss';
}

/**
 * Intelligent CPU move generator with psychological pattern mixing
 */
export function generateCpuChoice(
  recentPlayerChoices: RPSChoice[],
  currentStreak: number
): RPSChoice {
  // If no history, pick completely random
  if (recentPlayerChoices.length === 0) {
    return CHOICES[Math.floor(Math.random() * CHOICES.length)];
  }

  const lastPlayerChoice = recentPlayerChoices[recentPlayerChoices.length - 1];

  // 1. High human streak: CPU attempts counter-strategy
  if (currentStreak >= 2 && Math.random() < 0.6) {
    // If human repeated last choice, counter it
    return CHOICE_DETAILS[lastPlayerChoice].losesTo;
  }

  // 2. Frequency analysis if multiple rounds
  if (recentPlayerChoices.length >= 3 && Math.random() < 0.45) {
    const counts: Record<RPSChoice, number> = { rock: 0, paper: 0, scissors: 0 };
    recentPlayerChoices.slice(-4).forEach((c) => counts[c]++);

    let mostFrequent: RPSChoice = 'rock';
    if (counts.paper > counts[mostFrequent]) mostFrequent = 'paper';
    if (counts.scissors > counts[mostFrequent]) mostFrequent = 'scissors';

    // Counter the most frequent choice
    return CHOICE_DETAILS[mostFrequent].losesTo;
  }

  // 3. Natural random choice
  return CHOICES[Math.floor(Math.random() * CHOICES.length)];
}

export function isTargetWinsReached(
  mode: RPSGameMode,
  playerScore: number,
  cpuScore: number
): { isOver: boolean; winner: 'player' | 'cpu' | null } {
  if (mode === 'bo3') {
    if (playerScore >= 2) return { isOver: true, winner: 'player' };
    if (cpuScore >= 2) return { isOver: true, winner: 'cpu' };
    return { isOver: false, winner: null };
  }

  if (mode === 'bo5') {
    if (playerScore >= 3) return { isOver: true, winner: 'player' };
    if (cpuScore >= 3) return { isOver: true, winner: 'cpu' };
    return { isOver: false, winner: null };
  }

  // Endless mode ends when player loses or chooses to bank score
  return { isOver: false, winner: null };
}

export function calculateRPSScore(
  mode: RPSGameMode,
  playerScore: number,
  streak: number,
  bestStreak: number
): number {
  if (mode === 'endless') {
    return playerScore * 50 + bestStreak * 30;
  }
  return playerScore * 40 + streak * 20;
}
