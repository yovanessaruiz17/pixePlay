import React from 'react';
import { Link } from 'react-router-dom';
import { History, Play, ArrowRight, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { getGameById } from '../../data/games';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { GameIcon } from '../common/GameIcon';

export const ContinuePlaying: React.FC = () => {
  const { history } = useGameStore();

  // Deduplicate recent games by gameId to get the latest 3 distinct games
  const recentGames = React.useMemo(() => {
    const seen = new Set<string>();
    const result = [];
    for (const item of history) {
      if (!seen.has(item.gameId)) {
        seen.add(item.gameId);
        const game = getGameById(item.gameId);
        if (game) {
          result.push({
            game,
            lastScore: item.score,
            date: item.date,
          });
        }
      }
      if (result.length >= 3) break;
    }
    return result;
  }, [history]);

  if (recentGames.length === 0) {
    return (
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-400" />
          <h2 className="text-xl font-bold font-display text-slate-100">
            Continuar Jugando
          </h2>
        </div>

        <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-slate-900/60 border-dashed border-slate-800 text-center sm:text-left">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-200">
              Empieza tu primera partida
            </h3>
            <p className="text-xs text-slate-400 max-w-md">
              Tus partidas recientes y mejores puntuaciones aparecerán aquí automáticamente para que puedas retomar el juego con un solo toque.
            </p>
          </div>

          <Link to="/games" className="shrink-0">
            <Button variant="primary" size="sm" className="gap-2">
              <Sparkles className="w-4 h-4" />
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
          <History className="w-5 h-5 text-indigo-400" />
          <h2 className="text-xl font-bold font-display text-slate-100">
            Continuar Jugando
          </h2>
        </div>
        <Link to="/profile" className="text-xs font-semibold text-indigo-400 hover:underline">
          Ver historial completo
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {recentGames.map(({ game, lastScore, date }) => (
          <Card
            key={game.id}
            hoverEffect
            className="flex items-center justify-between p-4 bg-slate-900 border-slate-800"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-12 h-12 rounded-xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center shrink-0`}
                style={{ color: game.accentColor.primary }}
              >
                <GameIcon name={game.icon} className="w-6 h-6" />
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-sm text-slate-100 truncate">
                  {game.name}
                </h3>
                <div className="text-xs text-slate-400 font-mono">
                  Último: <span className="font-bold text-slate-200">{lastScore}</span> pts
                </div>
                <div className="text-[10px] text-slate-500">
                  {new Date(date).toLocaleDateString()}
                </div>
              </div>
            </div>

            <Link to={`/games/${game.id}`} className="shrink-0 pl-2">
              <Button size="sm" variant="primary" className="p-2 h-9 w-9">
                <Play className="w-4 h-4 fill-white" />
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </section>
  );
};
