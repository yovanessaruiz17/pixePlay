import React, { useRef, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  Pause,
  Volume2,
  VolumeX,
  Heart,
  Zap,
  Shield,
  Layers,
  Trophy,
  Flame,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GameItem } from '../../types';
import { useSpaceInvaders } from './useSpaceInvaders';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  MAX_LIVES,
} from './spaceInvaders.constants';
import { formatAccuracy } from './spaceInvaders.utils';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { GameResultModal, GameResultStat } from '../../components/games/GameResultModal';
import { useGameStore } from '../../store/gameStore';
import { useSettingsStore } from '../../store/settingsStore';

interface SpaceInvadersGameProps {
  game: GameItem;
}

export const SpaceInvadersGame: React.FC<SpaceInvadersGameProps> = ({ game }) => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const {
    status,
    stats,
    difficulty,
    player,
    invaders,
    projectiles,
    powerUps,
    particles,
    boss,
    stars,
    startGame,
    togglePause,
    resumeGame,
    setDifficulty,
    setMoveLeft,
    setMoveRight,
    setShoot,
    handleTouchDirectMove,
  } = useSpaceInvaders();

  const { getBestScore } = useGameStore();
  const { sound, setSound } = useSettingsStore();
  const bestScore = getBestScore('space-invaders');

  // Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // 1. Deep Space Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      bgGrad.addColorStop(0, '#030712'); // slate-950
      bgGrad.addColorStop(0.5, '#090d1f'); // dark indigo-navy
      bgGrad.addColorStop(1, '#020617');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // 2. Render Parallax Stars
      for (const star of stars) {
        ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
        ctx.fillRect(star.x, star.y, star.size, star.size);
      }

      // 3. Render Particles
      for (const p of particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Render Invaders
      for (const inv of invaders) {
        ctx.save();
        ctx.translate(inv.x, inv.y);

        // Alien Shadow Glow
        ctx.shadowColor = inv.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = inv.color;

        const w = inv.width;
        const h = inv.height;

        if (inv.type === 'basic') {
          // Classic Crab Alien
          ctx.beginPath();
          ctx.roundRect(w * 0.2, h * 0.15, w * 0.6, h * 0.5, 4);
          ctx.fill();

          // Eyes
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(w * 0.3, h * 0.3, 3, 4);
          ctx.fillRect(w * 0.6, h * 0.3, 3, 4);

          // Tentacles
          ctx.fillStyle = inv.color;
          ctx.fillRect(w * 0.15, h * 0.65, 4, 6);
          ctx.fillRect(w * 0.75, h * 0.65, 4, 6);
          ctx.fillRect(w * 0.45, h * 0.65, 4, 7);
        } else if (inv.type === 'fast') {
          // Sleek Arrow Saucer
          ctx.beginPath();
          ctx.moveTo(w * 0.5, 0);
          ctx.lineTo(w, h * 0.7);
          ctx.lineTo(w * 0.8, h);
          ctx.lineTo(w * 0.5, h * 0.6);
          ctx.lineTo(w * 0.2, h);
          ctx.lineTo(0, h * 0.7);
          ctx.closePath();
          ctx.fill();

          // Center Eye
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.45, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Strong Armored Dreadnought
          ctx.beginPath();
          ctx.roundRect(0, 0, w, h * 0.7, 6);
          ctx.fill();

          ctx.fillRect(w * 0.2, h * 0.7, w * 0.6, h * 0.3);

          // Dual Eyes
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(w * 0.25, h * 0.25, 4, 4);
          ctx.fillRect(w * 0.65, h * 0.25, 4, 4);

          // Mini HP Bar if damaged
          if (inv.hp < inv.maxHp) {
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(0, -6, w, 3);
            ctx.fillStyle = '#10b981';
            ctx.fillRect(0, -6, w * (inv.hp / inv.maxHp), 3);
          }
        }

        ctx.restore();
      }

      // 5. Render Boss Mothership
      if (boss && !boss.isDefeated) {
        ctx.save();
        ctx.translate(boss.x, boss.y);

        // Mothership glow
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 16;

        // Main Hull
        const bw = boss.width;
        const bh = boss.height;

        ctx.fillStyle = '#4c1d95'; // deep purple hull
        ctx.beginPath();
        ctx.moveTo(bw * 0.5, 0);
        ctx.lineTo(bw, bh * 0.6);
        ctx.lineTo(bw * 0.85, bh);
        ctx.lineTo(bw * 0.15, bh);
        ctx.lineTo(0, bh * 0.6);
        ctx.closePath();
        ctx.fill();

        // Wing Cannons
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(bw * 0.05, bh * 0.4, 10, bh * 0.5);
        ctx.fillRect(bw * 0.85, bh * 0.4, 10, bh * 0.5);

        // Core Reactor Glow
        const pulse = (Math.sin(boss.attackTimer * 6) + 1) * 0.5;
        ctx.fillStyle = `rgba(236, 72, 153, ${0.7 + pulse * 0.3})`;
        ctx.beginPath();
        ctx.arc(bw * 0.5, bh * 0.5, 12 + pulse * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Boss Health Bar on top
        const barWidth = 320;
        const barX = (CANVAS_WIDTH - barWidth) / 2;
        const barY = 20;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(barX - 2, barY - 2, barWidth + 4, 16);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)';
        ctx.strokeRect(barX - 2, barY - 2, barWidth + 4, 16);

        const hpRatio = Math.max(0, boss.hp / boss.maxHp);
        const hpGrad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
        hpGrad.addColorStop(0, '#f43f5e');
        hpGrad.addColorStop(1, '#ec4899');
        ctx.fillStyle = hpGrad;
        ctx.fillRect(barX, barY, barWidth * hpRatio, 12);

        // Boss Label
        ctx.font = 'bold 10px monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`NAVE NODRIZA: ${boss.hp} / ${boss.maxHp} HP`, CANVAS_WIDTH / 2, barY + 10);
      }

      // 6. Render Power-Up Capsules
      for (const pwr of powerUps) {
        ctx.save();
        ctx.translate(pwr.x + pwr.width / 2, pwr.y + pwr.height / 2);

        // Pulse scale
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle =
          pwr.type === 'rapidfire'
            ? '#f59e0b'
            : pwr.type === 'shield'
            ? '#38bdf8'
            : pwr.type === 'tripleshot'
            ? '#a855f7'
            : '#ec4899';
        ctx.stroke();

        ctx.font = 'bold 11px sans-serif';
        ctx.fillStyle = ctx.strokeStyle;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const label =
          pwr.type === 'rapidfire'
            ? 'R'
            : pwr.type === 'shield'
            ? 'S'
            : pwr.type === 'tripleshot'
            ? '3'
            : '♥';
        ctx.fillText(label, 0, 1);

        ctx.restore();
      }

      // 7. Render Projectiles
      for (const proj of projectiles) {
        ctx.save();
        ctx.shadowColor = proj.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = proj.color;
        ctx.beginPath();
        ctx.roundRect(proj.x, proj.y, proj.width, proj.height, 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Render Player Ship
      if (status !== 'idle') {
        const isBlinking = player.isInvulnerable && Math.floor(Date.now() / 100) % 2 === 0;

        if (!isBlinking) {
          ctx.save();
          ctx.translate(player.x, player.y);

          // Thruster flames
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#0284c7';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(player.width * 0.35, player.height);
          ctx.lineTo(player.width * 0.5, player.height + 8 + Math.random() * 6);
          ctx.lineTo(player.width * 0.65, player.height);
          ctx.closePath();
          ctx.fill();

          // Fighter Wings & Body
          ctx.fillStyle = '#4f46e5'; // Indigo primary
          ctx.beginPath();
          ctx.moveTo(player.width * 0.5, 0); // Nose
          ctx.lineTo(player.width, player.height * 0.8);
          ctx.lineTo(player.width * 0.85, player.height);
          ctx.lineTo(player.width * 0.5, player.height * 0.7);
          ctx.lineTo(player.width * 0.15, player.height);
          ctx.lineTo(0, player.height * 0.8);
          ctx.closePath();
          ctx.fill();

          // Cockpit canopy
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(player.width * 0.5, player.height * 0.4, 4, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          // Dual wing laser tips
          ctx.fillStyle = '#818cf8';
          ctx.fillRect(2, player.height * 0.4, 3, 6);
          ctx.fillRect(player.width - 5, player.height * 0.4, 3, 6);

          // Active Energy Shield Aura
          if (player.hasShield) {
            ctx.strokeStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 14;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(player.width / 2, player.height / 2, player.width * 0.7, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [invaders, projectiles, powerUps, particles, boss, stars, player, status]);

  // Touch Move drag on canvas
  const handleTouchMoveOnCanvas = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const clientX = touch.clientX - rect.left;
    const normalizedX = Math.max(0, Math.min(1, clientX / rect.width));
    handleTouchDirectMove(normalizedX);
  };

  return (
    <div ref={containerRef} className="space-y-4 max-w-2xl mx-auto select-none">
      {/* 1. Top Arcade HUD Bar */}
      <Card className="p-3 sm:p-4 bg-slate-900/90 border-slate-800 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Score & Best */}
          <div className="flex items-center gap-4">
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                Puntuación
              </div>
              <div className="text-xl sm:text-2xl font-black font-mono text-indigo-400">
                {stats.score.toLocaleString()}
              </div>
            </div>

            <div className="hidden sm:block">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                Récord
              </div>
              <div className="text-sm font-bold font-mono text-slate-300">
                {Math.max(bestScore, stats.score).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Wave & Combo */}
          <div className="flex items-center gap-2">
            <Badge variant="primary" size="md" className="gap-1 font-mono">
              <Layers className="w-3.5 h-3.5" />
              <span>Oleada {stats.wave}</span>
            </Badge>

            {stats.combo > 1 && (
              <Badge variant="warning" size="md" className="gap-1 font-mono animate-bounce">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>x{stats.combo} Combo</span>
              </Badge>
            )}
          </div>

          {/* Lives & Controls */}
          <div className="flex items-center gap-3">
            {/* Lives Hearts */}
            <div className="flex items-center gap-1">
              {Array.from({ length: MAX_LIVES }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 transition-all ${
                    i < stats.lives
                      ? 'fill-rose-500 text-rose-500 scale-100'
                      : 'text-slate-700 opacity-40 scale-90'
                  }`}
                />
              ))}
            </div>

            {/* Mute toggle */}
            <button
              onClick={() => setSound(!sound)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title={sound ? 'Silenciar' : 'Activar sonido'}
            >
              {sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Pause toggle */}
            {(status === 'playing' || status === 'boss' || status === 'paused') && (
              <button
                onClick={togglePause}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                title={status === 'paused' ? 'Reanudar' : 'Pausar'}
              >
                {status === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Power-up Timers Active Strip */}
        {(player.hasRapidFire || player.hasTripleShot || player.hasShield) && (
          <div className="flex items-center gap-2 pt-2.5 mt-2.5 border-t border-slate-800/80 text-xs">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Activos:</span>
            {player.hasRapidFire && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[11px] font-mono font-bold">
                <Zap className="w-3 h-3" /> Fuego Rápido ({Math.ceil(player.rapidFireTimer)}s)
              </span>
            )}
            {player.hasTripleShot && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 text-[11px] font-mono font-bold">
                <Crosshair className="w-3 h-3" /> Láser Triple ({Math.ceil(player.tripleShotTimer)}s)
              </span>
            )}
            {player.hasShield && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 text-[11px] font-mono font-bold">
                <Shield className="w-3 h-3" /> Escudo Activo
              </span>
            )}
          </div>
        )}
      </Card>

      {/* 2. Main Game Canvas Stage */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl aspect-[4/5] sm:aspect-[5/6] max-h-[640px] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onTouchMove={handleTouchMoveOnCanvas}
          className="w-full h-full object-contain block cursor-crosshair touch-none"
        />

        {/* 3. Welcome / Idle Screen Overlay */}
        {status === 'idle' && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-xl shadow-indigo-600/20 animate-pulse">
              <Zap className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-sm">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-100">
                Space Invaders
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Defiende la galaxia de oleadas alienígenas, esquiva sus disparos y destruye la Nave Nodriza.
              </p>
            </div>

            {/* Difficulty Selector */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">Selecciona Dificultad</div>
              <div className="flex items-center gap-2">
                {(['easy', 'normal', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      difficulty === d
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 scale-105'
                        : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {d === 'easy' ? 'Fácil' : d === 'normal' ? 'Normal' : 'Difícil'}
                  </button>
                ))}
              </div>
            </div>

            <Button
              variant="arcade"
              size="lg"
              onClick={() => startGame()}
              className="gap-2 px-8 py-3.5 shadow-xl shadow-indigo-600/30 text-base"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Despegar Misión</span>
            </Button>
          </div>
        )}

        {/* 4. Paused Overlay */}
        {status === 'paused' && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20 space-y-4">
            <h2 className="text-2xl font-bold font-display text-slate-100">Partida en Pausa</h2>
            <p className="text-xs text-slate-400">Presiona P o el botón para reanudar la batalla.</p>
            <div className="flex items-center gap-3 pt-2">
              <Button variant="primary" size="md" onClick={resumeGame} className="gap-2">
                <Play className="w-4 h-4 fill-white" />
                <span>Reanudar</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => startGame()} className="gap-2">
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar</span>
              </Button>
            </div>
          </div>
        )}

        {/* 5. Wave Cleared Banner */}
        {status === 'wave_complete' && (
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20 space-y-2 animate-in zoom-in-95 duration-300">
            <Badge variant="success" size="lg" className="px-4 py-1.5 text-sm font-bold">
              ¡OLEADA {stats.wave} SUPERADA!
            </Badge>
            <p className="text-xs text-indigo-300 font-mono">Preparando siguiente formación estelar...</p>
          </div>
        )}
      </div>

      {/* 6. Mobile & Touch Arcade Controls Bar */}
      <div className="flex items-center justify-between gap-3 pt-1">
        {/* Left / Right Directional Controls */}
        <div className="flex items-center gap-2">
          <button
            onPointerDown={() => setMoveLeft(true)}
            onPointerUp={() => setMoveLeft(false)}
            onPointerLeave={() => setMoveLeft(false)}
            aria-label="Mover a la izquierda"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-900 border-2 border-slate-700 active:border-indigo-500 active:bg-indigo-600/30 flex items-center justify-center text-slate-200 active:scale-95 transition-all shadow-lg touch-none select-none"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <button
            onPointerDown={() => setMoveRight(true)}
            onPointerUp={() => setMoveRight(false)}
            onPointerLeave={() => setMoveRight(false)}
            aria-label="Mover a la derecha"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-900 border-2 border-slate-700 active:border-indigo-500 active:bg-indigo-600/30 flex items-center justify-center text-slate-200 active:scale-95 transition-all shadow-lg touch-none select-none"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>

        {/* Big Fire Action Button */}
        <button
          onPointerDown={() => setShoot(true)}
          onPointerUp={() => setShoot(false)}
          onPointerLeave={() => setShoot(false)}
          aria-label="Disparar láser"
          className="flex-1 max-w-[200px] h-14 sm:h-16 rounded-2xl bg-gradient-to-r from-rose-600 to-indigo-600 active:from-rose-700 active:to-indigo-700 border-2 border-rose-400/50 flex items-center justify-center gap-2 text-white font-extrabold text-sm sm:text-base active:scale-95 transition-all shadow-xl shadow-rose-600/30 touch-none select-none"
        >
          <Zap className="w-5 h-5 fill-white" />
          <span>DISPARAR</span>
        </button>
      </div>

      {/* 7. Game Result Modal (Game Over / Victory) */}
      {(status === 'game_over' || status === 'invasion' || status === 'victory') && (
        <GameResultModal
          isOpen={true}
          gameTitle="Space Invaders"
          result={status === 'victory' ? 'win' : 'gameover'}
          customTitle={
            status === 'victory'
              ? '¡VICTORIA GALÁCTICA!'
              : status === 'invasion'
              ? '¡INVASIÓN COMPLETADA!'
              : 'MISIÓN FALLIDA'
          }
          customMessage={
            status === 'victory'
              ? '¡Has aniquilado la flota invasora y derrotado a la Nave Nodriza Alienígena!'
              : status === 'invasion'
              ? 'Los invasores han alcanzado tu base de defensa orbital.'
              : 'Tu nave ha sido destruida por los lásers alienígenas.'
          }
          score={stats.score}
          highScore={Math.max(bestScore, stats.score)}
          isNewRecord={stats.score > bestScore && stats.score > 0}
          stats={[
            { label: 'Oleada Alcanzada', value: `${stats.wave}` },
            { label: 'Enemigos Eliminados', value: `${stats.enemiesDefeated}` },
            { label: 'Precisión', value: formatAccuracy(stats.shotsHit, stats.shotsFired) },
            { label: 'Combo Máximo', value: `x${stats.maxCombo}` },
          ]}
          onPlayAgain={() => startGame()}
          onExit={() => navigate('/games')}
        />
      )}
    </div>
  );
};
