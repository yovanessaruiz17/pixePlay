import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Play, Heart, Gamepad2, Sparkles } from 'lucide-react';
import { GameItem } from '../../types';
import { useGameStore } from '../../store/gameStore';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { DifficultyBadge } from '../games/DifficultyBadge';
import { GameIcon } from '../common/GameIcon';

interface FeaturedGameCardProps {
  game: GameItem;
}

export const FeaturedGameCard: React.FC<FeaturedGameCardProps> = ({ game }) => {
  const { favorites, toggleFavorite, getBestScore, getGamePlayCount } = useGameStore();

  const isFav = favorites.includes(game.id);
  const bestScore = getBestScore(game.id);
  const playCount = getGamePlayCount(game.id);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-6 rounded-full bg-indigo-500" />
          <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">
            Juego Recomendado
          </h2>
        </div>
        <Badge variant="primary" className="gap-1">
          <Sparkles className="w-3 h-3" />
          <span>Selección de la Sesión</span>
        </Badge>
      </div>

      <Card className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/20 border-slate-800 p-6 sm:p-8">
        {/* Glow ambient */}
        <div
          className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{ backgroundColor: game.accentColor.primary }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center shadow-xl shrink-0`}
              style={{ color: game.accentColor.primary }}
            >
              <GameIcon name={game.icon} className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-100">
                  {game.name}
                </h3>
                <Badge variant="primary" className="capitalize">
                  {game.category}
                </Badge>
                <DifficultyBadge difficulty={game.difficulty} />
              </div>

              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                {game.description}
              </p>

              {/* Stats pill */}
              <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Récord: <strong className="text-slate-200">{bestScore}</strong> pts</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-slate-700" />
                <div className="flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Partidas: <strong className="text-slate-200">{playCount}</strong></span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Favorite button */}
            <button
              onClick={() => toggleFavorite(game.id)}
              aria-label={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              aria-pressed={isFav}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                isFav
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            {/* Play Button */}
            <Link to={`/games/${game.id}`} className="w-full md:w-auto">
              <Button
                variant="primary"
                size="md"
                className="w-full md:w-auto gap-2 justify-center shadow-lg shadow-indigo-600/20"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Jugar ahora</span>
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </section>
  );
};
