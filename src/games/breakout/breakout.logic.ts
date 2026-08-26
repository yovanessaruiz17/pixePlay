import {
  CANVAS_WIDTH,
  PADDLE_BASE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_Y,
  BALL_RADIUS,
  INITIAL_BALL_SPEED,
  MAX_BALL_SPEED,
  SPEED_INCREMENT_PER_HIT,
  LEVEL_PRESETS,
  POWER_UP_DROP_CHANCE,
  POWER_UP_FALL_SPEED,
} from './breakout.constants';
import {
  ActivePowerUp,
  BreakoutBall,
  BreakoutPaddle,
  Brick,
  PowerUpType,
} from './breakout.types';

export function createInitialPaddle(): BreakoutPaddle {
  return {
    x: (CANVAS_WIDTH - PADDLE_BASE_WIDTH) / 2,
    y: PADDLE_Y,
    width: PADDLE_BASE_WIDTH,
    height: PADDLE_HEIGHT,
    baseWidth: PADDLE_BASE_WIDTH,
    isWide: false,
    wideTimer: 0,
  };
}

export function createBallOnPaddle(paddle: BreakoutPaddle, id: string = 'ball-main'): BreakoutBall {
  const angle = -Math.PI / 2 + (Math.random() * 0.4 - 0.2); // roughly upward
  const speed = INITIAL_BALL_SPEED;

  return {
    id,
    x: paddle.x + paddle.width / 2,
    y: paddle.y - BALL_RADIUS - 2,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: BALL_RADIUS,
    speed,
  };
}

export function buildLevelBricks(levelNum: number): Brick[] {
  const presetIndex = Math.min(levelNum - 1, LEVEL_PRESETS.length - 1);
  const preset = LEVEL_PRESETS[presetIndex];

  const bricks: Brick[] = [];
  const paddingX = 14;
  const paddingY = 8;
  const marginTop = 60;
  const sideMargin = 30;

  const totalWidth = CANVAS_WIDTH - sideMargin * 2;
  const brickWidth = (totalWidth - (preset.cols - 1) * paddingX) / preset.cols;
  const brickHeight = 22;

  const powerUpTypes: PowerUpType[] = ['multiball', 'widepaddle', 'extralife'];

  for (let r = 0; r < preset.rows; r++) {
    for (let c = 0; c < preset.cols; c++) {
      const config = preset.pattern(levelNum, r, c);
      if (!config.type) continue;

      const maxHp = config.type === 'armored' ? 3 : config.type === 'strong' ? 2 : 1;
      const points = config.type === 'armored' ? 30 : config.type === 'strong' ? 20 : 10;

      // Assign random power-up with 20% probability
      let powerUp: PowerUpType | undefined;
      if (Math.random() < POWER_UP_DROP_CHANCE) {
        powerUp = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
      }

      bricks.push({
        id: `brick-${r}-${c}`,
        x: sideMargin + c * (brickWidth + paddingX),
        y: marginTop + r * (brickHeight + paddingY),
        width: brickWidth,
        height: brickHeight,
        type: config.type,
        maxHp,
        hp: maxHp,
        points,
        destroyed: false,
        color: config.color,
        powerUp,
      });
    }
  }

  return bricks;
}

export interface BreakoutPhysicsStepResult {
  balls: BreakoutBall[];
  bricks: Brick[];
  powerUps: ActivePowerUp[];
  scoreGained: number;
  bricksHitCount: number;
  powerUpsCollected: PowerUpType[];
  lostBall: boolean;
  hitPaddle: boolean;
  hitWall: boolean;
  destroyedBrickHp: number;
}

export function stepBreakoutPhysics(
  balls: BreakoutBall[],
  paddle: BreakoutPaddle,
  bricks: Brick[],
  powerUps: ActivePowerUp[],
  dt: number
): BreakoutPhysicsStepResult {
  let scoreGained = 0;
  let bricksHitCount = 0;
  let hitPaddle = false;
  let hitWall = false;
  let destroyedBrickHp = 0;
  const newDroppedPowerUps: ActivePowerUp[] = [];
  const powerUpsCollected: PowerUpType[] = [];

  let updatedBricks = [...bricks];

  // Update balls
  const updatedBalls: BreakoutBall[] = [];

  for (const b of balls) {
    let ball = { ...b };
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Left / Right Wall Collision
    if (ball.x - ball.radius <= 0) {
      ball.x = ball.radius;
      ball.vx = Math.abs(ball.vx);
      hitWall = true;
    } else if (ball.x + ball.radius >= CANVAS_WIDTH) {
      ball.x = CANVAS_WIDTH - ball.radius;
      ball.vx = -Math.abs(ball.vx);
      hitWall = true;
    }

    // Top Wall Collision
    if (ball.y - ball.radius <= 0) {
      ball.y = ball.radius;
      ball.vy = Math.abs(ball.vy);
      hitWall = true;
    }

    // Paddle Collision
    if (
      ball.vy > 0 &&
      ball.y + ball.radius >= paddle.y &&
      ball.y - ball.radius <= paddle.y + paddle.height &&
      ball.x + ball.radius >= paddle.x &&
      ball.x - ball.radius <= paddle.x + paddle.width
    ) {
      ball.y = paddle.y - ball.radius;
      // Normalized hit point on paddle: -1 (left edge) to 1 (right edge)
      const hitOffset = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      const clampedOffset = Math.max(-0.92, Math.min(0.92, hitOffset));

      // Angle between -75 deg and +75 deg
      const bounceAngle = clampedOffset * (Math.PI * 0.42);
      const nextSpeed = Math.min(MAX_BALL_SPEED, ball.speed + SPEED_INCREMENT_PER_HIT);

      ball.speed = nextSpeed;
      ball.vx = Math.sin(bounceAngle) * nextSpeed;
      ball.vy = -Math.cos(bounceAngle) * nextSpeed;
      hitPaddle = true;
    }

    // Bricks Collision Detection (Circle vs Rect)
    for (let i = 0; i < updatedBricks.length; i++) {
      const brick = updatedBricks[i];
      if (brick.destroyed) continue;

      // Find nearest point on rect to ball center
      const nearestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
      const nearestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));

      const dx = ball.x - nearestX;
      const dy = ball.y - nearestY;
      const distSq = dx * dx + dy * dy;

      if (distSq <= ball.radius * ball.radius) {
        // Collision confirmed!
        const nextHp = brick.hp - 1;
        const isDestroyed = nextHp <= 0;

        updatedBricks[i] = {
          ...brick,
          hp: nextHp,
          destroyed: isDestroyed,
        };

        scoreGained += brick.points;
        bricksHitCount++;
        destroyedBrickHp = brick.maxHp;

        // Bounce deflection direction based on which edge was struck
        const prevBallX = ball.x - ball.vx * dt;
        const prevBallY = ball.y - ball.vy * dt;

        if (prevBallX < brick.x || prevBallX > brick.x + brick.width) {
          ball.vx = -ball.vx;
        } else {
          ball.vy = -ball.vy;
        }

        // Spawn dropped power-up if destroyed
        if (isDestroyed && brick.powerUp) {
          newDroppedPowerUps.push({
            id: `pwr-${Date.now()}-${Math.random()}`,
            type: brick.powerUp,
            x: brick.x + brick.width / 2 - 12,
            y: brick.y + brick.height,
            vy: POWER_UP_FALL_SPEED,
            width: 24,
            height: 24,
          });
        }

        break; // one brick collision per ball frame
      }
    }

    // Keep ball if not lost below screen
    if (ball.y - ball.radius < 620) {
      updatedBalls.push(ball);
    }
  }

  // Update Falling Power-Ups
  const remainingPowerUps: ActivePowerUp[] = [];
  const allPowerUps = [...powerUps, ...newDroppedPowerUps];

  for (const pwr of allPowerUps) {
    const nextY = pwr.y + pwr.vy * dt;

    // Check paddle collection
    if (
      nextY + pwr.height >= paddle.y &&
      nextY <= paddle.y + paddle.height &&
      pwr.x + pwr.width >= paddle.x &&
      pwr.x <= paddle.x + paddle.width
    ) {
      powerUpsCollected.push(pwr.type);
    } else if (nextY < 620) {
      remainingPowerUps.push({ ...pwr, y: nextY });
    }
  }

  return {
    balls: updatedBalls,
    bricks: updatedBricks,
    powerUps: remainingPowerUps,
    scoreGained,
    bricksHitCount,
    powerUpsCollected,
    lostBall: updatedBalls.length === 0,
    hitPaddle,
    hitWall,
    destroyedBrickHp,
  };
}
