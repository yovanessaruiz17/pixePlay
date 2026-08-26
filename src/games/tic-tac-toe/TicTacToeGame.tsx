import React, { useState } from 'react';
import {
  Users,
  Bot,
  Sparkles,
  Trophy,
  RotateCcw,
  Shield,
  Zap,
  Target,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { Button } from '../../components/ui/Button';
import { useTicTacToe } from './useTicTacToe';
import { GameMode, CpuDifficulty, PlayerSymbol } from './ticTacToe.types';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface TicTacToeGameProps {
  game: GameItem;
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({ game }) => {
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

  const handleRoundFinish = (
    roundWinner: PlayerSymbol | 'draw',
    mode: GameMode,
    difficulty: CpuDifficulty,
    playerSym: PlayerSymbol,
    movesCount: number
  ) => {
    let resultType: 'win' | 'loss' | 'draw' = 'draw';
    let xpEarned = 15; // Base participation
    let title = '¡Ronda Finalizada!';
    let message = 'Partida igualada.';
    let scorePoints = 0;

    if (roundWinner === 'draw') {
      resultType = 'draw';
      title = '¡EMPATE!';
      message = 'Tablero bloqueado sin ganador.';
      scorePoints = 10;
    } else if (mode === 'pve') {
      const isPlayerWin = roundWinner === playerSym;
      if (isPlayerWin) {
        resultType = 'win';
        title = '¡VICTORIA!';
        message = `Has derrotado a la CPU en dificultad ${difficulty === 'hard' ? 'Difícil (Minimax)' : difficulty === 'medium' ? 'Media' : 'Fácil'}.`;
        xpEarned = difficulty === 'hard' ? 50 : difficulty === 'medium' ? 35 : 25;
        scorePoints = difficulty === 'hard' ? 100 : difficulty === 'medium' ? 50 : 25;

        // Achievements
        unlockAchievement('first_win');
        if (difficulty === 'hard') {
          unlockAchievement('tictactoe_unbeatable');
        }
      } else {
        resultType = 'loss';
        title = '¡DERROTA!';
        message = 'La CPU ha completado una línea de 3.';
        xpEarned = 10;
        scorePoints = 5;
      }
    } else {
      // 2 Players Local
      resultType = 'win';
      title = `¡GANA JUGADOR ${roundWinner}!`;
      message = `El jugador ${roundWinner} ha formado 3 en raya.`;
      xpEarned = 20;
      scorePoints = 30;
      unlockAchievement('first_win');
    }

    // Save game record
    saveScore({
      gameId: 'tictactoe',
      score: scorePoints,
      difficulty,
      result: resultType === 'win' ? 'win' : resultType === 'loss' ? 'loss' : 'draw',
    });

    addXp(xpEarned, `Tres en Raya: ${title}`);
    recordGamePlayed(resultType === 'win');
    unlockAchievement('first_game');

    setModalResultData({
      result: resultType,
      title,
      message,
      xpEarned,
      score: scorePoints,
      stats: [
        { label: 'Movimientos', value: movesCount },
        { label: 'Modo', value: mode === 'pve' ? 'vs CPU' : '2 Jugadores' },
        { label: 'Dificultad', value: difficulty.toUpperCase() },
      ],
    });

    // Short delay before opening result modal so player can see the winning line
    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const {
    board,
    currentTurn,
    playerSymbol,
    mode,
    difficulty,
    winner,
    winningLine,
    isCpuThinking,
    scoreSeries,
    totalRounds,
    makeMove,
    restartRound,
    resetMatch,
    setMode,
    setDifficulty,
  } = useTicTacToe({ onRoundFinish: handleRoundFinish });

  const bestScore = getBestScore('tictactoe');

  return (
    <GameShell
      game={game}
      score={scoreSeries.xWins * 100 + scoreSeries.draws * 10}
      bestScore={bestScore}
      onRestart={restartRound}
      isGameOver={winner !== null}
      headerExtras={
        <div className="flex items-center gap-2">
          {/* Mode Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
            <button
              onClick={() => setMode('pve')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'pve'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>vs CPU</span>
            </button>
            <button
              onClick={() => setMode('pvp')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'pvp'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>2 Jugadores</span>
            </button>
          </div>
        </div>
      }
      footerControls={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          {/* Difficulty selector (PvE) */}
          {mode === 'pve' ? (
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-medium">Dificultad:</span>
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
                {(['easy', 'medium', 'hard'] as CpuDifficulty[]).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer uppercase ${
                      difficulty === diff
                        ? diff === 'hard'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : diff === 'medium'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {diff === 'hard' ? 'Minimax 🔥' : diff === 'medium' ? 'Media' : 'Fácil'}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-slate-400 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-400" />
              <span>Modo 2 Jugadores por turnos en el mismo dispositivo</span>
            </div>
          )}

          {/* Reset Match Button */}
          <button
            onClick={resetMatch}
            className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar Marcador</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-5 w-full max-w-sm">
        {/* Turn & Status Indicator Banner */}
        <div className="w-full flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl p-3 shadow-lg">
          {/* Turn status */}
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center font-black font-mono text-sm shadow-md ${
                currentTurn === 'X'
                  ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-400'
                  : 'bg-purple-500/20 border border-purple-500/40 text-purple-400'
              }`}
            >
              {currentTurn}
            </div>
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400">
                {isCpuThinking ? 'Pensando...' : 'Turno actual'}
              </div>
              <div className="text-xs font-bold text-slate-200">
                {mode === 'pve'
                  ? currentTurn === playerSymbol
                    ? 'Tu Turno (Humano)'
                    : 'Turno de la CPU'
                  : currentTurn === 'X'
                  ? 'Jugador 1 (X)'
                  : 'Jugador 2 (O)'}
              </div>
            </div>
          </div>

          {/* Score Series Pill */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-cyan-400 font-bold">X: {scoreSeries.xWins}</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300">Emp: {scoreSeries.draws}</span>
            <span className="text-slate-500">|</span>
            <span className="text-purple-400 font-bold">O: {scoreSeries.oWins}</span>
          </div>
        </div>

        {/* 3x3 Board Grid */}
        <div
          className="grid grid-cols-3 gap-3 p-4 bg-slate-900/95 border-2 border-slate-800 rounded-3xl shadow-2xl w-full aspect-square"
          role="grid"
          aria-label="Tablero de Tres en Raya"
        >
          {board.map((cell, index) => {
            const isWinningCell = winningLine?.includes(index);

            return (
              <button
                key={index}
                type="button"
                onClick={() => makeMove(index)}
                disabled={cell !== null || winner !== null || isCpuThinking}
                aria-label={`Casilla ${index + 1}, ${cell ? `marcada con ${cell}` : 'vacía'}`}
                className={`relative rounded-2xl flex items-center justify-center font-black font-display text-4xl sm:text-5xl transition-all duration-200 select-none cursor-pointer border ${
                  isWinningCell
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.5)] scale-105 animate-pulse'
                    : cell === 'X'
                    ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : cell === 'O'
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                    : 'bg-slate-950/80 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700 active:scale-95 text-transparent'
                } ${cell === null && !winner && !isCpuThinking ? 'hover:scale-[1.02]' : ''}`}
              >
                {cell && (
                  <span className="animate-in zoom-in-50 duration-150">
                    {cell}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Restart Round Button if round ended */}
        {winner && (
          <Button
            variant="arcade"
            size="md"
            onClick={restartRound}
            className="w-full gap-2 shadow-lg shadow-purple-600/30 animate-in fade-in"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Siguiente Ronda</span>
          </Button>
        )}
      </div>

      {/* Result Modal */}
      {modalResultData && (
        <GameResultModal
          isOpen={showResultModal}
          onPlayAgain={() => {
            setShowResultModal(false);
            restartRound();
          }}
          onExit={() => setShowResultModal(false)}
          gameTitle="Tres en Raya"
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
