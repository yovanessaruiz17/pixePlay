import { useEffect, useRef, useCallback } from 'react';

export interface GameLoopOptions {
  /** Target frame rate or physics delta cap in seconds (default: 0.1 max delta) */
  maxDeltaSec?: number;
  /** Whether the loop should automatically pause when the tab is hidden */
  pauseOnHidden?: boolean;
}

export type GameLoopCallback = (deltaTime: number, elapsedTime: number) => void;

export function useGameLoop(
  callback: GameLoopCallback,
  isRunning: boolean = true,
  options: GameLoopOptions = {}
) {
  const { maxDeltaSec = 0.1, pauseOnHidden = true } = options;

  const callbackRef = useRef<GameLoopCallback>(callback);
  callbackRef.current = callback;

  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);
  const isHiddenRef = useRef<boolean>(typeof document !== 'undefined' ? document.hidden : false);

  const loop = useCallback(
    (currentTime: number) => {
      if (lastTimeRef.current !== null) {
        // Delta time in seconds
        let dt = (currentTime - lastTimeRef.current) / 1000;
        
        // Prevent huge delta spikes on tab refocus / frame hiccups
        if (dt > maxDeltaSec) {
          dt = maxDeltaSec;
        }

        if (!isHiddenRef.current) {
          elapsedRef.current += dt;
          callbackRef.current(dt, elapsedRef.current);
        }
      }

      lastTimeRef.current = currentTime;
      requestRef.current = requestAnimationFrame(loop);
    },
    [maxDeltaSec]
  );

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (pauseOnHidden && typeof document !== 'undefined') {
        isHiddenRef.current = document.hidden;
        if (!document.hidden) {
          // Reset last time on resume so delta doesn't jump
          lastTimeRef.current = null;
        }
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [pauseOnHidden]);

  useEffect(() => {
    if (isRunning) {
      lastTimeRef.current = null;
      requestRef.current = requestAnimationFrame(loop);
    } else {
      if (requestRef.current !== null) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
      lastTimeRef.current = null;
    }

    return () => {
      if (requestRef.current !== null) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
    };
  }, [isRunning, loop]);
}
