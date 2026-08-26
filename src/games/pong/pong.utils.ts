import { PongDifficulty, PongGameMode } from './pong.types';

export function calculatePongXp(
  mode: PongGameMode,
  difficulty: PongDifficulty,
  won: boolean,
  p1Score: number,
  p2Score: number,
  maxRally: number
): number {
  let xp = 15; // base participation

  if (mode === 'pve') {
    if (won) {
      if (difficulty === 'easy') xp += 30;
      else if (difficulty === 'medium') xp += 50;
      else if (difficulty === 'hard') xp += 80;

      // Clean sheet / perfect victory bonus
      if (p2Score === 0) {
        xp += 40;
      }
    } else {
      xp += p1Score * 5;
    }
  } else {
    // PvP match
    xp += 25 + (won ? 20 : 10);
  }

  // Long rally skill bonus
  if (maxRally >= 10) xp += 15;
  if (maxRally >= 20) xp += 25;

  return Math.min(200, xp);
}
