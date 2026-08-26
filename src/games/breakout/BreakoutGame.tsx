import React, { useEffect, useRef, useState } from 'react';
import {
  Boxes,
  Heart,
  Trophy,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Zap,
  ArrowRight,
  ArrowLeft,
  Flame,
  Clock,
  Layers,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { useBreakout } from './useBreakout';
import { CANVAS_WIDTH, CANVAS_HEIGHT, LEVEL_PRESETS, MAX_LEVELS } from './breakout.constants';
import { BreakoutStats } from './breakout.types';
import { calculateBreakoutXp } from './breakout.utils';
import { formatTime } from '../memory/memory.utils';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface BreakoutGameProps {
  game: GameItem;
}

export const BreakoutGame: React.FC<BreakoutGameProps> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    result: 'win' | 'gameover';
    score: number;
    xpEarned: number;
    isNewRecord: boolean;
    stats: GameResultStat[];
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleGameOver = (finalStats: BreakoutStats) => {
    const xpEarned = calculateBreakoutXp(finalStats, false);
    const { isNewRecord } = saveScore({
      gameId: 'breakout',
      score: finalStats.score,
      durationSecs: finalStats.timeSpent,
      difficulty: 'medium',
      result: 'loss',
    });

    addXp(xpEarned, 'Breakout: Partida finalizada');
    recordGamePlayed(false);

    unlockAchievement('first_game');
    if (finalStats.level >= 2) unlockAchievement('breakout_champion');
    if (finalStats.level >= 3) unlockAchievement('breakout_level_3');

    setModalResultData({
      result: 'gameover',
      score: finalStats.score,
      xpEarned,
      isNewRecord,
      stats: [
        { label: 'Puntuación Total', value: finalStats.score, icon: <Trophy className="w-4 h-4 text-amber-400" /> },
        { label: 'Ladrillos Rotos', value: finalStats.bricksDestroyed, icon: <Boxes className="w-4 h-4 text-red-400" /> },
        { label: 'Nivel Máximo', value: `${finalStats.level} / ${MAX_LEVELS}`, icon: <Layers className="w-4 h-4 text-purple-400" /> },
        { label: 'Power-ups Recogidos', value: finalStats.powerUpsCollected, icon: <Zap className="w-4 h-4 text-cyan-400" /> },
        { label: 'Tiempo', value: formatTime(finalStats.timeSpent), icon: <Clock className="w-4 h-4 text-emerald-400" /> },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const handleVictory = (finalStats: BreakoutStats) => {
    const xpEarned = calculateBreakoutXp(finalStats, true);
    const { isNewRecord } = saveScore({
      gameId: 'breakout',
      score: finalStats.score,
      durationSecs: finalStats.timeSpent,
      difficulty: 'medium',
      result: 'win',
    });

    addXp(xpEarned, 'Breakout: ¡Todos los niveles completados!');
    recordGamePlayed(true);

    unlockAchievement('first_game');
    unlockAchievement('first_win');
    unlockAchievement('breakout_champion');
    unlockAchievement('breakout_level_3');
    unlockAchievement('breakout_master');

    setModalResultData({
      result: 'win',
      score: finalStats.score,
      xpEarned,
      isNewRecord,
      stats: [
        { label: 'Puntuación Maestra', value: finalStats.score, icon: <Trophy className="w-4 h-4 text-amber-400" /> },
        { label: 'Ladrillos Rotos', value: finalStats.bricksDestroyed, icon: <Boxes className="w-4 h-4 text-red-400" /> },
        { label: 'Vidas Restantes', value: `${finalStats.lives} ❤️`, icon: <Heart className="w-4 h-4 text-rose-400" /> },
        { label: 'Power-ups', value: finalStats.powerUpsCollected, icon: <Zap className="w-4 h-4 text-cyan-400" /> },
        { label: 'Tiempo Total', value: formatTime(finalStats.timeSpent), icon: <Clock className="w-4 h-4 text-emerald-400" /> },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const handleLevelComplete = (level: number) => {
    unlockAchievement('breakout_champion');
    if (level >= 3) unlockAchievement('breakout_level_3');
  };

  const {
    paddle,
    balls,
    bricks,
    powerUps,
    stats,
    gameStatus,
    startNewGame,
    launchBall,
    advanceToNextLevel,
    togglePause,
    setPaddleTargetX,
    handleTouchMove,
  } = useBreakout({
    onGameOver: handleGameOver,
    onVictory: handleVictory,
    onLevelComplete: handleLevelComplete,
  });

  const bestScore = getBestScore('breakout');

  // Canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear background
    ctx.fillStyle = '#020617'; // slate-950
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle background grid
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
    ctx.lineWidth = 1;
    for (let x = 40; x < CANVAS_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 40; y < CANVAS_HEIGHT; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Draw Bricks
    for (const brick of bricks) {
      if (brick.destroyed) continue;

      // Outer brick body with rounded corners
      ctx.fillStyle = brick.color;
      ctx.beginPath();
      ctx.roundRect(brick.x, brick.y, brick.width, brick.height, 4);
      ctx.fill();

      // Top glossy highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.roundRect(brick.x + 2, brick.y + 2, brick.width - 4, brick.height / 3, 2);
      ctx.fill();

      // Multi-hit crack lines if damaged
      if (brick.maxHp > 1 && brick.hp < brick.maxHp) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(brick.x + 6, brick.y + brick.height - 4);
        ctx.lineTo(brick.x + brick.width / 2, brick.y + brick.height / 2);
        ctx.lineTo(brick.x + brick.width - 6, brick.y + 6);
        ctx.stroke();
      }

      // Small power-up indicator icon dot if brick has power-up
      if (brick.powerUp) {
        ctx.fillStyle = brick.powerUp === 'multiball' ? '#06b6d4' : brick.powerUp === 'widepaddle' ? '#a855f7' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(brick.x + brick.width / 2, brick.y + brick.height / 2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Falling Power-Ups
    for (const pwr of powerUps) {
      const pwrColor = pwr.type === 'multiball' ? '#06b6d4' : pwr.type === 'widepaddle' ? '#a855f7' : '#f43f5e';
      ctx.fillStyle = pwrColor;
      ctx.beginPath();
      ctx.roundRect(pwr.x, pwr.y, pwr.width, pwr.height, 6);
      ctx.fill();

      // Capsule text symbol
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = pwr.type === 'multiball' ? '3x' : pwr.type === 'widepaddle' ? '↔' : '+1';
      ctx.fillText(label, pwr.x + pwr.width / 2, pwr.y + pwr.height / 2);
    }

    // Draw Paddle
    const padGrad = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
    if (paddle.isWide) {
      padGrad.addColorStop(0, '#e879f9');
      padGrad.addColorStop(1, '#a855f7');
    } else {
      padGrad.addColorStop(0, '#f87171');
      padGrad.addColorStop(1, '#dc2626');
    }

    ctx.fillStyle = padGrad;
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 8);
    ctx.fill();

    // Paddle gloss highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.roundRect(paddle.x + 4, paddle.y + 2, paddle.width - 8, paddle.height / 3, 4);
    ctx.fill();

    // Draw Active Balls
    for (const ball of balls) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      // Outer glowing halo
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius + 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [bricks, paddle, balls, powerUps]);

  // Mouse move handler on desktop canvas
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const normalizedX = (e.clientX - rect.left) / rect.width;
    setPaddleTargetX(normalizedX);
  };

  const handleCanvasClick = () => {
    if (gameStatus === 'ready') {
      launchBall();
    }
  };

  return (
    <GameShell
      game={game}
      score={stats.score}
      bestScore={bestScore}
      isPaused={gameStatus === 'paused'}
      isPlaying={gameStatus === 'playing' || gameStatus === 'ready'}
      onPause={togglePause}
      onRestart={startNewGame}
    >
      <div className="w-full flex flex-col items-center select-none py-2">
        {/* Dynamic Top Dashboard */}
        <div className="w-full max-w-2xl grid grid-cols-4 gap-2 mb-3 px-1">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase block">
              Puntos
            </span>
            <span className="text-sm sm:text-lg font-black text-rose-400 font-mono">
              {stats.score}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase block">
              Nivel
            </span>
            <span className="text-sm sm:text-lg font-black text-purple-400 font-mono">
              {stats.level} / {MAX_LEVELS}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase block">
              Vidas
            </span>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    idx < stats.lives
                      ? 'text-rose-500 fill-rose-500 animate-pulse'
                      : 'text-slate-700 fill-transparent'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase block">
              Récord
            </span>
            <span className="text-sm sm:text-lg font-black text-amber-400 font-mono">
              {Math.max(bestScore, stats.score)}
            </span>
          </div>
        </div>

        {/* Active Power-up & Combo Status Badges */}
        <div className="flex items-center gap-2 mb-2">
          {paddle.isWide && (
            <div className="px-3 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold text-xs flex items-center gap-1">
              <span>↔️ Pala Ampliada ({Math.ceil(paddle.wideTimer)}s)</span>
            </div>
          )}
          {stats.combo > 2 && (
            <div className="px-3 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Combo x{stats.combo}</span>
            </div>
          )}
        </div>

        {/* Main Canvas Container */}
        <div className="relative w-full max-w-2xl aspect-[4/3] bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl touch-none">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onMouseMove={handleMouseMove}
            onTouchMove={handleTouchMove}
            onClick={handleCanvasClick}
            className="w-full h-full block cursor-none sm:cursor-crosshair"
          />

          {/* Idle Start Overlay */}
          {gameStatus === 'idle' && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-4 shadow-xl text-rose-400">
                <Boxes className="w-8 h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white mb-2">BREAKOUT RETRO</h3>
              <p className="text-xs text-slate-400 max-w-xs mb-6">
                Demuele la muralla de ladrillos, atrapa power-ups y conquista los 5 niveles.
              </p>
              <button
                id="breakout-start-btn"
                onClick={startNewGame}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black shadow-lg shadow-rose-500/30 active:scale-95 flex items-center gap-2 transition-all"
                aria-label="Comenzar partida de Breakout"
              >
                <Play className="w-5 h-5 fill-white" /> Jugar Ahora
              </button>
            </div>
          )}

          {/* Ready to Launch Overlay */}
          {gameStatus === 'ready' && (
            <div className="absolute inset-x-0 bottom-24 flex justify-center pointer-events-none z-10">
              <div className="px-4 py-2 rounded-2xl bg-slate-900/90 border border-rose-500/40 text-rose-300 font-bold text-xs sm:text-sm shadow-xl backdrop-blur-sm animate-bounce flex items-center gap-2">
                <Zap className="w-4 h-4 fill-rose-400 text-rose-400" />
                <span>Presiona Espacio o toca la pantalla para lanzar</span>
              </div>
            </div>
          )}

          {/* Level Complete Overlay */}
          {gameStatus === 'levelcomplete' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4 shadow-xl text-emerald-400 animate-bounce">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-white mb-1">¡NIVEL SUPERADO!</h3>
              <p className="text-xs text-slate-400 mb-6">
                {LEVEL_PRESETS[stats.level - 1]?.name || `Nivel ${stats.level}`} completado.
              </p>
              <button
                id="breakout-next-level-btn"
                onClick={advanceToNextLevel}
                className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black shadow-lg shadow-emerald-500/30 active:scale-95 flex items-center gap-2 transition-all"
                aria-label="Continuar al siguiente nivel"
              >
                Siguiente Nivel <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Paused Overlay */}
          {gameStatus === 'paused' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mb-3 text-amber-400">
                <Pause className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-white mb-4">JUEGO EN PAUSA</h3>
              <button
                id="breakout-resume-btn"
                onClick={togglePause}
                className="px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold shadow-lg shadow-rose-500/30 active:scale-95 transition-all"
                aria-label="Reanudar partida"
              >
                Reanudar
              </button>
            </div>
          )}
        </div>

        {/* Mobile Virtual Controls */}
        <div className="w-full max-w-2xl mt-4 flex items-center justify-between px-4 sm:hidden">
          <div className="flex items-center gap-2">
            <button
              id="breakout-btn-left"
              onClick={() => setPaddleTargetX(Math.max(0, (paddle.x - 70) / CANVAS_WIDTH))}
              className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 active:bg-slate-800 flex items-center justify-center text-rose-400 shadow-lg"
              aria-label="Mover pala a la izquierda"
            >
              <ArrowLeft className="w-7 h-7" />
            </button>
            <button
              id="breakout-btn-right"
              onClick={() => setPaddleTargetX(Math.min(1, (paddle.x + paddle.width + 70) / CANVAS_WIDTH))}
              className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 active:bg-slate-800 flex items-center justify-center text-rose-400 shadow-lg"
              aria-label="Mover pala a la derecha"
            >
              <ArrowRight className="w-7 h-7" />
            </button>
          </div>

          {gameStatus === 'ready' && (
            <button
              id="breakout-btn-launch"
              onClick={launchBall}
              className="px-5 py-3 rounded-2xl bg-rose-500 active:bg-rose-600 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-rose-500/30"
              aria-label="Lanzar bola"
            >
              <Zap className="w-5 h-5" /> Lanzar Bola
            </button>
          )}
        </div>

        {/* Keyboard hint footer */}
        <div className="mt-3 hidden sm:flex items-center gap-4 text-[11px] text-slate-500 font-mono">
          <span>A / D o ← →: Mover Pala</span>
          <span>Espacio / Click: Lanzar Bola</span>
          <span>Ratón: Control Preciso</span>
          <span>P / Esc: Pausa</span>
        </div>
      </div>

      {/* Result Modal */}
      {modalResultData && (
        <GameResultModal
          isOpen={showResultModal}
          onClose={() => setShowResultModal(false)}
          onPlayAgain={() => {
            setShowResultModal(false);
            startNewGame();
          }}
          result={modalResultData.result}
          gameTitle="Breakout Retro"
          score={modalResultData.score}
          bestScore={bestScore}
          isNewRecord={modalResultData.isNewRecord}
          xpEarned={modalResultData.xpEarned}
          stats={modalResultData.stats}
        />
      )}
    </GameShell>
  );
};
