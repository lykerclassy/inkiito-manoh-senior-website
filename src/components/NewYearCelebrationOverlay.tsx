import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';
import type { SchoolProfile } from '../types/school';

// Production East Africa Time (EAT = UTC+3) schedule
export const NY_COUNTDOWN_START_MS = new Date('2026-12-31T23:50:00+03:00').getTime();
export const NY_MIDNIGHT_2027_MS = new Date('2027-01-01T00:00:00+03:00').getTime();
export const NY_CELEBRATION_END_MS = new Date('2027-01-02T00:00:00+03:00').getTime();

const CELEBRATION_DISMISS_KEY = 'inkiito_ny2027_celebration_done_v2';
const SOUND_MUTE_KEY = 'inkiito_ny2027_sound_muted_v1';

// High-contrast jewel tones so fireworks stay vivid over both white hero & dark navy sections
const FIREWORK_PALETTES = [
  ['#C81E2B', '#E11D48', '#F59E0B', '#D97706'],
  ['#D97706', '#F59E0B', '#B45309', '#DC2626'],
  ['#1D4ED8', '#2563EB', '#D97706', '#0E233F'],
  ['#059669', '#0F766E', '#D97706', '#10B981'],
  ['#7C3AED', '#C81E2B', '#D97706', '#2563EB'],
];

interface BalloonSpec {
  id: number;
  leftPct: number;
  color: string;
  highlight: string;
  rimColor: string;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  tiltDeg: number;
}

const BALLOONS: BalloonSpec[] = [
  { id: 1, leftPct: 3, color: '#9F1239', highlight: '#F43F5E', rimColor: '#6B0C26', sizePx: 56, durationSec: 12.5, delaySec: 0, driftPx: 26, tiltDeg: -5 },
  { id: 2, leftPct: 12, color: '#D99B26', highlight: '#FDE68A', rimColor: '#9E6E10', sizePx: 48, durationSec: 14, delaySec: 1.6, driftPx: -20, tiltDeg: 4 },
  { id: 3, leftPct: 22, color: '#0E233F', highlight: '#3B6599', rimColor: '#071324', sizePx: 58, durationSec: 13.5, delaySec: 3.4, driftPx: 22, tiltDeg: -3 },
  { id: 4, leftPct: 33, color: '#0F766E', highlight: '#2DD4BF', rimColor: '#0B524C', sizePx: 46, durationSec: 15, delaySec: 0.7, driftPx: -24, tiltDeg: 5 },
  { id: 5, leftPct: 45, color: '#B91C1C', highlight: '#F87171', rimColor: '#7F1D1D', sizePx: 50, durationSec: 13, delaySec: 4.8, driftPx: 18, tiltDeg: -4 },
  { id: 6, leftPct: 56, color: '#E5B84B', highlight: '#FEF3C7', rimColor: '#A17A1D', sizePx: 48, durationSec: 14.8, delaySec: 2.3, driftPx: -18, tiltDeg: 3 },
  { id: 7, leftPct: 68, color: '#1D4ED8', highlight: '#60A5FA', rimColor: '#1E3A8A', sizePx: 54, durationSec: 13.2, delaySec: 1.1, driftPx: 24, tiltDeg: -4 },
  { id: 8, leftPct: 79, color: '#9F1239', highlight: '#FB7185', rimColor: '#6B0C26', sizePx: 52, durationSec: 14.4, delaySec: 3.9, driftPx: -22, tiltDeg: 4 },
  { id: 9, leftPct: 88, color: '#0F766E', highlight: '#5EEAD4', rimColor: '#0B524C', sizePx: 50, durationSec: 12.8, delaySec: 0.4, driftPx: -18, tiltDeg: -3 },
  { id: 10, leftPct: 94, color: '#D99B26', highlight: '#FDE68A', rimColor: '#9E6E10', sizePx: 44, durationSec: 15.6, delaySec: 2.9, driftPx: -26, tiltDeg: 5 },
  { id: 11, leftPct: 17, color: '#7C3AED', highlight: '#C4B5FD', rimColor: '#4C1D95', sizePx: 46, durationSec: 15.2, delaySec: 5.5, driftPx: 16, tiltDeg: -2 },
  { id: 12, leftPct: 73, color: '#0E233F', highlight: '#60A5FA', rimColor: '#071324', sizePx: 48, durationSec: 16, delaySec: 6.1, driftPx: -20, tiltDeg: 3 },
];

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  palette: string[];
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

type CelebrationPhase = 'inactive' | 'countdown' | 'celebrating';

// Lightweight Web Audio API synthesizer for tasteful firework pops, whooshes, countdown ticks & chime
function createCelebrationAudio() {
  let ctx: AudioContext | null = null;
  let noiseBuffer: AudioBuffer | null = null;

  const ensureContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      if (!ctx) {
        ctx = new AudioCtor();
      }
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (!noiseBuffer) {
        const len = Math.floor(ctx.sampleRate * 1.2);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }
        noiseBuffer = buf;
      }
      return ctx;
    } catch {
      return null;
    }
  };

  return {
    unlock: () => {
      ensureContext();
    },
    playTick: (urgent = false) => {
      const ac = ensureContext();
      if (!ac || ac.state !== 'running') return;
      try {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(urgent ? 880 : 620, now);
        osc.frequency.exponentialRampToValueAtTime(urgent ? 660 : 420, now + 0.08);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(urgent ? 0.14 : 0.08, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.14);
      } catch {
        // Ignore audio errors
      }
    },
    playFanfare: () => {
      const ac = ensureContext();
      if (!ac || ac.state !== 'running') return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 warm chime
        notes.forEach((freq, idx) => {
          const start = ac.currentTime + idx * 0.11;
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.11, start + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(start);
          osc.stop(start + 0.9);
        });
      } catch {
        // Ignore audio errors
      }
    },
    playLaunch: () => {
      const ac = ensureContext();
      if (!ac || !noiseBuffer || ac.state !== 'running') return;
      try {
        const now = ac.currentTime;
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(550, now);
        filter.frequency.exponentialRampToValueAtTime(1900, now + 0.35);
        filter.Q.value = 3.5;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        src.start(now);
        src.stop(now + 0.42);
      } catch {
        // Ignore audio errors
      }
    },
    playBurst: () => {
      const ac = ensureContext();
      if (!ac || !noiseBuffer || ac.state !== 'running') return;
      try {
        const now = ac.currentTime;
        // Soft warm boom
        const boom = ac.createBufferSource();
        boom.buffer = noiseBuffer;
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, now);
        lp.frequency.exponentialRampToValueAtTime(85, now + 0.45);
        const boomGain = ac.createGain();
        boomGain.gain.setValueAtTime(0.001, now);
        boomGain.gain.linearRampToValueAtTime(0.13, now + 0.015);
        boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        boom.connect(lp);
        lp.connect(boomGain);
        boomGain.connect(ac.destination);
        boom.start(now);
        boom.stop(now + 0.55);

        // Delicate high sparkle crackle
        const crackle = ac.createBufferSource();
        crackle.buffer = noiseBuffer;
        const hp = ac.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2400, now + 0.08);
        const crackleGain = ac.createGain();
        crackleGain.gain.setValueAtTime(0.001, now + 0.08);
        crackleGain.gain.linearRampToValueAtTime(0.035, now + 0.14);
        crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        crackle.connect(hp);
        hp.connect(crackleGain);
        crackleGain.connect(ac.destination);
        crackle.start(now + 0.08);
        crackle.stop(now + 0.7);
      } catch {
        // Ignore audio errors
      }
    },
    dispose: () => {
      try {
        void ctx?.close();
      } catch {
        // Ignore audio errors
      }
      ctx = null;
      noiseBuffer = null;
    },
  };
}

function FireworksCanvas({
  active,
  burstSignal,
  soundEnabled,
  onLaunchSound,
  onBurstSound,
}: {
  active: boolean;
  burstSignal: number;
  soundEnabled: boolean;
  onLaunchSound: () => void;
  onBurstSound: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const onLaunchSoundRef = useRef(onLaunchSound);
  onLaunchSoundRef.current = onLaunchSound;
  const onBurstSoundRef = useRef(onBurstSound);
  onBurstSoundRef.current = onBurstSound;

  const launchSalvo = useCallback((count: number, width: number, height: number) => {
    for (let i = 0; i < count; i += 1) {
      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const startX = width * (0.1 + Math.random() * 0.8);
      const targetY = height * (0.14 + Math.random() * 0.36);
      rocketsRef.current.push({
        x: startX,
        y: height + 12 + i * 26,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(9.5 + Math.random() * 3.5),
        targetY,
        color: palette[0],
        palette,
        trail: [],
      });
    }
    if (soundEnabledRef.current) {
      onLaunchSoundRef.current();
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastBurstSoundAt = 0;
    const explode = (rocket: Rocket) => {
      const count = width < 640 ? 44 : 68;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 2.0 + Math.random() * 5.0;
        const color = rocket.palette[i % rocket.palette.length];
        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.012,
          radius: 2.2 + Math.random() * 2.0,
          color,
          trail: [],
        });
      }
      for (let i = 0; i < 16; i += 1) {
        const angle = (Math.PI * 2 * i) / 16;
        const speed = 1.0 + Math.random() * 1.4;
        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.02,
          radius: 2.1,
          color: '#D97706',
          trail: [],
        });
      }
      const now = performance.now();
      if (soundEnabledRef.current && now - lastBurstSoundAt > 260) {
        lastBurstSoundAt = now;
        onBurstSoundRef.current();
      }
    };

    launchSalvo(width < 640 ? 3 : 5, width, height);

    let rafId = 0;
    let lastAutoLaunch = performance.now();
    let hidden = document.visibilityState === 'hidden';

    const onVisibility = () => {
      hidden = document.visibilityState === 'hidden';
      if (!hidden) lastAutoLaunch = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (hidden) return;

      ctx.clearRect(0, 0, width, height);

      if (now - lastAutoLaunch > 1200 + Math.random() * 700) {
        launchSalvo(Math.random() > 0.4 ? 2 : 3, width, height);
        lastAutoLaunch = now;
      }

      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.11;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let t = 1; t < r.trail.length; t += 1) {
            ctx.lineTo(r.trail[t].x, r.trail[t].y);
          }
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.72;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.globalAlpha = 1;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.6) {
          explode(r);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      const nextSparks: Spark[] = [];
      for (const s of sparksRef.current) {
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.065;
        s.alpha -= s.decay;

        if (s.alpha <= 0.03) continue;

        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t += 1) {
            ctx.lineTo(s.trail[t].x, s.trail[t].y);
          }
          ctx.strokeStyle = s.color;
          ctx.lineWidth = Math.max(1.2, s.radius * 0.8);
          ctx.lineCap = 'round';
          ctx.globalAlpha = Math.max(0, s.alpha * 0.58);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = Math.max(0, s.alpha * 0.85);
        ctx.fill();

        nextSparks.push(s);
      }
      sparksRef.current = nextSparks;
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.clearRect(0, 0, width, height);
      rocketsRef.current = [];
      sparksRef.current = [];
    };
  }, [active, launchSalvo]);

  useEffect(() => {
    if (!active || burstSignal === 0) return;
    launchSalvo(window.innerWidth < 640 ? 4 : 6, window.innerWidth, window.innerHeight);
  }, [active, burstSignal, launchSalvo]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-40"
    />
  );
}

interface NewYearCelebrationOverlayProps {
  schoolProfile?: SchoolProfile;
  isAdminRoute: boolean;
  onPromotionPauseChange?: (paused: boolean) => void;
}

export function NewYearCelebrationOverlay({
  schoolProfile = SCHOOL_PROFILE,
  isAdminRoute,
  onPromotionPauseChange,
}: NewYearCelebrationOverlayProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [celebrationDismissed, setCelebrationDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(CELEBRATION_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SOUND_MUTE_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [burstSignal, setBurstSignal] = useState(0);
  const [toastKey, setToastKey] = useState(0);

  const audioRef = useRef<ReturnType<typeof createCelebrationAudio> | null>(null);
  const lastTickSecRef = useRef<number | null>(null);
  const playedFanfareRef = useRef(false);

  useEffect(() => {
    audioRef.current = createCelebrationAudio();
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const isBeforeEnd = nowMs < NY_CELEBRATION_END_MS;
  const intervalMs =
    nowMs >= NY_COUNTDOWN_START_MS && nowMs < NY_MIDNIGHT_2027_MS ? 1000 : 15_000;

  useEffect(() => {
    if (!isBeforeEnd) return;
    const sync = () => setNowMs(Date.now());
    const timer = window.setInterval(sync, intervalMs);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isBeforeEnd, intervalMs]);

  const phase: CelebrationPhase = useMemo(() => {
    if (isAdminRoute) return 'inactive';
    if (nowMs >= NY_MIDNIGHT_2027_MS && nowMs < NY_CELEBRATION_END_MS) return 'celebrating';
    if (nowMs >= NY_COUNTDOWN_START_MS && nowMs < NY_MIDNIGHT_2027_MS) return 'countdown';
    return 'inactive';
  }, [isAdminRoute, nowMs]);

  // Unlock Web Audio cleanly on first visitor interaction (required by browsers)
  useEffect(() => {
    if (phase === 'inactive' || !soundEnabled) return;
    const unlock = () => audioRef.current?.unlock();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [phase, soundEnabled]);

  const pausePromotions = phase !== 'inactive';
  useEffect(() => {
    onPromotionPauseChange?.(pausePromotions);
    return () => onPromotionPauseChange?.(false);
  }, [pausePromotions, onPromotionPauseChange]);

  const totalSec = Math.max(0, Math.floor((NY_MIDNIGHT_2027_MS - nowMs) / 1000));
  const isFinalTenSeconds = phase === 'countdown' && totalSec > 0 && totalSec <= 10;

  // Soft countdown ticks on the final 10 seconds
  useEffect(() => {
    if (!isFinalTenSeconds || !soundEnabled) return;
    if (lastTickSecRef.current === totalSec) return;
    lastTickSecRef.current = totalSec;
    audioRef.current?.playTick(totalSec <= 3);
  }, [isFinalTenSeconds, soundEnabled, totalSec]);

  // Celebratory chime once midnight hits
  useEffect(() => {
    if (phase === 'celebrating' && !celebrationDismissed && soundEnabled && !playedFanfareRef.current) {
      playedFanfareRef.current = true;
      audioRef.current?.playFanfare();
    }
  }, [phase, celebrationDismissed, soundEnabled]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(SOUND_MUTE_KEY, next ? '0' : '1');
      } catch {
        // Ignore storage errors
      }
      if (next) {
        audioRef.current?.unlock();
        audioRef.current?.playTick(false);
      }
      return next;
    });
  };

  if (phase === 'inactive') return null;

  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;

  const handleDismissCelebration = () => {
    setCelebrationDismissed(true);
    try {
      sessionStorage.setItem(CELEBRATION_DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  if (phase === 'countdown') {
    return (
      <>
        <div
          role="region"
          aria-label="New Year 2027 countdown"
          className="no-print fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg border border-[#E5C17B]/60 bg-[#0E233F]/95 px-4 py-2.5 text-white shadow-xl backdrop-blur-xs sm:inset-x-auto sm:top-20 sm:bottom-auto sm:left-1/2 sm:-translate-x-1/2 sm:gap-4 sm:px-5"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#E5C17B]" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-wide text-[#FDE68A] uppercase">
              2027 In
            </span>
          </div>

          <div
            aria-live="polite"
            className="flex items-center gap-1 font-mono text-sm font-semibold text-white tabular-nums sm:text-base"
          >
            <span>{String(minutes).padStart(2, '0')}m</span>
            <span className="text-[#E5C17B]">:</span>
            <span>{String(seconds).padStart(2, '0')}s</span>
            <span className="ml-1 text-[10px] font-medium tracking-wider text-slate-300 uppercase">
              EAT
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute celebration sound' : 'Turn on celebration sound'}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/20 text-[#FDE68A] transition-colors hover:bg-white/15"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-300" aria-hidden="true" />
            )}
          </button>
        </div>

        {isFinalTenSeconds && (
          <div
            aria-live="assertive"
            className="no-print pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center p-4"
          >
            <p className="text-xs font-bold tracking-[0.26em] text-[#7D1D25] uppercase drop-shadow-[0_2px_8px_rgba(255,255,255,0.95)] sm:text-sm">
              Welcoming 2027 In
            </p>
            <span
              key={totalSec}
              className="ny-pop-in font-serif text-[clamp(6rem,24vw,12rem)] leading-none font-bold text-[#0E233F] tabular-nums drop-shadow-[0_6px_28px_rgba(255,255,255,0.95)]"
            >
              {totalSec}
            </span>
          </div>
        )}
      </>
    );
  }

  if (celebrationDismissed) return null;

  return (
    <>
      <FireworksCanvas
        active={true}
        burstSignal={burstSignal}
        soundEnabled={soundEnabled}
        onLaunchSound={() => audioRef.current?.playLaunch()}
        onBurstSound={() => audioRef.current?.playBurst()}
      />

      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-40 overflow-hidden"
      >
        {BALLOONS.map((b) => (
          <div
            key={b.id}
            className="ny-balloon absolute bottom-0"
            style={
              {
                left: `${b.leftPct}%`,
                animationDuration: `${b.durationSec}s`,
                animationDelay: `${b.delaySec}s`,
                '--balloon-drift': `${b.driftPx}px`,
                '--balloon-tilt': `${b.tiltDeg}deg`,
              } as React.CSSProperties
            }
          >
            <div
              className="relative rounded-full shadow-lg"
              style={{
                width: `${b.sizePx}px`,
                height: `${Math.round(b.sizePx * 1.24)}px`,
                background: `radial-gradient(circle at 30% 25%, ${b.highlight} 0%, ${b.color} 60%, ${b.rimColor} 100%)`,
              }}
            >
              <span
                className="block h-3 w-2 rounded-full bg-white/55 blur-[0.5px]"
                style={{
                  position: 'absolute',
                  top: '16%',
                  left: '22%',
                  transform: 'rotate(-22deg)',
                }}
              />
              <span
                className="mx-auto block h-0 w-0 border-x-[4px] border-t-[6px] border-x-transparent"
                style={{
                  position: 'absolute',
                  bottom: '-5px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  borderTopColor: b.rimColor,
                }}
              />
            </div>
            <div className="mx-auto h-20 w-[1.5px] bg-[#4E5968]/50" />
          </div>
        ))}
      </div>

      <div
        key={toastKey}
        aria-live="polite"
        className="ny-celebration-toast no-print pointer-events-none fixed inset-x-0 top-1/3 z-50 flex flex-col items-center px-4 text-center"
      >
        <p className="font-serif text-[clamp(2.2rem,7vw,4.5rem)] leading-[1.05] font-bold tracking-tight text-[#0E233F] drop-shadow-[0_0_18px_rgba(255,255,255,1)]">
          Happy New Year <span className="text-[#7D1D25]">2027!</span>
        </p>
        <p className="mt-2 rounded-full bg-[#0E233F]/90 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#FDE68A] uppercase shadow-md sm:text-sm">
          {schoolProfile.name} · {schoolProfile.mottoDisplay}
        </p>
      </div>

      <div
        role="region"
        aria-label="New Year 2027 celebration controls"
        className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#E5C17B]/60 bg-[#0E233F]/95 px-4 py-2.5 text-white shadow-xl backdrop-blur-xs sm:inset-x-auto sm:top-20 sm:bottom-auto sm:left-1/2 sm:-translate-x-1/2 sm:flex-nowrap sm:gap-4 sm:px-5"
      >
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-[#E5C17B]" aria-hidden="true" />
          <p className="truncate text-xs font-semibold text-[#FDE68A] sm:text-sm">
            Happy New Year 2027 from {schoolProfile.name}!
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute fireworks sound' : 'Turn on fireworks sound'}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/20 text-[#FDE68A] transition-colors hover:bg-white/15"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-300" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              audioRef.current?.unlock();
              setBurstSignal((prev) => prev + 1);
              setToastKey((k) => k + 1);
            }}
            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7D1D25] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
            <span>Fireworks</span>
          </button>

          <button
            type="button"
            onClick={handleDismissCelebration}
            aria-label="Hide New Year celebration"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
