import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import {
  Layers,
  Sparkles,
  RotateCcw,
  Play,
  Pause,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Zap,
  Repeat,
  Trophy,
  Flame,
  Clock,
  Boxes,
  AlertTriangle,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { useTetris } from './useTetris';
import {
  BOARD_COLS,
  BOARD_ROWS,
  TETROMINO_COLORS,
  TETROMINO_SHAPES,
} from './tetris.constants';
import { TetrisStats, TetrominoType } from './tetris.types';
import { calculateTetrisXp } from './tetris.utils';
import { formatTime } from '../memory/memory.utils';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface TetrisGameProps {
  game: GameItem;
}

// Hook for smooth auto-repeat (Delayed Auto Shift - DAS) on button hold
function useAutoRepeat(action: () => void, initialDelay = 180, repeatInterval = 60) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      stop();
      action(); // Immediate first fire
      timerRef.current = setTimeout(() => {
        intervalRef.current = setInterval(() => {
          action();
        }, repeatInterval);
      }, initialDelay);
    },
    [action, initialDelay, repeatInterval, stop]
  );

  useEffect(() => {
    return stop;
  }, [stop]);

  return {
    onPointerDown: start,
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
  };
}

export const TetrisGame: React.FC<TetrisGameProps> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    result: 'win' | 'gameover';
    score: number;
    xpEarned: number;
    isNewRecord: boolean;
    stats: GameResultStat[];
  } | null>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleGameOver = (finalStats: TetrisStats) => {
    const xpEarned = calculateTetrisXp(
      finalStats.score,
      finalStats.lines,
      finalStats.level,
      finalStats.highestCombo
    );

    const { isNewRecord } = saveScore({
      gameId: 'tetris',
      score: finalStats.score,
      durationSecs: finalStats.timeSpent,
      difficulty: 'hard',
      result: finalStats.lines >= 20 ? 'win' : 'loss',
    });

    addXp(xpEarned, 'Tetris: Partida finalizada');
    recordGamePlayed(finalStats.lines >= 20);

    unlockAchievement('first_game');
    if (finalStats.score >= 500) unlockAchievement('tetris_lines');
    if (finalStats.lines >= 10) unlockAchievement('tetris_10_lines');
    if (finalStats.tetrisCount > 0) unlockAchievement('tetris_tetris');
    if (finalStats.level >= 5) unlockAchievement('tetris_master');

    setModalResultData({
      result: finalStats.lines >= 20 ? 'win' : 'gameover',
      score: finalStats.score,
      xpEarned,
      isNewRecord,
      stats: [
        { label: 'Puntuación', value: finalStats.score, icon: <Trophy className="w-4 h-4 text-amber-400" /> },
        { label: 'Líneas Limpias', value: finalStats.lines, icon: <Layers className="w-4 h-4 text-blue-400" /> },
        { label: 'Nivel Alcanzado', value: finalStats.level, icon: <Sparkles className="w-4 h-4 text-purple-400" /> },
        { label: 'Máximo Combo', value: `x${finalStats.highestCombo}`, icon: <Flame className="w-4 h-4 text-rose-400" /> },
        { label: 'Tetris Realizados', value: finalStats.tetrisCount, icon: <Boxes className="w-4 h-4 text-emerald-400" /> },
        { label: 'Tiempo', value: formatTime(finalStats.timeSpent), icon: <Clock className="w-4 h-4 text-cyan-400" /> },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const handleLineClear = (lines: number) => {
    if (lines === 4) {
      unlockAchievement('tetris_tetris');
    }
  };

  const {
    board,
    currentPiece,
    ghostPosition,
    nextPieces,
    holdPiece,
    canHold,
    clearingRows,
    stats,
    gameStatus,
    startNewGame,
    togglePause,
    moveLeft,
    moveRight,
    rotateCW,
    softDrop,
    hardDrop,
    hold,
    onTouchStart,
    onTouchEnd,
  } = useTetris({
    onGameOver: handleGameOver,
    onLineClear: handleLineClear,
  });

  const bestScore = getBestScore('tetris');

  // Auto-repeat gesture bindings for fluid DAS controls on mobile buttons
  const leftRepeatProps = useAutoRepeat(moveLeft, 170, 55);
  const rightRepeatProps = useAutoRepeat(moveRight, 170, 55);
  const softDropRepeatProps = useAutoRepeat(softDrop, 140, 45);

  // Check if danger ceiling is reached (blocks close to the top)
  const isCeilingDanger = useMemo(() => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        if (board[r][c]) return true;
      }
    }
    return false;
  }, [board]);

  // Active falling columns for projection guide lines
  const activeColumns = useMemo(() => {
    if (!currentPiece) return new Set<number>();
    const cols = new Set<number>();
    currentPiece.shape.forEach((row) => {
      row.forEach((val, c) => {
        if (val !== 0) {
          cols.add(currentPiece.position.x + c);
        }
      });
    });
    return cols;
  }, [currentPiece]);

  // Mini-piece preview renderer helper
  const renderMiniPiece = (type: TetrominoType | null, size: 'sm' | 'md' = 'md') => {
    if (!type) {
      return (
        <div className="flex items-center justify-center text-slate-600 text-[10px] sm:text-xs font-mono py-1">
          —
        </div>
      );
    }
    const shape = TETROMINO_SHAPES[type][0];
    const color = TETROMINO_COLORS[type];
    const cellSizeClass = size === 'sm' ? 'w-2.5 h-2.5 m-[1px]' : 'w-3.5 h-3.5 sm:w-4 sm:h-4 m-0.5';

    return (
      <div className="flex flex-col items-center justify-center p-0.5 sm:p-1">
        {shape.map((row, r) => (
          <div key={r} className="flex">
            {row.map((val, c) => (
              <div
                key={c}
                className={`${cellSizeClass} rounded-xs transition-all ${
                  val ? `${color.bg} ${color.border} border shadow-xs` : 'opacity-0'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    );
  };

  // Build composite board grid combining locked blocks, current piece, and high-visibility ghost piece
  const displayGrid = Array.from({ length: BOARD_ROWS }, (_, r) =>
    Array.from({ length: BOARD_COLS }, (_, c) => {
      let cellType: TetrominoType | null = board[r][c];
      let isGhost = false;
      let isCurrent = false;

      // Check ghost piece projection
      if (!cellType && currentPiece && ghostPosition) {
        const shape = currentPiece.shape;
        const gr = r - ghostPosition.y;
        const gc = c - ghostPosition.x;
        if (gr >= 0 && gr < shape.length && gc >= 0 && gc < shape[gr].length && shape[gr][gc] !== 0) {
          cellType = currentPiece.type;
          isGhost = true;
        }
      }

      // Check active current piece
      if (currentPiece) {
        const shape = currentPiece.shape;
        const pr = r - currentPiece.position.y;
        const pc = c - currentPiece.position.x;
        if (pr >= 0 && pr < shape.length && pc >= 0 && pc < shape[pr].length && shape[pr][pc] !== 0) {
          cellType = currentPiece.type;
          isCurrent = true;
          isGhost = false;
        }
      }

      const isColumnActive = !cellType && activeColumns.has(c);

      return {
        cellType,
        isGhost,
        isCurrent,
        isClearing: clearingRows.includes(r),
        isColumnActive,
      };
    })
  );

  return (
    <GameShell
      game={game}
      score={stats.score}
      bestScore={bestScore}
      isPaused={gameStatus === 'paused'}
      isPlaying={gameStatus === 'playing'}
      onPauseToggle={togglePause}
      onRestart={startNewGame}
    >
      <div className="w-full flex flex-col items-center select-none py-1 sm:py-2">
        {/* Desktop / Tablet Top Floating Dashboard (Hidden on small mobile to maximize vertical space) */}
        <div className="hidden sm:grid w-full max-w-xl grid-cols-4 gap-2 mb-3">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold tracking-wider uppercase block">
              Puntos
            </span>
            <span className="text-sm sm:text-lg font-black text-blue-400 font-mono">
              {stats.score}
            </span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold tracking-wider uppercase block">
              Nivel
            </span>
            <span className="text-sm sm:text-lg font-black text-purple-400 font-mono">
              {stats.level}
            </span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold tracking-wider uppercase block">
              Líneas
            </span>
            <span className="text-sm sm:text-lg font-black text-cyan-400 font-mono">
              {stats.lines}
            </span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2 text-center">
            <span className="text-[10px] sm:text-xs text-slate-400 font-semibold tracking-wider uppercase block">
              Récord
            </span>
            <span className="text-sm sm:text-lg font-black text-amber-400 font-mono">
              {Math.max(bestScore, stats.score)}
            </span>
          </div>
        </div>

        {/* Mobile Top Arcade HUD (Compact bar integrating HOLD, Center Stats & NEXT) */}
        <div className="flex sm:hidden w-full max-w-xs items-center justify-between gap-2 mb-2 px-1">
          {/* Mobile HOLD Widget */}
          <button
            id="tetris-mobile-hold-btn"
            onClick={hold}
            disabled={gameStatus !== 'playing' || !canHold}
            className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-900/90 border border-slate-800 active:scale-95 disabled:opacity-40 transition-all shadow-md touch-manipulation cursor-pointer"
            aria-label="Guardar o intercambiar pieza"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-950/80 border border-slate-800/80 shrink-0">
              {renderMiniPiece(holdPiece, 'sm')}
            </div>
            <div className="text-left leading-tight">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                HOLD
              </span>
              <span className="text-[10px] font-mono font-semibold text-slate-300">
                {canHold ? 'Listo' : 'Espera'}
              </span>
            </div>
          </button>

          {/* Mobile Center Stats */}
          <div className="flex flex-col items-center justify-center bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1 shadow-md">
            <div className="flex items-center gap-2 font-mono">
              <span className="text-xs font-bold text-purple-400">
                N.{stats.level}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-xs font-bold text-cyan-400">
                L.{stats.lines}
              </span>
            </div>
            {stats.combo > 1 ? (
              <span className="text-[10px] font-black text-rose-400 flex items-center gap-0.5">
                <Flame className="w-3 h-3 fill-rose-400" /> x{stats.combo}
              </span>
            ) : (
              <span className="text-[10px] font-bold font-mono text-blue-400">
                {stats.score} pts
              </span>
            )}
          </div>

          {/* Mobile NEXT Widget */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-900/90 border border-slate-800 shadow-md">
            <div className="text-right leading-tight">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                SIG.
              </span>
              <span className="text-[10px] font-mono font-semibold text-slate-400">
                {nextPieces[0] || '—'}
              </span>
            </div>
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-950/80 border border-slate-800/80 shrink-0">
              {renderMiniPiece(nextPieces[0] || null, 'sm')}
            </div>
          </div>
        </div>

        {/* Active Combo Badge (Desktop) */}
        {stats.combo > 1 && (
          <div className="hidden sm:flex mb-2 px-4 py-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs sm:text-sm tracking-wider uppercase animate-bounce shadow-lg shadow-rose-500/30 items-center gap-1.5">
            <Flame className="w-4 h-4 fill-white" /> COMBO x{stats.combo}!
          </div>
        )}

        {/* Center Game Arena */}
        <div className="w-full flex justify-center items-start gap-3 sm:gap-6">
          {/* Desktop Left Panel: HOLD Piece */}
          <div className="hidden sm:flex flex-col items-center gap-2 shrink-0">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 sm:p-3 text-center shadow-xl w-20 sm:w-24">
              <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                HOLD (C)
              </span>
              <div
                className={`min-h-[56px] sm:min-h-[64px] flex items-center justify-center rounded-xl bg-slate-950/60 border border-slate-800/60 ${
                  !canHold ? 'opacity-40 grayscale' : ''
                }`}
              >
                {renderMiniPiece(holdPiece, 'md')}
              </div>
            </div>

            <button
              id="tetris-hold-btn"
              onClick={hold}
              disabled={gameStatus !== 'playing' || !canHold}
              className="w-20 sm:w-24 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 active:scale-95 disabled:opacity-30 disabled:pointer-events-none text-[11px] font-bold text-slate-200 border border-slate-700 flex items-center justify-center gap-1 transition-all cursor-pointer"
              aria-label="Guardar o intercambiar pieza"
            >
              <Repeat className="w-3.5 h-3.5" /> Hold
            </button>
          </div>

          {/* Center: Main Matrix (Responsive viewport height & strict 1:2 aspect ratio) */}
          <div
            className="relative bg-slate-950 border-2 border-slate-700/80 rounded-2xl p-1 sm:p-1.5 shadow-2xl overflow-hidden touch-none flex flex-col items-center justify-center shrink-0"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* Ceiling Danger Alert Indicator */}
            {isCeilingDanger && gameStatus === 'playing' && (
              <div className="absolute top-1.5 left-2 right-2 z-20 flex items-center justify-center gap-1 py-0.5 px-2 bg-rose-500/30 border border-rose-500/60 rounded-md text-[9px] font-black text-rose-200 uppercase tracking-wider animate-pulse pointer-events-none shadow-md">
                <AlertTriangle className="w-3 h-3 text-rose-300" /> ¡Cuidado!
              </div>
            )}

            {/* 10 x 20 Cells Grid */}
            <div
              className="grid gap-[1px] sm:gap-[2px] bg-slate-950 p-1 rounded-xl"
              style={{
                gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${BOARD_ROWS}, minmax(0, 1fr))`,
                height: 'min(48vh, 460px)',
                aspectRatio: '10 / 20',
                maxWidth: 'calc(100vw - 32px)',
              }}
            >
              {displayGrid.map((row, r) =>
                row.map((cell, c) => {
                  const color = cell.cellType ? TETROMINO_COLORS[cell.cellType] : null;

                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`relative rounded-xs sm:rounded-sm transition-all duration-75 ${
                        cell.isClearing
                          ? 'bg-white scale-90 animate-pulse z-10 shadow-lg shadow-white/80'
                          : cell.isCurrent && color
                          ? `z-10 ${color.bg} ${color.border} border shadow-md ${color.shadow} ring-1 ring-white/40`
                          : cell.isGhost && color
                          ? `z-5 border-2 ${color.border} bg-white/10 opacity-90 shadow-[inset_0_0_6px_rgba(255,255,255,0.2)]`
                          : cell.cellType && color
                          ? `${color.bg} ${color.border} border opacity-95 shadow-xs`
                          : cell.isColumnActive
                          ? 'bg-slate-900/70 border border-slate-700/40'
                          : 'bg-slate-950/70 border border-slate-800/50'
                      }`}
                    >
                      {/* Glossy top bevel on solid blocks */}
                      {(cell.isCurrent || (cell.cellType && !cell.isGhost)) && (
                        <>
                          <div className="absolute top-0.5 left-0.5 right-0.5 h-1/3 bg-white/30 rounded-t-xs pointer-events-none" />
                          <div className="absolute bottom-0.5 left-0.5 right-0.5 h-1/4 bg-black/25 rounded-b-xs pointer-events-none" />
                        </>
                      )}

                      {/* Crisp target center marker for ghost landing prediction */}
                      {cell.isGhost && color && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div
                            className="w-1.5 h-1.5 rounded-full opacity-80"
                            style={{ backgroundColor: color.rawHex }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Overlays: Idle start screen */}
            {gameStatus === 'idle' && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6 text-center z-20">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center mb-3 sm:mb-4 shadow-xl text-blue-400">
                  <Layers className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mb-1.5">TETRIS CLASSIC</h3>
                <p className="text-[11px] sm:text-xs text-slate-400 max-w-[200px] mb-4 sm:mb-6 leading-relaxed">
                  Apila piezas, completa líneas y alcanza el máximo nivel.
                </p>
                <button
                  id="tetris-start-btn"
                  onClick={startNewGame}
                  className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold shadow-lg shadow-blue-500/30 active:scale-95 flex items-center gap-2 transition-all cursor-pointer text-xs sm:text-sm"
                  aria-label="Comenzar partida de Tetris"
                >
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white" /> Jugar Ahora
                </button>
              </div>
            )}

            {/* Overlays: Paused */}
            {gameStatus === 'paused' && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mb-3 text-amber-400">
                  <Pause className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mb-4">PAUSA</h3>
                <button
                  id="tetris-resume-btn"
                  onClick={togglePause}
                  className="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/30 active:scale-95 transition-all cursor-pointer text-xs sm:text-sm"
                  aria-label="Reanudar partida"
                >
                  Reanudar
                </button>
              </div>
            )}
          </div>

          {/* Desktop Right Panel: NEXT Pieces Queue */}
          <div className="hidden sm:flex flex-col items-center gap-2 shrink-0">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 sm:p-3 text-center shadow-xl w-20 sm:w-24">
              <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                SIGUIENTE
              </span>
              <div className="flex flex-col gap-2">
                {nextPieces.slice(0, 3).map((nextType, idx) => (
                  <div
                    key={idx}
                    className="min-h-[44px] sm:min-h-[50px] flex items-center justify-center rounded-xl bg-slate-950/60 border border-slate-800/60 p-1"
                  >
                    {renderMiniPiece(nextType, 'md')}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Touch Controls Bar: Two-handed ergonomic layout */}
        <div className="w-full max-w-sm mt-2 sm:mt-4 px-2">
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {/* Left Thumb Controls: Move Left, Soft Drop, Move Right */}
            <button
              id="tetris-btn-left"
              {...leftRepeatProps}
              disabled={gameStatus !== 'playing'}
              className="h-11 sm:h-12 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800 active:scale-95 disabled:opacity-30 flex flex-col items-center justify-center text-slate-200 shadow-md transition-all select-none touch-manipulation cursor-pointer"
              aria-label="Mover a la izquierda"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-[8px] sm:text-[9px] text-slate-400 font-bold">IZQ</span>
            </button>

            <button
              id="tetris-btn-softdrop"
              {...softDropRepeatProps}
              disabled={gameStatus !== 'playing'}
              className="h-11 sm:h-12 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800 active:scale-95 disabled:opacity-30 flex flex-col items-center justify-center text-amber-400 shadow-md transition-all select-none touch-manipulation cursor-pointer"
              aria-label="Caída suave"
            >
              <ArrowDown className="w-5 h-5" />
              <span className="text-[8px] sm:text-[9px] font-bold">BAJAR</span>
            </button>

            <button
              id="tetris-btn-right"
              {...rightRepeatProps}
              disabled={gameStatus !== 'playing'}
              className="h-11 sm:h-12 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800 active:scale-95 disabled:opacity-30 flex flex-col items-center justify-center text-slate-200 shadow-md transition-all select-none touch-manipulation cursor-pointer"
              aria-label="Mover a la derecha"
            >
              <ArrowRight className="w-5 h-5" />
              <span className="text-[8px] sm:text-[9px] text-slate-400 font-bold">DER</span>
            </button>

            {/* Right Thumb Controls: Hold, Hard Drop, Rotate */}
            <button
              id="tetris-btn-hold"
              onClick={hold}
              disabled={gameStatus !== 'playing' || !canHold}
              className="h-11 sm:h-12 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800 active:scale-95 disabled:opacity-30 flex flex-col items-center justify-center text-purple-400 shadow-md transition-all select-none touch-manipulation cursor-pointer"
              aria-label="Guardar pieza (Hold)"
            >
              <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[8px] sm:text-[9px] font-bold">HOLD</span>
            </button>

            <button
              id="tetris-btn-harddrop"
              onClick={hardDrop}
              disabled={gameStatus !== 'playing'}
              className="h-11 sm:h-12 rounded-xl bg-cyan-600/85 border border-cyan-500/50 active:bg-cyan-600 active:scale-95 disabled:opacity-30 flex flex-col items-center justify-center text-white shadow-md shadow-cyan-500/20 transition-all select-none touch-manipulation cursor-pointer"
              aria-label="Caída instantánea"
            >
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
              <span className="text-[8px] sm:text-[9px] font-bold">DROP</span>
            </button>

            <button
              id="tetris-btn-rotate"
              onClick={rotateCW}
              disabled={gameStatus !== 'playing'}
              className="h-11 sm:h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 border border-blue-400/60 active:scale-95 disabled:opacity-30 flex flex-col items-center justify-center text-white shadow-md shadow-blue-500/30 transition-all select-none touch-manipulation cursor-pointer"
              aria-label="Rotar pieza"
            >
              <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[8px] sm:text-[9px] font-bold">ROTAR</span>
            </button>
          </div>
        </div>

        {/* Keyboard hints footer (Desktop only) */}
        <div className="mt-3 hidden sm:flex items-center gap-4 text-[11px] text-slate-500 font-mono">
          <span>← →: Mover</span>
          <span>↑ / X: Rotar</span>
          <span>↓: Caída Suave</span>
          <span>Espacio: Caída Rápida</span>
          <span>C: Hold</span>
          <span>P: Pausa</span>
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
          gameTitle="Tetris Classic"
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
