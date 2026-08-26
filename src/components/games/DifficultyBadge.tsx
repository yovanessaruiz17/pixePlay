import React from 'react';
import { DifficultyLevel } from '../../types';

interface DifficultyBadgeProps {
  difficulty: DifficultyLevel;
  className?: string;
  size?: 'sm' | 'md';
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  difficulty,
  className = '',
  size = 'md',
}) => {
  const config = {
    easy: {
      label: 'Fácil',
      dots: '●○○',
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      activeDotCount: 1,
    },
    medium: {
      label: 'Medio',
      dots: '●●○',
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
      activeDotCount: 2,
    },
    hard: {
      label: 'Difícil',
      dots: '●●●',
      color: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
      activeDotCount: 3,
    },
    variable: {
      label: 'Variable',
      dots: '●●○',
      color: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
      activeDotCount: 2,
    },
  }[difficulty] || {
    label: 'Medio',
    dots: '●●○',
    color: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    activeDotCount: 2,
  };

  const isSmall = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-lg border font-mono ${
        isSmall ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
      } ${config.color} ${className}`}
      title={`Dificultad: ${config.label}`}
      aria-label={`Dificultad ${config.label}`}
    >
      <span className="tracking-widest font-bold text-[11px]" aria-hidden="true">
        {config.dots}
      </span>
      <span className="font-sans font-semibold capitalize text-slate-300">
        {config.label}
      </span>
    </span>
  );
};
