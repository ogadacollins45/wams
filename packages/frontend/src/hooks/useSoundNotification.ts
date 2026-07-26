import { useCallback, useRef, useEffect } from 'react';
import { useSettings } from './useSettings';
import { useSSE } from './useSSE';

export type BuiltInChime = 'bell' | 'pulse' | 'radar' | 'synth' | 'glass';

export function useSoundNotification() {
  const { settings } = useSettings();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const stopSound = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {}
      audioRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch {}
      audioContextRef.current = null;
    }
  }, []);

  const playSynthesizedChime = useCallback((name: string, durationSec: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.connect(ctx.destination);

      if (name === 'pulse') {
        // Soft Apple Watch-style subtle tap
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (name === 'radar') {
        // Urgent iOS radar alert chime (triple pulse)
        const freqs = [880, 1046, 1318];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const start = now + idx * 0.14;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.25, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
          osc.connect(gain);
          osc.start(start);
          osc.stop(start + 0.13);
        });
      } else if (name === 'synth') {
        // Warm modern marimba chord
        const freqs = [440, 660, 880];
        freqs.forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          osc.connect(gain);
          osc.start(now);
          osc.stop(now + 0.5);
        });
      } else if (name === 'glass') {
        // Soft glass resonance ping
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1760, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.6);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.7);
      } else {
        // "bell" default (classic 2-tone harmonic chime)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(800, now);
        osc2.frequency.setValueAtTime(1200, now + 0.12);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc1.connect(gain);
        osc2.connect(gain);
        osc1.start(now);
        osc1.stop(now + 0.25);
        osc2.start(now + 0.12);
        osc2.stop(now + 0.45);
      }

      // Enforce max duration if set
      if (durationSec > 0) {
        timerRef.current = setTimeout(() => {
          stopSound();
        }, durationSec * 1000);
      }
    } catch {
      // AudioContext failure fallback
    }
  }, [stopSound]);

  const playSound = useCallback(
    (
      soundName?: string,
      durationSec?: number,
      soundType?: string
    ) => {
      stopSound();

      const type = soundType || settings.soundType || 'default';
      const name = soundName || settings.soundName || 'bell';
      const duration = durationSec !== undefined ? durationSec : Number(settings.soundDurationSec ?? 3);

      if (type === 'custom' || name === 'custom') {
        try {
          const audio = new Audio('/api/settings/sound/custom?' + Date.now());
          audioRef.current = audio;
          audio.play().catch(() => {
            playSynthesizedChime('bell', duration);
          });

          if (duration > 0) {
            timerRef.current = setTimeout(() => {
              stopSound();
            }, duration * 1000);
          }
        } catch {
          playSynthesizedChime('bell', duration);
        }
      } else {
        playSynthesizedChime(name, duration);
      }
    },
    [settings, stopSound, playSynthesizedChime]
  );

  // Subscribe to real-time SSE 'match' events to trigger sound automatically
  useSSE(
    useCallback(
      (type: string) => {
        if (type === 'match' && settings.notificationSound !== false) {
          playSound();
        }
      },
      [settings.notificationSound, playSound]
    )
  );

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, [stopSound]);

  return { playSound, stopSound };
}
