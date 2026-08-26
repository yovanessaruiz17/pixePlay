export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const PADDLE_BASE_WIDTH = 115;
export const PADDLE_WIDE_WIDTH = 175;
export const PADDLE_HEIGHT = 16;
export const PADDLE_Y = 550;
export const PADDLE_SPEED = 550; // px/sec

export const BALL_RADIUS = 7;
export const INITIAL_BALL_SPEED = 420;
export const MAX_BALL_SPEED = 720;
export const SPEED_INCREMENT_PER_HIT = 4;

export const INITIAL_LIVES = 3;
export const MAX_LEVELS = 5;

export const WIDE_PADDLE_DURATION_SEC = 12;

export const POWER_UP_DROP_CHANCE = 0.20; // 20%
export const POWER_UP_FALL_SPEED = 160;

// Brick layout presets for 5 unique levels
export interface LevelConfig {
  name: string;
  rows: number;
  cols: number;
  pattern: (level: number, r: number, c: number) => { type: 'normal' | 'strong' | 'armored' | null; color: string };
}

export const BRICK_COLORS = {
  cyan: '#06b6d4',
  blue: '#3b82f6',
  purple: '#a855f7',
  rose: '#f43f5e',
  amber: '#f59e0b',
  emerald: '#10b981',
  orange: '#f97316',
  silver: '#94a3b8',
  gold: '#fbbf24',
};

export const LEVEL_PRESETS: LevelConfig[] = [
  // Level 1: Classic Wall (5 rows of smooth colored bricks)
  {
    name: 'Muro Inicial',
    rows: 5,
    cols: 10,
    pattern: (_level, r, _c) => {
      const colors = [BRICK_COLORS.rose, BRICK_COLORS.orange, BRICK_COLORS.amber, BRICK_COLORS.emerald, BRICK_COLORS.cyan];
      return { type: 'normal', color: colors[r % colors.length] };
    },
  },
  // Level 2: Pyramid / Diamond Fortress
  {
    name: 'Pirámide Esmeralda',
    rows: 6,
    cols: 11,
    pattern: (_level, r, c) => {
      const mid = 5;
      const dist = Math.abs(c - mid);
      if (dist <= r) {
        const isCenter = dist <= 1;
        return {
          type: isCenter && r > 2 ? 'strong' : 'normal',
          color: isCenter ? BRICK_COLORS.purple : BRICK_COLORS.emerald,
        };
      }
      return { type: null, color: '' };
    },
  },
  // Level 3: Checkerboard Invaders
  {
    name: 'Tablero Acorazado',
    rows: 6,
    cols: 10,
    pattern: (_level, r, c) => {
      if ((r + c) % 2 === 0) {
        return {
          type: r === 0 ? 'armored' : r < 3 ? 'strong' : 'normal',
          color: r === 0 ? BRICK_COLORS.silver : r < 3 ? BRICK_COLORS.blue : BRICK_COLORS.amber,
        };
      }
      return {
        type: 'normal',
        color: BRICK_COLORS.rose,
      };
    },
  },
  // Level 4: Twin Castles
  {
    name: 'Castillos Gemelos',
    rows: 7,
    cols: 12,
    pattern: (_level, r, c) => {
      if (c === 5 || c === 6) return { type: null, color: '' }; // center canyon
      const isArmor = r === 0 || r === 1;
      const isStrong = r === 2 || r === 3;
      return {
        type: isArmor ? 'armored' : isStrong ? 'strong' : 'normal',
        color: isArmor ? BRICK_COLORS.gold : isStrong ? BRICK_COLORS.purple : BRICK_COLORS.cyan,
      };
    },
  },
  // Level 5: Final Citadel
  {
    name: 'La Ciudadela Final',
    rows: 8,
    cols: 12,
    pattern: (_level, r, c) => {
      if (r === 0) return { type: 'armored', color: BRICK_COLORS.gold };
      if (r === 1 || r === 2) return { type: (c % 2 === 0 ? 'armored' : 'strong'), color: BRICK_COLORS.silver };
      if (r === 3 || r === 4) return { type: 'strong', color: BRICK_COLORS.rose };
      return { type: 'normal', color: BRICK_COLORS.amber };
    },
  },
];
