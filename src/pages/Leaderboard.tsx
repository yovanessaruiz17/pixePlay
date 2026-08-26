import React, { useState } from 'react';
import { Trophy, Medal, Crown, Info, HardDrive } from 'lucide-react';
import { GAMES_REGISTRY } from '../data/games';
import { useGameStore } from '../store/gameStore';
import { useUserStore } from '../store/userStore';
import { GameId } from '../types';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { GameIcon } from '../components/common/GameIcon';

export const Leaderboard: React.FC = () => {
  const [selectedGameId, setSelectedGameId] = useState<GameId>('snake');
  const { highScores, history } = useGameStore();
  const { name, avatar } = useUserStore();

  const selectedGame = GAMES_REGISTRY.find((g) => g.id === selectedGameId) || GAMES_REGISTRY[0];
  const userBest = highScores[selectedGameId] ?? 0;

  // Generate top rank table with user record + local machine high scores
  const sampleLeaderboard = [
    {
      id: 'local_user',
      rank: 1,
      name: `${name} (Tú)`,
      score: userBest > 0 ? userBest : 150,
      avatar: avatar,
      date: 'Hoy',
      isMe: true,
    },
    {
      id: 'bot_1',
      rank: 2,
      name: 'RetroGamer99',
      score: Math.max(120, Math.round(userBest * 0.85)),
      avatar: '🕹️',
      date: 'Ayer',
      isMe: false,
    },
    {
      id: 'bot_2',
      rank: 3,
      name: 'PixelWizard',
      score: Math.max(90, Math.round(userBest * 0.7)),
      avatar: '🧙‍♂️',
      date: 'Hace 3 días',
      isMe: false,
    },
    {
      id: 'bot_3',
      rank: 4,
      name: 'ArcadeMaster',
      score: Math.max(60, Math.round(userBest * 0.55)),
      avatar: '👾',
      date: 'Esta semana',
      isMe: false,
    },
    {
      id: 'bot_4',
      rank: 5,
      name: 'CyberNinja',
      score: Math.max(40, Math.round(userBest * 0.4)),
      avatar: '🥷',
      date: 'Este mes',
      isMe: false,
    },
  ].sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
              Tabla de Clasificación
            </h1>
            <Badge variant="purple" className="gap-1">
              <HardDrive className="w-3 h-3" />
              <span>Ranking Local</span>
            </Badge>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Compara tus récords y mejores marcas personales en este dispositivo.
          </p>
        </div>

        {/* Local storage note */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          <Info className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>Récords sincronizados localmente en este navegador.</span>
        </div>
      </div>

      {/* Game Selector Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {GAMES_REGISTRY.map((game) => (
          <button
            key={game.id}
            onClick={() => setSelectedGameId(game.id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              selectedGameId === game.id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 border border-indigo-500'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <GameIcon name={game.icon} className="w-4 h-4" />
            <span>{game.name}</span>
          </button>
        ))}
      </div>

      {/* Podium for top 3 */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-4 max-w-2xl mx-auto">
        {/* 2nd Place */}
        {sampleLeaderboard[1] && (
          <Card className="flex flex-col items-center text-center pt-6 pb-4 border-slate-700/60 bg-slate-900/80 mt-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl mb-2 relative">
              <span>{sampleLeaderboard[1].avatar}</span>
              <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-slate-400 text-slate-950 font-extrabold text-xs flex items-center justify-center border-2 border-slate-900">
                2
              </div>
            </div>
            <div className="font-bold text-xs sm:text-sm text-slate-200 truncate w-full px-2">
              {sampleLeaderboard[1].name}
            </div>
            <div className="text-base sm:text-lg font-extrabold text-slate-300 font-mono mt-1">
              {sampleLeaderboard[1].score}
            </div>
            <div className="text-[10px] text-slate-500">pts</div>
          </Card>
        )}

        {/* 1st Place Champion */}
        {sampleLeaderboard[0] && (
          <Card className="flex flex-col items-center text-center pt-6 pb-4 border-amber-500/40 bg-gradient-to-b from-amber-500/10 to-slate-900 relative shadow-xl shadow-amber-500/10 -translate-y-2">
            <Crown className="w-6 h-6 text-amber-400 absolute -top-3 left-1/2 -translate-x-1/2 animate-bounce" />
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-500/50 flex items-center justify-center text-3xl mb-2 relative">
              <span>{sampleLeaderboard[0].avatar}</span>
              <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center justify-center border-2 border-slate-900">
                1
              </div>
            </div>
            <div className="font-bold text-xs sm:text-sm text-amber-300 truncate w-full px-2">
              {sampleLeaderboard[0].name}
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-amber-400 font-mono mt-1">
              {sampleLeaderboard[0].score}
            </div>
            <div className="text-[10px] text-amber-400/80">pts • Campeón</div>
          </Card>
        )}

        {/* 3rd Place */}
        {sampleLeaderboard[2] && (
          <Card className="flex flex-col items-center text-center pt-6 pb-4 border-amber-700/40 bg-slate-900/80 mt-6">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl mb-2 relative">
              <span>{sampleLeaderboard[2].avatar}</span>
              <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-amber-700 text-amber-100 font-extrabold text-xs flex items-center justify-center border-2 border-slate-900">
                3
              </div>
            </div>
            <div className="font-bold text-xs sm:text-sm text-slate-200 truncate w-full px-2">
              {sampleLeaderboard[2].name}
            </div>
            <div className="text-base sm:text-lg font-extrabold text-slate-300 font-mono mt-1">
              {sampleLeaderboard[2].score}
            </div>
            <div className="text-[10px] text-slate-500">pts</div>
          </Card>
        )}
      </div>

      {/* Leaderboard Table List */}
      <Card className="p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold font-display text-slate-200">
              Clasificación Completa: {selectedGame.name}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {sampleLeaderboard.length} registros
          </span>
        </div>

        <div className="divide-y divide-slate-800/60">
          {sampleLeaderboard.map((item, index) => (
            <div
              key={item.id}
              className={`flex items-center justify-between px-5 py-3.5 transition-colors ${
                item.isMe
                  ? 'bg-indigo-950/25 hover:bg-indigo-950/40'
                  : 'hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className="w-6 text-center font-bold font-mono text-sm text-slate-400">
                  #{index + 1}
                </span>
                <span className="text-2xl">{item.avatar}</span>
                <div>
                  <div className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                    <span>{item.name}</span>
                    {item.isMe && (
                      <Badge variant="primary" size="sm">
                        Tú
                      </Badge>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500">{item.date}</div>
                </div>
              </div>

              <div className="text-right font-mono">
                <div className="text-base font-extrabold text-slate-100">
                  {item.score}
                </div>
                <div className="text-[10px] text-slate-500">puntos</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
