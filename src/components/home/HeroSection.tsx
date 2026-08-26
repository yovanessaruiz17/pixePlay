import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Gamepad2, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { GameItem } from '../../types';

interface HeroSectionProps {
  featuredGame: GameItem;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ featuredGame }) => {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800/90 p-6 sm:p-10 shadow-2xl">
      {/* Background ambient decorative light */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Column: Text & CTAs */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Classic games. Modern experience.</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-white leading-tight">
            PIXELPLAY <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Arcade en tu Navegador
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            Una colección de clásicos para jugar cuando quieras, donde quieras. 100% offline, progresión de nivel y desafíos diarios sin anuncios ni descargas.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link to={`/games/${featuredGame.id}`}>
              <Button
                variant="arcade"
                size="lg"
                className="w-full sm:w-auto gap-2 shadow-xl shadow-indigo-600/30 justify-center"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Jugar ahora</span>
              </Button>
            </Link>

            <Link to="/games">
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto gap-2 justify-center"
              >
                <Gamepad2 className="w-5 h-5" />
                <span>Explorar juegos</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Column: Arcade Graphic & Screen Display (CSS/SVG Vector) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-xs sm:max-w-sm rounded-2xl bg-slate-950 border border-slate-800 p-4 shadow-2xl">
            {/* Arcade Screen Bezel */}
            <div className="rounded-xl bg-slate-900 border border-slate-800/80 p-4 relative overflow-hidden aspect-[4/3] flex flex-col justify-between">
              {/* Scanline CRT overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent pointer-events-none" />
              
              {/* Screen Header */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 relative z-10">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-emerald-400 font-bold">READY</span>
                </span>
                <span className="text-slate-500">10 JUEGOS DISPONIBLES</span>
              </div>

              {/* Pixel Art Mini Matrix Canvas Illustration */}
              <div className="flex items-center justify-center py-3 relative z-10">
                <div className="grid grid-cols-8 gap-1.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                  {/* Space Invader / Retro Shape Pixel Grid */}
                  {[
                    0, 0, 1, 0, 0, 1, 0, 0,
                    0, 0, 0, 1, 1, 0, 0, 0,
                    0, 1, 1, 1, 1, 1, 1, 0,
                    1, 1, 0, 1, 1, 0, 1, 1,
                    1, 1, 1, 1, 1, 1, 1, 1,
                    0, 1, 0, 1, 1, 0, 1, 0,
                    1, 0, 1, 0, 0, 1, 0, 1,
                    0, 1, 0, 0, 0, 0, 1, 0,
                  ].map((pixel, i) => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-[3px] transition-colors ${
                        pixel
                          ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50'
                          : 'bg-slate-900/50'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Screen Footer */}
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 relative z-10 pt-1 border-t border-slate-800/60">
                <span className="text-indigo-300 font-semibold">PIXELPLAY v1.0</span>
                <span className="text-slate-500">OFFLINE READY</span>
              </div>
            </div>

            {/* Arcade Controls Bar Representation */}
            <div className="mt-3 pt-2 flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-rose-500 shadow-md shadow-rose-500/30" />
                <div className="w-5 h-5 rounded-full bg-amber-500 shadow-md shadow-amber-500/30" />
                <div className="w-5 h-5 rounded-full bg-indigo-500 shadow-md shadow-indigo-500/30" />
              </div>
              <div className="text-[10px] font-mono font-bold text-slate-500 tracking-wider">
                INSERT COIN
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
