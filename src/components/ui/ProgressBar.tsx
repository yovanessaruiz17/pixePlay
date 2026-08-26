import React from 'react';

export interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  sublabel?: string;
  variant?: 'primary' | 'success' | 'warning' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  label,
  sublabel,
  variant = 'primary',
  size = 'md',
  showPercentage = false,
  className = '',
}) => {
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  const heights = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const gradients = {
    primary: 'from-indigo-500 to-blue-500',
    success: 'from-emerald-500 to-teal-400',
    warning: 'from-amber-500 to-orange-500',
    purple: 'from-purple-500 to-pink-500',
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-slate-300">{label}</span>
          <span className="text-slate-400 font-mono">
            {sublabel || (showPercentage ? `${percentage}%` : `${value} / ${max}`)}
          </span>
        </div>
      )}
      <div className={`w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/40 ${heights[size]}`}>
        <div
          className={`h-full rounded-full bg-gradient-to-r ${gradients[variant]} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
