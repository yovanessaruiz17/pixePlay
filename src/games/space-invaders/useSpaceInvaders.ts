import { useState, useRef, useCallback, useEffect } from 'react';
import { useGameLoop } from '../../hooks/useGameLoop';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';
import {
  ActivePowerUp,
  BossEnemy,
  Invader,
  PlayerShip,
  PowerUpType,
  SpaceBackgroundStar,
  SpaceDifficulty,
  SpaceInvadersStats,
  SpaceInvadersStatus,
  SpaceParticle,
  SpaceProjectile,
} from './spaceInvaders.types';
import {
  CANVAS_WIDTH,
  INITIAL_LIVES,
  MAX_LIVES,
  POWERUP_DURATION_SEC,
  BOSS_INTERVAL_WAVES,
  TOTAL_MAIN_WAVES,
} from './spaceInvaders.constants';
import {
  createInitialPlayer,
  createBackgroundStars,
  buildWaveFormation,
  createBoss,
  stepSpaceInvadersPhysics,
} from './spaceInvaders.logic';
import { calculateSpaceInvadersXp } from './spaceInvaders.utils';

export function useSpaceInvaders() {
  const { saveScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { updateProgress } = useAchievementStore();

  const [status, setStatus] = useState<SpaceInvadersStatus>('idle');
  const [difficulty, setDifficulty] = useState<SpaceDifficulty>('normal');
  const [stats, setStats] = useState<SpaceInvadersStats>({
    score: 0,
    wave: 1,
    lives: INITIAL_LIVES,
    enemiesDefeated: 0,
    bossesDefeated: 0,
    combo: 0,
    maxCombo: 0,
    powerUpsCollected: 0,
    shotsFired: 0,
    shotsHit: 0,
    timeSpent: 0,
    damageTakenThisWave: false,
  });

  // Game Engine Entities
  const playerRef = useRef<PlayerShip>(createInitialPlayer());
  const invadersRef = useRef<Invader[]>([]);
  const initialInvaderCountRef = useRef<number>(32);
  const projectilesRef = useRef<SpaceProjectile[]>([]);
  const powerUpsRef = useRef<ActivePowerUp[]>([]);
  const particlesRef = useRef<SpaceParticle[]>([]);
  const bossRef = useRef<BossEnemy | null>(null);
  const starsRef = useRef<SpaceBackgroundStar[]>(createBackgroundStars());
  const invaderDirectionRef = useRef<{ current: number }>({ current: 1 });

  // Input States
  const keysPressed = useRef<{ left: boolean; right: boolean; shoot: boolean }>({
    left: false,
    right: false,
    shoot: false,
  });

  // Wave Transition timer
  const waveTransitionTimerRef = useRef<number>(0);

  // Start / Restart Game
  const startGame = useCallback((selectedDiff = difficulty) => {
    setDifficulty(selectedDiff);
    playerRef.current = createInitialPlayer();
    invaderDirectionRef.current = { current: 1 };
    projectilesRef.current = [];
    powerUpsRef.current = [];
    particlesRef.current = [];
    bossRef.current = null;

    const initialWave = 1;
    const initialInvaders = buildWaveFormation(initialWave, selectedDiff);
    invadersRef.current = initialInvaders;
    initialInvaderCountRef.current = initialInvaders.length;

    setStats({
      score: 0,
      wave: initialWave,
      lives: INITIAL_LIVES,
      enemiesDefeated: 0,
      bossesDefeated: 0,
      combo: 0,
      maxCombo: 0,
      powerUpsCollected: 0,
      shotsFired: 0,
      shotsHit: 0,
      timeSpent: 0,
      damageTakenThisWave: false,
    });

    setStatus('playing');
    soundService.playGameStart();
    updateProgress('space_first_game', 1);
    updateProgress('play_5_different', 1);
    updateProgress('arcade_master', 1);
  }, [difficulty, updateProgress]);

  const pauseGame = useCallback(() => {
    setStatus((prev) => (prev === 'playing' || prev === 'boss' ? 'paused' : prev));
  }, []);

  const resumeGame = useCallback(() => {
    setStatus((prev) => (prev === 'paused' ? (bossRef.current ? 'boss' : 'playing') : prev));
  }, []);

  const togglePause = useCallback(() => {
    setStatus((prev) => {
      if (prev === 'playing' || prev === 'boss') return 'paused';
      if (prev === 'paused') return bossRef.current ? 'boss' : 'playing';
      return prev;
    });
  }, []);

  // End Game (Defeat / Win)
  const finishGame = useCallback(
    (isVictory: boolean, reason: 'lives' | 'invasion' | 'victory') => {
      const finalStats = { ...stats };
      setStatus(isVictory ? 'victory' : reason === 'invasion' ? 'invasion' : 'game_over');

      if (isVictory) {
        soundService.playVictory();
        vibrationService.success();
      } else {
        soundService.playGameOver();
        vibrationService.error();
      }

      // Record to store
      saveScore({
        gameId: 'space-invaders',
        score: finalStats.score,
        durationSecs: Math.round(finalStats.timeSpent),
        result: isVictory ? 'win' : 'loss',
        difficulty,
      });
      recordGamePlayed(isVictory);

      // Award XP
      const xpEarned = calculateSpaceInvadersXp(finalStats, difficulty, isVictory);
      addXp(xpEarned, `Partida de Space Invaders: ${finalStats.score} pts`);

      // Achievements
      updateProgress('space_master', finalStats.score);
      if (finalStats.score >= 1000) updateProgress('score_1000', finalStats.score);
      if (finalStats.score >= 5000) updateProgress('score_5000', finalStats.score);
      if (finalStats.score >= 10000) updateProgress('score_10000', finalStats.score);
      updateProgress('all_games_mastered', 1);
    },
    [stats, difficulty, saveScore, recordGamePlayed, addXp, updateProgress]
  );

  // Advance to next wave
  const advanceWave = useCallback((currentWave: number) => {
    const nextWaveNum = currentWave + 1;

    // Check achievement for flawless wave
    if (!stats.damageTakenThisWave) {
      updateProgress('space_no_damage', 1);
    }
    updateProgress('space_defender', 1);
    if (nextWaveNum >= 5) updateProgress('space_wave_5', nextWaveNum);
    if (nextWaveNum >= 10) updateProgress('space_wave_10', nextWaveNum);

    if (nextWaveNum > TOTAL_MAIN_WAVES) {
      // Victory! Cleared all waves
      finishGame(true, 'victory');
      return;
    }

    setStatus('wave_complete');
    soundService.playLevelUp();
    waveTransitionTimerRef.current = 1.8;

    setTimeout(() => {
      const isBossWave = nextWaveNum % BOSS_INTERVAL_WAVES === 0;

      if (isBossWave) {
        bossRef.current = createBoss(nextWaveNum, difficulty);
        invadersRef.current = [];
        setStatus('boss');
        soundService.playBossAlert();
        updateProgress('space_boss', 1);
      } else {
        bossRef.current = null;
        const newInvaders = buildWaveFormation(nextWaveNum, difficulty);
        invadersRef.current = newInvaders;
        initialInvaderCountRef.current = newInvaders.length;
        invaderDirectionRef.current = { current: 1 };
        setStatus('playing');
      }

      projectilesRef.current = [];
      setStats((prev) => ({
        ...prev,
        wave: nextWaveNum,
        damageTakenThisWave: false,
      }));
    }, 1800);
  }, [stats.damageTakenThisWave, difficulty, finishGame, updateProgress]);

  // Game Loop physics step
  const updatePhysics = useCallback(
    (dt: number) => {
      if (status !== 'playing' && status !== 'boss') {
        return;
      }

      const p = playerRef.current;

      // Handle Left / Right Movement
      let moveDir = 0;
      if (keysPressed.current.left) moveDir -= 1;
      if (keysPressed.current.right) moveDir += 1;

      if (moveDir !== 0) {
        p.x += moveDir * p.speed * dt;
        p.x = Math.max(10, Math.min(CANVAS_WIDTH - p.width - 10, p.x));
      }

      const isShooting = keysPressed.current.shoot;
      if (isShooting && p.fireCooldown <= 0) {
        soundService.playLaserShoot();
        setStats((prev) => ({ ...prev, shotsFired: prev.shotsFired + 1 }));
      }

      // Step physics
      const result = stepSpaceInvadersPhysics(
        playerRef.current,
        invadersRef.current,
        projectilesRef.current,
        powerUpsRef.current,
        particlesRef.current,
        bossRef.current,
        starsRef.current,
        invaderDirectionRef.current,
        dt,
        stats.wave,
        difficulty,
        isShooting,
        initialInvaderCountRef.current
      );

      // Sync refs
      playerRef.current = result.player;
      invadersRef.current = result.invaders;
      projectilesRef.current = result.projectiles;
      powerUpsRef.current = result.powerUps;
      particlesRef.current = result.particles;
      bossRef.current = result.boss;

      // Audio & Event handling
      if (result.enemiesKilled > 0) {
        soundService.playEnemyExplode();
        vibrationService.tap();
        updateProgress('space_100_enemies', stats.enemiesDefeated + result.enemiesKilled);
        updateProgress('space_500_enemies', stats.enemiesDefeated + result.enemiesKilled);
      }

      if (result.bossDamage) {
        soundService.playBossHit();
        vibrationService.tap();
      }

      if (result.bossDefeated) {
        soundService.playBossDefeat();
        vibrationService.success();
        updateProgress('space_boss_defeated', 1);
        advanceWave(stats.wave);
      }

      if (result.shieldBroken) {
        soundService.playShield();
        vibrationService.medium();
      }

      if (result.playerLostLife) {
        soundService.playHit();
        vibrationService.error();
      }

      // Power-up pickups
      if (result.collectedPowerUps.length > 0) {
        soundService.playPowerUp();
        vibrationService.tap();

        for (const type of result.collectedPowerUps) {
          if (type === 'rapidfire') {
            playerRef.current.hasRapidFire = true;
            playerRef.current.rapidFireTimer = POWERUP_DURATION_SEC;
          } else if (type === 'tripleshot') {
            playerRef.current.hasTripleShot = true;
            playerRef.current.tripleShotTimer = POWERUP_DURATION_SEC;
          } else if (type === 'shield') {
            playerRef.current.hasShield = true;
          } else if (type === 'extralife') {
            setStats((prev) => ({ ...prev, lives: Math.min(MAX_LIVES, prev.lives + 1) }));
          }
        }
      }

      // Check Invasion boundary breach
      if (result.invasionReached) {
        finishGame(false, 'invasion');
        return;
      }

      // Check player lives depletion
      if (result.playerLostLife) {
        const nextLives = stats.lives - 1;
        if (nextLives <= 0) {
          finishGame(false, 'lives');
          return;
        } else {
          setStats((prev) => ({
            ...prev,
            lives: nextLives,
            combo: 0,
            damageTakenThisWave: true,
          }));
        }
      }

      // Update score and stats
      if (result.scoreGained > 0 || result.enemiesKilled > 0 || result.collectedPowerUps.length > 0) {
        setStats((prev) => {
          const newCombo = result.enemiesKilled > 0 ? prev.combo + result.enemiesKilled : prev.combo;
          const comboBonus = Math.floor(newCombo * 10);
          return {
            ...prev,
            score: prev.score + result.scoreGained + comboBonus,
            enemiesDefeated: prev.enemiesDefeated + result.enemiesKilled,
            combo: newCombo,
            maxCombo: Math.max(prev.maxCombo, newCombo),
            shotsHit: prev.shotsHit + result.enemiesKilled + (result.bossDamage ? 1 : 0),
            powerUpsCollected: prev.powerUpsCollected + result.collectedPowerUps.length,
          };
        });
      }

      // Time tracking
      setStats((prev) => ({ ...prev, timeSpent: prev.timeSpent + dt }));

      // Check Wave Cleared (Standard wave)
      if (status === 'playing' && invadersRef.current.length === 0 && !bossRef.current) {
        advanceWave(stats.wave);
      }
    },
    [status, stats.wave, stats.lives, stats.enemiesDefeated, stats.combo, difficulty, advanceWave, finishGame, updateProgress]
  );

  // Hook into the RAF Game Loop
  useGameLoop(
    (dt: number) => {
      updatePhysics(dt);
    },
    status === 'playing' || status === 'boss'
  );

  // Global Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', ' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        // Prevent default scrolling
        e.preventDefault();
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = true;
      }
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysPressed.current.shoot = true;
      }
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        togglePause();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = false;
      }
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysPressed.current.shoot = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [togglePause]);

  // Touch / Virtual Controls methods
  const setMoveLeft = (active: boolean) => {
    keysPressed.current.left = active;
  };

  const setMoveRight = (active: boolean) => {
    keysPressed.current.right = active;
  };

  const setShoot = (active: boolean) => {
    keysPressed.current.shoot = active;
  };

  const handleTouchDirectMove = (normalizedX: number) => {
    if (status !== 'playing' && status !== 'boss') return;
    const targetX = normalizedX * CANVAS_WIDTH - playerRef.current.width / 2;
    playerRef.current.x = Math.max(10, Math.min(CANVAS_WIDTH - playerRef.current.width - 10, targetX));
  };

  return {
    status,
    stats,
    difficulty,
    player: playerRef.current,
    invaders: invadersRef.current,
    projectiles: projectilesRef.current,
    powerUps: powerUpsRef.current,
    particles: particlesRef.current,
    boss: bossRef.current,
    stars: starsRef.current,
    startGame,
    pauseGame,
    resumeGame,
    togglePause,
    setDifficulty,
    setMoveLeft,
    setMoveRight,
    setShoot,
    handleTouchDirectMove,
  };
}
