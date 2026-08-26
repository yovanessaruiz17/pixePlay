import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Gamepad2,
  Trophy,
  BarChart3,
  User,
  Settings,
  Flame,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Home,
  Sparkles,
} from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import { useSettingsStore } from '../../store/settingsStore';
import { OfflineIndicator } from '../common/OfflineIndicator';

export const Navbar: React.FC = () => {
  const { xp, level, streak, currentLevelXp, nextLevelXp, avatar } = useUserStore();
  const { theme, sound, setTheme, setSound } = useSettingsStore();

  const toggleSound = () => setSound(!sound);
  const toggleTheme = () => {
    if (theme === 'dark') setTheme('light');
    else if (theme === 'light') setTheme('dark');
    else setTheme('dark');
  };

  const navLinks = [
    { to: '/', label: 'Inicio', icon: Home, end: true },
    { to: '/games', label: 'Juegos', icon: Gamepad2 },
    { to: '/achievements', label: 'Logros', icon: Trophy },
    { to: '/leaderboard', label: 'Ranking', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group transition-transform active:scale-95"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-md shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-indigo-400 group-hover:rotate-12 transition-transform duration-200" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight font-display bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
              PIXELPLAY
            </span>
            <span className="text-[10px] text-slate-400 font-medium -mt-1 hidden sm:block">
              Classic Games
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-slate-800 text-indigo-400 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`
              }
            >
              <link.icon className="w-4 h-4" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Stats & Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Offline Status indicator */}
          <OfflineIndicator />

          {/* Streak Badge */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-bold"
            title={`Racha actual: ${streak} días seguidos`}
          >
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-pulse" />
            <span>{streak}d</span>
          </div>

          {/* Level & XP Mini Bar (Desktop) */}
          <Link
            to="/profile"
            className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
            title={`Nivel ${level} • ${xp} XP total`}
          >
            <div className="flex items-center gap-1 text-xs font-bold text-indigo-400">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>Nvl {level}</span>
            </div>
            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((currentLevelXp / Math.max(1, nextLevelXp)) * 100))}%`,
                }}
              />
            </div>
          </Link>

          {/* Quick Sound Toggle */}
          <button
            onClick={toggleSound}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all cursor-pointer"
            aria-label={sound ? 'Silenciar sonidos' : 'Activar sonidos'}
            title={sound ? 'Sonido activado' : 'Sonido silenciado'}
          >
            {sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Quick Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all cursor-pointer"
            aria-label="Cambiar tema"
            title={`Tema: ${theme}`}
          >
            {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Settings Link */}
          <Link
            to="/settings"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all"
            aria-label="Configuración"
            title="Ajustes"
          >
            <Settings className="w-4 h-4" />
          </Link>

          {/* Profile Link */}
          <Link
            to="/profile"
            className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition-colors"
            title="Ver perfil"
          >
            <span className="text-base leading-none">{avatar}</span>
            <User className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
};
