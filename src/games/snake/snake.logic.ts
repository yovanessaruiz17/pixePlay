import { Direction, Position, FoodItem, FoodType, SnakeState } from './snake.types';

export const GRID_SIZE = 20;
export const INITIAL_SPEED_MS = 140;
export const MIN_SPEED_MS = 65;

export const INITIAL_SNAKE: Position[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

export const INITIAL_DIRECTION: Direction = 'RIGHT';

export function isOppositeDirection(dir1: Direction, dir2: Direction): boolean {
  if (dir1 === 'UP' && dir2 === 'DOWN') return true;
  if (dir1 === 'DOWN' && dir2 === 'UP') return true;
  if (dir1 === 'LEFT' && dir2 === 'RIGHT') return true;
  if (dir1 === 'RIGHT' && dir2 === 'LEFT') return true;
  return false;
}

export function getNextHead(currentHead: Position, direction: Direction): Position {
  switch (direction) {
    case 'UP':
      return { x: currentHead.x, y: currentHead.y - 1 };
    case 'DOWN':
      return { x: currentHead.x, y: currentHead.y + 1 };
    case 'LEFT':
      return { x: currentHead.x - 1, y: currentHead.y };
    case 'RIGHT':
      return { x: currentHead.x + 1, y: currentHead.y };
  }
}

export function isWallCollision(position: Position, gridSize: number = GRID_SIZE): boolean {
  return position.x < 0 || position.x >= gridSize || position.y < 0 || position.y >= gridSize;
}

export function isSelfCollision(head: Position, snakeBody: Position[]): boolean {
  // Check against all body parts (exclude head itself if head is first item)
  return snakeBody.some((segment) => segment.x === head.x && segment.y === head.y);
}

export function spawnFood(snake: Position[], gridSize: number = GRID_SIZE): FoodItem {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const available: Position[] = [];

  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      if (!occupied.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    // Game won / perfect grid
    return {
      position: { x: 0, y: 0 },
      type: 'normal',
      points: 10,
    };
  }

  const randomIndex = Math.floor(Math.random() * available.length);
  const position = available[randomIndex];

  // 15% chance of golden apple (worth 30 points)
  const isGolden = Math.random() < 0.15;
  const type: FoodType = isGolden ? 'golden' : 'normal';
  const points = isGolden ? 30 : 10;

  return {
    position,
    type,
    points,
  };
}

export function calculateSpeed(applesEaten: number): number {
  // Speed increases as snake grows
  const speed = INITIAL_SPEED_MS - Math.floor(applesEaten * 2.5);
  return Math.max(MIN_SPEED_MS, speed);
}

export function createInitialSnakeState(): SnakeState {
  const food = spawnFood(INITIAL_SNAKE, GRID_SIZE);
  return {
    snake: INITIAL_SNAKE,
    direction: INITIAL_DIRECTION,
    nextDirection: INITIAL_DIRECTION,
    food,
    score: 0,
    applesEaten: 0,
    goldenEaten: 0,
    isGameOver: false,
    isPaused: false,
    speedMs: INITIAL_SPEED_MS,
    combo: 1,
  };
}

export interface StepResult {
  nextState: SnakeState;
  events: {
    ateFood: boolean;
    foodType?: FoodType;
    isGameOver: boolean;
    pointsGained: number;
  };
}

export function stepSnake(state: SnakeState, gridSize: number = GRID_SIZE): StepResult {
  if (state.isGameOver || state.isPaused) {
    return {
      nextState: state,
      events: { ateFood: false, isGameOver: false, pointsGained: 0 },
    };
  }

  const activeDirection = state.nextDirection;
  const currentHead = state.snake[0];
  const nextHead = getNextHead(currentHead, activeDirection);

  // Check wall collision
  if (isWallCollision(nextHead, gridSize)) {
    return {
      nextState: { ...state, direction: activeDirection, isGameOver: true },
      events: { ateFood: false, isGameOver: true, pointsGained: 0 },
    };
  }

  // Check body collision (note: if not eating food, tail will pop, but head colliding with any body is fatal)
  const bodyWithoutTail = state.snake.slice(0, state.snake.length - 1);
  if (isSelfCollision(nextHead, bodyWithoutTail)) {
    return {
      nextState: { ...state, direction: activeDirection, isGameOver: true },
      events: { ateFood: false, isGameOver: true, pointsGained: 0 },
    };
  }

  // Check food collision
  const ateFood = nextHead.x === state.food.position.x && nextHead.y === state.food.position.y;
  let newSnake: Position[];
  let pointsGained = 0;
  let nextFood = state.food;
  let newApplesEaten = state.applesEaten;
  let newGoldenEaten = state.goldenEaten;

  if (ateFood) {
    newSnake = [nextHead, ...state.snake];
    pointsGained = state.food.points;
    newApplesEaten += 1;
    if (state.food.type === 'golden') {
      newGoldenEaten += 1;
    }
    nextFood = spawnFood(newSnake, gridSize);
  } else {
    newSnake = [nextHead, ...state.snake.slice(0, state.snake.length - 1)];
  }

  const nextSpeed = calculateSpeed(newApplesEaten);

  const nextState: SnakeState = {
    ...state,
    snake: newSnake,
    direction: activeDirection,
    food: nextFood,
    score: state.score + pointsGained,
    applesEaten: newApplesEaten,
    goldenEaten: newGoldenEaten,
    speedMs: nextSpeed,
    isGameOver: false,
  };

  return {
    nextState,
    events: {
      ateFood,
      foodType: ateFood ? state.food.type : undefined,
      isGameOver: false,
      pointsGained,
    },
  };
}
