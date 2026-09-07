import React, { useState, useRef } from 'react';
import {
  CircleDot,
  Trophy,
  Play,
  Pause,
  RotateCcw,
  Users,
  Bot,
  Flame,
  Clock,
  ArrowUp,
  ArrowDown,
  Sparkles,
} from 'lucide-react';
import { GameItem } from '../../types';
import { GameShell } from '../../components/games/GameShell';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { usePong } from './usePong';
import { COURT_WIDTH, COURT_HEIGHT } from './pong.constants';
import { PongDifficulty, PongGameMode, PongStats, PongTargetScore } from './pong.types';
import { calculatePongXp } from './pong.utils';
import { formatTime } from '../memory/memory.utils';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { useAchievementStore } from '../../store/achievementStore';

export interface PongGameProps {
  game: GameItem;
}

export const PongGame: React.FC<PongGameProps> = ({ game }) => {
  const [showResultModal, setShowResultModal] = useState(false);
  const [modalResultData, setModalResultData] = useState<{
    result: 'win' | 'gameover';
    score: number;
    xpEarned: number;
    isNewRecord: boolean;
    stats: GameResultStat[];
  } | null>(null);

  const courtRef = useRef<HTMLDivElement>(null);

  const { saveScore, getBestScore } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();
  const { unlockAchievement } = useAchievementStore();

  const handleGameOver = (finalStats: PongStats, winner: 'player1' | 'player2') => {
    const isPlayerWin = winner === 'player1';
    const matchScore = finalStats.player1Score * 100 + finalStats.maxRally * 20;

    const xpEarned = calculatePongXp(
      mode,
      difficulty,
      isPlayerWin,
      finalStats.player1Score,
      finalStats.player2Score,
      finalStats.maxRally
    );

    const { isNewRecord } = saveScore({
      gameId: 'pong',
      score: matchScore,
      durationSecs: finalStats.timeSpent,
      difficulty,
      result: isPlayerWin ? 'win' : 'loss',
    });

    addXp(xpEarned, `Pong: ${isPlayerWin ? '¡Victoria en la Cancha!' : 'Partida completada'}`);
    recordGamePlayed(isPlayerWin);

    unlockAchievement('first_game');
    if (isPlayerWin) {
      unlockAchievement('first_win');
      unlockAchievement('pong_duel');
      if (difficulty === 'hard') unlockAchievement('pong_hard_win');
      if (finalStats.player2Score === 0) unlockAchievement('pong_perfect_win');
    }

    setModalResultData({
      result: isPlayerWin ? 'win' : 'gameover',
      score: matchScore,
      xpEarned,
      isNewRecord,
      stats: [
        { label: 'Marcador Final', value: `${finalStats.player1Score} - ${finalStats.player2Score}`, icon: <Trophy className="w-4 h-4 text-amber-400" /> },
        { label: 'Racha de Peloteo', value: `${finalStats.maxRally} golpes`, icon: <Flame className="w-4 h-4 text-rose-400" /> },
        { label: 'Dificultad', value: mode === 'pvp' ? '2 Jugadores' : difficulty.toUpperCase(), icon: <Sparkles className="w-4 h-4 text-purple-400" /> },
        { label: 'Tiempo', value: formatTime(finalStats.timeSpent), icon: <Clock className="w-4 h-4 text-cyan-400" /> },
      ],
    });

    setTimeout(() => {
      setShowResultModal(true);
    }, 600);
  };

  const {
    mode,
    setMode,
    difficulty,
    setDifficulty,
    targetScore,
    setTargetScore,
    ball,
    p1,
    p2,
    p1Score,
    p2Score,
    currentRally,
    maxRally,
    timeSpent,
    gameStatus,
    startNewGame,
    togglePause,
    setP1TargetY,
    moveP1By,
    moveP2By,
    setP1MoveDirection,
    setP2MoveDirection,
    handleTouchMove,
  } = usePong({
    onGameOver: handleGameOver,
  });

  const bestScore = getBestScore('pong');

  // Mouse move handler on desktop court
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameStatus !== 'playing' || !courtRef.current) return;
    const rect = courtRef.current.getBoundingClientRect();
    const normalizedY = (e.clientY - rect.top) / rect.height;
    setP1TargetY(normalizedY);
  };

  // Virtual buttons pointer event handlers (100% symmetric speed up & down)
  const handleP1UpPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    if (gameStatus !== 'playing') return;
    moveP1By(-45);
    setP1MoveDirection('up');
  };

  const handleP1DownPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    if (gameStatus !== 'playing') return;
    moveP1By(45);
    setP1MoveDirection('down');
  };

  const handleP1PointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    setP1MoveDirection(null);
  };

  const handleP2UpPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    if (gameStatus !== 'playing') return;
    moveP2By(-45);
    setP2MoveDirection('up');
  };

  const handleP2DownPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    if (gameStatus !== 'playing') return;
    moveP2By(45);
    setP2MoveDirection('down');
  };

  const handleP2PointerUp = (e: React.PointerEvent) => {
    e.preventDefault();
    setP2MoveDirection(null);
  };

  return (
    <GameShell
      game={game}
      score={p1Score * 100}
      bestScore={bestScore}
      isPaused={gameStatus === 'paused'}
      isPlaying={gameStatus === 'playing'}
      onPause={togglePause}
      onRestart={startNewGame}
    >
      <div className="w-full flex flex-col items-center select-none py-2">
        {/* Game Mode & Difficulty Setup Controls */}
        <div className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
          {/* Mode Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
            <button
              id="pong-mode-pve"
              onClick={() => {
                if (gameStatus === 'idle') setMode('pve');
              }}
              disabled={gameStatus === 'playing'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                mode === 'pve'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bot className="w-3.5 h-3.5" /> vs CPU
            </button>
            <button
              id="pong-mode-pvp"
              onClick={() => {
                if (gameStatus === 'idle') setMode('pvp');
              }}
              disabled={gameStatus === 'playing'}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                mode === 'pvp'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> 2 Jugadores
            </button>
          </div>

          {/* Difficulty (in PvE mode) */}
          {mode === 'pve' && (
            <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
              {(['easy', 'medium', 'hard'] as PongDifficulty[]).map((diff) => (
                <button
                  key={diff}
                  id={`pong-diff-${diff}`}
                  onClick={() => {
                    if (gameStatus === 'idle') setDifficulty(diff);
                  }}
                  disabled={gameStatus === 'playing'}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                    difficulty === diff
                      ? 'bg-slate-700 text-cyan-400 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {diff === 'easy' ? 'Fácil' : diff === 'medium' ? 'Medio' : 'Difícil'}
                </button>
              ))}
            </div>
          )}

          {/* Target Score */}
          <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 p-1 rounded-xl text-xs">
            <span className="text-slate-400 px-1 font-semibold">A:</span>
            {([5, 7, 11] as PongTargetScore[]).map((pts) => (
              <button
                key={pts}
                id={`pong-target-${pts}`}
                onClick={() => {
                  if (gameStatus === 'idle') setTargetScore(pts);
                }}
                disabled={gameStatus === 'playing'}
                className={`px-2 py-0.5 rounded-md font-bold font-mono transition-all ${
                  targetScore === pts
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {pts}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Scoreboard Header */}
        <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-2xl p-3 mb-3 flex items-center justify-around shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-3 h-10 rounded-full bg-cyan-400 shadow-md shadow-cyan-400/50" />
            <div>
              <span className="text-[10px] sm:text-xs font-bold text-slate-400 tracking-wider uppercase block">
                {mode === 'pvp' ? 'Jugador 1' : 'TÚ'}
              </span>
              <span className="text-2xl sm:text-3xl font-black text-cyan-400 font-mono">
                {p1Score}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">
              OBJETIVO {targetScore} PTS
            </span>
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold mt-0.5">
              <Flame className="w-3.5 h-3.5 fill-amber-400" />
              <span>Peloteo: {currentRally}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-right">
            <div>
              <span className="text-[10px] sm:text-xs font-bold text-slate-400 tracking-wider uppercase block">
                {mode === 'pvp' ? 'Jugador 2' : 'CPU'}
              </span>
              <span className="text-2xl sm:text-3xl font-black text-rose-400 font-mono">
                {p2Score}
              </span>
            </div>
            <div className="w-3 h-10 rounded-full bg-rose-400 shadow-md shadow-rose-400/50" />
          </div>
        </div>

        {/* Main Pong Court Arena */}
        <div
          ref={courtRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          className="relative w-full max-w-2xl aspect-[16/10] bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl touch-none cursor-none sm:cursor-crosshair"
          style={{
            boxShadow: 'inset 0 0 40px rgba(6, 182, 212, 0.05)',
          }}
        >
          {/* Court Center Dotted Line */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 flex flex-col justify-between py-2 pointer-events-none opacity-30">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="w-0.5 h-4 bg-cyan-400 rounded-full" />
            ))}
          </div>

          {/* Center Court Circle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border border-cyan-500/10 pointer-events-none" />

          {/* Player 1 Paddle (Left, Cyan) */}
          <div
            className="absolute rounded-full bg-gradient-to-b from-cyan-300 to-cyan-500 shadow-lg shadow-cyan-500/50 transition-transform duration-75"
            style={{
              left: `${(p1.x / COURT_WIDTH) * 100}%`,
              top: `${(p1.y / COURT_HEIGHT) * 100}%`,
              width: `${(p1.width / COURT_WIDTH) * 100}%`,
              height: `${(p1.height / COURT_HEIGHT) * 100}%`,
            }}
          />

          {/* Player 2 / CPU Paddle (Right, Rose) */}
          <div
            className="absolute rounded-full bg-gradient-to-b from-rose-300 to-rose-500 shadow-lg shadow-rose-500/50 transition-transform duration-75"
            style={{
              left: `${(p2.x / COURT_WIDTH) * 100}%`,
              top: `${(p2.y / COURT_HEIGHT) * 100}%`,
              width: `${(p2.width / COURT_WIDTH) * 100}%`,
              height: `${(p2.height / COURT_HEIGHT) * 100}%`,
            }}
          />

          {/* Ball */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg shadow-white/80 transition-transform duration-75"
            style={{
              left: `${(ball.x / COURT_WIDTH) * 100}%`,
              top: `${(ball.y / COURT_HEIGHT) * 100}%`,
              width: `${((ball.radius * 2) / COURT_WIDTH) * 100}%`,
              height: `${((ball.radius * 2) / COURT_HEIGHT) * 100}%`,
            }}
          >
            {/* Subtle glow aura */}
            <div className="absolute inset-0 rounded-full bg-cyan-300 animate-ping opacity-25" />
          </div>

          {/* Idle Start Overlay */}
          {gameStatus === 'idle' && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mb-4 shadow-xl text-cyan-400">
                <CircleDot className="w-8 h-8" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white mb-2">PONG CLASSIC</h3>
              <p className="text-xs text-slate-400 max-w-xs mb-6">
                Controla la pala, intercepta la pelota y bate a tu rival con tiros angulados.
              </p>
              <button
                id="pong-start-btn"
                onClick={startNewGame}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-black shadow-lg shadow-cyan-500/30 active:scale-95 flex items-center gap-2 transition-all"
                aria-label="Comenzar partido de Pong"
              >
                <Play className="w-5 h-5 fill-slate-950" /> Comenzar Partido
              </button>
            </div>
          )}

          {/* Paused Overlay */}
          {gameStatus === 'paused' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mb-3 text-amber-400">
                <Pause className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-white mb-4">PARTIDO EN PAUSA</h3>
              <button
                id="pong-resume-btn"
                onClick={togglePause}
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold shadow-lg shadow-cyan-500/30 active:scale-95 transition-all"
                aria-label="Reanudar partido de Pong"
              >
                Reanudar
              </button>
            </div>
          )}
        </div>

        {/* Mobile Virtual Controls */}
        <div className="w-full max-w-2xl mt-4 flex items-center justify-between px-2 sm:hidden select-none">
          {/* Player 1 Controls (Cyan) */}
          <div className="flex flex-col items-start gap-1">
            <span className="text-[10px] font-bold text-cyan-400 font-mono tracking-wider">
              {mode === 'pvp' ? 'JUGADOR 1 (AZUL)' : 'CONTROLES'}
            </span>
            <div className="flex items-center gap-2">
              <button
                id="pong-btn-up"
                onPointerDown={handleP1UpPointerDown}
                onPointerUp={handleP1PointerUp}
                onPointerLeave={handleP1PointerUp}
                onPointerCancel={handleP1PointerUp}
                disabled={gameStatus !== 'playing'}
                className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 active:bg-cyan-950/40 active:border-cyan-500/50 flex flex-col items-center justify-center text-cyan-400 shadow-lg disabled:opacity-40 disabled:pointer-events-none touch-manipulation select-none transition-transform active:scale-95"
                aria-label="Subir pala jugador 1"
              >
                <ArrowUp className="w-6 h-6" />
                <span className="text-[9px] font-bold">SUBIR</span>
              </button>
              <button
                id="pong-btn-down"
                onPointerDown={handleP1DownPointerDown}
                onPointerUp={handleP1PointerUp}
                onPointerLeave={handleP1PointerUp}
                onPointerCancel={handleP1PointerUp}
                disabled={gameStatus !== 'playing'}
                className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 active:bg-cyan-950/40 active:border-cyan-500/50 flex flex-col items-center justify-center text-cyan-400 shadow-lg disabled:opacity-40 disabled:pointer-events-none touch-manipulation select-none transition-transform active:scale-95"
                aria-label="Bajar pala jugador 1"
              >
                <ArrowDown className="w-6 h-6" />
                <span className="text-[9px] font-bold">BAJAR</span>
              </button>
            </div>
          </div>

          {/* Center hint or Player 2 controls */}
          {mode === 'pvp' ? (
            /* Player 2 Controls (Rose) */
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] font-bold text-rose-400 font-mono tracking-wider">
                JUGADOR 2 (ROSA)
              </span>
              <div className="flex items-center gap-2">
                <button
                  id="pong-p2-btn-up"
                  onPointerDown={handleP2UpPointerDown}
                  onPointerUp={handleP2PointerUp}
                  onPointerLeave={handleP2PointerUp}
                  onPointerCancel={handleP2PointerUp}
                  disabled={gameStatus !== 'playing'}
                  className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 active:bg-rose-950/40 active:border-rose-500/50 flex flex-col items-center justify-center text-rose-400 shadow-lg disabled:opacity-40 disabled:pointer-events-none touch-manipulation select-none transition-transform active:scale-95"
                  aria-label="Subir pala jugador 2"
                >
                  <ArrowUp className="w-6 h-6" />
                  <span className="text-[9px] font-bold">SUBIR</span>
                </button>
                <button
                  id="pong-p2-btn-down"
                  onPointerDown={handleP2DownPointerDown}
                  onPointerUp={handleP2PointerUp}
                  onPointerLeave={handleP2PointerUp}
                  onPointerCancel={handleP2PointerUp}
                  disabled={gameStatus !== 'playing'}
                  className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 active:bg-rose-950/40 active:border-rose-500/50 flex flex-col items-center justify-center text-rose-400 shadow-lg disabled:opacity-40 disabled:pointer-events-none touch-manipulation select-none transition-transform active:scale-95"
                  aria-label="Bajar pala jugador 2"
                >
                  <ArrowDown className="w-6 h-6" />
                  <span className="text-[9px] font-bold">BAJAR</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-right max-w-[140px]">
              <span className="text-[11px] text-slate-400 font-mono block leading-tight">
                Mantén pulsado o desliza el dedo en la cancha
              </span>
            </div>
          )}
        </div>

        {/* Keyboard hint footer */}
        <div className="mt-3 hidden sm:flex items-center gap-4 text-[11px] text-slate-500 font-mono">
          <span>W / S o ↑ ↓: Mover Pala J1</span>
          {mode === 'pvp' && <span>I / K: Mover Pala J2</span>}
          <span>Ratón: Control Preciso</span>
          <span>P / Esc: Pausar</span>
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
          gameTitle="Pong Classic"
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
