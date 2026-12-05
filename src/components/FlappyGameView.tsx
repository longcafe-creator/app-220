import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Copy,
  Check,
  Trophy,
  Gift,
  Home,
} from 'lucide-react';
import contentData from '../data/contentData.json';

interface FlappyGameViewProps {
  onBackToMenu: () => void;
}

declare global {
  interface Window {
    onFlappyVoucherWin?: (payload: {
      score: number;
      voucherCode: string;
      reward: string;
      timestamp: string;
    }) => void;
    onFlappyVoucherLose?: (payload: {
      score: number;
      timestamp: string;
    }) => void;
  }
}

// ==========================================
// CẤU HÌNH GAME (Dễ dàng điều chỉnh)
// ==========================================
const WIN_SCORE = contentData.game.winScore || 20;
const GRAVITY = 0.28; // Trọng lực nhẹ nhàng dễ kiểm soát
const JUMP_FORCE = -6.0; // Lực bay vừa phải
const PIPE_SPEED = 2.35; // Tốc độ ống hợp lý (~45-70s cho 20 ống)
const PIPE_GAP = 166; // Khoảng hở rộng cho khách hàng phổ thông
const PIPE_WIDTH = 56;
const PIPE_SPAWN_INTERVAL = 112; // Số frame chuẩn (60fps) giữa các ống
const VOUCHER_TEXT = contentData.game.voucherReward || 'Voucher 2 lít xăng';
const BRAND_NAME = contentData.game.brandName || 'VietinBank';
const GAME_TITLE = contentData.game.title;

const STORAGE_HIGH_SCORE = 'vtb_flappy_high_score';
const STORAGE_LAST_VOUCHER = 'vtb_flappy_last_voucher';

type GamePhase = 'START' | 'PLAYING' | 'LOST' | 'WON';

interface Pipe {
  x: number;
  topHeight: number;
  passed: boolean;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
}

export const FlappyGameView: React.FC<FlappyGameViewProps> = ({
  onBackToMenu,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<GamePhase>('START');
  const scoreRef = useRef<number>(0);
  const soundEnabledRef = useRef<boolean>(false);
  const animFrameRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<GamePhase>('START');
  const [score, setScore] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [voucherCode, setVoucherCode] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [shakeActive, setShakeActive] = useState<boolean>(false);

  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_HIGH_SCORE) || '0');
    } catch {
      return 0;
    }
  });
  const [lastVoucher, setLastVoucher] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_LAST_VOUCHER) || '';
    } catch {
      return '';
    }
  });

  // Trạng thái vật lý trong Canvas (logical coordinate space: 480x540)
  const LOGICAL_W = 480;
  const LOGICAL_H = 540;

  const gameStateRef = useRef({
    birdX: 110,
    birdY: 250,
    birdVy: 0,
    birdRadius: 17,
    pipes: [] as Pipe[],
    frameCount: 0,
    lastTime: 0,
    confetti: [] as ConfettiParticle[],
    voucherGeneratedForRun: false,
  });

  // Web Audio API thuần (không dùng thư viện ngoài)
  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = 'sine') => {
      if (!soundEnabledRef.current) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio errors
      }
    },
    []
  );

  // Sinh mã nhận quà VB-XXXXXX (6 số ngẫu nhiên)
  const generateVoucherCode = useCallback((): string => {
    const num = Math.floor(100000 + Math.random() * 900000);
    return `VB-${num}`;
  }, []);

  const copyVoucherCode = useCallback(async () => {
    if (!voucherCode) return;
    try {
      await navigator.clipboard.writeText(voucherCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [voucherCode]);

  const spawnConfetti = useCallback(() => {
    const colors = ['#d9232e', '#005993', '#f59e0b', '#10b981', '#ffffff'];
    const particles: ConfettiParticle[] = [];
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * (LOGICAL_H * 0.4) - 40,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 1.5,
        color: colors[i % colors.length],
        size: Math.random() * 6 + 4,
        rotation: Math.random() * Math.PI * 2,
      });
    }
    gameStateRef.current.confetti = particles;
  }, []);

  const resetGame = useCallback(() => {
    gameStateRef.current = {
      birdX: 110,
      birdY: LOGICAL_H * 0.45,
      birdVy: 0,
      birdRadius: 17,
      pipes: [],
      frameCount: 0,
      lastTime: 0,
      confetti: [],
      voucherGeneratedForRun: false,
    };
    scoreRef.current = 0;
    setScore(0);
    setVoucherCode('');
    setCopied(false);
    setShakeActive(false);
    phaseRef.current = 'START';
    setPhase('START');
  }, []);

  const endGame = useCallback(() => {
    if (phaseRef.current !== 'PLAYING') return;
    phaseRef.current = 'LOST';
    setPhase('LOST');
    setShakeActive(true);
    setTimeout(() => setShakeActive(false), 400);
    playTone(180, 0.25, 'sawtooth');

    const finalScore = scoreRef.current;
    try {
      const prevHigh = Number(localStorage.getItem(STORAGE_HIGH_SCORE) || '0');
      if (finalScore > prevHigh) {
        localStorage.setItem(STORAGE_HIGH_SCORE, String(finalScore));
        setHighScore(finalScore);
      }
    } catch {
      // Ignore storage error
    }

    if (typeof window.onFlappyVoucherLose === 'function') {
      window.onFlappyVoucherLose({
        score: finalScore,
        timestamp: new Date().toISOString(),
      });
    }
  }, [playTone]);

  const winGame = useCallback(() => {
    if (phaseRef.current !== 'PLAYING') return;
    if (gameStateRef.current.voucherGeneratedForRun) return;

    gameStateRef.current.voucherGeneratedForRun = true;
    phaseRef.current = 'WON';
    setPhase('WON');
    playTone(660, 0.15, 'triangle');
    setTimeout(() => playTone(880, 0.28, 'triangle'), 120);

    const code = generateVoucherCode();
    setVoucherCode(code);
    spawnConfetti();

    try {
      localStorage.setItem(STORAGE_HIGH_SCORE, String(WIN_SCORE));
      localStorage.setItem(STORAGE_LAST_VOUCHER, code);
      setHighScore(WIN_SCORE);
      setLastVoucher(code);
    } catch {
      // Ignore storage error
    }

    if (typeof window.onFlappyVoucherWin === 'function') {
      window.onFlappyVoucherWin({
        score: WIN_SCORE,
        voucherCode: code,
        reward: VOUCHER_TEXT,
        timestamp: new Date().toISOString(),
      });
    }
  }, [generateVoucherCode, playTone, spawnConfetti]);

  const startGame = useCallback(() => {
    resetGame();
    phaseRef.current = 'PLAYING';
    setPhase('PLAYING');
    gameStateRef.current.birdVy = JUMP_FORCE * 0.85;
    gameStateRef.current.lastTime = performance.now();
    playTone(440, 0.08);
  }, [playTone, resetGame]);

  const flap = useCallback(() => {
    if (phaseRef.current !== 'PLAYING') return;
    gameStateRef.current.birdVy = JUMP_FORCE;
    playTone(480, 0.07);
  }, [playTone]);

  // Keyboard support (Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (phaseRef.current === 'PLAYING') {
          flap();
        } else if (phaseRef.current === 'START') {
          startGame();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flap, startGame]);

  // Main Canvas Game Loop & Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;

    const drawScene = (dtFactor: number) => {
      const state = gameStateRef.current;

      // Update Physics if PLAYING
      if (phaseRef.current === 'PLAYING') {
        state.frameCount += dtFactor;
        state.birdVy += GRAVITY * dtFactor;
        state.birdY += state.birdVy * dtFactor;

        // Spawn Pipes
        const lastPipe = state.pipes[state.pipes.length - 1];
        if (
          state.pipes.length === 0 ||
          LOGICAL_W - lastPipe.x >= PIPE_SPEED * PIPE_SPAWN_INTERVAL
        ) {
          const minTop = 64;
          const maxTop = LOGICAL_H - PIPE_GAP - 96;
          const topHeight = minTop + Math.random() * (maxTop - minTop);
          state.pipes.push({
            x: LOGICAL_W + 20,
            topHeight,
            passed: false,
          });
        }

        // Move & Check Collision
        for (let i = state.pipes.length - 1; i >= 0; i--) {
          const pipe = state.pipes[i];
          pipe.x -= PIPE_SPEED * dtFactor;

          // Score check (prevent scoring past WIN_SCORE)
          if (
            !pipe.passed &&
            pipe.x + PIPE_WIDTH < state.birdX - state.birdRadius
          ) {
            pipe.passed = true;
            if (scoreRef.current < WIN_SCORE) {
              scoreRef.current += 1;
              setScore(scoreRef.current);
              playTone(620, 0.08);
              if (scoreRef.current >= WIN_SCORE) {
                winGame();
                break;
              }
            }
          }

          // AABB vs Circle simplified forgiving hitbox
          const hitMargin = 3;
          const birdLeft = state.birdX - state.birdRadius + hitMargin;
          const birdRight = state.birdX + state.birdRadius - hitMargin;
          const birdTop = state.birdY - state.birdRadius + hitMargin;
          const birdBottom = state.birdY + state.birdRadius - hitMargin;

          const inPipeX =
            birdRight > pipe.x && birdLeft < pipe.x + PIPE_WIDTH;
          if (inPipeX) {
            if (
              birdTop < pipe.topHeight ||
              birdBottom > pipe.topHeight + PIPE_GAP
            ) {
              endGame();
              break;
            }
          }

          if (pipe.x + PIPE_WIDTH < -40) {
            state.pipes.splice(i, 1);
          }
        }

        // Floor / Ceiling collision
        const groundY = LOGICAL_H - 38;
        if (
          state.birdY + state.birdRadius >= groundY ||
          state.birdY - state.birdRadius <= 0
        ) {
          endGame();
        }
      } else if (phaseRef.current === 'WON') {
        // Animate confetti
        state.confetti.forEach((p) => {
          p.x += p.vx * dtFactor;
          p.y += p.vy * dtFactor;
          p.rotation += 0.08 * dtFactor;
          if (p.y > LOGICAL_H) {
            p.y = -10;
            p.x = Math.random() * LOGICAL_W;
          }
        });
      }

      // Render Frame
      ctx.save();
      ctx.scale(dpr, dpr);

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      skyGrad.addColorStop(0, '#dbeafe');
      skyGrad.addColorStop(0.7, '#f0f9ff');
      skyGrad.addColorStop(1, '#fef9c3');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Soft decorative clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      [
        { x: 90, y: 85, r: 24 },
        { x: 260, y: 120, r: 28 },
        { x: 400, y: 72, r: 22 },
      ].forEach((c) => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.arc(c.x + c.r * 0.8, c.y + 4, c.r * 0.75, 0, Math.PI * 2);
        ctx.arc(c.x - c.r * 0.8, c.y + 6, c.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Pipes
      state.pipes.forEach((pipe) => {
        const pipeGrad = ctx.createLinearGradient(
          pipe.x,
          0,
          pipe.x + PIPE_WIDTH,
          0
        );
        pipeGrad.addColorStop(0, '#005993');
        pipeGrad.addColorStop(0.5, '#0284c7');
        pipeGrad.addColorStop(1, '#003865');

        ctx.fillStyle = pipeGrad;
        // Top pipe
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
        // Top cap
        ctx.fillStyle = '#d9232e';
        ctx.fillRect(pipe.x - 4, pipe.topHeight - 16, PIPE_WIDTH + 8, 16);

        // Bottom pipe
        const bottomY = pipe.topHeight + PIPE_GAP;
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, LOGICAL_H - bottomY - 38);
        // Bottom cap
        ctx.fillStyle = '#d9232e';
        ctx.fillRect(pipe.x - 4, bottomY, PIPE_WIDTH + 8, 16);
      });

      // Ground strip
      ctx.fillStyle = '#003865';
      ctx.fillRect(0, LOGICAL_H - 38, LOGICAL_W, 38);
      ctx.fillStyle = '#d9232e';
      ctx.fillRect(0, LOGICAL_H - 38, LOGICAL_W, 6);

      // Draw VietinBank Mascot / Flying Bank Card Bird
      ctx.save();
      ctx.translate(state.birdX, state.birdY);
      const tilt = Math.max(-0.45, Math.min(0.55, state.birdVy * 0.06));
      ctx.rotate(tilt);

      // Mascot body (rounded card-bird)
      ctx.fillStyle = '#005993';
      ctx.beginPath();
      ctx.arc(0, 0, state.birdRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Red accent wing
      ctx.fillStyle = '#d9232e';
      ctx.beginPath();
      const wingFlap =
        phaseRef.current === 'PLAYING' ? Math.sin(Date.now() * 0.02) * 3 : 0;
      ctx.ellipse(-4, 2 + wingFlap, 9, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(7, -5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(8.5, -5, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Golden beak
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(14, -1);
      ctx.lineTo(24, 3);
      ctx.lineTo(14, 7);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Draw Confetti on WIN
      if (phaseRef.current === 'WON') {
        state.confetti.forEach((p) => {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        });
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const state = gameStateRef.current;
      if (!state.lastTime) state.lastTime = now;
      const elapsedMs = Math.min(40, now - state.lastTime);
      state.lastTime = now;
      const dtFactor = elapsedMs / 16.6667;

      drawScene(dtFactor);
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [endGame, playTone, winGame]);

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
  };

  const getEncouragement = (currentScore: number): string => {
    if (currentScore >= WIN_SCORE) return contentData.game.encouragements.win;
    if (currentScore >= 15) return contentData.game.encouragements.from15to19;
    if (currentScore >= 10) return contentData.game.encouragements.from10to14;
    if (currentScore >= 5) return contentData.game.encouragements.from5to9;
    return contentData.game.encouragements.under5;
  };

  const progressPct = Math.min(100, Math.round((score / WIN_SCORE) * 100));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#005993] hover:text-[#003865] min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại menu chính</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {GAME_TITLE}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {contentData.game.subtitle}
        </p>
      </div>

      <div
        id="flappy-voucher-game"
        className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="text-base sm:text-lg font-bold text-[#003865] font-mono tabular-nums">
              Điểm: {score}/{WIN_SCORE}
            </div>
            <span className="text-xs sm:text-sm font-semibold text-[#005993]">
              {getEncouragement(score)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-600 tabular-nums">
              <Trophy className="w-4 h-4 text-amber-500" />
              Cao nhất: {highScore}/{WIN_SCORE}
            </span>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#005993]" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#005993] to-[#d9232e] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div
          className={`relative rounded-2xl overflow-hidden border border-slate-200 bg-sky-50 ${
            shakeActive ? 'flappy-shake-active' : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              e.preventDefault();
              if (phaseRef.current === 'PLAYING') {
                flap();
              }
            }}
            className="w-full aspect-[480/540] max-h-[540px] cursor-pointer"
          />

          {phase === 'START' && (
            <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-5">
              <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl">
                <div className="w-14 h-14 rounded-2xl bg-[#e8f3fa] text-[#005993] flex items-center justify-center mx-auto">
                  <Gift className="w-7 h-7 text-[#d9232e]" />
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#005993]">
                    {BRAND_NAME}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 text-balance">
                    {GAME_TITLE}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {contentData.game.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startGame}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#d9232e] text-white font-bold text-base hover:bg-[#b81b25] transition-colors shadow-sm"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>{contentData.game.startButton}</span>
                </button>
                <p className="text-xs font-medium text-slate-500">
                  {contentData.game.instruction}
                </p>
              </div>
            </div>
          )}

          {phase === 'LOST' && (
            <div className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-5">
              <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl">
                <div className="space-y-1.5">
                  <div className="text-sm font-bold text-[#d9232e]">
                    Rất tiếc, bạn đã vượt qua {score}/{WIN_SCORE} thử thách
                  </div>
                  <p className="text-sm text-slate-600">
                    {contentData.game.loseMessage}
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={startGame}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#005993] text-white font-bold text-sm hover:bg-[#003865] transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{contentData.game.retryButton}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetGame}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                  >
                    <Home className="w-4 h-4" />
                    <span>{contentData.game.homeButton}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'WON' && (
            <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-5">
              <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl border-2 border-amber-300">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Trophy className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-extrabold text-[#d9232e]">
                    {contentData.game.winTitle}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {contentData.game.winMessage}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#e8f3fa] border border-[#005993]/25 p-4 space-y-1">
                  <div className="text-xs font-semibold text-slate-500">
                    Mã nhận quà ({VOUCHER_TEXT})
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-[#003865] tracking-wider tabular-nums">
                    {voucherCode}
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {contentData.game.winInstruction}
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={copyVoucherCode}
                    className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#005993] text-white font-semibold text-sm hover:bg-[#003865] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{contentData.game.copyButton}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={startGame}
                    className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{contentData.game.retryButton}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {lastVoucher && (
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-medium text-slate-700">
              Mã gần nhất đã nhận ({VOUCHER_TEXT}):
            </span>
            <span className="font-mono font-bold text-[#003865] tabular-nums">
              {lastVoucher}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
