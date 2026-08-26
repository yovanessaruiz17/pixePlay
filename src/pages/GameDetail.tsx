import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Trophy,
  Play,
  CheckCircle2,
  Sparkles,
  Gamepad2,
  HelpCircle,
  Layers,
  ChevronRight,
  Clock,
  Flame,
} from 'lucide-react';
import { getGameById } from '../data/games';
import { useGameStore } from '../store/gameStore';
import { useUserStore } from '../store/userStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { DifficultyBadge } from '../components/games/DifficultyBadge';
import { ControlVisualizer } from '../components/games/ControlVisualizer';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { GameIcon } from '../components/common/GameIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { SnakeGame } from '../games/snake/SnakeGame';
import { TicTacToeGame } from '../games/tic-tac-toe/TicTacToeGame';
import { RockPaperScissorsGame } from '../games/rock-paper-scissors/RockPaperScissorsGame';
import { MemoryGame } from '../games/memory/MemoryGame';
import { MinesweeperGame } from '../games/minesweeper/MinesweeperGame';
import { Game2048 } from '../games/2048/Game2048';
import { TetrisGame } from '../games/tetris/TetrisGame';
import { PongGame } from '../games/pong/PongGame';
import { BreakoutGame } from '../games/breakout/BreakoutGame';
import { SpaceInvadersGame } from '../games/space-invaders/SpaceInvadersGame';

export const GameDetail: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const game = getGameById(gameId || '');

  useDocumentTitle(game ? game.name : 'Juego no encontrado');

  const { favorites, toggleFavorite, getBestScore, getGamePlayCount } = useGameStore();
  const { addXp, recordGamePlayed } = useUserStore();

  if (!game) {
    return (
      <div className="py-12">
        <EmptyState
          icon={Gamepad2}
          title="Juego no encontrado"
          description="El clásico que estás buscando no existe o ha sido movido en el catálogo."
          actionLabel="Volver al catálogo de juegos"
          actionIcon={<ArrowLeft className="w-4 h-4" />}
          onAction={() => navigate('/games')}
        />
      </div>
    );
  }

  const isFav = favorites.includes(game.id);
  const bestScore = getBestScore(game.id);
  const playCount = getGamePlayCount(game.id);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* 1. Breadcrumbs & Top Navigation Bar */}
      <div className="flex items-center justify-between gap-4">
        {/* Breadcrumb path */}
        <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs text-slate-400">
          <Link to="/" className="hover:text-slate-200 transition-colors">
            Inicio
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <Link to="/games" className="hover:text-slate-200 transition-colors">
            Juegos
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-slate-200 font-semibold truncate max-w-[120px] sm:max-w-none">
            {game.name}
          </span>
        </nav>

        {/* Favorite Button */}
        <button
          onClick={() => toggleFavorite(game.id)}
          aria-label={isFav ? `Quitar ${game.name} de favoritos` : `Añadir ${game.name} a favoritos`}
          aria-pressed={isFav}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
            isFav
              ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 scale-105'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
          <span className="hidden sm:inline">{isFav ? 'En Favoritos' : 'Añadir a Favoritos'}</span>
        </button>
      </div>

      {/* 2. Hero Game Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/20 border border-slate-800 p-6 sm:p-8 shadow-xl">
        {/* Ambient accent glow */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{ backgroundColor: game.accentColor.primary }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <div
              className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center shadow-xl shrink-0`}
              style={{ color: game.accentColor.primary }}
            >
              <GameIcon name={game.icon} className="w-9 h-9 sm:w-10 sm:h-10" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
                  {game.name}
                </h1>
                <Badge variant="primary" className="capitalize text-xs">
                  {game.category}
                </Badge>
                <DifficultyBadge difficulty={game.difficulty} />
              </div>

              <p className="text-sm sm:text-base font-semibold text-indigo-300">
                "{game.tagline}"
              </p>

              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                {game.description}
              </p>
            </div>
          </div>

          {/* Quick Stats Widget */}
          <div className="flex items-center gap-4 bg-slate-950/80 border border-slate-800 rounded-2xl px-5 py-3 shrink-0 w-full md:w-auto justify-around md:justify-start">
            <div>
              <div className="text-[11px] text-slate-400">Récord Personal</div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-100 font-mono flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>{bestScore}</span>
              </div>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <div className="text-[11px] text-slate-400">Partidas</div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-100 font-mono flex items-center gap-1.5">
                <Gamepad2 className="w-4 h-4 text-indigo-400" />
                <span>{playCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Game Stage & Engine */}
      {game.isAvailable ? (
        <section aria-label={`Área de juego de ${game.name}`} className="w-full">
          {game.id === 'snake' && <SnakeGame game={game} />}
          {game.id === 'tictactoe' && <TicTacToeGame game={game} />}
          {game.id === 'rock-paper-scissors' && <RockPaperScissorsGame game={game} />}
          {game.id === 'memory' && <MemoryGame game={game} />}
          {game.id === 'minesweeper' && <MinesweeperGame game={game} />}
          {game.id === '2048' && <Game2048 game={game} />}
          {game.id === 'tetris' && <TetrisGame game={game} />}
          {game.id === 'pong' && <PongGame game={game} />}
          {game.id === 'breakout' && <BreakoutGame game={game} />}
          {game.id === 'space-invaders' && <SpaceInvadersGame game={game} />}
        </section>
      ) : (
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800/90 p-8 sm:p-12 text-center space-y-6 shadow-2xl relative overflow-hidden">
          {/* CRT Scanline effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent pointer-events-none" />

          <div className="max-w-md mx-auto space-y-3 relative z-10">
            <div
              className={`w-16 h-16 rounded-2xl ${game.accentColor.bgLight} border ${game.accentColor.border} flex items-center justify-center mx-auto shadow-lg`}
              style={{ color: game.accentColor.primary }}
            >
              <Play className="w-8 h-8 fill-current translate-x-0.5" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Próximamente en Fase 4</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-100">
              {game.name}
            </h2>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Este clásico está preparando su motor en la siguiente fase de desarrollo de PIXELPLAY.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 relative z-10 pt-2">
            <Button
              variant="arcade"
              size="lg"
              className="gap-2 shadow-xl shadow-indigo-600/25"
              onClick={() => {
                addXp(15, `Simulación de partida: ${game.name}`);
                recordGamePlayed(true);
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Simular Partida (+15 XP)</span>
            </Button>

            <Link to="/games">
              <Button variant="secondary" size="lg" className="gap-2">
                <Gamepad2 className="w-4 h-4" />
                <span>Ver otros juegos</span>
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 4. Controls Visualizer (Keyboard & Touch) */}
      <section className="space-y-3" aria-label="Controles del juego">
        <h2 className="text-lg font-bold font-display text-slate-100">
          Controles
        </h2>
        <ControlVisualizer controls={game.controls} gameName={game.name} />
      </section>

      {/* 5. How To Play Specific Guide */}
      <section className="space-y-3" aria-label="Cómo jugar">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold font-display text-slate-100">
            Cómo Jugar a {game.name}
          </h2>
        </div>

        <Card className="p-5 sm:p-6 bg-slate-900/80 border-slate-800 space-y-3">
          <div className="space-y-2.5">
            {game.howToPlay.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-indigo-500/40">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* 6. Game Features & Badges */}
      <section className="space-y-3" aria-label="Características del juego">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-bold font-display text-slate-100">
            Características
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {game.features.map((feat, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{feat}</span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
};
