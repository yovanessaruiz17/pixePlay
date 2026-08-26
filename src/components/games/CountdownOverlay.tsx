import React, { useEffect, useState } from 'react';
import { soundService } from '../../services/soundService';

export interface CountdownOverlayProps {
  initialCount?: number;
  onComplete: () => void;
  textOverrides?: Record<number, string>;
}

export const CountdownOverlay: React.FC<CountdownOverlayProps> = ({
  initialCount = 3,
  onComplete,
}) => {
  const [count, setCount] = useState<number>(initialCount);

  useEffect(() => {
    // Play tick sound
    soundService.playPop(count > 0 ? 520 + (initialCount - count) * 80 : 880);

    if (count <= 0) {
      const timer = setTimeout(() => {
        onComplete();
      }, 400);
      return () => clearTimeout(timer);
    }

    const interval = setTimeout(() => {
      setCount((prev) => prev - 1);
    }, 700);

    return () => clearTimeout(interval);
  }, [count, initialCount, onComplete]);

  const displayLabel = count > 0 ? count : '¡YA!';

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm pointer-events-none select-none rounded-3xl animate-in fade-in duration-200">
      <div
        key={count}
        className="animate-in zoom-in-50 fade-in duration-300 flex flex-col items-center justify-center"
      >
        <span
          className={`font-black font-display tracking-wider ${
            count === 0
              ? 'text-6xl sm:text-7xl text-emerald-400 drop-shadow-[0_0_25px_rgba(52,211,153,0.6)]'
              : 'text-7xl sm:text-8xl text-indigo-400 drop-shadow-[0_0_25px_rgba(129,140,248,0.5)]'
          }`}
        >
          {displayLabel}
        </span>
        <span className="text-xs sm:text-sm font-semibold text-slate-300 mt-2 tracking-wide uppercase">
          {count > 0 ? 'Prepárate...' : '¡A Jugar!'}
        </span>
      </div>
    </div>
  );
};
