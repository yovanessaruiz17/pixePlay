import React, { useRef, useEffect, useState } from 'react';
import { Play, RotateCcw, Zap, Sparkles, Trophy, Apple } from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { CountdownOverlay } from '../../components/games/CountdownOverlay';
import { DPad } from '../../components/games/DPad';
import { Button } from '../../components/ui/Button';
import { useSnake } from './useSnake';
import { GRID_SIZE } from './snake.logic';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';
import { soundService } from '../../services/soundService';

export interface SnakeGameProps {
  game: GameItem;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ game }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showCountdown, setShowCountdown] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [gameResultData, setGameResultData] = useState<{
    score: number;
    highScore: number;
    isNewRecord: boolean;
    xpEarned: number;
    stats: GameResultStat[];
  } | null>(null);

  const { getBestScore, saveScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement, updateProgress } = useAchievementStore();

  const bestScore = getBestScore('snake');

  const handleGameOver = (finalScore: number, applesEaten: number, durationSecs: number) => {
    // 1. Save score
    const { isNewRecord, previousBest } = saveScore({
      gameId: 'snake',
      score: finalScore,
      durationSecs,
      result: 'completed',
    });

    // 2. Calculate XP
    const baseCompletionXp = 20;
    const appleXp = applesEaten * 2;
    const recordBonus = isNewRecord && finalScore > 0 ? 30 : 0;
    const totalXp = baseCompletionXp + appleXp + recordBonus;

    addXp(totalXp, `Partida de Snake: ${finalScore} pts`);
    recordGamePlayed(finalScore > 50);

    // 3. Check Achievements
    unlockAchievement('first_game');
    if (finalScore >= 300) {
      unlockAchievement('snake_master');
    }
    updateProgress('snake_master', Math.min(300, finalScore));
    if (isNewRecord && finalScore > 0) {
      useAchievementStore.getState().incrementProgress('high_scorer', 1);
    }

    // 4. Modal stats
    setGameResultData({
      score: finalScore,
      highScore: isNewRecord ? finalScore : previousBest,
      isNewRecord,
      xpEarned: totalXp,
      stats: [
        { label: 'Manzanas', value: applesEaten, icon: <Apple className="w-3.5 h-3.5 text-rose-400" /> },
        { label: 'Tiempo', value: `${durationSecs}s` },
        { label: 'Longitud', value: applesEaten + 3 },
      ],
    });

    setShowResultModal(true);
  };

  const {
    gameState,
    isPlaying,
    changeDirection,
    togglePause,
    restartGame,
    handleTouchStart,
    handleTouchEnd,
  } = useSnake({ onGameOver: handleGameOver });

  const startWithCountdown = () => {
    setShowResultModal(false);
    setShowCountdown(true);
  };

  const handleCountdownFinished = () => {
    setShowCountdown(false);
    restartGame();
  };

  // Canvas render loop for high-fidelity graphics
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellSize = width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Subtle grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(width, i * cellSize);
      ctx.stroke();
    }

    // Render Food
    const food = gameState.food;
    const foodX = food.position.x * cellSize + cellSize / 2;
    const foodY = food.position.y * cellSize + cellSize / 2;
    const foodRadius = cellSize * 0.42;

    if (food.type === 'golden') {
      // Shimmering Golden Apple
      ctx.save();
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(foodX, foodY, foodRadius, 0, Math.PI * 2);
      ctx.fill();

      // Golden sparkle core
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(foodX - foodRadius * 0.3, foodY - foodRadius * 0.3, foodRadius * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Glowing Red Apple
      ctx.save();
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(foodX, foodY, foodRadius, 0, Math.PI * 2);
      ctx.fill();

      // Little leaf on top
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(foodX, foodY - foodRadius * 0.8, cellSize * 0.12, cellSize * 0.2, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Render Snake Body & Head
    const snake = gameState.snake;
    snake.forEach((segment, index) => {
      const segX = segment.x * cellSize;
      const segY = segment.y * cellSize;
      const isHead = index === 0;

      ctx.save();
      if (isHead) {
        // Snake Head
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#4ade80';

        // Rounded Head
        const cornerRadius = cellSize * 0.35;
        ctx.beginPath();
        ctx.roundRect(segX + 1.5, segY + 1.5, cellSize - 3, cellSize - 3, cornerRadius);
        ctx.fill();

        // Eyes based on direction
        ctx.fillStyle = '#022c22';
        const eyeSize = cellSize * 0.14;
        let eye1 = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.3 };
        let eye2 = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.3 };

        if (gameState.direction === 'RIGHT') {
          eye1 = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.3 };
          eye2 = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.7 };
        } else if (gameState.direction === 'LEFT') {
          eye1 = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.3 };
          eye2 = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.7 };
        } else if (gameState.direction === 'DOWN') {
          eye1 = { x: segX + cellSize * 0.3, y: segY + cellSize * 0.7 };
          eye2 = { x: segX + cellSize * 0.7, y: segY + cellSize * 0.7 };
        }

        ctx.beginPath();
        ctx.arc(eye1.x, eye1.y, eyeSize, 0, Math.PI * 2);
        ctx.arc(eye2.x, eye2.y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Snake Body segments with gradient / depth
        const progress = 1 - index / snake.length;
        ctx.fillStyle = index % 2 === 0 ? '#22c55e' : '#16a34a';
        ctx.globalAlpha = 0.75 + progress * 0.25;

        const bodyPadding = cellSize * 0.08;
        const bodyRadius = cellSize * 0.25;
        ctx.beginPath();
        ctx.roundRect(
          segX + bodyPadding,
          segY + bodyPadding,
          cellSize - bodyPadding * 2,
          cellSize - bodyPadding * 2,
          bodyRadius
        );
        ctx.fill();
      }
      ctx.restore();
    });
  }, [gameState]);

  return (
    <GameShell
      game={game}
      score={gameState.score}
      bestScore={bestScore}
      isPaused={gameState.isPaused}
      onPauseToggle={isPlaying ? togglePause : undefined}
      onRestart={startWithCountdown}
      isGameOver={gameState.isGameOver}
      headerExtras={
        <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800/80 rounded-xl px-3 py-1 text-xs">
          <div className="flex items-center gap-1 text-rose-400 font-mono font-semibold">
            <Apple className="w-3.5 h-3.5" />
            <span>{gameState.applesEaten}</span>
          </div>
          <div className="w-px h-3.5 bg-slate-800" />
          <div className="flex items-center gap-1 text-amber-400 font-mono font-semibold">
            <Zap className="w-3.5 h-3.5" />
            <span>{Math.round(1500 / gameState.speedMs)}x</span>
          </div>
        </div>
      }
      customOverlay={
        showCountdown ? (
          <CountdownOverlay initialCount={3} onComplete={handleCountdownFinished} />
        ) : !isPlaying && !gameState.isGameOver ? (
          <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4 animate-in fade-in duration-200">
            <div
              className={`w-16 h-16 rounded-2xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center shadow-xl mx-auto`}
              style={{ color: game.accentColor.primary }}
            >
              <Play className="w-8 h-8 fill-current translate-x-0.5" />
            </div>

            <div>
              <h3 className="text-2xl font-bold font-display text-slate-100">
                ¿Listo para jugar a Snake?
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xs mx-auto">
                Dirige a la serpiente, devora manzanas rojas y doradas sin chocar contra las paredes.
              </p>
            </div>

            <Button
              variant="arcade"
              size="lg"
              onClick={startWithCountdown}
              className="gap-2 shadow-xl shadow-emerald-500/25 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Comenzar partida</span>
            </Button>
          </div>
        ) : null
      }
      footerControls={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400 hidden sm:flex items-center gap-2">
            <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-md font-mono text-[11px] text-slate-300">
              WASD / Flechas
            </span>
            <span>para moverte</span>
            <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-md font-mono text-[11px] text-slate-300 ml-2">
              Espacio
            </span>
            <span>pausar</span>
          </div>

          {/* Touch DPad for Mobile / Responsive view */}
          <div className="w-full sm:w-auto flex justify-center">
            <DPad
              onDirection={changeDirection}
              disabled={!isPlaying || gameState.isPaused || gameState.isGameOver}
            />
          </div>
        </div>
      }
    >
      {/* Game Canvas Board */}
      <div
        className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-800/80 bg-slate-950 touch-none flex items-center justify-center"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-[300px] h-[300px] xs:w-[340px] xs:h-[340px] sm:w-[380px] sm:h-[380px] aspect-square block cursor-crosshair select-none"
        />
      </div>

      {/* Result Modal */}
      {gameResultData && (
        <GameResultModal
          isOpen={showResultModal}
          onPlayAgain={startWithCountdown}
          onExit={() => setShowResultModal(false)}
          gameTitle="Snake"
          result="gameover"
          score={gameResultData.score}
          highScore={gameResultData.highScore}
          isNewRecord={gameResultData.isNewRecord}
          xpEarned={gameResultData.xpEarned}
          stats={gameResultData.stats}
        />
      )}
    </GameShell>
  );
};
