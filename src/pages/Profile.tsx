import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Flame,
  Trophy,
  Gamepad2,
  Sparkles,
  Heart,
  History,
  Edit2,
  Check,
  Play,
} from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { useGameStore } from '../store/gameStore';
import { useAchievementStore } from '../store/achievementStore';
import { GAMES_REGISTRY } from '../data/games';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { GameIcon } from '../components/common/GameIcon';

const AVATAR_OPTIONS = ['👾', '🕹️', '🚀', '👑', '🦊', '🤖', '⚡', '🏆', '💎', '🎮'];

export const Profile: React.FC = () => {
  const {
    name,
    avatar,
    level,
    xp,
    currentLevelXp,
    nextLevelXp,
    streak,
    totalGamesPlayed,
    totalWins,
    updateProfile,
  } = useUserStore();

  const { favorites, history, getBestScore } = useGameStore();
  const { getUnlockedCount, getTotalCount } = useAchievementStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editAvatar, setEditAvatar] = useState(avatar);

  const handleSaveProfile = () => {
    updateProfile({
      name: editName.trim() || 'Jugador Pixel',
      avatar: editAvatar,
    });
    setIsEditing(false);
  };

  const favoriteGames = GAMES_REGISTRY.filter((g) => favorites.includes(g.id));

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Profile Header Card */}
      <Card className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border-slate-800 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl bg-indigo-600/20 border-2 border-indigo-500/40 flex items-center justify-center text-4xl shadow-xl">
                <span>{avatar}</span>
              </div>
            </div>

            {/* Name & Level details */}
            <div className="space-y-1">
              {!isEditing ? (
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl font-extrabold font-display text-slate-100">
                    {name}
                  </h1>
                  <button
                    onClick={() => {
                      setEditName(name);
                      setEditAvatar(avatar);
                      setIsEditing(true);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800/80 transition-colors"
                    title="Editar perfil"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={20}
                    className="bg-slate-950 border border-indigo-500 rounded-lg px-2.5 py-1 text-sm font-bold text-slate-100 focus:outline-none"
                    placeholder="Tu nombre"
                  />
                  <Button size="sm" variant="primary" onClick={handleSaveProfile} className="p-1.5 h-8">
                    <Check className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {/* Avatar Selector when editing */}
              {isEditing && (
                <div className="flex items-center gap-1.5 pt-2 flex-wrap">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av}
                      onClick={() => setEditAvatar(av)}
                      className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border transition-all ${
                        editAvatar === av
                          ? 'bg-indigo-600 border-indigo-400 scale-110'
                          : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Badge variant="primary" size="md">
                  Nivel {level}
                </Badge>
                <span className="text-xs text-slate-400 font-mono">
                  {xp} XP acumulados
                </span>
              </div>
            </div>
          </div>

          {/* Quick Streak & Win Rate */}
          <div className="flex items-center gap-4 bg-slate-950/80 border border-slate-800 rounded-2xl px-5 py-3 shrink-0">
            <div>
              <div className="text-[11px] text-slate-400">Racha de Juego</div>
              <div className="text-xl font-extrabold text-amber-400 font-mono flex items-center gap-1.5">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
                <span>{streak}d</span>
              </div>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <div className="text-[11px] text-slate-400">Partidas</div>
              <div className="text-xl font-extrabold text-slate-100 font-mono">
                {totalGamesPlayed}
              </div>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <ProgressBar
            value={currentLevelXp}
            max={nextLevelXp}
            label={`Nivel ${level} → Nivel ${level + 1}`}
            sublabel={`${currentLevelXp} / ${nextLevelXp} XP para subir`}
            variant="purple"
            size="md"
            showPercentage
          />
        </div>
      </Card>

      {/* Stats 4-Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Racha Actual</div>
            <div className="text-lg font-extrabold text-slate-100 font-mono">{streak} días</div>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Logros</div>
            <div className="text-lg font-extrabold text-slate-100 font-mono">
              {getUnlockedCount()}/{getTotalCount()}
            </div>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Victorias</div>
            <div className="text-lg font-extrabold text-slate-100 font-mono">{totalWins}</div>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">XP Total</div>
            <div className="text-lg font-extrabold text-slate-100 font-mono">{xp}</div>
          </div>
        </Card>
      </div>

      {/* Favorite Games Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-400 fill-rose-500/20" />
            <h2 className="text-xl font-bold font-display text-slate-100">
              Juegos Favoritos ({favoriteGames.length})
            </h2>
          </div>
          <Link to="/games" className="text-xs font-semibold text-indigo-400 hover:underline">
            Explorar más
          </Link>
        </div>

        {favoriteGames.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteGames.map((game) => (
              <Card key={game.id} hoverEffect className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center text-slate-100 shrink-0`}
                    style={{ color: game.accentColor.primary }}
                  >
                    <GameIcon name={game.icon} className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-100">{game.name}</h3>
                    <div className="text-xs text-slate-400 font-mono">
                      Récord: {getBestScore(game.id)}
                    </div>
                  </div>
                </div>

                <Link to={`/games/${game.id}`}>
                  <Button size="sm" variant="primary" className="p-2">
                    <Play className="w-3.5 h-3.5 fill-white" />
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-8 space-y-2 border-dashed">
            <p className="text-xs text-slate-400">Aún no has añadido ningún juego a favoritos.</p>
            <Link to="/games">
              <Button size="sm" variant="outline">
                Descubrir Juegos
              </Button>
            </Link>
          </Card>
        )}
      </section>

      {/* Recent History Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-400" />
          <h2 className="text-xl font-bold font-display text-slate-100">
            Historial de Partidas
          </h2>
        </div>

        {history.length > 0 ? (
          <Card className="p-0 overflow-hidden">
            <div className="divide-y divide-slate-800">
              {history.slice(0, 10).map((item) => {
                const gameInfo = GAMES_REGISTRY.find((g) => g.id === item.gameId);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                        <GameIcon name={gameInfo?.icon || 'Gamepad2'} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-slate-100">
                          {gameInfo?.name || item.gameId}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {new Date(item.date).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-sm font-bold text-slate-200">
                        {item.score} pts
                      </div>
                      {item.result && (
                        <Badge
                          variant={item.result === 'win' ? 'success' : 'default'}
                          size="sm"
                          className="capitalize"
                        >
                          {item.result}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ) : (
          <Card className="text-center py-8 space-y-2 border-dashed">
            <p className="text-xs text-slate-400">
              Todavía no has jugado ninguna partida en este dispositivo.
            </p>
            <Link to="/games">
              <Button size="sm" variant="primary">
                Jugar tu primera partida
              </Button>
            </Link>
          </Card>
        )}
      </section>
    </div>
  );
};
