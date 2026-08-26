import React from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { soundService } from '../../services/soundService';
import { vibrationService } from '../../services/vibrationService';

export interface DPadProps {
  onDirection: (direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => void;
  className?: string;
  disabled?: boolean;
}

export const DPad: React.FC<DPadProps> = ({ onDirection, className = '', disabled = false }) => {
  const handlePress = (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT', e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;
    soundService.playClick();
    vibrationService.tap();
    onDirection(dir);
  };

  return (
    <div
      className={`relative w-40 h-40 select-none touch-none mx-auto ${className}`}
      role="group"
      aria-label="Cruceta de control táctil (D-Pad)"
    >
      {/* Background shape */}
      <div className="absolute inset-0 m-auto w-36 h-36 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-2xl backdrop-blur-md flex items-center justify-center pointer-events-none">
        <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-800/80 shadow-inner" />
      </div>

      {/* Up Button */}
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover hacia arriba"
        onTouchStart={(e) => handlePress('UP', e)}
        onMouseDown={(e) => handlePress('UP', e)}
        className="absolute top-1 left-1/2 -translate-x-1/2 w-12 h-12 rounded-2xl bg-slate-800/90 hover:bg-slate-700 active:bg-indigo-600 active:scale-95 text-slate-300 active:text-white border border-slate-700/80 flex items-center justify-center transition-all shadow-md active:shadow-indigo-500/25 cursor-pointer disabled:opacity-40"
      >
        <ChevronUp className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Down Button */}
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover hacia abajo"
        onTouchStart={(e) => handlePress('DOWN', e)}
        onMouseDown={(e) => handlePress('DOWN', e)}
        className="absolute bottom-1 left-1/2 -translate-x-1/2 w-12 h-12 rounded-2xl bg-slate-800/90 hover:bg-slate-700 active:bg-indigo-600 active:scale-95 text-slate-300 active:text-white border border-slate-700/80 flex items-center justify-center transition-all shadow-md active:shadow-indigo-500/25 cursor-pointer disabled:opacity-40"
      >
        <ChevronDown className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Left Button */}
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover hacia la izquierda"
        onTouchStart={(e) => handlePress('LEFT', e)}
        onMouseDown={(e) => handlePress('LEFT', e)}
        className="absolute left-1 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-slate-800/90 hover:bg-slate-700 active:bg-indigo-600 active:scale-95 text-slate-300 active:text-white border border-slate-700/80 flex items-center justify-center transition-all shadow-md active:shadow-indigo-500/25 cursor-pointer disabled:opacity-40"
      >
        <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Right Button */}
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover hacia la derecha"
        onTouchStart={(e) => handlePress('RIGHT', e)}
        onMouseDown={(e) => handlePress('RIGHT', e)}
        className="absolute right-1 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-slate-800/90 hover:bg-slate-700 active:bg-indigo-600 active:scale-95 text-slate-300 active:text-white border border-slate-700/80 flex items-center justify-center transition-all shadow-md active:shadow-indigo-500/25 cursor-pointer disabled:opacity-40"
      >
        <ChevronRight className="w-6 h-6 stroke-[2.5]" />
      </button>
    </div>
  );
};
