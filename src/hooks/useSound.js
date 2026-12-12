import { useCallback, useRef } from 'react';

/**
 * Lightweight retro-arcade Web Audio synthesizer.
 * Avoids external audio assets so sound effects never fail to load.
 */
export function useSound(isMuted = false) {
  const ctxRef = useRef(null);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctxRef.current = new AudioCtx();
      }
    }
    if (ctxRef.current && ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (frequency, duration = 0.09, type = 'sine', volume = 0.08, delay = 0) => {
      if (isMuted) return;
      const ctx = getContext();
      if (!ctx) return;

      const startTime = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.01);
    },
    [isMuted, getContext]
  );

  const playClick = useCallback(() => {
    playTone(540, 0.06, 'triangle', 0.06);
  }, [playTone]);

  const playPop = useCallback(() => {
    playTone(680, 0.08, 'sine', 0.07);
    playTone(880, 0.07, 'sine', 0.05, 0.03);
  }, [playTone]);

  const playWin = useCallback(() => {
    playTone(523.25, 0.11, 'triangle', 0.08, 0);
    playTone(659.25, 0.11, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.14, 'triangle', 0.09, 0.18);
    playTone(1046.5, 0.24, 'sine', 0.1, 0.28);
  }, [playTone]);

  const playLose = useCallback(() => {
    playTone(320, 0.14, 'sawtooth', 0.05, 0);
    playTone(230, 0.22, 'sawtooth', 0.05, 0.12);
  }, [playTone]);

  const playLaunch = useCallback(() => {
    playTone(360, 0.08, 'square', 0.04, 0);
    playTone(540, 0.09, 'triangle', 0.06, 0.06);
    playTone(760, 0.14, 'sine', 0.08, 0.12);
  }, [playTone]);

  const playTick = useCallback(() => {
    playTone(860, 0.04, 'sine', 0.035);
  }, [playTone]);

  return {
    playClick,
    playPop,
    playWin,
    playLose,
    playLaunch,
    playTick,
  };
}
