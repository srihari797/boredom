import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArcadeButton } from '../ui/ArcadeButton';
import { GameShell } from './GameShell';

const TOTAL_ROUNDS = 5;

export function ReactionSpeedGame() {
  const { recordGameScore, sound } = useApp();
  const [phase, setPhase] = useState('idle'); // idle | waiting | ready | result | tooSoon | finished
  const [rounds, setRounds] = useState([]);
  const [lastTime, setLastTime] = useState(null);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const timeoutRef = useRef(null);
  const startTimeRef = useRef(0);

  const clearWaitTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => () => clearWaitTimer(), [clearWaitTimer]);

  const startRound = useCallback(() => {
    clearWaitTimer();
    sound.playClick();
    setPhase('waiting');
    const delay = 1400 + Math.random() * 2600;
    timeoutRef.current = setTimeout(() => {
      startTimeRef.current = performance.now();
      sound.playPop();
      setPhase('ready');
    }, delay);
  }, [clearWaitTimer, sound]);

  const resetGame = useCallback(() => {
    clearWaitTimer();
    sound.playClick();
    setRounds([]);
    setLastTime(null);
    setIsNewRecord(false);
    setPhase('idle');
  }, [clearWaitTimer, sound]);

  const handlePadClick = () => {
    if (phase === 'idle') {
      startRound();
      return;
    }

    if (phase === 'waiting') {
      clearWaitTimer();
      sound.playLose();
      setPhase('tooSoon');
      return;
    }

    if (phase === 'tooSoon' || phase === 'result') {
      startRound();
      return;
    }

    if (phase === 'ready') {
      const elapsed = Math.max(1, Math.round(performance.now() - startTimeRef.current));
      const updated = [...rounds, elapsed];
      setRounds(updated);
      setLastTime(elapsed);

      if (updated.length >= TOTAL_ROUNDS) {
        const avg = Math.round(updated.reduce((acc, n) => acc + n, 0) / updated.length);
        const record = recordGameScore('reaction', avg, { lowerIsBetter: true, xpEarned: 25 });
        setIsNewRecord(record);
        sound.playWin();
        setPhase('finished');
      } else {
        sound.playPop();
        setPhase('result');
      }
    }
  };

  const averageMs =
    rounds.length > 0
      ? Math.round(rounds.reduce((acc, n) => acc + n, 0) / rounds.length)
      : null;

  const padStyles = {
    idle: 'from-[#2A244D] to-[#1E1938] border-[#8B5CF6]/40',
    waiting: 'from-rose-900/70 to-rose-950/80 border-rose-500/50',
    ready: 'from-emerald-500 to-teal-400 border-emerald-200 text-slate-950',
    tooSoon: 'from-amber-900/60 to-rose-950/70 border-amber-400/50',
    result: 'from-[#22D3EE]/25 to-[#8B5CF6]/25 border-[#22D3EE]/50',
    finished: 'from-[#8B5CF6]/30 to-[#EC4899]/25 border-[#FACC15]/50',
  };

  return (
    <GameShell
      gameId="reaction"
      currentScoreLabel={averageMs ? `${averageMs} ms avg` : `Round ${rounds.length}/${TOTAL_ROUNDS}`}
    >
      <div className="space-y-5">
        {/* Interactive Pad */}
        <motion.button
          type="button"
          onClick={handlePadClick}
          whileTap={{ scale: 0.99 }}
          className={`w-full min-h-[260px] sm:min-h-[300px] rounded-2xl border-2 bg-gradient-to-br ${padStyles[phase]} flex flex-col items-center justify-center p-6 text-center transition-colors duration-150 select-none`}
        >
          {phase === 'idle' && (
            <>
              <Zap className="w-12 h-12 text-[#22D3EE] mb-3" />
              <h2 className="text-2xl font-extrabold text-white mb-1">Click to Start Round 1</h2>
              <p className="text-sm text-slate-300">
                Complete {TOTAL_ROUNDS} rounds to lock in your average reflex speed.
              </p>
            </>
          )}

          {phase === 'waiting' && (
            <>
              <div className="w-4 h-4 rounded-full bg-rose-400 animate-ping mb-4" />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-200">
                Wait for Green...
              </h2>
              <p className="text-sm text-rose-200/80 mt-1">Don’t jump the gun!</p>
            </>
          )}

          {phase === 'ready' && (
            <>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-950">
                CLICK NOW!
              </h2>
              <p className="text-sm font-semibold text-slate-900 mt-2">Tap as fast as you can</p>
            </>
          )}

          {phase === 'tooSoon' && (
            <>
              <h2 className="text-2xl font-extrabold text-amber-300 mb-1">Too Soon!</h2>
              <p className="text-sm text-slate-200">
                False start detected. Click anywhere here to retry this round.
              </p>
            </>
          )}

          {phase === 'result' && (
            <>
              <div className="text-4xl sm:text-5xl font-mono font-black text-[#22D3EE]">
                {lastTime} ms
              </div>
              <p className="text-sm text-slate-200 mt-2">
                Round {rounds.length} of {TOTAL_ROUNDS} complete — click here for next round!
              </p>
            </>
          )}

          {phase === 'finished' && (
            <>
              <div className="text-xs font-bold uppercase tracking-widest text-[#FACC15] mb-1">
                {isNewRecord ? 'New Personal Best!' : 'Test Complete'}
              </div>
              <div className="text-4xl sm:text-5xl font-mono font-black text-white">
                {averageMs} ms
              </div>
              <p className="text-sm text-slate-300 mt-2">
                5-round average ({averageMs < 230 ? 'Lightning Reflexes!' : averageMs < 290 ? 'Sharp Arcade Speed!' : 'Solid Warm-up!'})
              </p>
            </>
          )}
        </motion.button>

        {/* Round Pills & Restart */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
              const val = rounds[idx];
              return (
                <div
                  key={idx}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs border ${
                    val
                      ? 'bg-[#22D3EE]/15 border-[#22D3EE]/40 text-[#67E8F9]'
                      : 'bg-[#171329] border-white/10 text-slate-500'
                  }`}
                >
                  R{idx + 1}: {val ? `${val}ms` : '—'}
                </div>
              );
            })}
          </div>

          <ArcadeButton variant="secondary" size="sm" onClick={resetGame}>
            <RotateCcw className="w-4 h-4" />
            Restart Test
          </ArcadeButton>
        </div>
      </div>
    </GameShell>
  );
}
