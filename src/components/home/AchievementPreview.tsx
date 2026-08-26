import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Sparkles, ArrowRight } from 'lucide-react';
import { useAchievementStore } from '../../store/achievementStore';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const AchievementPreview: React.FC = () => {
  const { achievements, getUnlockedCount, getTotalCount } = useAchievementStore();

  const unlockedAchievements = achievements
    .filter((a) => a.unlockedAt)
    .sort((a, b) => new Date(b.unlockedAt || '').getTime() - new Date(a.unlockedAt || '').getTime())
    .slice(0, 3);

  const unlockedCount = getUnlockedCount();
  const totalCount = getTotalCount();

  if (unlockedAchievements.length === 0) {
    return (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-bold font-display text-slate-100">
              Últimos Logros
            </h2>
          </div>
          <Link to="/achievements" className="text-xs font-semibold text-indigo-400 hover:underline">
            Ver los {totalCount} logros
          </Link>
        </div>

        <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-slate-900/60 border-dashed border-slate-800 text-center sm:text-left">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-200">
              Tu primer logro está esperando
            </h3>
            <p className="text-xs text-slate-400 max-w-md">
              Juega partidas, bate tus récords personales y mantén tu racha diaria para desbloquear logros y subir de nivel.
            </p>
          </div>

          <Link to="/games" className="shrink-0">
            <Button variant="outline" size="sm" className="gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Explorar juegos</span>
            </Button>
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-purple-400" />
          <h2 className="text-xl font-bold font-display text-slate-100">
            Últimos Logros ({unlockedCount}/{totalCount})
          </h2>
        </div>
        <Link to="/achievements" className="text-xs font-semibold text-indigo-400 hover:underline">
          Ver sala de trofeos
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {unlockedAchievements.map((ach) => (
          <Card
            key={ach.id}
            hoverEffect
            className="p-4 bg-slate-900 border-purple-500/20 flex items-start gap-3.5"
          >
            <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-xl shrink-0">
              <span>{ach.icon}</span>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate">
                  {ach.title}
                </h4>
                <Badge variant="purple" size="sm" className="text-[10px]">
                  +{ach.xpReward} XP
                </Badge>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {ach.description}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
};
