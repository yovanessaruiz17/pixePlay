import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trophy, ArrowRight, Play, Gamepad2 } from 'lucide-react';
import { GameItem } from '../../types';
import { useGameStore } from '../../store/gameStore';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { DifficultyBadge } from './DifficultyBadge';
import { GameIcon } from '../common/GameIcon';

interface GameCardProps {
  game: GameItem;
  className?: string;
}

export const GameCard: React.FC<GameCardProps> = ({ game, className = '' }) => {
  const { favorites, toggleFavorite, getBestScore, getGamePlayCount } = useGameStore();

  const isFav = favorites.includes(game.id);
  const bestScore = getBestScore(game.id);
  const playCount = getGamePlayCount(game.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(game.id);
  };

  return (
    <Card
      hoverEffect
      className={`group relative flex flex-col justify-between overflow-hidden p-5 transition-all duration-200 border-slate-800/80 hover:border-slate-700 bg-slate-900/90 ${className}`}
    >
      {/* Subtle top-right accent glow on hover */}
      <div
        className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-0 group-hover:opacity-15 transition-opacity duration-300 pointer-events-none"
        style={{ backgroundColor: game.accentColor.primary }}
      />

      <div className="space-y-3.5 relative z-10">
        {/* Card Header: Icon + Category + Favorite */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-13 h-13 rounded-2xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-md shrink-0`}
            style={{ color: game.accentColor.primary }}
          >
            <GameIcon name={game.icon} className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize text-[11px] font-medium">
              {game.category}
            </Badge>

            {/* Favorite Action Button */}
            <button
              onClick={handleFavoriteClick}
              aria-label={isFav ? `Quitar ${game.name} de favoritos` : `Añadir ${game.name} a favoritos`}
              aria-pressed={isFav}
              className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                isFav
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400 scale-105'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-transform active:scale-125 ${
                  isFav ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Title, Difficulty & Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold font-display text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
              {game.name}
            </h3>
            <DifficultyBadge difficulty={game.difficulty} size="sm" />
          </div>

          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed min-h-[32px]">
            {game.shortDescription || game.tagline}
          </p>
        </div>
      </div>

      {/* Card Footer: Highscore & CTA */}
      <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-1 font-mono" title="Tu mejor récord">
            <Trophy className={`w-3.5 h-3.5 ${bestScore > 0 ? 'text-amber-400' : 'text-slate-600'}`} />
            <span className={bestScore > 0 ? 'font-bold text-slate-200' : 'text-slate-500'}>
              {bestScore}
            </span>
          </div>

          {playCount > 0 && (
            <div className="flex items-center gap-1 font-mono text-[11px] text-slate-500" title="Partidas jugadas">
              <Gamepad2 className="w-3 h-3 text-slate-500" />
              <span>{playCount}p</span>
            </div>
          )}
        </div>

        <Link
          to={`/games/${game.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 group-hover:bg-indigo-600 border border-slate-700/80 group-hover:border-indigo-500 text-xs font-bold text-slate-200 group-hover:text-white transition-all shadow-sm group-hover:shadow-md group-hover:shadow-indigo-600/20"
        >
          <span>Detalles</span>
          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </Card>
  );
};
