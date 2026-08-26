import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  glowColor?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverEffect = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-slate-900/90 dark:bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-sm transition-all duration-200 ${
        hoverEffect
          ? 'hover:border-slate-700 hover:bg-slate-900/95 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/5'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
