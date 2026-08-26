import React, { useState } from 'react';
import {
  Brain,
  Clock,
  RotateCcw,
  Sparkles,
  Trophy,
  CheckCircle2,
  AlertCircle,
  Footprints,
  Eye,
  Check,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { useMemory } from './useMemory';
import { MemoryDifficulty } from './memory.types';
import { DIFFICULTY_CONFIGS } from './memory.constants';
import { formatTime } from './memory.utils';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface MemoryGameProps {
  game: GameItem;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    score: number;
    xpEarned: number;
    isNewRecord: boolean;
    stats: GameResultStat[];
  } | null>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleVictory = (
    finalDiff: MemoryDifficulty,
    movesCount: number,
    mistakesCount: number,
    timeSpent: number,
    finalScore: number
  ) => {
    const diffMultiplier = finalDiff === 'hard' ? 2 : finalDiff === 'medium' ? 1.5 : 1;
    const xpBase = Math.round(35 * diffMultiplier);
    const xpBonus = mistakesCount === 0 ? 30 : mistakesCount <= 2 ? 15 : 0;
    const totalXp = xpBase + xpBonus;

    const { isNewRecord } = saveScore({
      gameId: 'memory',
      score: finalScore,
      durationSecs: timeSpent,
      difficulty: finalDiff,
      result: 'win',
    });

    addXp(totalXp, `Memory: ¡Victoria en ${DIFFICULTY_CONFIGS[finalDiff].label}!`);
    recordGamePlayed(true);

    // Achievements
    unlockAchievement('first_game');
    unlockAchievement('first_win');

    if (movesCount <= 15 && (finalDiff === 'medium' || finalDiff === 'hard')) {
      unlockAchievement('memory_master');
    }

    setModalResultData({
      score: finalScore,
      xpEarned: totalXp,
      isNewRecord,
      stats: [
        { label: 'Tiempo', value: formatTime(timeSpent), icon: <Clock className="w-4 h-4 text-cyan-400" /> },
        { label: 'Movimientos', value: movesCount, icon: <Footprints className="w-4 h-4 text-purple-400" /> },
        { label: 'Errores', value: mistakesCount, icon: <AlertCircle className="w-4 h-4 text-rose-400" /> },
        { label: 'Dificultad', value: finalDiff.toUpperCase() },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const {
    difficulty,
    cards,
    moves,
    mistakes,
    timeSecs,
    isTimerRunning,
    isPaused,
    isWon,
    currentScore,
    matchedPairs,
    totalPairs,
    flipCard,
    restartGame,
    togglePause,
    setDifficulty,
  } = useMemory({ initialDifficulty: 'medium', onVictory: handleVictory });

  const bestScore = getBestScore('memory');
  const config = DIFFICULTY_CONFIGS[difficulty];

  // Grid columns class based on difficulty
  const gridColsClass =
    difficulty === 'hard'
      ? 'grid-cols-4 sm:grid-cols-6'
      : 'grid-cols-4';

  return (
    <GameShell
      game={game}
      score={currentScore}
      bestScore={bestScore}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={() => restartGame()}
      isGameOver={isWon}
      headerExtras={
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-0.5 text-xs">
          {(['easy', 'medium', 'hard'] as MemoryDifficulty[]).map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficulty(diff)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer capitalize ${
                difficulty === diff
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {diff === 'easy' ? 'Fácil' : diff === 'medium' ? 'Medio' : 'Difícil'}
            </button>
          ))}
        </div>
      }
      footerControls={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              Parejas descubiertas: <strong className="text-pink-400 font-mono">{matchedPairs}/{totalPairs}</strong>
            </span>
            <span>•</span>
            <span>
              Precisión:{' '}
              <strong className="text-slate-200 font-mono">
                {moves > 0 ? Math.round((matchedPairs / moves) * 100) : 100}%
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => restartGame()}
              className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Barajar de nuevo</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-5 relative">
        {/* HUD Stats Bar */}
        <div className="w-full grid grid-cols-4 gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-xl text-center">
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
              {moves}
            </div>
          </div>

          <div className="space-y-0.5 border-l border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3 text-rose-400" />
              <span>Fallos</span>
            </div>
            <div className="text-sm sm:text-base font-extrabold font-mono text-rose-300">
              {mistakes}
            </div>
          </div>

          <div className="space-y-0.5 border-l border-slate-800">
            <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Parejas</span>
            </div>
            <div className="text-sm sm:text-base font-extrabold font-mono text-emerald-300">
              {matchedPairs}/{totalPairs}
            </div>
          </div>
        </div>

        {/* Legend / Status Hint */}
        <div className="w-full flex items-center justify-between text-xs px-2 text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 border border-cyan-400/80 shadow-sm shadow-cyan-500/30 inline-block" />
              <span className="text-[11px] text-slate-300">Tapadas (Azul)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 border border-pink-300 shadow-sm shadow-pink-500/50 inline-block animate-pulse" />
              <span className="text-[11px] text-pink-300 font-semibold">Match Resuelto (Rosa Neón)</span>
            </span>
          </div>
          <span className="text-[11px] text-slate-400 hidden sm:inline-block">
            {matchedPairs === totalPairs ? '¡Todas las parejas encontradas!' : `${totalPairs - matchedPairs} parejas restantes`}
          </span>
        </div>

        {/* 3D Cards Grid */}
        <div
          className={`grid ${gridColsClass} gap-2.5 sm:gap-3.5 w-full p-3 sm:p-4 bg-slate-950/60 border border-slate-800/80 rounded-3xl shadow-2xl perspective-1000 select-none`}
          role="grid"
          aria-label="Tablero de cartas de memoria"
        >
          {cards.map((card, index) => {
            const isFlipped = card.status === 'flipped' || card.status === 'matched';
            const isMatched = card.status === 'matched';
            const isActiveUnmatched = card.status === 'flipped';

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => flipCard(index)}
                disabled={isMatched || card.status === 'flipped' || isPaused}
                aria-label={`Carta ${index + 1}: ${
                  isFlipped ? `${card.label}, ${isMatched ? 'emparejada en rosa' : 'destapada'}` : 'tapada'
                }`}
                className={`relative aspect-[3/4] sm:aspect-square rounded-xl sm:rounded-2xl transition-all duration-300 transform-style-3d focus:outline-none focus:ring-2 focus:ring-pink-500/50 ${
                  isFlipped ? 'rotate-y-180' : 'hover:scale-[1.03] active:scale-95 cursor-pointer'
                } ${
                  isMatched
                    ? 'scale-[0.98] cursor-default'
                    : isActiveUnmatched
                    ? 'z-10 scale-[1.04]'
                    : ''
                }`}
              >
                {/* Card Face Down (Front of button element - Azul/Índigo) */}
                <div
                  className="absolute inset-0 w-full h-full rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 border-2 border-indigo-700/70 shadow-lg shadow-indigo-950/50 flex flex-col items-center justify-center backface-hidden hover:border-cyan-400 hover:shadow-[0_0_16px_rgba(6,182,212,0.35)] transition-all group"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-300 font-mono font-black text-sm sm:text-base shadow-inner group-hover:scale-110 group-hover:text-cyan-200 transition-transform">
                    ?
                  </div>
                  <div className="absolute inset-0 bg-arcade-grid opacity-25 rounded-xl pointer-events-none" />
                </div>

                {/* Card Face Up (Back of button element, rotated 180deg) */}
                <div
                  className={`absolute inset-0 w-full h-full rounded-xl sm:rounded-2xl border-2 rotate-y-180 backface-hidden flex flex-col items-center justify-center p-2 shadow-lg transition-all ${
                    isMatched
                      ? 'bg-gradient-to-b from-pink-950/95 via-rose-950/90 to-fuchsia-950/95 border-pink-400 shadow-[0_0_22px_rgba(244,63,94,0.5)] ring-2 ring-pink-500/80'
                      : `${card.bgLight} ${card.borderColor} ring-2 ring-amber-400/90 shadow-[0_0_20px_rgba(251,191,36,0.35)]`
                  }`}
                >
                  {/* Top-Right Status Badge */}
                  {isMatched ? (
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[9px] sm:text-[10px] font-black tracking-tight shadow-md shadow-pink-500/50 ring-1 ring-pink-300">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span className="text-[8px] sm:text-[9px] font-extrabold tracking-wider">MATCH</span>
                    </div>
                  ) : (
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[8px] font-black tracking-tight shadow-md shadow-amber-500/40 animate-pulse">
                      <Eye className="w-2.5 h-2.5 stroke-[2.5]" />
                    </div>
                  )}

                  <span className={`text-2xl sm:text-3xl mb-0.5 filter drop-shadow transition-transform ${isMatched ? 'scale-100' : 'scale-105'}`}>
                    {card.icon}
                  </span>
                  
                  <span className={`text-[9px] sm:text-[10px] font-extrabold tracking-tight text-center line-clamp-1 ${
                    isMatched ? 'text-pink-100' : 'text-slate-100'
                  }`}>
                    {card.label}
                  </span>

                  {/* Matched Tag in Pink / Rose */}
                  {isMatched && (
                    <span className="mt-0.5 px-1.5 py-0.5 rounded bg-pink-900/90 border border-pink-400/80 text-[7px] sm:text-[8px] font-black text-pink-200 uppercase tracking-wider flex items-center gap-0.5 shadow-sm shadow-pink-950">
                      ✓ Pareja Rosa
                    </span>
                  )}
                </div>
              </button>
            );
          })}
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
          gameTitle="Memory Cards"
          result="win"
          customTitle="¡MEMORIA PRODIGIOSA!"
          customMessage={`Has completado todas las parejas de cartas en modo ${DIFFICULTY_CONFIGS[difficulty].label}.`}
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
