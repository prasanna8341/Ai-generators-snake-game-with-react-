import React, { useEffect, useRef, useState, useCallback } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [status, setStatus] = useState<'PLAYING' | 'PAUSED' | 'GAME_OVER'>('PLAYING');

  const state = useRef({
    snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
    dir: { x: 0, y: -1 },
    nextDir: { x: 0, y: -1 },
    food: { x: 5, y: 5 },
    lastMove: 0,
    moveInterval: 80,
    particles: [] as Particle[],
    shake: 0,
    glitchFrames: 0,
    status: 'PLAYING' as 'PLAYING' | 'PAUSED' | 'GAME_OVER',
    score: 0
  });

  const reqRef = useRef<number>(0);

  const spawnParticles = useCallback((x: number, y: number, color: string, count: number = 15) => {
    for (let i = 0; i < count; i++) {
      state.current.particles.push({
        x: x * CELL_SIZE + CELL_SIZE / 2,
        y: y * CELL_SIZE + CELL_SIZE / 2,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        life: 20 + Math.random() * 20,
        maxLife: 40,
        color: color,
        size: 2 + Math.random() * 6
      });
    }
  }, []);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!state.current.snake.some(s => s.x === newFood.x && s.y === newFood.y)) {
        break;
      }
    }
    state.current.food = newFood;
  }, []);

  const resetGame = useCallback(() => {
    state.current.snake = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
    state.current.dir = { x: 0, y: -1 };
    state.current.nextDir = { x: 0, y: -1 };
    state.current.score = 0;
    state.current.status = 'PLAYING';
    state.current.particles = [];
    state.current.shake = 15;
    state.current.glitchFrames = 15;
    generateFood();
    setScore(0);
    setStatus('PLAYING');
  }, [generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const { dir, status: currentStatus } = state.current;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd'].includes(e.key) || e.key.startsWith('Arrow')) {
        e.preventDefault();
      }

      if (currentStatus === 'GAME_OVER') return;

      switch (e.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
          if (dir.y !== 1) state.current.nextDir = { x: 0, y: -1 };
          break;
        case 'arrowdown':
        case 's':
          if (dir.y !== -1) state.current.nextDir = { x: 0, y: 1 };
          break;
        case 'arrowleft':
        case 'a':
          if (dir.x !== 1) state.current.nextDir = { x: -1, y: 0 };
          break;
        case 'arrowright':
        case 'd':
          if (dir.x !== -1) state.current.nextDir = { x: 1, y: 0 };
          break;
        case ' ':
        case 'p':
          if (currentStatus === 'PLAYING') {
            state.current.status = 'PAUSED';
            setStatus('PAUSED');
          } else if (currentStatus === 'PAUSED') {
            state.current.status = 'PLAYING';
            setStatus('PLAYING');
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const loop = (time: number) => {
      reqRef.current = requestAnimationFrame(loop);
      // const deltaTime = time - lastTime;
      lastTime = time;

      const s = state.current;

      // Update Logic
      if (s.status === 'PLAYING') {
        if (time - s.lastMove > s.moveInterval) {
          s.lastMove = time;
          s.dir = s.nextDir;

          const head = s.snake[0];
          const newHead = { x: head.x + s.dir.x, y: head.y + s.dir.y };

          // Wall collision
          if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
            s.status = 'GAME_OVER';
            s.shake = 25;
            s.glitchFrames = 40;
            setStatus('GAME_OVER');
            spawnParticles(head.x, head.y, '#ff00ff', 40);
          }
          // Self collision
          else if (s.snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
            s.status = 'GAME_OVER';
            s.shake = 25;
            s.glitchFrames = 40;
            setStatus('GAME_OVER');
            spawnParticles(head.x, head.y, '#ff00ff', 40);
          } else {
            s.snake.unshift(newHead);

            // Food collision
            if (newHead.x === s.food.x && newHead.y === s.food.y) {
              s.score += 10;
              setScore(s.score);
              setHighScore(prev => Math.max(prev, s.score));
              s.shake = 8;
              s.glitchFrames = 5;
              spawnParticles(s.food.x, s.food.y, '#ff00ff', 20);
              generateFood();
            } else {
              s.snake.pop();
            }
          }
        }
      }

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      // Update Shake
      if (s.shake > 0.1) s.shake *= 0.85;
      else s.shake = 0;

      // --- DRAWING ---
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      ctx.save();
      if (s.shake > 0) {
        const dx = (Math.random() - 0.5) * s.shake;
        const dy = (Math.random() - 0.5) * s.shake;
        ctx.translate(dx, dy);
      }

      // Grid
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      }
      ctx.stroke();

      // Food
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff00ff';
      ctx.fillStyle = '#ff00ff';
      const pulse = Math.sin(time / 100) * 3;
      ctx.fillRect(s.food.x * CELL_SIZE + 2 - pulse/2, s.food.y * CELL_SIZE + 2 - pulse/2, CELL_SIZE - 4 + pulse, CELL_SIZE - 4 + pulse);

      // Snake
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00ffff';
      s.snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? '#ffffff' : '#00ffff';
        ctx.fillRect(seg.x * CELL_SIZE + 1, seg.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      });

      // Particles
      ctx.shadowBlur = 8;
      ctx.font = '10px "VT323", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const chars = ['0', '1', 'X', 'ERR', 'NULL', '0xFF'];
      s.particles.forEach(p => {
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        if (Math.random() > 0.5) {
          ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
        } else {
          const char = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(char, p.x, p.y);
        }
      });
      ctx.globalAlpha = 1.0;

      // Glitch Effect
      if (s.glitchFrames > 0) {
        s.glitchFrames--;
        if (Math.random() > 0.3) {
          const sliceY = Math.random() * CANVAS_SIZE;
          const sliceH = Math.random() * 40 + 5;
          const shiftX = (Math.random() - 0.5) * 30;
          
          // Draw chromatic aberration blocks
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 255, 255, 0.3)' : 'rgba(255, 0, 255, 0.3)';
          ctx.fillRect(0, sliceY, CANVAS_SIZE, sliceH);
          
          // Simulate tearing by shifting a slice
          try {
            const imgData = ctx.getImageData(0, sliceY, CANVAS_SIZE, sliceH);
            ctx.putImageData(imgData, shiftX, sliceY);
          } catch(e) { /* ignore cross-origin errors */ }
        }
      }

      ctx.restore();
    };

    reqRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(reqRef.current);
  }, [spawnParticles, generateFood]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4 font-digital">
      {/* Score Header */}
      <div className="flex justify-between items-center w-full mb-6 px-4 py-2 bg-black border-4 border-[#00ffff] shadow-[4px_4px_0px_#ff00ff]">
        <div className="flex flex-col">
          <span className="text-[#ff00ff] text-xl uppercase tracking-widest">DATA_FRAGMENTS</span>
          <span 
            className="text-6xl font-bold text-[#00ffff] glitch-text"
            data-text={score.toString().padStart(4, '0')}
          >
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        
        <div className="hidden sm:flex flex-col items-center justify-center px-4">
          <span className="text-[#00ffff] text-sm uppercase tracking-widest mb-1">MEM_USAGE</span>
          <div className="w-32 h-4 border-2 border-[#ff00ff] bg-black relative overflow-hidden">
            <div 
              className="absolute top-0 left-0 h-full bg-[#ff00ff] transition-all duration-75"
              style={{ width: `${Math.min(100, 10 + score * 2 + Math.random() * 10)}%` }}
            />
          </div>
          <span className="text-[#ff00ff] text-xs mt-1 animate-pulse">
            0x{Math.floor(Math.random() * 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0')}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-[#00ffff] text-xl uppercase tracking-widest">MAX_CAPACITY</span>
          <span 
            className="text-6xl font-bold text-[#ff00ff] glitch-text"
            data-text={highScore.toString().padStart(4, '0')}
          >
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative p-1 bg-[#ff00ff] w-full max-w-[500px] aspect-square">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="w-full h-full bg-black border-4 border-[#00ffff] block"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Overlays */}
        {(status === 'GAME_OVER' || status === 'PAUSED') && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 border-4 border-[#ff00ff] screen-tear m-1">
            <h2 
              className={`text-6xl font-black mb-4 tracking-widest glitch-text ${status === 'GAME_OVER' ? 'text-[#ff00ff]' : 'text-[#00ffff]'}`}
              data-text={status === 'GAME_OVER' ? 'CRITICAL_FAIL' : 'SYS_PAUSED'}
            >
              {status === 'GAME_OVER' ? 'CRITICAL_FAIL' : 'SYS_PAUSED'}
            </h2>
            <p className="text-[#00ffff] mb-8 text-2xl tracking-widest bg-[#ff00ff] text-black px-2">
              {status === 'GAME_OVER' ? `ERR_CODE: ${score}` : 'AWAITING_RESUME'}
            </p>
            {status === 'GAME_OVER' && (
              <button
                onClick={resetGame}
                className="px-8 py-2 bg-black border-4 border-[#00ffff] text-[#00ffff] text-3xl font-bold tracking-widest uppercase hover:bg-[#00ffff] hover:text-black transition-none shadow-[6px_6px_0px_#ff00ff] active:shadow-none active:translate-x-[6px] active:translate-y-[6px]"
              >
                REBOOT_SYS
              </button>
            )}
          </div>
        )}
      </div>

      {/* Controls Hint */}
      <div className="mt-8 text-center text-[#ff00ff] text-2xl tracking-widest border-2 border-[#00ffff] p-4 bg-black shadow-[-4px_4px_0px_#00ffff] w-full max-w-[500px]">
        <p>INPUT: <span className="text-[#00ffff] bg-[#ff00ff]/20 px-2">W A S D</span> || <span className="text-[#00ffff] bg-[#ff00ff]/20 px-2">ARROWS</span></p>
        <p className="mt-2">INTERRUPT: <span className="text-black bg-[#ff00ff] px-2">SPACE</span></p>
      </div>
    </div>
  );
}

