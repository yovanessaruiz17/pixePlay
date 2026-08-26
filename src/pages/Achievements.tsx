import React, { useState } from 'react';
import { Trophy, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useAchievementStore } from '../store/achievementStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { GameIcon } from '../components/common/GameIcon';

export const Achievements: React.FC = () => {
  const { achievements, getUnlockedCount, getTotalCount, unlockAchievement } = useAchievementStore();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlockedCount = getUnlockedCount();
  const totalCount = getTotalCount();

  const filtered = achievements.filter((a) => {
    if (filter === 'unlocked') return Boolean(a.unlockedAt);
    if (filter === 'locked') return !a.unlockedAt;
    return true;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header & Overall Progress Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-lg shrink-0">
              <Trophy className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
                  Sala de Logros
                </h1>
                <Badge variant="warning">
                  {unlockedCount} / {totalCount}
                </Badge>
              </div>
              <p className="text-sm text-slate-300 mt-1">
                Desbloquea desafíos en tus partidas para conseguir XP y subir de nivel.
              </p>
            </div>
          </div>

          <div className="w-full sm:w-72 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
            <ProgressBar
              value={unlockedCount}
              max={totalCount}
              label="Progreso Total de Logros"
              variant="warning"
              showPercentage
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Todos ({totalCount})
          </button>
          <button
            onClick={() => setFilter('unlocked')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'unlocked'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Desbloqueados ({unlockedCount})
          </button>
          <button
            onClick={() => setFilter('locked')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'locked'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Bloqueados ({totalCount - unlockedCount})
          </button>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const isUnlocked = Boolean(item.unlockedAt);

          return (
            <Card
              key={item.id}
              className={`flex items-start gap-4 transition-all ${
                isUnlocked
                  ? 'bg-slate-900/90 border-emerald-500/30'
                  : 'bg-slate-900/40 border-slate-800/80 opacity-80'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                  isUnlocked
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                    : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                <GameIcon name={item.icon} className="w-6 h-6" />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`font-bold font-display text-sm truncate ${
                      isUnlocked ? 'text-slate-100' : 'text-slate-300'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-amber-400 font-mono">
                      +{item.xpReward} XP
                    </span>
                    {isUnlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-400">{item.description}</p>

                {isUnlocked && item.unlockedAt && (
                  <div className="text-[10px] text-emerald-400/80 pt-1 font-mono">
                    Desbloqueado el {new Date(item.unlockedAt).toLocaleDateString()}
                  </div>
                )}

                {/* Progress bar if multi-step */}
                {!isUnlocked && item.maxProgress > 1 && (
                  <div className="pt-1">
                    <ProgressBar
                      value={item.progress}
                      max={item.maxProgress}
                      size="sm"
                      variant="primary"
                    />
                  </div>
                )}

                {/* Debug test trigger */}
                {!isUnlocked && (
                  <div className="pt-2">
                    <button
                      onClick={() => unlockAchievement(item.id)}
                      className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Probar Desbloqueo</span>
                    </button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
