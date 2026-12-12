import { useCallback, useState } from 'react';
import { Lightbulb, RotateCcw, Shuffle, SkipForward } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WORD_SCRAMBLE_LIST } from '../../data/wordScrambleData';
import { pickRandom, shuffleArray } from '../../utils/random';
import { ArcadeButton } from '../ui/ArcadeButton';
import { Badge } from '../ui/Badge';
import { GameShell } from './GameShell';

function scrambleWord(word) {
  const letters = word.split('');
  let mixed = shuffleArray(letters).join('');
  let guard = 0;
  while (mixed === word && guard < 8) {
    mixed = shuffleArray(letters).join('');
    guard += 1;
  }
  return mixed;
}

export function WordScrambleGame() {
  const { recordGameScore, sound } = useApp();

  const pickNextWord = useCallback((excludeWord = null) => {
    const item = pickRandom(WORD_SCRAMBLE_LIST, excludeWord);
    return {
      ...item,
      id: item.word,
      scrambled: scrambleWord(item.word),
    };
  }, []);

  const [current, setCurrent] = useState(() => pickNextWord());
  const [guess, setGuess] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [revealedCount, setRevealedCount] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const loadNewWord = (keepStreak = false) => {
    setCurrent((prev) => pickNextWord(prev.word));
    setGuess('');
    setRevealedCount(0);
    if (!keepStreak) setStreak(0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = guess.trim().toUpperCase();
    if (!cleaned) {
      setFeedback({ type: 'err', msg: 'Type your guess before submitting!' });
      return;
    }

    if (cleaned === current.word) {
      const nextStreak = streak + 1;
      const pointsEarned = Math.max(5, 15 + (nextStreak - 1) * 5 - revealedCount * 3);
      const nextScore = score + pointsEarned;

      setScore(nextScore);
      setStreak(nextStreak);
      setFeedback({
        type: 'ok',
        msg: `Nice! "${current.word}" solved (+${pointsEarned} pts)`,
      });
      sound.playWin();
      recordGameScore('word-scramble', nextScore, { lowerIsBetter: false, xpEarned: 15 });
      loadNewWord(true);
    } else {
      sound.playLose();
      setStreak(0);
      setFeedback({ type: 'err', msg: 'Not quite — try shuffling the tiles or using a hint.' });
    }
  };

  const handleRevealLetter = () => {
    if (revealedCount >= current.word.length - 1) return;
    sound.playPop();
    setRevealedCount((c) => c + 1);
  };

  const handleSkip = () => {
    sound.playClick();
    setFeedback({ type: 'err', msg: `Skipped! The word was "${current.word}".` });
    loadNewWord(false);
  };

  const handleReset = () => {
    sound.playClick();
    setScore(0);
    setStreak(0);
    setFeedback(null);
    loadNewWord(false);
  };

  return (
    <GameShell gameId="word-scramble" currentScoreLabel={`${score} pts • ${streak}x`}>
      <div className="space-y-6">
        <div className="rounded-2xl bg-[#171329] border border-white/10 p-6 text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge color="pink">{current.category}</Badge>
            <span className="text-xs text-slate-400">Clue: {current.hint}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 py-2">
            {current.scrambled.split('').map((char, idx) => (
              <div
                key={`${current.word}-${idx}-${char}`}
                className="w-11 h-12 sm:w-13 sm:h-14 rounded-xl bg-gradient-to-b from-[#2E2754] to-[#211D38] border border-[#EC4899]/40 flex items-center justify-center font-mono text-2xl font-black text-white shadow-md"
              >
                {char}
              </div>
            ))}
          </div>

          {revealedCount > 0 && (
            <div className="text-sm font-mono text-[#FACC15]">
              Hint: {current.word.slice(0, revealedCount)}
              {'_'.repeat(current.word.length - revealedCount)}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Unscramble the word..."
            autoComplete="off"
            className="flex-1 rounded-xl bg-[#171329] border border-white/15 focus:border-[#EC4899] focus:outline-none px-4 py-3 text-base font-mono uppercase tracking-wider text-white placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500"
          />
          <ArcadeButton type="submit" variant="pink">
            Check Word
          </ArcadeButton>
        </form>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-2.5 text-sm font-medium border ${
              feedback.type === 'ok'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <ArcadeButton
              variant="secondary"
              size="sm"
              onClick={() => {
                sound.playClick();
                setCurrent((prev) => ({ ...prev, scrambled: scrambleWord(prev.word) }));
              }}
            >
              <Shuffle className="w-4 h-4" />
              Remix Tiles
            </ArcadeButton>

            <ArcadeButton
              variant="secondary"
              size="sm"
              disabled={revealedCount >= current.word.length - 1}
              onClick={handleRevealLetter}
            >
              <Lightbulb className="w-4 h-4 text-[#FACC15]" />
              Reveal Letter
            </ArcadeButton>

            <ArcadeButton variant="ghost" size="sm" onClick={handleSkip}>
              <SkipForward className="w-4 h-4" />
              Skip
            </ArcadeButton>
          </div>

          <ArcadeButton variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
            Reset Score
          </ArcadeButton>
        </div>
      </div>
    </GameShell>
  );
}
