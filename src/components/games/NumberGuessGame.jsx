import { useState } from 'react';
import { Flame, RotateCcw, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArcadeButton } from '../ui/ArcadeButton';
import { GameShell } from './GameShell';

const RANGES = [
  { label: '1–50', max: 50, maxAttempts: 7, bonus: 1 },
  { label: '1–100', max: 100, maxAttempts: 8, bonus: 1.5 },
  { label: '1–500', max: 500, maxAttempts: 10, bonus: 2.2 },
];

function getHeatHint(diff, max) {
  const ratio = diff / max;
  if (ratio <= 0.03) return { label: 'SCORCHING HOT', color: 'text-rose-400' };
  if (ratio <= 0.08) return { label: 'Very Warm', color: 'text-amber-300' };
  if (ratio <= 0.2) return { label: 'Warm', color: 'text-[#FACC15]' };
  if (ratio <= 0.4) return { label: 'Cool', color: 'text-[#22D3EE]' };
  return { label: 'Freezing Cold', color: 'text-blue-400' };
}

export function NumberGuessGame() {
  const { recordGameScore, sound } = useApp();
  const [rangeIdx, setRangeIdx] = useState(1);
  const activeRange = RANGES[rangeIdx];

  const [secret, setSecret] = useState(() => Math.floor(Math.random() * activeRange.max) + 1);
  const [input, setInput] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('playing');
  const [lastScore, setLastScore] = useState(0);

  const startNewGame = (newIdx = rangeIdx) => {
    sound.playClick();
    const cfg = RANGES[newIdx];
    setRangeIdx(newIdx);
    setSecret(Math.floor(Math.random() * cfg.max) + 1);
    setInput('');
    setGuesses([]);
    setError('');
    setStatus('playing');
    setLastScore(0);
  };

  const handleGuess = (e) => {
    e.preventDefault();
    if (status !== 'playing') return;

    const trimmed = input.trim();
    if (!trimmed) {
      setError('Enter a number first.');
      return;
    }

    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < 1 || num > activeRange.max) {
      setError(`Please enter a whole number between 1 and ${activeRange.max}.`);
      return;
    }

    if (guesses.some((g) => g.value === num)) {
      setError(`You already tried ${num}!`);
      return;
    }

    setError('');
    setInput('');

    const diff = Math.abs(num - secret);
    const direction = num === secret ? 'Exact Match!' : num < secret ? 'Go Higher ↑' : 'Go Lower ↓';
    const heat =
      num === secret
        ? { label: 'CRACKED!', color: 'text-emerald-300' }
        : getHeatHint(diff, activeRange.max);

    const nextGuesses = [{ value: num, direction, heat }, ...guesses];
    setGuesses(nextGuesses);

    if (num === secret) {
      const remaining = activeRange.maxAttempts - nextGuesses.length;
      const pts = Math.round((50 + remaining * 18) * activeRange.bonus);
      setLastScore(pts);
      setStatus('won');
      sound.playWin();
      recordGameScore('number-guess', pts, { lowerIsBetter: false, xpEarned: 25 });
    } else if (nextGuesses.length >= activeRange.maxAttempts) {
      setStatus('lost');
      sound.playLose();
    } else {
      sound.playPop();
    }
  };

  const attemptsLeft = activeRange.maxAttempts - guesses.length;

  return (
    <GameShell
      gameId="number-guess"
      currentScoreLabel={status === 'won' ? `${lastScore} pts` : `${attemptsLeft} Tries Left`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Range:
            </span>
            {RANGES.map((r, idx) => (
              <button
                key={r.label}
                type="button"
                onClick={() => startNewGame(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  rangeIdx === idx
                    ? 'bg-[#22D3EE] text-slate-950 border-[#22D3EE]'
                    : 'bg-[#171329] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-slate-300">
            Attempts: {guesses.length} / {activeRange.maxAttempts}
          </span>
        </div>

        <div className="rounded-2xl bg-[#171329] border border-white/10 p-5 sm:p-6">
          {status === 'playing' ? (
            <form onSubmit={handleGuess} className="space-y-3">
              <label htmlFor="guess-input" className="block text-sm font-semibold text-slate-200">
                Crack the secret number between 1 and {activeRange.max}:
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="guess-input"
                  type="number"
                  min={1}
                  max={activeRange.max}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Type 1–${activeRange.max}`}
                  className="flex-1 rounded-xl bg-[#211D38] border border-white/15 focus:border-[#22D3EE] focus:outline-none px-4 py-3 text-lg font-mono text-white placeholder:text-slate-500"
                />
                <ArcadeButton type="submit" variant="cyan" size="md">
                  <Send className="w-4 h-4" />
                  Submit Guess
                </ArcadeButton>
              </div>
              {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
            </form>
          ) : (
            <div className="text-center py-3 space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-[#FACC15]">
                {status === 'won' ? 'Code Cracked!' : 'Out of Attempts'}
              </div>
              <div className="text-3xl sm:text-4xl font-mono font-black text-white">
                Secret Number: {secret}
              </div>
              <p className="text-sm text-slate-300">
                {status === 'won'
                  ? `Solved in ${guesses.length} tries for ${lastScore} points!`
                  : 'Better luck on the next code!'}
              </p>
              <ArcadeButton variant="primary" onClick={() => startNewGame()}>
                <RotateCcw className="w-4 h-4" />
                Play Again
              </ArcadeButton>
            </div>
          )}
        </div>

        {guesses.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#EC4899]" /> Radar Log
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
              {guesses.map((g, i) => (
                <div
                  key={g.value}
                  className="flex items-center justify-between rounded-xl bg-[#171329]/80 border border-white/10 px-3.5 py-2.5 text-sm"
                >
                  <span className="font-mono font-bold text-white">
                    #{guesses.length - i} → {g.value}
                  </span>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span className="text-slate-300">{g.direction}</span>
                    <span className={g.heat.color}>{g.heat.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <ArcadeButton variant="secondary" size="sm" onClick={() => startNewGame()}>
            <RotateCcw className="w-4 h-4" />
            New Secret
          </ArcadeButton>
        </div>
      </div>
    </GameShell>
  );
}
