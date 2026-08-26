import {
  POINTS_LINE_CLEAR,
  POINTS_HARD_DROP,
  POINTS_SOFT_DROP,
  COMBO_MULTIPLIER_BONUS,
} from './tetris.constants';

export function calculateLineScore(lines: number, level: number, combo: number): number {
  if (lines <= 0) return 0;
  const basePoints = (POINTS_LINE_CLEAR[lines] || 100) * level;
  const comboBonus = combo > 1 ? (combo - 1) * COMBO_MULTIPLIER_BONUS * level : 0;
  return basePoints + comboBonus;
}

export function calculateHardDropScore(dropDistance: number): number {
  return dropDistance * POINTS_HARD_DROP;
}

export function calculateSoftDropScore(dropDistance: number): number {
  return dropDistance * POINTS_SOFT_DROP;
}

export function calculateTetrisXp(score: number, lines: number, level: number, highestCombo: number): number {
  const baseGameXp = 20;
  const linesXp = Math.floor(lines * 5);
  const levelXp = level * 10;
  const comboXp = highestCombo * 8;
  const scoreXp = Math.floor(score / 200);

  return Math.min(250, baseGameXp + linesXp + levelXp + comboXp + scoreXp);
}
