import {
  COURT_WIDTH,
  COURT_HEIGHT,
  BALL_RADIUS,
  INITIAL_BALL_SPEED,
  SPEED_INCREMENT_PER_HIT,
  MAX_BALL_SPEED,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_OFFSET_X,
  AI_CONFIGS,
} from './pong.constants';
import { Ball, Paddle, PongDifficulty } from './pong.types';

export function createInitialBall(serveDirection: 'left' | 'right' = 'right'): Ball {
  const angle = (Math.random() * 0.8 - 0.4) * Math.PI; // -0.4 to 0.4 rad (-72 to 72 deg)
  const dir = serveDirection === 'right' ? 1 : -1;
  const speed = INITIAL_BALL_SPEED;

  return {
    x: COURT_WIDTH / 2,
    y: COURT_HEIGHT / 2,
    vx: Math.cos(angle) * speed * dir,
    vy: Math.sin(angle) * speed,
    radius: BALL_RADIUS,
    speed,
  };
}

export function createPaddle(side: 'left' | 'right'): Paddle {
  const x = side === 'left' ? PADDLE_OFFSET_X : COURT_WIDTH - PADDLE_OFFSET_X - PADDLE_WIDTH;
  const y = (COURT_HEIGHT - PADDLE_HEIGHT) / 2;

  return {
    x,
    y,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    vy: 0,
  };
}

export interface PongStepResult {
  ball: Ball;
  p1: Paddle;
  p2: Paddle;
  scored: 'player1' | 'player2' | null;
  hitPaddle: boolean;
  hitWall: boolean;
  paddleHitPitch: number;
}

export function stepPongPhysics(
  ball: Ball,
  p1: Paddle,
  p2: Paddle,
  dt: number,
  mode: 'pve' | 'pvp',
  difficulty: PongDifficulty,
  aiTargetNoise: number
): PongStepResult {
  let newBall = { ...ball };
  let newP1 = { ...p1 };
  let newP2 = { ...p2 };
  let scored: 'player1' | 'player2' | null = null;
  let hitPaddle = false;
  let hitWall = false;
  let paddleHitPitch = 0;

  // Move Ball with delta time
  newBall.x += newBall.vx * dt;
  newBall.y += newBall.vy * dt;

  // Wall collisions (top / bottom)
  if (newBall.y - newBall.radius <= 0) {
    newBall.y = newBall.radius;
    newBall.vy = Math.abs(newBall.vy);
    hitWall = true;
  } else if (newBall.y + newBall.radius >= COURT_HEIGHT) {
    newBall.y = COURT_HEIGHT - newBall.radius;
    newBall.vy = -Math.abs(newBall.vy);
    hitWall = true;
  }

  // CPU AI update for Player 2 (Right paddle) in PVE mode
  if (mode === 'pve') {
    const ai = AI_CONFIGS[difficulty];
    // If ball is moving toward CPU
    if (newBall.vx > 0) {
      const targetCenter = newBall.y + aiTargetNoise;
      const paddleCenter = newP2.y + newP2.height / 2;
      const diff = targetCenter - paddleCenter;

      if (Math.abs(diff) > 8) {
        const moveStep = Math.sign(diff) * Math.min(Math.abs(diff) * ai.trackingFactor, ai.speed * dt);
        newP2.y = Math.max(0, Math.min(COURT_HEIGHT - newP2.height, newP2.y + moveStep));
      }
    } else {
      // Return gently toward center when ball moves away
      const courtCenter = COURT_HEIGHT / 2;
      const paddleCenter = newP2.y + newP2.height / 2;
      const diff = courtCenter - paddleCenter;
      if (Math.abs(diff) > 15) {
        const returnStep = Math.sign(diff) * Math.min(Math.abs(diff), (ai.speed * 0.4) * dt);
        newP2.y = Math.max(0, Math.min(COURT_HEIGHT - newP2.height, newP2.y + returnStep));
      }
    }
  }

  // Left Paddle Collision (Player 1)
  if (
    newBall.vx < 0 &&
    newBall.x - newBall.radius <= newP1.x + newP1.width &&
    newBall.x + newBall.radius >= newP1.x &&
    newBall.y >= newP1.y - newBall.radius &&
    newBall.y <= newP1.y + newP1.height + newBall.radius
  ) {
    newBall.x = newP1.x + newP1.width + newBall.radius;
    // Calculate normalized hit offset: -1 (top edge) to +1 (bottom edge)
    const relativeHit = (newBall.y - (newP1.y + newP1.height / 2)) / (newP1.height / 2);
    const clampedHit = Math.max(-1, Math.min(1, relativeHit));
    
    // Max bounce angle = 60 degrees (pi/3)
    const bounceAngle = clampedHit * (Math.PI / 3);
    const nextSpeed = Math.min(MAX_BALL_SPEED, newBall.speed + SPEED_INCREMENT_PER_HIT);

    newBall.speed = nextSpeed;
    newBall.vx = Math.cos(bounceAngle) * nextSpeed;
    newBall.vy = Math.sin(bounceAngle) * nextSpeed;
    hitPaddle = true;
    paddleHitPitch = Math.abs(clampedHit);
  }

  // Right Paddle Collision (Player 2 / CPU)
  if (
    newBall.vx > 0 &&
    newBall.x + newBall.radius >= newP2.x &&
    newBall.x - newBall.radius <= newP2.x + newP2.width &&
    newBall.y >= newP2.y - newBall.radius &&
    newBall.y <= newP2.y + newP2.height + newBall.radius
  ) {
    newBall.x = newP2.x - newBall.radius;
    // Calculate normalized hit offset
    const relativeHit = (newBall.y - (newP2.y + newP2.height / 2)) / (newP2.height / 2);
    const clampedHit = Math.max(-1, Math.min(1, relativeHit));
    
    const bounceAngle = clampedHit * (Math.PI / 3);
    const nextSpeed = Math.min(MAX_BALL_SPEED, newBall.speed + SPEED_INCREMENT_PER_HIT);

    newBall.speed = nextSpeed;
    newBall.vx = -Math.cos(bounceAngle) * nextSpeed;
    newBall.vy = Math.sin(bounceAngle) * nextSpeed;
    hitPaddle = true;
    paddleHitPitch = Math.abs(clampedHit);
  }

  // Check Goals / Scoring
  if (newBall.x < -newBall.radius * 2) {
    scored = 'player2';
  } else if (newBall.x > COURT_WIDTH + newBall.radius * 2) {
    scored = 'player1';
  }

  return {
    ball: newBall,
    p1: newP1,
    p2: newP2,
    scored,
    hitPaddle,
    hitWall,
    paddleHitPitch,
  };
}
