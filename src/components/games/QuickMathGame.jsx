import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Timer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { shuffleArray } from '../../utils/random';
import { ArcadeButton } from '../ui/ArcadeButton';
import { GameShell } from './GameShell';

const BLITZ_SECONDS = 45;

function generateMathProblem(level = 1) {
  const ops = level >= 5 ? ['+', '-', '×', '÷'] : ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a;
  let b;
  let answer;

  if (op === '+') {
    a = Math.floor(Math.random() * (18 + level * 4)) + 3;
    b = Math.floor(Math.random() * (18 + level * 4)) + 3;
    answer = a + b;
  } else if (op === '-') {
    b = Math.floor(Math.random() * (15 + level * 3)) + 2;
    answer = Math.floor(Math.random() * (18 + level * 3)) + 2;
    a = b + answer;
  } else if (op === '×') {
    a = Math.floor(Math.random() * 11) + 2;
    b = Math.floor(Math.random() * 11) + 2;
    answer = a * b;
  } else {
    b = Math.floor(Math.random() * 10) + 2;
    answer = Math.floor(Math.random() * 11) + 2;
    a = b * answer;
  }

  const distractors = new Set();
  while (distractors.size < 3) {
    const offset = Math.floor(Math.random() * 11) - 5;
    const candidate = answer + (offset === 0 ? 7 : offset);
    if (candidate >= 0 && candidate !== answer) {
      distractors.add(candidate);
    }
  }

  return {
    prompt: `${a} ${op} ${b}`,
    answer,
    options: shuffleArray([answer, ...Array.from(distractors)]),
  };
}

export function QuickMathGame() {
  const { recordGameScore, sound } = useApp();
  const [phase, setPhase] = useState('idle'); // idle | playing | finished
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [solved, setSolved] = useState(0);
  const [problem, setProblem] = useState(() => generateMathProblem(1));
  const [isNewRecord, setIsNewRecord] = useState(false);
  const scoreRef = useRef(0);

  const startBlitz = useCallback(() => {
    sound.playLaunch();
    scoreRef.current = 0;
    setPhase('playing');
    setTimeLeft(BLITZ_SECONDS);
    setScore(0);
    setStreak(0);
    setSolved(0);
    setIsNewRecord(false);
    setProblem(generateMathProblem(1));
  }, [sound]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPhase('finished');
          const record = recordGameScore('quick-math', scoreRef.current, {
            lowerIsBetter: false,
            xpEarned: 25,
          });
          setIsNewRecord(record);
          sound.playWin();
          return 0;
        }
        if (prev <= 6) {
          sound.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, recordGameScore, sound]);

  const handleChoice = useCallback(
    (chosen) => {
      if (phase !== 'playing') return;
      if (chosen === problem.answer) {
        const nextStreak = streak + 1;
        const multiplier = Math.min(3, 1 + Math.floor(nextStreak / 3));
        const nextScore = score + 10 * multiplier;
        const nextSolved = solved + 1;

        scoreRef.current = nextScore;
        sound.playPop();
        setStreak(nextStreak);
        setScore(nextScore);
        setSolved(nextSolved);
        setProblem(generateMathProblem(1 + Math.floor(nextSolved / 4)));
      } else {
        sound.playLose();
        setStreak(0);
        setProblem(generateMathProblem(1 + Math.floor(solved / 4)));
      }
    },
    [phase, problem.answer, score, solved, sound, streak]
  );

  // Keyboard shortcuts 1-4 while playing
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const onKeyDown = (e) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < 4 && problem.options[idx] !== undefined) {
        handleChoice(problem.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChoice, phase, problem.options]);

  const multiplier = Math.min(3, 1 + Math.floor(streak / 3));

  return (
    <GameShell gameId="quick-math" currentScoreLabel={`${score} pts • ${multiplier}x`}>
      {phase === 'idle' && (
        <div className="rounded-2xl bg-[#171329] border border-white/10 p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FACC15]/15 border border-[#FACC15]/40 flex items-center justify-center">
            <Timer className="w-7 h-7 text-[#FACC15]" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">45-Second Arithmetic Blitz</h2>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            Solve equations rapidly to stack up to a 3x streak multiplier. Use clicks or keys 1–4!
          </p>
          <ArcadeButton variant="yellow" size="lg" onClick={startBlitz}>
            <Play className="w-5 h-5" />
            Start Blitz
          </ArcadeButton>
        </div>
      )}

      {phase === 'playing' && (
        <div className="space-y-6">
          {/* Timer & Combo */}
          <div className="flex items-center justify-between gap-4 rounded-xl bg-[#171329] border border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 font-mono font-bold text-lg text-[#FACC15]">
              <Timer className="w-5 h-5" />
              <span className={timeLeft <= 8 ? 'text-rose-400 animate-pulse' : ''}>
                {timeLeft}s
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-300">Solved: {solved}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/25 text-[#C4B5FD] font-mono font-bold text-xs">
                {multiplier}x Combo
              </span>
            </div>
          </div>

          {/* Prompt */}
          <div className="rounded-2xl bg-gradient-to-br from-[#28224A] to-[#171329] border border-[#FACC15]/30 py-10 px-6 text-center">
            <div className="text-xs uppercase tracking-widest text-slate-400 mb-2">
              Solve Fast
            </div>
            <div className="text-4xl sm:text-5xl font-mono font-black text-white">
              {problem.prompt} = ?
            </div>
          </div>

          {/* 4 Choices */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {problem.options.map((opt, idx) => (
              <button
                key={`${problem.prompt}-${opt}`}
                type="button"
                onClick={() => handleChoice(opt)}
                className="relative rounded-2xl bg-[#272246] hover:bg-[#342D5B] border border-white/15 hover:border-[#FACC15]/70 py-4 sm:py-5 text-2xl font-mono font-bold text-white transition-all active:scale-95"
              >
                <span className="absolute top-2.5 left-3 text-[11px] font-mono text-slate-400">
                  [{idx + 1}]
                </span>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'finished' && (
        <div className="rounded-2xl bg-[#171329] border border-[#FACC15]/40 p-8 text-center space-y-4">
          <div className="text-xs font-bold uppercase tracking-widest text-[#FACC15]">
            {isNewRecord ? 'New High Score!' : 'Time’s Up!'}
          </div>
          <div className="text-5xl font-mono font-black text-white">{score} pts</div>
          <p className="text-sm text-slate-300">
            You solved <strong>{solved}</strong> equations in {BLITZ_SECONDS} seconds.
          </p>
          <ArcadeButton variant="yellow" onClick={startBlitz}>
            <RotateCcw className="w-4 h-4" />
            Play Again
          </ArcadeButton>
        </div>
      )}
    </GameShell>
  );
}
