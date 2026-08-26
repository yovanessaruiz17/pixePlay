import { BreakoutStats } from './breakout.types';

export function calculateBreakoutXp(stats: BreakoutStats, won: boolean): number {
  let xp = 20; // participation
  xp += stats.level * 25; // level progress
  xp += Math.floor(stats.score / 150); // score bonus
  xp += stats.powerUpsCollected * 6;
  xp += stats.maxCombo * 4;

  if (won) {
    xp += 100; // all 5 levels completed
    if (stats.lives === 3) {
      xp += 50; // no lives lost
    }
  }

  return Math.min(300, xp);
}
