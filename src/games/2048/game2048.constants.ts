export const GRID_SIZE = 4;
export const WINNING_VALUE = 2048;

export interface TileVisualConfig {
  bg: string;
  text: string;
  shadow?: string;
  fontSize?: string;
}

export const TILE_STYLES: Record<number, TileVisualConfig> = {
  2: {
    bg: 'bg-amber-100 dark:bg-amber-100/90 text-slate-900 font-bold',
    text: 'text-slate-900',
    fontSize: 'text-2xl sm:text-3xl',
  },
  4: {
    bg: 'bg-amber-200 dark:bg-amber-200/90 text-slate-900 font-bold',
    text: 'text-slate-900',
    fontSize: 'text-2xl sm:text-3xl',
  },
  8: {
    bg: 'bg-orange-400 text-white font-extrabold shadow-sm',
    text: 'text-white',
    fontSize: 'text-2xl sm:text-3xl',
  },
  16: {
    bg: 'bg-orange-500 text-white font-extrabold shadow-sm',
    text: 'text-white',
    fontSize: 'text-xl sm:text-2xl',
  },
  32: {
    bg: 'bg-rose-500 text-white font-extrabold shadow-md',
    text: 'text-white',
    fontSize: 'text-xl sm:text-2xl',
  },
  64: {
    bg: 'bg-rose-600 text-white font-extrabold shadow-md',
    text: 'text-white',
    fontSize: 'text-xl sm:text-2xl',
  },
  128: {
    bg: 'bg-yellow-400 text-slate-950 font-black shadow-[0_0_15px_rgba(250,204,21,0.5)]',
    text: 'text-slate-950',
    fontSize: 'text-lg sm:text-xl',
  },
  256: {
    bg: 'bg-yellow-300 text-slate-950 font-black shadow-[0_0_18px_rgba(253,224,71,0.6)]',
    text: 'text-slate-950',
    fontSize: 'text-lg sm:text-xl',
  },
  512: {
    bg: 'bg-amber-400 text-slate-950 font-black shadow-[0_0_20px_rgba(251,191,36,0.7)]',
    text: 'text-slate-950',
    fontSize: 'text-lg sm:text-xl',
  },
  1024: {
    bg: 'bg-cyan-400 text-slate-950 font-black shadow-[0_0_22px_rgba(34,211,238,0.8)]',
    text: 'text-slate-950',
    fontSize: 'text-base sm:text-lg',
  },
  2048: {
    bg: 'bg-gradient-to-tr from-fuchsia-600 to-pink-500 text-white font-black shadow-[0_0_28px_rgba(236,72,153,0.9)] border-2 border-pink-300',
    text: 'text-white',
    fontSize: 'text-base sm:text-lg',
  },
  4096: {
    bg: 'bg-gradient-to-tr from-purple-700 via-indigo-600 to-cyan-500 text-white font-black shadow-[0_0_32px_rgba(99,102,241,0.9)] border-2 border-cyan-300',
    text: 'text-white',
    fontSize: 'text-sm sm:text-base',
  },
};
