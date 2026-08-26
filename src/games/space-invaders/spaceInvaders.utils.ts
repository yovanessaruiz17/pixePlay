import { SpaceInvadersStats, SpaceDifficulty } from './spaceInvaders.types';
import { DIFFICULTY_CONFIG } from './spaceInvaders.constants';

export function calculateSpaceInvadersXp(
  stats: SpaceInvadersStats,
  difficulty: SpaceDifficulty,
  isVictory: boolean
): number {
  const diffMultiplier = DIFFICULTY_CONFIG[difficulty]?.scoreMultiplier || 1.0;
  
  // Base XP from score
  let xp = Math.floor((stats.score / 50) * diffMultiplier);

  // Bonus for waves cleared
  xp += stats.wave * 15;

  // Bonus for bosses defeated
  xp += stats.bossesDefeated * 75;

  // Bonus for combos
  if (stats.maxCombo >= 10) {
    xp += 40;
  } else if (stats.maxCombo >= 5) {
    xp += 20;
  }

  // Victory bonus
  if (isVictory) {
    xp += 150;
  }

  // Minimum base XP for participating
  return Math.max(15, Math.min(600, xp));
}

export function formatAccuracy(shotsHit: number, shotsFired: number): string {
  if (shotsFired === 0) return '100%';
  const acc = Math.min(100, Math.round((shotsHit / shotsFired) * 100));
  return `${acc}%`;
}
