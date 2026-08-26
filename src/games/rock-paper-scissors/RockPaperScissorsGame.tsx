import React, { useEffect, useState } from 'react';
import {
  Flame,
  Sparkles,
  Trophy,
  RotateCcw,
  ArrowRight,
  Shield,
  Zap,
  Swords,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { Button } from '../../components/ui/Button';
import { useRPS } from './useRPS';
import { RPSChoice, RPSGameMode } from './rps.types';
import { CHOICE_DETAILS, CHOICES } from './rps.logic';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface RockPaperScissorsGameProps {
  game: GameItem;
}

export const RockPaperScissorsGame: React.FC<RockPaperScissorsGameProps> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    result: 'win' | 'loss' | 'draw';
    title: string;
    message: string;
    xpEarned: number;
    score: number;
    stats: GameResultStat[];
  } | null>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleSeriesFinish = (
    winner: 'player' | 'cpu',
    gameMode: RPSGameMode,
    playerScore: number,
    cpuScore: number,
    bestStreak: number,
    finalScore: number
  ) => {
    const isPlayerWin = winner === 'player';
    let xpEarned = isPlayerWin ? (gameMode === 'bo5' ? 60 : 40) : 20;
    if (gameMode === 'endless') {
      xpEarned = Math.max(25, playerScore * 15 + bestStreak * 10);
    }

    const { isNewRecord, previousBest } = saveScore({
      gameId: 'rock-paper-scissors',
      score: finalScore,
      difficulty: gameMode,
      result: isPlayerWin ? 'win' : 'loss',
    });

    addXp(xpEarned, `Piedra Papel Tijera: ${isPlayerWin ? 'Victoria en Serie' : 'Fin de Partida'}`);
    recordGamePlayed(isPlayerWin);

    // Achievements
    unlockAchievement('first_game');
    if (isPlayerWin) {
      unlockAchievement('first_win');
      if (gameMode === 'bo5') {
        unlockAchievement('rps_streak');
      }
    }

    setModalResultData({
      result: isPlayerWin ? 'win' : 'loss',
      title: isPlayerWin ? '¡SERIE GANADA!' : '¡SERIE PERDIDA!',
      message: isPlayerWin
        ? `Has vencido a la CPU en ${gameMode === 'bo5' ? 'Mejor de 5' : gameMode === 'bo3' ? 'Mejor de 3' : 'Modo Infinito'}.`
        : 'La CPU ha ganado la serie esta vez.',
      xpEarned,
      score: finalScore,
      stats: [
        { label: 'Victorias', value: `${playerScore} - ${cpuScore}` },
        { label: 'Mejor Racha', value: `${bestStreak} 🔥` },
        { label: 'Modo', value: gameMode.toUpperCase() },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 700);
  };

  const {
    mode,
    phase,
    playerChoice,
    cpuChoice,
    roundResult,
    playerScore,
    cpuScore,
    currentStreak,
    bestStreak,
    currentRound,
    history,
    isSeriesOver,
    selectChoice,
    nextRound,
    restartSeries,
    setMode,
  } = useRPS({ onSeriesFinish: handleSeriesFinish });

  const bestScore = getBestScore('rock-paper-scissors');

  // Keyboard shortcut listener (1: Rock, 2: Paper, 3: Scissors, Space: Next Round)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (phase === 'selection') {
        if (e.key === '1') selectChoice('rock');
        if (e.key === '2') selectChoice('paper');
        if (e.key === '3') selectChoice('scissors');
      } else if (phase === 'result' && !isSeriesOver) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          nextRound();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, isSeriesOver, selectChoice, nextRound]);

  const targetWins = mode === 'bo3' ? 2 : mode === 'bo5' ? 3 : null;

  return (
    <GameShell
      game={game}
      score={playerScore * 50 + currentStreak * 20}
      bestScore={bestScore}
      onRestart={restartSeries}
      isGameOver={isSeriesOver}
      headerExtras={
        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5 text-xs">
            <button
              onClick={() => setMode('bo3')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                mode === 'bo3'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mejor de 3
            </button>
            <button
              onClick={() => setMode('bo5')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                mode === 'bo5'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mejor de 5
            </button>
            <button
              onClick={() => setMode('endless')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                mode === 'endless'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Racha Infinita
            </button>
          </div>
        </div>
      }
      footerControls={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Teclado:</span>
            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">
              1: Piedra
            </span>
            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">
              2: Papel
            </span>
            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">
              3: Tijera
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-400">Ronda actual: <strong className="text-slate-200 font-mono">#{currentRound}</strong></span>
            <button
              onClick={restartSeries}
              className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar Serie</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="w-full max-w-lg flex flex-col items-center gap-6">
        {/* Score & Streak HUD */}
        <div className="w-full flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
          {/* Player Score */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 flex items-center justify-center font-bold text-lg">
              👤
            </div>
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                Tú (Jugador)
              </div>
              <div className="text-xl font-extrabold font-mono text-slate-100 flex items-center gap-1.5">
                <span>{playerScore}</span>
                {targetWins && (
                  <span className="text-xs text-slate-400 font-normal">
                    / {targetWins}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Center: Streak Indicator */}
          {currentStreak > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold animate-pulse">
              <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>Racha x{currentStreak}</span>
            </div>
          )}

          {/* CPU Score */}
          <div className="flex items-center gap-3 text-right">
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                CPU Pixel
              </div>
              <div className="text-xl font-extrabold font-mono text-slate-100 flex items-center justify-end gap-1.5">
                <span>{cpuScore}</span>
                {targetWins && (
                  <span className="text-xs text-slate-400 font-normal">
                    / {targetWins}
                  </span>
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-bold text-lg">
              🤖
            </div>
          </div>
        </div>

        {/* Duel Showdown Arena */}
        <div className="w-full bg-slate-900/95 border-2 border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center shadow-2xl relative overflow-hidden min-h-[220px]">
          {/* Subtle arena ring */}
          <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-transparent to-indigo-500/5 pointer-events-none" />

          {phase === 'selection' ? (
            <div className="text-center space-y-2 animate-in fade-in duration-200">
              <div className="text-3xl sm:text-4xl animate-bounce">⚡</div>
              <h3 className="text-lg sm:text-xl font-bold font-display text-slate-100">
                Elige tu movimiento
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Selecciona Piedra, Papel o Tijera para enfrentarte a la CPU.
              </p>
            </div>
          ) : phase === 'revealing' ? (
            <div className="flex items-center justify-around w-full max-w-xs animate-in zoom-in-75 duration-200">
              {/* Player side hand */}
              <div className="flex flex-col items-center space-y-2">
                <div className="w-20 h-20 rounded-2xl bg-violet-500/20 border-2 border-violet-500/40 text-4xl flex items-center justify-center animate-pulse shadow-lg">
                  {playerChoice ? CHOICE_DETAILS[playerChoice].emoji : '✊'}
                </div>
                <span className="text-xs font-bold text-violet-300 uppercase">Tú</span>
              </div>

              {/* VS indicator */}
              <div className="text-base font-black font-display text-indigo-400 bg-indigo-950/80 border border-indigo-800 rounded-full px-3 py-1 animate-ping">
                VS
              </div>

              {/* CPU side revealing hand */}
              <div className="flex flex-col items-center space-y-2">
                <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 border-2 border-indigo-500/40 text-4xl flex items-center justify-center animate-pulse shadow-lg">
                  🤖
                </div>
                <span className="text-xs font-bold text-indigo-300 uppercase">CPU</span>
              </div>
            </div>
          ) : (
            /* Result Phase */
            <div className="flex flex-col items-center space-y-4 animate-in zoom-in-95 duration-200 w-full">
              {/* Showdown Hands */}
              <div className="flex items-center justify-around w-full max-w-sm">
                <div className="flex flex-col items-center space-y-1.5">
                  <div
                    className={`w-20 h-20 sm:w-22 sm:h-22 rounded-2xl ${
                      roundResult === 'win'
                        ? 'bg-emerald-500/25 border-2 border-emerald-400 text-emerald-300 shadow-[0_0_25px_rgba(52,211,153,0.4)] scale-105'
                        : 'bg-slate-800/80 border border-slate-700'
                    } text-4xl sm:text-5xl flex items-center justify-center shadow-lg transition-all`}
                  >
                    {playerChoice ? CHOICE_DETAILS[playerChoice].emoji : ''}
                  </div>
                  <span className="text-xs font-bold text-slate-200">
                    {playerChoice ? CHOICE_DETAILS[playerChoice].label : ''} (Tú)
                  </span>
                </div>

                <div className="text-center px-2">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase shadow-md ${
                      roundResult === 'win'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : roundResult === 'loss'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                    }`}
                  >
                    {roundResult === 'win' ? '¡PUNTO!' : roundResult === 'loss' ? 'PUNTO CPU' : 'EMPATE'}
                  </span>
                </div>

                <div className="flex flex-col items-center space-y-1.5">
                  <div
                    className={`w-20 h-20 sm:w-22 sm:h-22 rounded-2xl ${
                      roundResult === 'loss'
                        ? 'bg-rose-500/25 border-2 border-rose-400 text-rose-300 shadow-[0_0_25px_rgba(244,63,94,0.4)] scale-105'
                        : 'bg-slate-800/80 border border-slate-700'
                    } text-4xl sm:text-5xl flex items-center justify-center shadow-lg transition-all`}
                  >
                    {cpuChoice ? CHOICE_DETAILS[cpuChoice].emoji : ''}
                  </div>
                  <span className="text-xs font-bold text-slate-200">
                    {cpuChoice ? CHOICE_DETAILS[cpuChoice].label : ''} (CPU)
                  </span>
                </div>
              </div>

              {/* Explanatory text */}
              <div className="text-xs sm:text-sm text-slate-300 font-medium text-center">
                {roundResult === 'win' && playerChoice && cpuChoice && (
                  <span className="text-emerald-400 font-semibold">
                    ¡{CHOICE_DETAILS[playerChoice].label} {CHOICE_DETAILS[playerChoice].verb} {CHOICE_DETAILS[cpuChoice].label}!
                  </span>
                )}
                {roundResult === 'loss' && playerChoice && cpuChoice && (
                  <span className="text-rose-400 font-semibold">
                    {CHOICE_DETAILS[cpuChoice].label} {CHOICE_DETAILS[cpuChoice].verb} {CHOICE_DETAILS[playerChoice].label}.
                  </span>
                )}
                {roundResult === 'draw' && (
                  <span className="text-indigo-300 font-semibold">
                    Ambos eligieron la misma opción. ¡Ronda empatada!
                  </span>
                )}
              </div>

              {/* Next Round Action */}
              {!isSeriesOver && (
                <Button
                  variant="arcade"
                  size="md"
                  onClick={nextRound}
                  className="gap-2 shadow-lg shadow-violet-600/30 cursor-pointer animate-bounce mt-2"
                >
                  <span>Siguiente Ronda</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Tactical Choice Controls */}
        <div
          className="grid grid-cols-3 gap-3 sm:gap-4 w-full"
          role="group"
          aria-label="Opciones de Piedra, Papel o Tijera"
        >
          {CHOICES.map((choiceKey, idx) => {
            const meta = CHOICE_DETAILS[choiceKey];
            const isSelected = playerChoice === choiceKey;

            return (
              <button
                key={choiceKey}
                type="button"
                disabled={phase !== 'selection' || isSeriesOver}
                onClick={() => selectChoice(choiceKey)}
                aria-label={`Elegir ${meta.label}`}
                className={`relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl sm:rounded-3xl border-2 transition-all duration-200 select-none cursor-pointer ${
                  isSelected
                    ? `${meta.bgLight} ${meta.borderColor} scale-95 shadow-xl`
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 active:scale-95 shadow-lg'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {/* Shortcut Pill */}
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-slate-950/80 text-[10px] font-mono text-slate-400 border border-slate-800">
                  {idx + 1}
                </span>

                <span className="text-4xl sm:text-5xl mb-2">{meta.emoji}</span>
                <span className="text-sm sm:text-base font-bold font-display text-slate-100">
                  {meta.label}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">
                  Vence a {CHOICE_DETAILS[meta.beats].label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Match Recent History Chips */}
        {history.length > 0 && (
          <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-2xl p-3 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Historial de Rondas</span>
              <span>{history.length} jugadas</span>
            </div>
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
              {history.slice(0, 10).map((h, i) => (
                <div
                  key={i}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-mono font-bold border ${
                    h.result === 'win'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : h.result === 'loss'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                  }`}
                >
                  <span>{CHOICE_DETAILS[h.playerChoice].emoji}</span>
                  <span className="text-[10px] text-slate-500">vs</span>
                  <span>{CHOICE_DETAILS[h.cpuChoice].emoji}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Result Modal */}
      {modalResultData && (
        <GameResultModal
          isOpen={showResultModal}
          onPlayAgain={() => {
            setShowResultModal(false);
            restartSeries();
          }}
          onExit={() => setShowResultModal(false)}
          gameTitle="Piedra Papel Tijera"
          result={modalResultData.result}
          customTitle={modalResultData.title}
          customMessage={modalResultData.message}
          xpEarned={modalResultData.xpEarned}
          score={modalResultData.score}
          stats={modalResultData.stats}
        />
      )}
    </GameShell>
  );
};
