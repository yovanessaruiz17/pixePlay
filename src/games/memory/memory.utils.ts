import { MemoryDifficulty } from './memory.types';
import { DIFFICULTY_CONFIGS } from './memory.constants';

/**
 * Fisher-Yates (Knuth) Shuffle Algorithm
 * Ensures truly unbiased uniform permutation
 */
export function fisherYatesShuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Formats seconds into MM:SS format
 */
export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculates a balanced score rewarding speed, accuracy, and difficulty
 */
export function calculateMemoryScore(
  difficulty: MemoryDifficulty,
  moves: number,
  mistakes: number,
  timeSecs: number
): number {
  const config = DIFFICULTY_CONFIGS[difficulty];
  const basePoints = config.pairsCount * 250 * config.multiplier;
  
  // Penalties
  const movePenalty = moves * 15;
  const mistakePenalty = mistakes * 25;
  const timePenalty = timeSecs * 3;

  // Final score minimum floor of 50
  const finalScore = Math.max(50, Math.round(basePoints - movePenalty - mistakePenalty - timePenalty));
  return finalScore;
}
