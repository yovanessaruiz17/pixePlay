import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Wifi, Zap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950/60 mt-16 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 p-0.5">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Gamepad2 className="w-4 h-4 text-indigo-400" />
                </div>
              </div>
              <span className="font-extrabold text-base tracking-tight font-display text-white">
                PIXELPLAY
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              Classic games. Modern experience. Una arcade digital diseñada para jugar de forma instantánea, fluida y sin conexión desde cualquier dispositivo.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-400">
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                100% Offline-Ready
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-400">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                PWA Instalable
              </span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-display">
              Explorar
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/games" className="hover:text-indigo-400 transition-colors">
                  Catálogo de Juegos
                </Link>
              </li>
              <li>
                <Link to="/achievements" className="hover:text-indigo-400 transition-colors">
                  Sala de Logros
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-indigo-400 transition-colors">
                  Tabla de Clasificación
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: System & Profile */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-display">
              Plataforma
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/profile" className="hover:text-indigo-400 transition-colors">
                  Mi Perfil & Estadísticas
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-indigo-400 transition-colors">
                  Ajustes & Controles
                </Link>
              </li>
              <li>
                <span className="text-slate-500 text-xs">Versión 1.0.0 (Release)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} PIXELPLAY. Todos los derechos reservados.</p>
          <p className="text-slate-400">Hecho con pasión por los juegos clásicos.</p>
        </div>
      </div>
    </footer>
  );
};
