import { MinesweeperDifficulty } from './minesweeper.types';
import { DIFFICULTY_CONFIGS } from './minesweeper.constants';

export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function calculateMinesweeperScore(
  difficulty: MinesweeperDifficulty,
  timeSecs: number,
  isWin: boolean
): number {
  if (!isWin) return 10;

  const config = DIFFICULTY_CONFIGS[difficulty];
  const baseReward = config.totalMines * 100 * config.multiplier;
  const timeDeduction = Math.min(baseReward * 0.7, timeSecs * (config.multiplier * 5));

  return Math.max(50, Math.round(baseReward - timeDeduction));
}
