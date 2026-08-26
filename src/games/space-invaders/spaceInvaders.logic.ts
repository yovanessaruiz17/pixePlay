import {
  ActivePowerUp,
  BossEnemy,
  Invader,
  InvaderType,
  PlayerShip,
  PowerUpType,
  SpaceBackgroundStar,
  SpaceDifficulty,
  SpaceParticle,
  SpaceProjectile,
} from './spaceInvaders.types';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PLAYER_BASE_WIDTH,
  PLAYER_BASE_HEIGHT,
  PLAYER_BASE_SPEED,
  PLAYER_DEFAULT_COOLDOWN,
  INITIAL_LIVES,
  POWERUP_DROP_CHANCE,
  DIFFICULTY_CONFIG,
  ENEMY_TYPES_CONFIG,
} from './spaceInvaders.constants';

export function createInitialPlayer(): PlayerShip {
  return {
    x: CANVAS_WIDTH / 2 - PLAYER_BASE_WIDTH / 2,
    y: CANVAS_HEIGHT - 65,
    width: PLAYER_BASE_WIDTH,
    height: PLAYER_BASE_HEIGHT,
    speed: PLAYER_BASE_SPEED,
    fireCooldown: 0,
    isInvulnerable: false,
    invulnerableTimer: 0,
    hasShield: false,
    hasRapidFire: false,
    rapidFireTimer: 0,
    hasTripleShot: false,
    tripleShotTimer: 0,
  };
}

export function createBackgroundStars(count = 60): SpaceBackgroundStar[] {
  const stars: SpaceBackgroundStar[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * CANVAS_HEIGHT,
      size: Math.random() < 0.2 ? 2.5 : Math.random() < 0.6 ? 1.5 : 1,
      speed: 15 + Math.random() * 45,
      brightness: 0.3 + Math.random() * 0.7,
    });
  }
  return stars;
}

export function buildWaveFormation(wave: number, difficulty: SpaceDifficulty): Invader[] {
  const invaders: Invader[] = [];
  const rows = Math.min(6, 4 + Math.floor((wave - 1) % 5));
  const cols = 8;
  const invaderWidth = 36;
  const invaderHeight = 26;
  const gapX = 18;
  const gapY = 16;
  
  const totalFormationWidth = cols * invaderWidth + (cols - 1) * gapX;
  const startX = (CANVAS_WIDTH - totalFormationWidth) / 2;
  const startY = 70 + Math.min(30, wave * 5);

  for (let r = 0; r < rows; r++) {
    let type: InvaderType = 'basic';
    let hp = 1;

    if (r === 0) {
      type = 'strong';
      hp = wave >= 6 ? 3 : 2;
    } else if (r <= 2) {
      type = 'fast';
      hp = 1;
    } else {
      type = 'basic';
      hp = 1;
    }

    const config = ENEMY_TYPES_CONFIG[type];

    for (let c = 0; c < cols; c++) {
      invaders.push({
        id: `inv-${r}-${c}-${Date.now()}`,
        x: startX + c * (invaderWidth + gapX),
        y: startY + r * (invaderHeight + gapY),
        width: invaderWidth,
        height: invaderHeight,
        type,
        hp,
        maxHp: hp,
        points: config.points,
        color: config.color,
        animFrame: (r + c) % 2,
      });
    }
  }

  return invaders;
}

export function createBoss(wave: number, difficulty: SpaceDifficulty): BossEnemy {
  const diffConfig = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.normal;
  const baseHp = wave >= 10 ? 80 : 45;
  const maxHp = Math.round(baseHp * diffConfig.bossHpMultiplier);

  return {
    x: CANVAS_WIDTH / 2 - 60,
    y: 75,
    width: 120,
    height: 60,
    hp: maxHp,
    maxHp,
    vx: 130 * (Math.random() < 0.5 ? 1 : -1),
    shootCooldown: 1.5,
    attackTimer: 0,
    phase: 1,
    isDefeated: false,
  };
}

export function createExplosionParticles(x: number, y: number, color: string, count = 16): SpaceParticle[] {
  const particles: SpaceParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 160;
    particles.push({
      id: `p-${Date.now()}-${Math.random()}`,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.4 + Math.random() * 0.4,
      maxLife: 0.8,
      color,
      size: 1.5 + Math.random() * 2.5,
    });
  }
  return particles;
}

export interface PhysicsStepResult {
  player: PlayerShip;
  invaders: Invader[];
  projectiles: SpaceProjectile[];
  powerUps: ActivePowerUp[];
  particles: SpaceParticle[];
  boss: BossEnemy | null;
  scoreGained: number;
  enemiesKilled: number;
  bossDamage: boolean;
  bossDefeated: boolean;
  collectedPowerUps: PowerUpType[];
  playerHit: boolean;
  playerLostLife: boolean;
  shieldBroken: boolean;
  invasionReached: boolean;
  newEnemyProjectilesCount: number;
}

export function stepSpaceInvadersPhysics(
  player: PlayerShip,
  invaders: Invader[],
  projectiles: SpaceProjectile[],
  powerUps: ActivePowerUp[],
  particles: SpaceParticle[],
  boss: BossEnemy | null,
  stars: SpaceBackgroundStar[],
  invaderDirection: { current: number }, // 1 or -1
  dt: number,
  wave: number,
  difficulty: SpaceDifficulty,
  isShooting: boolean,
  initialInvaderCount: number
): PhysicsStepResult {
  const diffConfig = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.normal;
  let scoreGained = 0;
  let enemiesKilled = 0;
  let bossDamage = false;
  let bossDefeated = false;
  let playerHit = false;
  let playerLostLife = false;
  let shieldBroken = false;
  let invasionReached = false;
  const collectedPowerUps: PowerUpType[] = [];

  const nextPlayer = { ...player };
  let nextInvaders = [...invaders];
  let nextProjectiles = [...projectiles];
  let nextPowerUps = [...powerUps];
  let nextParticles = [...particles];
  let nextBoss = boss ? { ...boss } : null;

  // 1. Update Stars
  for (const star of stars) {
    star.y += star.speed * dt;
    if (star.y > CANVAS_HEIGHT) {
      star.y = 0;
      star.x = Math.random() * CANVAS_WIDTH;
    }
  }

  // 2. Update Player Power-up Timers & Invulnerability
  if (nextPlayer.isInvulnerable) {
    nextPlayer.invulnerableTimer -= dt;
    if (nextPlayer.invulnerableTimer <= 0) {
      nextPlayer.isInvulnerable = false;
      nextPlayer.invulnerableTimer = 0;
    }
  }

  if (nextPlayer.hasRapidFire) {
    nextPlayer.rapidFireTimer -= dt;
    if (nextPlayer.rapidFireTimer <= 0) {
      nextPlayer.hasRapidFire = false;
      nextPlayer.rapidFireTimer = 0;
    }
  }

  if (nextPlayer.hasTripleShot) {
    nextPlayer.tripleShotTimer -= dt;
    if (nextPlayer.tripleShotTimer <= 0) {
      nextPlayer.hasTripleShot = false;
      nextPlayer.tripleShotTimer = 0;
    }
  }

  if (nextPlayer.fireCooldown > 0) {
    nextPlayer.fireCooldown = Math.max(0, nextPlayer.fireCooldown - dt);
  }

  // 3. Player Shooting
  if (isShooting && nextPlayer.fireCooldown <= 0) {
    const cooldownDuration = nextPlayer.hasRapidFire ? 0.13 : 0.26;
    nextPlayer.fireCooldown = cooldownDuration * diffConfig.playerCooldownMultiplier;

    if (nextPlayer.hasTripleShot) {
      // Center, Left, Right
      nextProjectiles.push(
        {
          id: `proj-p-${Date.now()}-c`,
          x: nextPlayer.x + nextPlayer.width / 2 - 2,
          y: nextPlayer.y - 10,
          vx: 0,
          vy: -580,
          width: 4,
          height: 14,
          owner: 'player',
          color: '#38bdf8',
        },
        {
          id: `proj-p-${Date.now()}-l`,
          x: nextPlayer.x + 4,
          y: nextPlayer.y - 8,
          vx: -110,
          vy: -560,
          width: 4,
          height: 12,
          owner: 'player',
          color: '#a855f7',
        },
        {
          id: `proj-p-${Date.now()}-r`,
          x: nextPlayer.x + nextPlayer.width - 8,
          y: nextPlayer.y - 8,
          vx: 110,
          vy: -560,
          width: 4,
          height: 12,
          owner: 'player',
          color: '#a855f7',
        }
      );
    } else {
      nextProjectiles.push({
        id: `proj-p-${Date.now()}`,
        x: nextPlayer.x + nextPlayer.width / 2 - 2,
        y: nextPlayer.y - 10,
        vx: 0,
        vy: -580,
        width: 4,
        height: 14,
        owner: 'player',
        color: '#38bdf8',
      });
    }
  }

  // 4. Update Invader Formation Movement
  if (nextInvaders.length > 0) {
    // Speed increases as fewer enemies remain
    const ratioRemaining = nextInvaders.length / Math.max(1, initialInvaderCount);
    const speedMultiplier = 1 + (1 - ratioRemaining) * 2.2;
    const currentSpeed = 55 * speedMultiplier * diffConfig.enemySpeedMultiplier;

    let hitEdge = false;
    for (const inv of nextInvaders) {
      if (
        (invaderDirection.current > 0 && inv.x + inv.width >= CANVAS_WIDTH - 15) ||
        (invaderDirection.current < 0 && inv.x <= 15)
      ) {
        hitEdge = true;
        break;
      }
    }

    if (hitEdge) {
      invaderDirection.current *= -1;
      for (const inv of nextInvaders) {
        inv.y += 18;
      }
    } else {
      for (const inv of nextInvaders) {
        inv.x += invaderDirection.current * currentSpeed * dt;
      }
    }

    // Check if invaders reached player level (INVASION)
    for (const inv of nextInvaders) {
      if (inv.y + inv.height >= nextPlayer.y - 10) {
        invasionReached = true;
        break;
      }
    }

    // Invaders firing
    // Pick random frontline invaders to shoot
    const shootProb = (0.015 + wave * 0.004) * diffConfig.enemyShootFrequency;
    if (Math.random() < shootProb && nextInvaders.length > 0) {
      const shooter = nextInvaders[Math.floor(Math.random() * nextInvaders.length)];
      nextProjectiles.push({
        id: `proj-e-${Date.now()}-${Math.random()}`,
        x: shooter.x + shooter.width / 2 - 2,
        y: shooter.y + shooter.height + 2,
        vx: (Math.random() - 0.5) * 40,
        vy: 220 + wave * 10,
        width: 4,
        height: 10,
        owner: 'enemy',
        color: '#f43f5e',
      });
    }
  }

  // 5. Update Boss Movement & Attacks
  if (nextBoss && !nextBoss.isDefeated) {
    nextBoss.x += nextBoss.vx * dt;
    if (nextBoss.x <= 20) {
      nextBoss.x = 20;
      nextBoss.vx = Math.abs(nextBoss.vx);
    } else if (nextBoss.x + nextBoss.width >= CANVAS_WIDTH - 20) {
      nextBoss.x = CANVAS_WIDTH - 20 - nextBoss.width;
      nextBoss.vx = -Math.abs(nextBoss.vx);
    }

    // Bobbing motion
    nextBoss.attackTimer += dt;
    nextBoss.shootCooldown -= dt;

    if (nextBoss.shootCooldown <= 0) {
      nextBoss.shootCooldown = 1.4 / diffConfig.enemyShootFrequency;

      // Boss Attack: Spread triple shot
      const bossCenterX = nextBoss.x + nextBoss.width / 2;
      const bossBottomY = nextBoss.y + nextBoss.height;

      nextProjectiles.push(
        {
          id: `proj-b-${Date.now()}-1`,
          x: bossCenterX - 3,
          y: bossBottomY,
          vx: -70,
          vy: 240,
          width: 6,
          height: 14,
          owner: 'boss',
          color: '#ec4899',
        },
        {
          id: `proj-b-${Date.now()}-2`,
          x: bossCenterX - 3,
          y: bossBottomY,
          vx: 0,
          vy: 270,
          width: 6,
          height: 16,
          owner: 'boss',
          color: '#f43f5e',
        },
        {
          id: `proj-b-${Date.now()}-3`,
          x: bossCenterX - 3,
          y: bossBottomY,
          vx: 70,
          vy: 240,
          width: 6,
          height: 14,
          owner: 'boss',
          color: '#ec4899',
        }
      );
    }
  }

  // 6. Update Projectiles & Check Collisions
  const remainingProjectiles: SpaceProjectile[] = [];

  for (const proj of nextProjectiles) {
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    // Out of bounds check
    if (proj.y < -30 || proj.y > CANVAS_HEIGHT + 30 || proj.x < -30 || proj.x > CANVAS_WIDTH + 30) {
      continue;
    }

    let consumed = false;

    // Player Projectile vs Invader
    if (proj.owner === 'player') {
      for (let i = nextInvaders.length - 1; i >= 0; i--) {
        const inv = nextInvaders[i];
        if (
          proj.x + proj.width >= inv.x &&
          proj.x <= inv.x + inv.width &&
          proj.y + proj.height >= inv.y &&
          proj.y <= inv.y + inv.height
        ) {
          consumed = true;
          inv.hp -= 1;

          if (inv.hp <= 0) {
            // Invader destroyed
            scoreGained += inv.points;
            enemiesKilled += 1;
            nextParticles.push(...createExplosionParticles(inv.x + inv.width / 2, inv.y + inv.height / 2, inv.color, 14));
            nextInvaders.splice(i, 1);

            // Chance to drop power-up
            if (Math.random() < POWERUP_DROP_CHANCE) {
              const types: PowerUpType[] = ['rapidfire', 'shield', 'tripleshot', 'extralife'];
              const chosenType = types[Math.floor(Math.random() * types.length)];
              nextPowerUps.push({
                id: `pwr-${Date.now()}-${Math.random()}`,
                x: inv.x + inv.width / 2 - 12,
                y: inv.y + inv.height / 2,
                vy: 110,
                width: 24,
                height: 24,
                type: chosenType,
              });
            }
          } else {
            // Damage spark
            nextParticles.push(...createExplosionParticles(proj.x, proj.y, '#ffffff', 4));
          }
          break;
        }
      }

      // Player Projectile vs Boss
      if (!consumed && nextBoss && !nextBoss.isDefeated) {
        if (
          proj.x + proj.width >= nextBoss.x &&
          proj.x <= nextBoss.x + nextBoss.width &&
          proj.y + proj.height >= nextBoss.y &&
          proj.y <= nextBoss.y + nextBoss.height
        ) {
          consumed = true;
          nextBoss.hp -= 1;
          bossDamage = true;
          scoreGained += 50;
          nextParticles.push(...createExplosionParticles(proj.x, proj.y, '#f43f5e', 6));

          if (nextBoss.hp <= 0) {
            nextBoss.isDefeated = true;
            bossDefeated = true;
            scoreGained += 2500;
            nextParticles.push(...createExplosionParticles(nextBoss.x + nextBoss.width / 2, nextBoss.y + nextBoss.height / 2, '#ec4899', 40));
          }
        }
      }
    }

    // Enemy / Boss Projectile vs Player
    if ((proj.owner === 'enemy' || proj.owner === 'boss') && !consumed) {
      if (
        !nextPlayer.isInvulnerable &&
        proj.x + proj.width >= nextPlayer.x + 4 &&
        proj.x <= nextPlayer.x + nextPlayer.width - 4 &&
        proj.y + proj.height >= nextPlayer.y + 4 &&
        proj.y <= nextPlayer.y + nextPlayer.height
      ) {
        consumed = true;
        playerHit = true;

        if (nextPlayer.hasShield) {
          // Shield absorbs the blow!
          nextPlayer.hasShield = false;
          shieldBroken = true;
          nextPlayer.isInvulnerable = true;
          nextPlayer.invulnerableTimer = 1.0;
          nextParticles.push(...createExplosionParticles(proj.x, proj.y, '#38bdf8', 12));
        } else {
          // Player loses life
          playerLostLife = true;
          nextPlayer.isInvulnerable = true;
          nextPlayer.invulnerableTimer = 1.6;
          nextParticles.push(...createExplosionParticles(nextPlayer.x + nextPlayer.width / 2, nextPlayer.y + nextPlayer.height / 2, '#f43f5e', 20));
        }
      }
    }

    if (!consumed) {
      remainingProjectiles.push(proj);
    }
  }

  // 7. Update Power-Ups Falling & Collection
  const remainingPowerUps: ActivePowerUp[] = [];
  for (const pwr of nextPowerUps) {
    pwr.y += pwr.vy * dt;

    if (pwr.y > CANVAS_HEIGHT + 40) continue;

    // Check collision with player
    if (
      pwr.x + pwr.width >= nextPlayer.x &&
      pwr.x <= nextPlayer.x + nextPlayer.width &&
      pwr.y + pwr.height >= nextPlayer.y &&
      pwr.y <= nextPlayer.y + nextPlayer.height
    ) {
      collectedPowerUps.push(pwr.type);
      nextParticles.push(...createExplosionParticles(pwr.x + pwr.width / 2, pwr.y + pwr.height / 2, '#38bdf8', 10));
    } else {
      remainingPowerUps.push(pwr);
    }
  }

  // 8. Update Particles
  const remainingParticles: SpaceParticle[] = [];
  for (const p of nextParticles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life > 0) {
      remainingParticles.push(p);
    }
  }

  return {
    player: nextPlayer,
    invaders: nextInvaders,
    projectiles: remainingProjectiles,
    powerUps: remainingPowerUps,
    particles: remainingParticles,
    boss: nextBoss,
    scoreGained,
    enemiesKilled,
    bossDamage,
    bossDefeated,
    collectedPowerUps,
    playerHit,
    playerLostLife,
    shieldBroken,
    invasionReached,
    newEnemyProjectilesCount: remainingProjectiles.filter((p) => p.owner === 'enemy').length,
  };
}
