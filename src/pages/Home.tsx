import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Trophy,
  Gamepad2,
  Sparkles,
  ArrowRight,
  Star,
} from 'lucide-react';
import { GAMES_REGISTRY, getRecommendedGame } from '../data/games';
import { useUserStore } from '../store/userStore';
import { useGameStore } from '../store/gameStore';
import { useAchievementStore } from '../store/achievementStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { HeroSection } from '../components/home/HeroSection';
import { FeaturedGameCard } from '../components/home/FeaturedGameCard';
import { ContinuePlaying } from '../components/home/ContinuePlaying';
import { DailyChallengeCard } from '../components/home/DailyChallengeCard';
import { AchievementPreview } from '../components/home/AchievementPreview';
import { GameCard } from '../components/games/GameCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const Home: React.FC = () => {
  useDocumentTitle('Classic Games. Modern Experience.');

  const { level, streak, totalGamesPlayed } = useUserStore();
  const { getHighestOverallScore, getGamePlayCount } = useGameStore();
  const { getUnlockedCount, getTotalCount } = useAchievementStore();

  const featuredGame = useMemo(() => getRecommendedGame(), []);

  // Popular games sorted by actual play count (fallback to release order if all 0)
  const popularGames = useMemo(() => {
    return [...GAMES_REGISTRY]
      .sort((a, b) => getGamePlayCount(b.id) - getGamePlayCount(a.id) || a.releaseOrder - b.releaseOrder)
      .slice(0, 4);
  }, [getGamePlayCount]);

  const highestScore = getHighestOverallScore();

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* 1. Hero Section */}
      <HeroSection featuredGame={featuredGame} />

      {/* 2. Quick User Stats Strip */}
      <section aria-label="Estadísticas rápidas del jugador">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <Card className="p-4 flex items-center gap-3 bg-slate-900/80 border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Flame className={`w-5 h-5 ${streak > 0 ? 'fill-amber-500 text-amber-500' : 'text-slate-500'}`} />
            </div>
            <div>
              <div className="text-xs text-slate-400">Racha</div>
              <div className="text-base sm:text-lg font-bold text-slate-100 font-mono">
                {streak} {streak === 1 ? 'día' : 'días'}
              </div>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-3 bg-slate-900/80 border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Partidas</div>
              <div className="text-base sm:text-lg font-bold text-slate-100 font-mono">
                {totalGamesPlayed}
              </div>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-3 bg-slate-900/80 border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Logros</div>
              <div className="text-base sm:text-lg font-bold text-slate-100 font-mono">
                {getUnlockedCount()}/{getTotalCount()}
              </div>
            </div>
          </Card>

          <Card className="p-4 flex items-center gap-3 bg-slate-900/80 border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Star className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Mejor Récord</div>
              <div className="text-base sm:text-lg font-bold text-slate-100 font-mono">
                {highestScore} pts
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* 3. Featured Recommendation */}
      <FeaturedGameCard game={featuredGame} />

      {/* 4. Continue Playing Strip */}
      <ContinuePlaying />

      {/* 5. Daily Challenge & Highlights Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <DailyChallengeCard />
        </div>

        <div className="lg:col-span-2">
          {/* Quick Browse Categories Card */}
          <Card className="p-6 bg-slate-900 border-slate-800 h-full flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold font-display text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Explorar por Categoría</span>
                </h3>
                <Link to="/games" className="text-xs font-semibold text-indigo-400 hover:underline">
                  Ver catálogo
                </Link>
              </div>
              <p className="text-xs text-slate-400">
                Filtra al instante entre 10 títulos arcade, rompecabezas numéricos y duelos tácticos.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              {[
                { cat: 'arcade', label: 'Arcade', count: GAMES_REGISTRY.filter((g) => g.category === 'arcade').length, color: 'hover:border-emerald-500/50' },
                { cat: 'puzzle', label: 'Puzles', count: GAMES_REGISTRY.filter((g) => g.category === 'puzzle').length, color: 'hover:border-blue-500/50' },
                { cat: 'action', label: 'Acción', count: GAMES_REGISTRY.filter((g) => g.category === 'action').length, color: 'hover:border-rose-500/50' },
                { cat: 'classics', label: 'Clásicos', count: GAMES_REGISTRY.filter((g) => g.category === 'classics' || g.category === 'strategy').length, color: 'hover:border-cyan-500/50' },
              ].map((c) => (
                <Link
                  key={c.cat}
                  to={`/games?category=${c.cat}`}
                  className={`p-3 rounded-xl bg-slate-950/60 border border-slate-800 transition-all ${c.color} text-center space-y-1 block`}
                >
                  <div className="font-bold text-xs text-slate-200">{c.label}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{c.count} títulos</div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* 6. Popular Games Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-6 rounded-full bg-emerald-500" />
            <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">
              Más Jugados
            </h2>
          </div>
          <Link
            to="/games"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:underline"
          >
            <span>Ver todos los 10 juegos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </section>

      {/* 7. Achievement Preview */}
      <AchievementPreview />
    </div>
  );
};
