import React, { useState } from 'react';
import {
  Crown,
  Sparkles,
  RotateCcw,
  Undo2,
  Clock,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Trophy,
  Footprints,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { useGame2048 } from './useGame2048';
import { TILE_STYLES, GRID_SIZE } from './game2048.constants';
import { formatTime } from '../memory/memory.utils';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface Game2048Props {
  game: GameItem;
}

export const Game2048: React.FC<Game2048Props> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    result: 'win' | 'gameover';
    score: number;
    highestTile: number;
    xpEarned: number;
    isNewRecord: boolean;
    stats: GameResultStat[];
  } | null>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleWin = (finalScore: number, maxTile: number, timeSpent: number, moves: number) => {
    const xpBase = 80;
    const { isNewRecord } = saveScore({
      gameId: '2048',
      score: finalScore,
      durationSecs: timeSpent,
      difficulty: 'medium',
      result: 'win',
    });

    addXp(xpBase, '2048: ¡Ficha Legendaria 2048 Alcanzada!');
    recordGamePlayed(true);

    unlockAchievement('first_game');
    unlockAchievement('first_win');
    unlockAchievement('high_scorer');

    setModalResultData({
      result: 'win',
      score: finalScore,
      highestTile: maxTile,
      xpEarned: xpBase,
      isNewRecord,
      stats: [
        { label: 'Ficha Máxima', value: maxTile, icon: <Crown className="w-4 h-4 text-amber-400" /> },
        { label: 'Puntos Finales', value: finalScore, icon: <Trophy className="w-4 h-4 text-emerald-400" /> },
        { label: 'Movimientos', value: moves, icon: <Footprints className="w-4 h-4 text-purple-400" /> },
        { label: 'Tiempo', value: formatTime(timeSpent), icon: <Clock className="w-4 h-4 text-cyan-400" /> },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const handleGameOver = (finalScore: number, maxTile: number, timeSpent: number, moves: number) => {
    const xpEarned = Math.max(15, Math.min(50, Math.floor(finalScore / 200)));
    const { isNewRecord } = saveScore({
      gameId: '2048',
      score: finalScore,
      durationSecs: timeSpent,
      difficulty: 'medium',
      result: 'loss',
    });

    addXp(xpEarned, '2048: Partida completada');
    recordGamePlayed(false);
    unlockAchievement('first_game');

    setModalResultData({
      result: 'gameover',
      score: finalScore,
      highestTile: maxTile,
      xpEarned,
      isNewRecord,
      stats: [
        { label: 'Ficha Máxima', value: maxTile, icon: <Crown className="w-4 h-4 text-amber-400" /> },
        { label: 'Puntos Obtenidos', value: finalScore, icon: <Trophy className="w-4 h-4 text-emerald-400" /> },
        { label: 'Movimientos', value: moves, icon: <Footprints className="w-4 h-4 text-purple-400" /> },
        { label: 'Tiempo', value: formatTime(timeSpent), icon: <Clock className="w-4 h-4 text-cyan-400" /> },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 700);
  };

  const {
    grid,
    score,
    highestTile,
    movesCount,
    timeSecs,
    status,
    isPaused,
    canUndo,
    handleMove,
    undoMove,
    restartGame,
    continuePlaying,
    togglePause,
    touchHandlers,
  } = useGame2048({ onWin: handleWin, onGameOver: handleGameOver });

  const bestScore = getBestScore('2048');

  return (
    <GameShell
      game={game}
      score={score}
      bestScore={bestScore}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={restartGame}
      isGameOver={status === 'gameover'}
      headerExtras={
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Máx:</span>
            <span className="font-bold text-amber-300 font-mono">{highestTile}</span>
          </div>

          <button
            type="button"
            onClick={undoMove}
            disabled={!canUndo || isPaused}
            aria-label="Deshacer último movimiento"
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              canUndo
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 active:scale-95'
                : 'bg-slate-900/50 border-slate-800/50 text-slate-600 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Deshacer</span>
          </button>
        </div>
      }
      footerControls={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>Controles:</span>
            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">
              Flechas / WASD / Deslizar
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={restartGame}
              className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nueva Partida</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-md mx-auto flex flex-col items-center gap-4 select-none">
        {/* HUD Info Bar */}
        <div className="w-full grid grid-cols-3 gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 shadow-xl text-center">
          <div className="space-y-0.5">
            <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>Tiempo</span>
            </div>
            <div className="text-sm sm:text-base font-extrabold font-mono text-cyan-300">
              {formatTime(timeSecs)}
            </div>
          </div>

          <div className="space-y-0.5 border-l border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center justify-center gap-1">
              <Footprints className="w-3 h-3 text-purple-400" />
              <span>Movimientos</span>
            </div>
            <div className="text-sm sm:text-base font-extrabold font-mono text-purple-300">
              {movesCount}
            </div>
          </div>

          <div className="space-y-0.5 border-l border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center justify-center gap-1">
              <Crown className="w-3 h-3 text-amber-400" />
              <span>Mayor Ficha</span>
            </div>
            <div className="text-sm sm:text-base font-extrabold font-mono text-amber-300">
              {highestTile}
            </div>
          </div>
        </div>

        {/* 2048 4x4 Interactive Board with Touch Swipe */}
        <div
          {...touchHandlers}
          className="w-full aspect-square max-w-[360px] sm:max-w-[400px] p-3 sm:p-4 bg-slate-950/90 border-2 border-slate-800 rounded-3xl shadow-2xl touch-none grid grid-cols-4 grid-rows-4 gap-2 sm:gap-3"
          role="grid"
          aria-label="Tablero 4x4 de 2048"
        >
          {grid.map((row, r) =>
            row.map((val, c) => {
              const style = val > 0 ? TILE_STYLES[val] || TILE_STYLES[4096] : null;

              return (
                <div
                  key={`${r}-${c}`}
                  className={`rounded-2xl flex items-center justify-center font-mono font-bold transition-all duration-150 relative overflow-hidden select-none ${
                    val === 0
                      ? 'bg-slate-900/80 border border-slate-800/60 shadow-inner'
                      : `${style?.bg} border border-white/20 shadow-lg scale-100 animate-in zoom-in-50 duration-100`
                  }`}
                  aria-label={`Fila ${r + 1}, Columna ${c + 1}: ${val === 0 ? 'vacía' : val}`}
                >
                  {val > 0 && (
                    <span className={`${style?.fontSize || 'text-xl'} tracking-tight`}>
                      {val}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Virtual On-Screen Mobile D-Pad Controls */}
        <div className="flex flex-col items-center gap-1 pt-1 sm:hidden">
          <button
            type="button"
            onClick={() => handleMove('UP')}
            aria-label="Mover Arriba"
            className="w-12 h-10 rounded-xl bg-slate-800 border border-slate-700 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-300 shadow-md"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleMove('LEFT')}
              aria-label="Mover Izquierda"
              className="w-12 h-10 rounded-xl bg-slate-800 border border-slate-700 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-300 shadow-md"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleMove('DOWN')}
              aria-label="Mover Abajo"
              className="w-12 h-10 rounded-xl bg-slate-800 border border-slate-700 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-300 shadow-md"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleMove('RIGHT')}
              aria-label="Mover Derecha"
              className="w-12 h-10 rounded-xl bg-slate-800 border border-slate-700 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-300 shadow-md"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      {modalResultData && (
        <GameResultModal
          isOpen={showResultModal}
          onPlayAgain={() => {
            setShowResultModal(false);
            if (modalResultData.result === 'win') {
              continuePlaying();
            } else {
              restartGame();
            }
          }}
          onExit={() => setShowResultModal(false)}
          gameTitle="2048"
          result={modalResultData.result}
          customTitle={modalResultData.result === 'win' ? '¡FICHA 2048 CONSEGUIDA!' : '¡SIN MOVIMIENTOS DISPONIBLES!'}
          customMessage={
            modalResultData.result === 'win'
              ? '¡Enhorabuena! Has alcanzado la mítica ficha 2048. Puedes seguir jugando para lograr puntuaciones cósmicas.'
              : 'El tablero se ha llenado y no quedan fusiones posibles. ¡Inténtalo de nuevo!'
          }
          score={modalResultData.score}
          highScore={bestScore}
          isNewRecord={modalResultData.isNewRecord}
          xpEarned={modalResultData.xpEarned}
          stats={modalResultData.stats}
        />
      )}
    </GameShell>
  );
};
