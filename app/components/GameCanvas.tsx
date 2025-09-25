'use client';

import { useEffect, useRef, useState } from 'react';

interface Position {
  x: number;
  y: number;
}

interface Tank extends Position {
  id: number;
  direction: 'up' | 'down' | 'left' | 'right';
  color: string;
  isPlayer?: boolean;
}

interface Bullet extends Position {
  id: number;
  direction: 'up' | 'down' | 'left' | 'right';
  ownerId: number;
}

interface GameCanvasProps {
  gameState: 'start' | 'playing' | 'paused' | 'gameOver';
  setGameState: (state: 'start' | 'playing' | 'paused' | 'gameOver') => void;
  score: number;
  setScore: (score: number) => void;
  level: number;
  setLevel: (level: number) => void;
  lives: number;
  setLives: (lives: number) => void;
}

export default function GameCanvas({
  gameState,
  setGameState,
  score,
  setScore,
  level,
  setLevel,
  lives,
  setLives
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerTankRef = useRef<Tank>({ 
    id: 1, 
    x: 400, 
    y: 500, 
    direction: 'up', 
    color: '#4ade80',
    isPlayer: true
  });
  const enemyTanksRef = useRef<Tank[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const keysPressedRef = useRef<Set<string>>(new Set());
  const lastShotTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const lastEnemySpawnTimeRef = useRef<number>(0);
  
  // Initialize game
  useEffect(() => {
    if (gameState === 'playing') {
      startGame();
    } else {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [gameState]);
  
  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressedRef.current.add(e.key.toLowerCase());
      
      // Space to shoot
      if (e.key === ' ' && gameState === 'playing') {
        e.preventDefault();
        const now = Date.now();
        if (now - lastShotTimeRef.current > 300) { // Limit shooting rate
          shootBullet(playerTankRef.current);
          lastShotTimeRef.current = now;
        }
      }
      
      // Pause with P key
      if (e.key === 'p' && gameState === 'playing') {
        setGameState('paused');
      } else if (e.key === 'p' && gameState === 'paused') {
        setGameState('playing');
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);
  
  const startGame = () => {
    // Reset game state
    playerTankRef.current = { 
      id: 1, 
      x: 400, 
      y: 500, 
      direction: 'up', 
      color: '#4ade80',
      isPlayer: true
    };
    enemyTanksRef.current = [];
    bulletsRef.current = [];
    lastShotTimeRef.current = 0;
    lastEnemySpawnTimeRef.current = 0;
    
    // Start game loop
    gameLoop();
  };
  
  const spawnEnemyTank = () => {
    // Limit to 20 enemy tanks
    if (enemyTanksRef.current.length >= 20) return;
    
    // Spawn at random positions at the top
    const x = Math.random() * 760 + 20;
    const id = Date.now();
    
    enemyTanksRef.current.push({
      id,
      x,
      y: 20,
      direction: 'down',
      color: '#f87171'
    });
  };
  
  const shootBullet = (tank: Tank) => {
    const bulletId = Date.now();
    let bulletX = tank.x;
    let bulletY = tank.y;
    
    // Position bullet at the front of the tank based on direction
    switch (tank.direction) {
      case 'up':
        bulletX = tank.x + 15;
        bulletY = tank.y - 5;
        break;
      case 'down':
        bulletX = tank.x + 15;
        bulletY = tank.y + 35;
        break;
      case 'left':
        bulletX = tank.x - 5;
        bulletY = tank.y + 15;
        break;
      case 'right':
        bulletX = tank.x + 35;
        bulletY = tank.y + 15;
        break;
    }
    
    bulletsRef.current.push({
      id: bulletId,
      x: bulletX,
      y: bulletY,
      direction: tank.direction,
      ownerId: tank.id
    });
  };
  
  const updatePlayerTank = () => {
    const tank = playerTankRef.current;
    const speed = 3;
    const keys = keysPressedRef.current;
    
    // Update direction based on keys
    if (keys.has('w') || keys.has('arrowup')) {
      tank.direction = 'up';
    } else if (keys.has('s') || keys.has('arrowdown')) {
      tank.direction = 'down';
    } else if (keys.has('a') || keys.has('arrowleft')) {
      tank.direction = 'left';
    } else if (keys.has('d') || keys.has('arrowright')) {
      tank.direction = 'right';
    }
    
    // Move tank based on keys
    if (keys.has('w') || keys.has('arrowup')) {
      tank.y = Math.max(20, tank.y - speed);
    }
    if (keys.has('s') || keys.has('arrowdown')) {
      tank.y = Math.min(560, tank.y + speed);
    }
    if (keys.has('a') || keys.has('arrowleft')) {
      tank.x = Math.max(20, tank.x - speed);
    }
    if (keys.has('d') || keys.has('arrowright')) {
      tank.x = Math.min(760, tank.x + speed);
    }
  };
  
  const updateEnemyTanks = () => {
    enemyTanksRef.current.forEach(tank => {
      // Simple AI: move toward player
      const player = playerTankRef.current;
      const dx = player.x - tank.x;
      const dy = player.y - tank.y;
      
      // Update direction based on player position
      if (Math.abs(dx) > Math.abs(dy)) {
        tank.direction = dx > 0 ? 'right' : 'left';
      } else {
        tank.direction = dy > 0 ? 'down' : 'up';
      }
      
      // Move tank
      const speed = 1;
      switch (tank.direction) {
        case 'up':
          tank.y = Math.max(20, tank.y - speed);
          break;
        case 'down':
          tank.y = Math.min(560, tank.y + speed);
          break;
        case 'left':
          tank.x = Math.max(20, tank.x - speed);
          break;
        case 'right':
          tank.x = Math.min(760, tank.x + speed);
          break;
      }
      
      // Random shooting
      if (Math.random() < 0.01) {
        shootBullet(tank);
      }
    });
  };
  
  const updateBullets = () => {
    const bulletSpeed = 5;
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      // Move bullet
      switch (bullet.direction) {
        case 'up':
          bullet.y -= bulletSpeed;
          break;
        case 'down':
          bullet.y += bulletSpeed;
          break;
        case 'left':
          bullet.x -= bulletSpeed;
          break;
        case 'right':
          bullet.x += bulletSpeed;
          break;
      }
      
      // Remove bullets that go off-screen
      if (bullet.x < 0 || bullet.x > 800 || bullet.y < 0 || bullet.y > 600) {
        return false;
      }
      
      return true;
    });
  };
  
  const checkCollisions = () => {
    // Check bullet collisions
    bulletsRef.current = bulletsRef.current.filter(bullet => {
      let hit = false;
      
      // Check if bullet hits player
      if (bullet.ownerId !== 1) { // Enemy bullet
        const player = playerTankRef.current;
        if (
          bullet.x > player.x && 
          bullet.x < player.x + 30 && 
          bullet.y > player.y && 
          bullet.y < player.y + 30
        ) {
          // Player hit
          hit = true;
          const newLives = lives - 1;
          setLives(newLives);
          if (newLives <= 0) {
            setGameState('gameOver');
          }
        }
      } 
      // Check if bullet hits enemy
      else {
        enemyTanksRef.current = enemyTanksRef.current.filter(tank => {
          if (
            bullet.x > tank.x && 
            bullet.x < tank.x + 30 && 
            bullet.y > tank.y && 
            bullet.y < tank.y + 30
          ) {
            // Enemy hit
            hit = true;
            setScore(score + 100);
            return false; // Remove enemy tank
          }
          return true;
        });
      }
      
      return !hit; // Remove bullet if it hit something
    });
  };
  
  const gameLoop = () => {
    if (gameState !== 'playing') return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    for (let i = 0; i <= canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= canvas.height; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }
    
    // Update game objects
    const currentTime = Date.now();
    
    // Spawn enemy tanks periodically
    if (currentTime - lastEnemySpawnTimeRef.current > 2000) {
      spawnEnemyTank();
      lastEnemySpawnTimeRef.current = currentTime;
    }
    
    updatePlayerTank();
    updateEnemyTanks();
    updateBullets();
    checkCollisions();
    
    // Draw player tank
    const player = playerTankRef.current;
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, 30, 30);
    
    // Draw tank barrel based on direction
    ctx.fillStyle = '#22c55e';
    switch (player.direction) {
      case 'up':
        ctx.fillRect(player.x + 12, player.y - 5, 6, 10);
        break;
      case 'down':
        ctx.fillRect(player.x + 12, player.y + 25, 6, 10);
        break;
      case 'left':
        ctx.fillRect(player.x - 5, player.y + 12, 10, 6);
        break;
      case 'right':
        ctx.fillRect(player.x + 25, player.y + 12, 10, 6);
        break;
    }
    
    // Draw enemy tanks
    enemyTanksRef.current.forEach(tank => {
      ctx.fillStyle = tank.color;
      ctx.fillRect(tank.x, tank.y, 30, 30);
      
      // Draw tank barrel based on direction
      ctx.fillStyle = '#ef4444';
      switch (tank.direction) {
        case 'up':
          ctx.fillRect(tank.x + 12, tank.y - 5, 6, 10);
          break;
        case 'down':
          ctx.fillRect(tank.x + 12, tank.y + 25, 6, 10);
          break;
        case 'left':
          ctx.fillRect(tank.x - 5, tank.y + 12, 10, 6);
          break;
        case 'right':
          ctx.fillRect(tank.x + 25, tank.y + 12, 10, 6);
          break;
      }
    });
    
    // Draw bullets
    bulletsRef.current.forEach(bullet => {
      ctx.fillStyle = bullet.ownerId === 1 ? '#86efac' : '#fca5a5';
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Continue game loop
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  };
  
  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      className="w-full h-full bg-slate-900 rounded-lg border-2 border-white/20"
    />
  );
}