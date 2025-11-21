import React, { useEffect, useRef } from 'react';
import Ball from './Ball';
import { getRandomColor } from '../utils';

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 1600;
const FINISH_HEIGHT = 160;
const GRAVITY = 0.35;
const DRAG = 0.995;
const MAX_SPEED = 14;

const obstacleColors = ['#4cc9f0', '#f72585', '#ffb703', '#7209b7'];

const createObstacles = (playerCount) => {
  const obstacles = [];
  const rows = 8;
  const columns = 6;
  const yGap = (CANVAS_HEIGHT - FINISH_HEIGHT - 200) / rows;
  const xGap = CANVAS_WIDTH / columns;

  for (let row = 1; row <= rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      if (Math.random() < 0.25) continue;
      const type = Math.random() > 0.6 ? 'bumper' : 'peg';
      const size = type === 'bumper' ? 36 : 18;
      const wobble = Math.random() * 15;
      obstacles.push({
        id: `${row}-${col}`,
        type,
        x: col * xGap + xGap / 2 + (Math.random() - 0.5) * xGap * 0.3,
        y: row * yGap + 80 + Math.sin(col) * 6,
        size,
        wobble,
        color: obstacleColors[(row + col) % obstacleColors.length]
      });
    }
  }

  for (let i = 0; i < Math.max(3, Math.floor(playerCount / 2)); i += 1) {
    obstacles.push({
      id: `spinner-${i}`,
      type: 'spinner',
      x: 120 + (i % 3) * 250,
      y: 180 + i * 140,
      size: 120,
      angle: Math.random() * Math.PI,
      spin: (Math.random() * 0.03 + 0.01) * (i % 2 === 0 ? 1 : -1),
      color: obstacleColors[(i + 2) % obstacleColors.length]
    });
  }

  return obstacles;
};

const clampSpeed = (value) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, value));

const circleHit = (ball, obstacle) => {
  const dx = ball.x - obstacle.x;
  const dy = ball.y - obstacle.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return dist < ball.radius + obstacle.size / 2;
};

const resolveCircleCollision = (ball, obstacle) => {
  const dx = ball.x - obstacle.x;
  const dy = ball.y - obstacle.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const overlap = ball.radius + obstacle.size / 2 - dist;
  if (overlap > 0) {
    const nx = dx / dist;
    const ny = dy / dist;
    ball.x += nx * overlap;
    ball.y += ny * overlap;
    const dot = ball.vx * nx + ball.vy * ny;
    ball.vx = clampSpeed(ball.vx - (1.2 * dot * nx));
    ball.vy = clampSpeed(ball.vy - (1.2 * dot * ny));
  }
};

const resolveSpinnerCollision = (ball, obstacle) => {
  const half = obstacle.size / 2;
  const s = Math.sin(obstacle.angle);
  const c = Math.cos(obstacle.angle);
  const relX = ball.x - obstacle.x;
  const relY = ball.y - obstacle.y;
  const rotatedX = relX * c + relY * s;
  const rotatedY = -relX * s + relY * c;

  if (Math.abs(rotatedX) <= half + ball.radius && Math.abs(rotatedY) <= 8 + ball.radius) {
    const nx = rotatedY > 0 ? 0 : 0;
    const ny = rotatedY > 0 ? 1 : -1;
    const worldNx = nx * c - ny * s;
    const worldNy = nx * s + ny * c;
    const dot = ball.vx * worldNx + ball.vy * worldNy;
    ball.vx = clampSpeed(ball.vx - (1.4 * dot * worldNx) + obstacle.spin * -worldNy * 180);
    ball.vy = clampSpeed(ball.vy - (1.4 * dot * worldNy) + obstacle.spin * worldNx * 180);
    ball.x += worldNx * (ball.radius + 2);
    ball.y += worldNy * (ball.radius + 2);
  }
};

const GameCanvas = ({ players, isRunning, onFinish, winningRanks }) => {
  const canvasRef = useRef(null);
  const finishedRef = useRef([]);

  useEffect(() => {
    if (!isRunning || players.length === 0) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    finishedRef.current = [];
    const balls = players.map((player, index) => {
      const spacing = CANVAS_WIDTH / (players.length + 1);
      const x = spacing * (index + 1);
      return new Ball(x, 40, 12, getRandomColor(), player.name);
    });

    const obstacles = createObstacles(players.length);

    const finishBall = (ball) => {
      if (ball.finished) return;
      ball.finished = true;
      const rank = finishedRef.current.length + 1;
      finishedRef.current.push({ name: ball.name, rank });
      onFinish({ name: ball.name, rank });
    };

    const drawFinishArea = () => {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, CANVAS_HEIGHT - FINISH_HEIGHT, CANVAS_WIDTH, FINISH_HEIGHT);
      ctx.strokeStyle = '#0ea5e9';
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_HEIGHT - FINISH_HEIGHT);
      ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - FINISH_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 18px Pretendard, Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('골인 존', 16, CANVAS_HEIGHT - FINISH_HEIGHT + 32);
      ctx.font = '14px Pretendard, Inter, sans-serif';
      ctx.fillText(`당첨 등수: ${winningRanks.join(', ')}등`, 16, CANVAS_HEIGHT - FINISH_HEIGHT + 60);
    };

    const drawObstacle = (obstacle) => {
      if (obstacle.type === 'spinner') {
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y);
        ctx.rotate(obstacle.angle);
        ctx.fillStyle = obstacle.color;
        ctx.fillRect(-obstacle.size / 2, -6, obstacle.size, 12);
        ctx.beginPath();
        ctx.arc(-obstacle.size / 2, 0, 10, 0, Math.PI * 2);
        ctx.arc(obstacle.size / 2, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.fillStyle = obstacle.color;
        ctx.arc(obstacle.x, obstacle.y + Math.sin(Date.now() * 0.002) * obstacle.wobble, obstacle.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      gradient.addColorStop(0, '#0f172a');
      gradient.addColorStop(1, '#1f2937');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      drawFinishArea();

      obstacles.forEach((obstacle) => {
        if (obstacle.type === 'spinner') {
          obstacle.angle += obstacle.spin;
        }
        drawObstacle(obstacle);
      });

      balls.forEach((ball) => {
        if (!ball.finished) {
          ball.update(GRAVITY, DRAG, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT });
          ball.vx = clampSpeed(ball.vx);
          ball.vy = clampSpeed(ball.vy);

          obstacles.forEach((obstacle) => {
            if (obstacle.type === 'spinner') {
              resolveSpinnerCollision(ball, obstacle);
            } else if (circleHit(ball, obstacle)) {
              resolveCircleCollision(ball, obstacle);
            }
          });

          if (ball.y + ball.radius >= CANVAS_HEIGHT - FINISH_HEIGHT) {
            ball.y = CANVAS_HEIGHT - FINISH_HEIGHT - ball.radius;
            finishBall(ball);
          }
        }

        ball.draw(ctx);
      });

      animationId = requestAnimationFrame(tick);
    };

    let animationId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isRunning, onFinish, players, winningRanks]);

  return (
    <div className="canvas-wrapper">
      <canvas ref={canvasRef} className="game-canvas" />
    </div>
  );
};

export default GameCanvas;
