import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, ArrowLeft, Flame, Sparkles, Clock, Target, Award } from 'lucide-react';
import { Button } from '../ui/Button';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface GameResultStat {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

export interface GameResultModalProps {
  isOpen: boolean;
  onPlayAgain: () => void;
  onExit: () => void;
  gameTitle: string;
  result: 'win' | 'loss' | 'draw' | 'gameover';
  score?: number;
  highScore?: number;
  isNewRecord?: boolean;
  xpEarned?: number;
  stats?: GameResultStat[];
  customTitle?: string;
  customMessage?: string;
}

export const GameResultModal: React.FC<GameResultModalProps> = ({
  isOpen,
  onPlayAgain,
  onExit,
  gameTitle,
  result,
  score,
  highScore = 0,
  isNewRecord = false,
  xpEarned = 0,
  stats = [],
  customTitle,
  customMessage,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    if (result === 'win' || isNewRecord) {
      soundService.playWin();
      vibrationService.record();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#a855f7', '#ec4899', '#22c55e', '#eab308'],
        });
      } catch {}
    } else if (result === 'loss' || result === 'gameover') {
      soundService.playGameOver();
      vibrationService.error();
    } else {
      soundService.playPop();
      vibrationService.medium();
    }
  }, [isOpen, result, isNewRecord]);

  if (!isOpen) return null;

  const resultConfigs = {
    win: {
      title: customTitle || '¡VICTORIA!',
      message: customMessage || '¡Excelente jugada! Has superado el desafío con maestría.',
      badgeClass: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
      icon: <Trophy className="w-10 h-10 text-emerald-400" />,
      glowColor: 'rgba(34, 197, 94, 0.25)',
    },
    loss: {
      title: customTitle || '¡DERROTA!',
      message: customMessage || 'No te rindas. Cada intento perfecciona tus reflejos y táctica.',
      badgeClass: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
      icon: <Award className="w-10 h-10 text-rose-400" />,
      glowColor: 'rgba(244, 63, 94, 0.2)',
    },
    gameover: {
      title: customTitle || '¡FIN DE PARTIDA!',
      message: customMessage || '¡Gran esfuerzo! Sigue practicando para superar tu puntuación máxima.',
      badgeClass: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
      icon: <Flame className="w-10 h-10 text-amber-400" />,
      glowColor: 'rgba(245, 158, 11, 0.2)',
    },
    draw: {
      title: customTitle || '¡TABLAS!',
      message: customMessage || 'Duelo reñido. Ambos bandos demostraron una defensa impecable.',
      badgeClass: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400',
      icon: <Target className="w-10 h-10 text-indigo-400" />,
      glowColor: 'rgba(99, 102, 241, 0.2)',
    },
  };

  const currentConfig = resultConfigs[result];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200" />

      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-6 text-center animate-in zoom-in-95 fade-in duration-200"
        style={{
          boxShadow: `0 20px 50px ${currentConfig.glowColor}`,
        }}
      >
        {/* Top Header Badge */}
        <div className="space-y-3">
          <div
            className={`w-18 h-18 rounded-2xl ${currentConfig.badgeClass} border mx-auto flex items-center justify-center shadow-lg`}
          >
            {currentConfig.icon}
          </div>

          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-slate-400">
              {gameTitle}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100 mt-1">
              {currentConfig.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xs mx-auto">
              {currentConfig.message}
            </p>
          </div>
        </div>

        {/* New Record Banner if applicable */}
        {isNewRecord && (
          <div className="py-2 px-4 rounded-xl bg-gradient-to-r from-amber-500/20 via-amber-400/30 to-amber-500/20 border border-amber-400/50 text-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 animate-bounce">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>¡NUEVO RÉCORD PERSONAL!</span>
          </div>
        )}

        {/* Main Score & XP Display */}
        <div className="grid grid-cols-2 gap-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4">
          {typeof score === 'number' && (
            <div className="text-center">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Puntuación
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-100 mt-0.5">
                {score}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Récord: <span className="text-amber-400 font-bold font-mono">{Math.max(highScore, score)}</span>
              </div>
            </div>
          )}

          <div className={`text-center ${typeof score !== 'number' ? 'col-span-2' : ''}`}>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>XP Ganado</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-400 mt-0.5">
              +{xpEarned}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Progreso de Nivel
            </div>
          </div>
        </div>

        {/* Extra Game Stats */}
        {stats.length > 0 && (
          <div className="flex flex-wrap items-center justify-around gap-2 bg-slate-950/40 rounded-xl p-3 border border-slate-800/50">
            {stats.map((st, i) => (
              <div key={i} className="text-center px-2">
                <div className="text-[10px] text-slate-400 uppercase font-medium">
                  {st.label}
                </div>
                <div className="text-sm font-bold text-slate-200 font-mono flex items-center justify-center gap-1 mt-0.5">
                  {st.icon}
                  <span>{st.value}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <Button
            variant="arcade"
            size="lg"
            className="w-full gap-2 shadow-xl shadow-indigo-600/30"
            onClick={onPlayAgain}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Jugar de nuevo</span>
          </Button>

          <Button
            variant="secondary"
            size="md"
            className="w-full gap-2 text-slate-400 hover:text-slate-200"
            onClick={onExit}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la ficha</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
