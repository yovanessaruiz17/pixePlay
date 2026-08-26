import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  Flag,
  Pickaxe,
  RotateCcw,
  Sparkles,
  Trophy,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { useMinesweeper } from './useMinesweeper';
import { MinesweeperDifficulty, Cell } from './minesweeper.types';
import { DIFFICULTY_CONFIGS, NUMBER_COLORS } from './minesweeper.constants';
import { formatTime } from './minesweeper.utils';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface MinesweeperGameProps {
  game: GameItem;
}

export const MinesweeperGame: React.FC<MinesweeperGameProps> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    result: 'win' | 'loss';
    score: number;
    xpEarned: number;
    isNewRecord: boolean;
    stats: GameResultStat[];
  } | null>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleFinish = (
    result: 'win' | 'loss',
    finalDiff: MinesweeperDifficulty,
    timeSpent: number,
    finalScore: number
  ) => {
    const isWin = result === 'win';
    const diffMultiplier = finalDiff === 'expert' ? 3 : finalDiff === 'intermediate' ? 2 : 1;
    const xpBase = isWin ? Math.round(40 * diffMultiplier) : 10;
    const xpBonus = isWin && timeSpent < 60 ? 30 : 0;
    const totalXp = xpBase + xpBonus;

    const { isNewRecord } = saveScore({
      gameId: 'minesweeper',
      score: finalScore,
      durationSecs: timeSpent,
      difficulty: finalDiff,
      result: isWin ? 'win' : 'loss',
    });

    addXp(totalXp, `Buscaminas: ${isWin ? '¡Campo Despejado!' : 'Mina detonada'}`);
    recordGamePlayed(isWin);

    // Achievements
    unlockAchievement('first_game');
    if (isWin) {
      unlockAchievement('first_win');
      unlockAchievement('minesweeper_clean');
    }

    setModalResultData({
      result,
      score: finalScore,
      xpEarned: totalXp,
      isNewRecord,
      stats: [
        { label: 'Tiempo', value: formatTime(timeSpent), icon: <Clock className="w-4 h-4 text-cyan-400" /> },
        { label: 'Minas', value: DIFFICULTY_CONFIGS[finalDiff].totalMines, icon: <ShieldAlert className="w-4 h-4 text-amber-400" /> },
        { label: 'Dificultad', value: DIFFICULTY_CONFIGS[finalDiff].label },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 700);
  };

  const {
    difficulty,
    board,
    status,
    interactionMode,
    flagsCount,
    remainingMines,
    timeSecs,
    isPaused,
    currentScore,
    handleCellClick,
    handleCellContextMenu,
    setInteractionMode,
    restartGame,
    togglePause,
    setDifficulty,
  } = useMinesweeper({ initialDifficulty: 'beginner', onFinish: handleFinish });

  const bestScore = getBestScore('minesweeper');
  const config = DIFFICULTY_CONFIGS[difficulty];

  // Face status indicator icon
  const statusEmoji =
    status === 'won'
      ? '😎'
      : status === 'lost'
      ? '💥'
      : status === 'playing'
      ? '🧐'
      : '🙂';

  return (
    <GameShell
      game={game}
      score={currentScore}
      bestScore={bestScore}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={() => restartGame()}
      isGameOver={status === 'won' || status === 'lost'}
      headerExtras={
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-0.5 text-xs">
          {(['beginner', 'intermediate', 'expert'] as MinesweeperDifficulty[]).map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficulty(diff)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                difficulty === diff
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {diff === 'beginner' ? 'Fácil 9x9' : diff === 'intermediate' ? 'Medio 16x16' : 'Experto 30x16'}
            </button>
          ))}
        </div>
      }
      footerControls={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Controles:</span>
            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">
              Click Izq: Revelar
            </span>
            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">
              Click Der: Bandera
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => restartGame()}
              className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nuevo Tablero</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="w-full flex flex-col items-center gap-4 select-none">
        {/* HUD Controls Bar */}
        <div className="w-full max-w-xl flex items-center justify-between bg-slate-900/95 border-2 border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xl">
          {/* Mine Counter */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800/90 rounded-xl px-3 py-1.5 font-mono shadow-inner">
            <span className="text-rose-500 text-sm sm:text-base font-bold">💣</span>
            <span className="text-rose-400 font-extrabold text-base sm:text-lg tracking-wider">
              {String(remainingMines).padStart(3, '0')}
            </span>
          </div>

          {/* Center Face / Reset Button */}
          <button
            type="button"
            onClick={() => restartGame()}
            aria-label="Reiniciar tablero"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-slate-800 border-2 border-slate-700 hover:border-amber-400/60 active:scale-90 flex items-center justify-center text-xl sm:text-2xl shadow-md transition-all cursor-pointer"
          >
            {statusEmoji}
          </button>

          {/* Timer Display */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800/90 rounded-xl px-3 py-1.5 font-mono shadow-inner">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-300 font-extrabold text-base sm:text-lg tracking-wider">
              {formatTime(timeSecs)}
            </span>
          </div>
        </div>

        {/* Mobile Action Mode Switcher (Reveal vs Flag) */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-1 shadow-md">
          <button
            type="button"
            onClick={() => setInteractionMode('reveal')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              interactionMode === 'reveal'
                ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Pickaxe className="w-3.5 h-3.5" />
            <span>Modo Revelar</span>
          </button>
          <button
            type="button"
            onClick={() => setInteractionMode('flag')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              interactionMode === 'flag'
                ? 'bg-rose-600 text-white shadow-md scale-105'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Modo Bandera 🚩</span>
          </button>
        </div>

        {/* Minesweeper Grid Board (with horizontal/vertical scroll handling for Expert mode) */}
        <div className="w-full overflow-x-auto max-w-full pb-2 flex justify-center">
          <div
            className="inline-block p-3 sm:p-4 bg-slate-950/80 border-2 border-slate-800 rounded-3xl shadow-2xl"
            role="grid"
            aria-label={`Tablero de buscaminas de ${config.rows} filas por ${config.cols} columnas`}
          >
            <div
              className="grid gap-1 sm:gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
              }}
            >
              {board.map((rowCells, r) =>
                rowCells.map((cell, c) => {
                  const isRevealed = cell.isRevealed;
                  const isFlagged = cell.isFlagged;
                  const isMine = cell.isMine;
                  const isExploded = cell.isExploded;
                  const isWrongFlag = cell.isWrongFlag;
                  const adjacent = cell.adjacentMines;

                  let cellContent: React.ReactNode = null;
                  let cellBgClass = 'bg-slate-800 border-t-slate-700/80 border-l-slate-700/80 border-b-slate-950 border-r-slate-950 hover:bg-slate-750 active:scale-95';

                  if (isRevealed) {
                    if (isMine) {
                      cellBgClass = isExploded
                        ? 'bg-rose-600 border-rose-400 shadow-[0_0_12px_rgba(225,29,72,0.8)]'
                        : 'bg-slate-900 border-slate-800 text-rose-400';
                      cellContent = '💣';
                    } else {
                      cellBgClass = 'bg-slate-900/90 border-slate-800/80 shadow-inner';
                      if (adjacent > 0) {
                        cellContent = (
                          <span className={`${NUMBER_COLORS[adjacent] || 'text-slate-200'}`}>
                            {adjacent}
                          </span>
                        );
                      }
                    }
                  } else if (isFlagged) {
                    if (isWrongFlag) {
                      cellBgClass = 'bg-rose-950/40 border-rose-800';
                      cellContent = '❌';
                    } else {
                      cellBgClass = 'bg-slate-800 border-slate-700';
                      cellContent = '🚩';
                    }
                  }

                  // Cell size: slightly smaller on expert/intermediate to fit nicely
                  const sizeClass =
                    config.cols > 20
                      ? 'w-7 h-7 text-xs sm:w-8 sm:h-8 sm:text-sm'
                      : config.cols > 10
                      ? 'w-7 h-7 sm:w-8 sm:h-8 text-xs sm:text-sm'
                      : 'w-8 h-8 sm:w-10 sm:h-10 text-sm sm:text-base';

                  const ariaDescription = isRevealed
                    ? isMine
                      ? `Fila ${r + 1}, Columna ${c + 1}, Mina activada`
                      : `Fila ${r + 1}, Columna ${c + 1}, ${adjacent} minas adyacentes`
                    : isFlagged
                    ? `Fila ${r + 1}, Columna ${c + 1}, marcada con bandera`
                    : `Fila ${r + 1}, Columna ${c + 1}, casilla oculta`;

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      onContextMenu={(e) => handleCellContextMenu(e, r, c)}
                      aria-label={ariaDescription}
                      disabled={status === 'won' || status === 'lost' || isPaused}
                      className={`${sizeClass} rounded-lg border-2 flex items-center justify-center font-bold font-mono transition-transform duration-75 select-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-400 ${cellBgClass}`}
                    >
                      {cellContent}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      {modalResultData && (
        <GameResultModal
          isOpen={showResultModal}
          onPlayAgain={() => {
            setShowResultModal(false);
            restartGame();
          }}
          onExit={() => setShowResultModal(false)}
          gameTitle="Buscaminas"
          result={modalResultData.result}
          customTitle={modalResultData.result === 'win' ? '¡CAMPO DESPEJADO!' : '¡BOOM! HAS PISADO UNA MINA'}
          customMessage={
            modalResultData.result === 'win'
              ? `Has desactivado el campo en modo ${DIFFICULTY_CONFIGS[difficulty].label} de forma magistral.`
              : 'El campo contenía una mina en esa casilla. ¡Vuelve a intentarlo!'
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
