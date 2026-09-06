import React, { useState, useEffect } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Trophy,
  ArrowLeft,
  Flame,
  HelpCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GameItem } from '../../types';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';
import { GameIcon } from '../common/GameIcon';
import { Button } from '../ui/Button';

export interface GameShellProps {
  game: GameItem;
  score?: number;
  bestScore?: number;
  isPaused?: boolean;
  onPauseToggle?: () => void;
  onRestart: () => void;
  onShowHowToPlay?: () => void;
  children: React.ReactNode;
  headerExtras?: React.ReactNode;
  footerControls?: React.ReactNode;
  customOverlay?: React.ReactNode;
  isGameOver?: boolean;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  score,
  bestScore,
  isPaused = false,
  onPauseToggle,
  onRestart,
  onShowHowToPlay,
  children,
  headerExtras,
  footerControls,
  customOverlay,
  isGameOver = false,
}) => {
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundService.setMuted(next);
    vibrationService.tap();
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
    soundService.playClick();
    vibrationService.tap();
  };

  return (
    <div
      className={`relative w-full rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl transition-all duration-300 overflow-hidden flex flex-col ${
        isFullscreen ? 'fixed inset-0 sm:inset-2 z-50 rounded-none sm:rounded-2xl bg-slate-950 border-slate-700' : 'max-w-4xl mx-auto'
      }`}
    >
      {/* 1. Shell Arcade Header */}
      <header className="px-4 py-3 sm:px-6 sm:py-4 bg-slate-950/90 border-b border-slate-800/80 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        {/* Left: Back + Game Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => navigate('/games')}
            aria-label="Volver a juegos"
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center shrink-0`}
            style={{ color: game.accentColor.primary }}
          >
            <GameIcon name={game.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          <div>
            <h1 className="text-sm sm:text-base font-bold font-display text-slate-100 leading-tight">
              {game.name}
            </h1>
            <span className="text-[10px] sm:text-xs text-slate-400 font-medium hidden xs:inline">
              PIXELPLAY ARCADE
            </span>
          </div>
        </div>

        {/* Center: Dynamic Header Extras (Modes, Difficulty, Status) */}
        {headerExtras && <div className="hidden sm:flex items-center gap-2">{headerExtras}</div>}

        {/* Right: Score, Controls & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Real-time score indicator */}
          {typeof score === 'number' && (
            <div className="flex items-center gap-2 sm:gap-3 bg-slate-900 border border-slate-800/90 rounded-xl px-2.5 sm:px-3.5 py-1 sm:py-1.5">
              <div className="text-right">
                <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-semibold">
                  Puntos
                </div>
                <div className="text-sm sm:text-base font-extrabold font-mono text-emerald-400 leading-none">
                  {score}
                </div>
              </div>
              {typeof bestScore === 'number' && (
                <>
                  <div className="w-px h-6 bg-slate-800 hidden xs:block" />
                  <div className="text-right hidden xs:block">
                    <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1 justify-end">
                      <Trophy className="w-2.5 h-2.5 text-amber-400" />
                      <span>Récord</span>
                    </div>
                    <div className="text-sm sm:text-base font-extrabold font-mono text-amber-400 leading-none">
                      {bestScore}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1">
            {onPauseToggle && !isGameOver && (
              <button
                onClick={onPauseToggle}
                aria-label={isPaused ? 'Reanudar juego' : 'Pausar juego'}
                className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer border border-slate-700/60"
              >
                {isPaused ? <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" /> : <Pause className="w-4 h-4" />}
              </button>
            )}

            <button
              onClick={() => {
                soundService.playClick();
                vibrationService.tap();
                onRestart();
              }}
              aria-label="Reiniciar partida"
              className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer border border-slate-700/60"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={toggleMute}
              aria-label={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
              className={`p-1.5 sm:p-2 rounded-xl transition-colors cursor-pointer border ${
                isMuted
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700/60'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer border border-slate-700/60"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Play Stage Container */}
      <div className="relative flex-1 bg-slate-950 flex flex-col items-center justify-center p-3 sm:p-6 min-h-[360px] sm:min-h-[440px] overflow-hidden">
        {/* Subtle background grid pattern */}
        <div
          className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none"
        />

        {/* Ambient glow of the game color */}
        <div
          className="absolute -top-20 -left-20 w-80 h-80 rounded-full blur-3xl opacity-10 pointer-events-none"
          style={{ backgroundColor: game.accentColor.primary }}
        />

        {/* Game Active Canvas / Component Area */}
        <div className="relative z-10 w-full flex flex-col items-center justify-center">
          {children}
        </div>

        {/* Pause Overlay State */}
        {isPaused && (
          <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4 animate-in fade-in duration-200">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center shadow-xl animate-pulse">
              <Pause className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-2xl font-bold font-display text-slate-100">
                JUEGO EN PAUSA
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Tómate un respiro. Tu progreso está congelado.
              </p>
            </div>
            <Button
              variant="arcade"
              size="lg"
              onClick={onPauseToggle}
              className="gap-2 shadow-xl shadow-indigo-600/30 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Continuar partida</span>
            </Button>
          </div>
        )}

        {/* Custom Overlays (e.g. countdowns) */}
        {customOverlay}
      </div>

      {/* 3. Shell Footer Controls (D-Pad, Touch controls, secondary shortcuts) */}
      {footerControls && (
        <footer className="px-4 py-3 sm:px-6 sm:py-4 bg-slate-950/95 border-t border-slate-800/80 shrink-0">
          {footerControls}
        </footer>
      )}
    </div>
  );
};
