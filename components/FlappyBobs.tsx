import React, { useRef, useEffect, useState, useCallback } from 'react';
import { IMAGES } from '../constants';
import { Particle } from '../types';

const GRAVITY = 0.5;
const JUMP_STRENGTH = -9;
const PIPE_SPEED = 4;
const PIPE_SPAWN_RATE = 1400;
const BIRD_SIZE = 60;
const PIPE_WIDTH = 60;
const GAP_SIZE = 170;

export default function FlappyBobs() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 800 });

  // Game State Refs
  const birdPos = useRef({ y: 300, velocity: 0, rotation: 0 });
  const pipes = useRef<{ x: number; topHeight: number; passed: boolean }[]>([]);
  const particles = useRef<Particle[]>([]);
  const lastTime = useRef(0);
  const spawnTimer = useRef(0);
  const animationFrameId = useRef<number>(0);
  const birdImg = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Load High Score
  useEffect(() => {
    const saved = localStorage.getItem('flappy_highscore');
    if (saved) {
      setHighScore(parseInt(saved));
    }
  }, []);

  // Update High Score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('flappy_highscore', score.toString());
    }
  }, [score, highScore]);

  useEffect(() => {
    // Canvas sizing
    const updateSize = () => {
        if (containerRef.current) {
            setCanvasSize({
                width: containerRef.current.clientWidth,
                height: containerRef.current.clientHeight
            });
        }
    };
    window.addEventListener('resize', updateSize);
    updateSize();

    // Image Preloading
    const img = new Image();
    img.src = IMAGES.FLAPPY_CHAR;
    // Removing crossOrigin to prevent CORS blocking on some deployments
    // img.crossOrigin = "Anonymous"; 
    img.onload = () => {
        birdImg.current = img;
        setImageLoaded(true);
    };
    img.onerror = (e) => {
        console.error("Failed to load bird image:", e);
        // Fallback to false so red box shows if image fails
        setImageLoaded(false);
    };

    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playFartSound = useCallback(() => {
    try {
      const ctx = getAudioCtx();
      if (ctx.state === 'suspended') ctx.resume();

      const t = ctx.currentTime;
      
      // Main "brrrt" oscillator
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      // Randomize pitch slightly for variety
      const startFreq = 120 + Math.random() * 50;
      const endFreq = 40 + Math.random() * 20;
      
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.4);
      
      // Tremolo/Rumble to make it sound "flappy"
      const lfo = ctx.createOscillator();
      lfo.type = 'sawtooth';
      lfo.frequency.value = 25 + Math.random() * 10;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 80;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + 0.4);

      // Envelope
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(t);
      osc.stop(t + 0.4);

      // Add "wet" noise component for realism
      const bufferSize = ctx.sampleRate * 0.4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = ctx.createGain();
      
      // Lowpass filter for the noise
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;

      noiseGain.gain.setValueAtTime(0.2, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(t);

    } catch (e) {
      console.error("Sound error", e);
    }
  }, []);

  const spawnParticles = (x: number, y: number) => {
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2;
      particles.current.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed * 0.5 - 2, // Drift left
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color: `hsl(${Math.random() * 40 + 10}, 100%, 50%)`
      });
    }
  };

  const jump = useCallback(() => {
    if (gameOver) {
      resetGame();
      return;
    }
    if (!isPlaying) {
      setIsPlaying(true);
      lastTime.current = performance.now();
    }
    
    birdPos.current.velocity = JUMP_STRENGTH;
    playFartSound();
    spawnParticles(100, birdPos.current.y + BIRD_SIZE/2);
  }, [isPlaying, gameOver, playFartSound]);

  const resetGame = () => {
    birdPos.current = { y: canvasSize.height / 2, velocity: 0, rotation: 0 };
    pipes.current = [];
    particles.current = [];
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
    lastTime.current = performance.now();
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jump]);

  const update = useCallback((time: number) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Time calculations
    const deltaTime = time - lastTime.current;
    lastTime.current = time;

    // Clear Screen
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0f0f1a');
    gradient.addColorStop(1, '#2a0a2a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (isPlaying && !gameOver) {
      // Physics
      birdPos.current.velocity += GRAVITY;
      birdPos.current.y += birdPos.current.velocity;
      // Rotation
      birdPos.current.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (birdPos.current.velocity * 0.08)));

      // Pipe Spawning
      spawnTimer.current += deltaTime;
      if (spawnTimer.current > PIPE_SPAWN_RATE) {
        spawnTimer.current = 0;
        const minHeight = 50;
        const maxHeight = canvas.height - GAP_SIZE - minHeight;
        const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
        pipes.current.push({ x: canvas.width, topHeight, passed: false });
      }

      // Update Pipes
      pipes.current.forEach(p => p.x -= PIPE_SPEED);
      pipes.current = pipes.current.filter(p => p.x + PIPE_WIDTH > -10);

      // Update Particles
      particles.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.03;
      });
      particles.current = particles.current.filter(p => p.life > 0);

      // Collision
      const birdRect = {
        left: 100 + 10,
        right: 100 + BIRD_SIZE - 10,
        top: birdPos.current.y + 10,
        bottom: birdPos.current.y + BIRD_SIZE - 10
      };

      if (birdPos.current.y + BIRD_SIZE > canvas.height || birdPos.current.y < -BIRD_SIZE) {
        setGameOver(true);
      }

      pipes.current.forEach(p => {
        const inPipeHorizontal = birdRect.right > p.x && birdRect.left < p.x + PIPE_WIDTH;
        const hitTop = birdRect.top < p.topHeight;
        const hitBottom = birdRect.bottom > p.topHeight + GAP_SIZE;

        if (inPipeHorizontal && (hitTop || hitBottom)) {
          setGameOver(true);
        }

        if (!p.passed && birdRect.left > p.x + PIPE_WIDTH) {
          setScore(prev => prev + 1);
          p.passed = true;
        }
      });
    }

    // --- RENDER ---

    // Draw Particles
    ctx.save();
    particles.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (3 + Math.random() * 5), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Draw Pipes
    ctx.lineWidth = 3;
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#000';
    pipes.current.forEach(p => {
      // Top
      ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topHeight);
      ctx.strokeRect(p.x, 0, PIPE_WIDTH, p.topHeight);
      ctx.fillRect(p.x - 4, p.topHeight - 20, PIPE_WIDTH + 8, 20);
      ctx.strokeRect(p.x - 4, p.topHeight - 20, PIPE_WIDTH + 8, 20);
      
      // Bottom
      const bY = p.topHeight + GAP_SIZE;
      const bH = canvas.height - bY;
      ctx.fillRect(p.x, bY, PIPE_WIDTH, bH);
      ctx.strokeRect(p.x, bY, PIPE_WIDTH, bH);
      ctx.fillRect(p.x - 4, bY, PIPE_WIDTH + 8, 20);
      ctx.strokeRect(p.x - 4, bY, PIPE_WIDTH + 8, 20);
    });

    // Draw Bird
    ctx.save();
    ctx.translate(100 + BIRD_SIZE / 2, birdPos.current.y + BIRD_SIZE / 2);
    ctx.rotate(birdPos.current.rotation);
    
    // Draw Fire trail if moving up
    if (birdPos.current.velocity < 0) {
        ctx.beginPath();
        ctx.moveTo(-BIRD_SIZE/2, 10);
        ctx.lineTo(-BIRD_SIZE, 0);
        ctx.lineTo(-BIRD_SIZE/2, -10);
        ctx.fillStyle = 'orange';
        ctx.fill();
    }

    if (imageLoaded && birdImg.current) {
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_SIZE / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(birdImg.current, -BIRD_SIZE / 2, -BIRD_SIZE / 2, BIRD_SIZE, BIRD_SIZE);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f00';
      ctx.fillRect(-BIRD_SIZE / 2, -BIRD_SIZE / 2, BIRD_SIZE, BIRD_SIZE);
    }
    ctx.restore();

    animationFrameId.current = requestAnimationFrame(() => update(performance.now()));
  }, [isPlaying, gameOver, imageLoaded, canvasSize]);

  // Start Loop
  useEffect(() => {
    animationFrameId.current = requestAnimationFrame(() => update(performance.now()));
    return () => cancelAnimationFrame(animationFrameId.current);
  }, [update]);

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col items-center justify-center bg-gray-900 overflow-hidden" onMouseDown={jump} onTouchStart={jump}>
      <canvas 
        ref={canvasRef} 
        width={canvasSize.width} 
        height={canvasSize.height}
        className="block"
      />
      
      {/* Score */}
      <div className="absolute top-10 text-7xl font-black text-white drop-shadow-[4px_4px_0_#000] slang-font select-none z-10 pointer-events-none flex flex-col items-center">
        <span>{score}</span>
        <span className="text-xl text-yellow-400 font-mono mt-2 drop-shadow-md">BEST: {highScore}</span>
      </div>

      {!isPlaying && !gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-20 pointer-events-none">
          <div className="text-center animate-bounce">
            <h1 className="text-5xl font-black text-green-400 mb-4 slang-font drop-shadow-[0_0_10px_rgba(0,255,0,0.8)]">FLAPPY BOBS</h1>
            <p className="text-xl text-white font-mono">TAP TO FLY</p>
            <p className="text-xs text-green-300 mt-2">Beware of fart propulsion</p>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900/90 z-30">
          <div className="text-center p-8 border-4 border-white bg-black transform rotate-2 mx-4">
            <h2 className="text-4xl md:text-6xl font-black text-red-500 mb-2 slang-font leading-tight">MATERIAL NIKAL DIYA</h2>
            <p className="text-3xl text-yellow-400 mb-2 font-mono">SCORE: {score}</p>
            <p className="text-xl text-gray-400 mb-6 font-mono">BEST: {highScore}</p>
            <button 
              onClick={(e) => { e.stopPropagation(); resetGame(); }}
              className="px-8 py-3 bg-green-500 hover:bg-green-400 text-black font-black text-xl border-b-4 border-green-700 active:border-0 active:translate-y-1 transition-all"
            >
              TRY AGAIN BOZO
            </button>
          </div>
        </div>
      )}
    </div>
  );
}