import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Gamepad2, Trophy, BarChart3, User } from 'lucide-react';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export const BottomNav: React.FC = () => {
  const items = [
    { to: '/', label: 'Inicio', icon: Home, end: true },
    { to: '/games', label: 'Juegos', icon: Gamepad2 },
    { to: '/achievements', label: 'Logros', icon: Trophy },
    { to: '/leaderboard', label: 'Ranking', icon: BarChart3 },
    { to: '/profile', label: 'Perfil', icon: User },
  ];

  const handleItemClick = () => {
    soundService.playClick();
    vibrationService.tap();
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/90 border-t border-slate-800/80 backdrop-blur-lg pb-safe">
      <nav className="flex items-center justify-around px-2 py-1.5">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={handleItemClick}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all select-none ${
                isActive
                  ? 'text-indigo-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1 rounded-lg transition-transform ${
                    isActive ? 'scale-110 bg-indigo-500/15' : ''
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
