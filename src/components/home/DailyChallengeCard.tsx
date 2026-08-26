import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { DailyChallenge } from '../../types';

interface DailyChallengeCardProps {
  challenge?: DailyChallenge;
}

export const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({
  challenge = {
    id: 'daily_challenge_today',
    date: new Date().toISOString().split('T')[0],
    gameId: 'snake',
    title: 'Cazador de Manzanas',
    description: 'Consigue una puntuación de 100 puntos o más en una sola partida de Snake.',
    targetMetric: 'score',
    targetValue: 100,
    currentProgress: 0,
    xpReward: 50,
    completed: false,
  },
}) => {
  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 border-slate-800 p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-slate-100 font-display">
                Desafío del Día
              </h3>
              <Badge variant="warning" size="sm">
                +{challenge.xpReward} XP
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              {challenge.title}
            </p>
          </div>
        </div>

        {challenge.completed ? (
          <span className="flex items-center gap-1 text-xs text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Completado</span>
          </span>
        ) : (
          <span className="text-[11px] font-mono text-slate-500">
            Hoy
          </span>
        )}
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        {challenge.description}
      </p>

      <div className="space-y-1.5">
        <ProgressBar
          value={challenge.currentProgress}
          max={challenge.targetValue}
          variant="amber"
          size="sm"
          showPercentage
        />
      </div>

      <div className="pt-1 flex items-center justify-between">
        <span className="text-[11px] text-slate-400">
          Objetivo: {challenge.targetValue} puntos
        </span>
        <Link
          to={`/games/${challenge.gameId}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
        >
          <span>Ver desafío</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
};
