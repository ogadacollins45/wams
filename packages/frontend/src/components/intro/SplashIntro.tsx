import { useState, useEffect, useRef, useCallback } from 'react';

interface SplashIntroProps {
  onComplete: () => void;
}

/**
 * Generates an atmospheric PS5-style boot chime using the Web Audio API.
 * Features a deep warm sub-bass swell, an ethereal synth pad chord,
 * and a crystalline high harmonic shimmer.
 */
function playPS5BootSound() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const now = ctx.currentTime;

    // --- Layer 1: Warm Sub-Bass Swell ---
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(65, now);
    subOsc.frequency.exponentialRampToValueAtTime(110, now + 1.8);
    subGain.gain.setValueAtTime(0.01, now);
    subGain.gain.exponentialRampToValueAtTime(0.35, now + 0.4);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 2.5);

    // --- Layer 2: Ethereal Synth Pad Major Chord (C5 - E5 - G5 - B5) ---
    const chordFreqs = [523.25, 659.25, 783.99, 987.77];
    chordFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(3200, now + 1.2);

      // Slightly detune each voice for rich shimmer
      osc.detune.setValueAtTime((idx - 1.5) * 6, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.5 + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 2.8);
    });

    // --- Layer 3: Crystalline Sparkle Chime ---
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(1318.51, now + 0.2); // E6
    chimeGain.gain.setValueAtTime(0.001, now + 0.2);
    chimeGain.gain.exponentialRampToValueAtTime(0.05, now + 0.6);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chimeOsc.start(now + 0.2);
    chimeOsc.stop(now + 2.2);
  } catch (err) {
    console.warn('PS5 boot sound playback prevented:', err);
  }
}

export const SplashIntro: React.FC<SplashIntroProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const soundPlayedRef = useRef(false);

  // Trigger completion
  const handleComplete = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      onComplete();
    }, 650); // 650ms smooth portal dissolve
  }, [isExiting, onComplete]);

  // Handle ESC shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleComplete]);

  // Progress & Stage timers (~3.5 seconds total slow, gentle duration)
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3400; // 3.4s total slow, serene duration

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const nextProgress = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(nextProgress);

      // Play PS5 sound smoothly at 75% mark before dashboard opens
      if (nextProgress >= 75 && !soundPlayedRef.current) {
        soundPlayedRef.current = true;
        playPS5BootSound();
      }

      // Complete when progress reaches 100%
      if (nextProgress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          handleComplete();
        }, 250);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [handleComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-[#09090b] px-6 py-10 select-none transition-all duration-700 ease-out ${
        isExiting
          ? 'pointer-events-none scale-110 opacity-0 filter blur-md'
          : 'scale-100 opacity-100'
      }`}
    >
      {/* --- Ambient Emerald Glow Spotlight (No Noisy Grids) --- */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_70%)] blur-2xl" />
      </div>

      {/* --- Top Bar: Minimal Skip Button (No Cluttered Header Text) --- */}
      <div className="z-20 flex w-full max-w-6xl justify-end">
        <button
          onClick={handleComplete}
          className="group flex items-center gap-2 rounded-full border border-zinc-800/60 bg-zinc-900/40 px-3.5 py-1.5 text-[11px] font-mono tracking-widest text-zinc-500 transition-all hover:border-emerald-500/30 hover:bg-zinc-900/80 hover:text-emerald-400"
          title="Skip Opening Sequence (ESC)"
        >
          <span>SKIP</span>
          <span className="rounded bg-zinc-800/80 px-1.5 py-0.5 text-[9px] text-zinc-400 group-hover:bg-emerald-500/20 group-hover:text-emerald-300">
            ESC
          </span>
        </button>
      </div>

      {/* --- Center Hero: Minimalistic, Bouncy, Pro Creative Ad-Like --- */}
      <div className="z-20 flex flex-col items-center justify-center text-center my-auto">
        {/* Slow, Gentle WAMS Logo with Emerald Glow & Network Sonar Rings */}
        <div className="relative mb-8 flex items-center justify-center animate-[gentle-logo_2.2s_cubic-bezier(0.16,1,0.3,1)_forwards]">
          {/* --- Slow, Gentle Round Network Sonar Rings Dissolving Outwards --- */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full border border-emerald-400/40 animate-[logo-sonar-ring_3.6s_cubic-bezier(0,0,0.2,1)_infinite]" />
            <div className="absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full border border-cyan-400/30 animate-[logo-sonar-ring_3.6s_cubic-bezier(0,0,0.2,1)_infinite_1.2s]" />
            <div className="absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full border border-emerald-500/25 animate-[logo-sonar-ring_3.6s_cubic-bezier(0,0,0.2,1)_infinite_2.4s]" />
          </div>

          {/* Subtle Ambient Ring */}
          <div className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/10 to-transparent blur-xl transition-all duration-700" />
          
          {/* Logo Container */}
          <div className="relative flex h-32 w-32 sm:h-36 sm:w-36 items-center justify-center rounded-3xl border border-emerald-500/25 bg-zinc-900/90 p-5 shadow-[0_0_60px_rgba(16,185,129,0.2)] backdrop-blur-xl transition-transform duration-700 hover:scale-105">
            <img
              src="/WAMSlogo.png"
              alt="WAMS Logo"
              className="h-full w-full object-contain filter drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all duration-700 animate-[logo-float_3.5s_ease-in-out_infinite]"
            />
          </div>
        </div>

        {/* Crisp, Super-Minimal Brand Title */}
        <h1 className="font-mono text-2xl sm:text-3xl font-light tracking-[0.38em] text-zinc-100 uppercase">
          W A M S
        </h1>
        
        <p className="mt-2 text-[11px] font-mono tracking-[0.3em] text-zinc-500 uppercase">
          WhatsApp Monitor
        </p>

        {/* --- Minimalist Sleek 1px Emerald Shimmer Loading Bar --- */}
        <div className="mt-12 w-48 sm:w-56">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-zinc-900/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.9)] transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* --- Whitish, Visible Footer: v2.4.0 // Developed by Collins Ogada (No Green Glow) --- */}
      <footer className="z-20 flex flex-col items-center justify-center gap-1.5 text-center pb-2">
        <p className="text-xs font-mono tracking-[0.25em] text-zinc-300 font-medium uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.15)]">
          v2.4.0 <span className="text-zinc-500 mx-1.5">//</span> Developed by <span className="text-zinc-100 font-semibold drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]">Collins Ogada</span>
        </p>
      </footer>
    </div>
  );
};

export default SplashIntro;
