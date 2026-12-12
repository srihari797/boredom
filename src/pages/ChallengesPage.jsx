import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Flame, Pause, Play, RotateCcw, SkipForward, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CHALLENGE_CATEGORIES, CHALLENGES } from '../data/challengesData';
import { pickRandom } from '../utils/random';
import { ArcadeButton } from '../components/ui/ArcadeButton';
import { ArcadeCard } from '../components/ui/ArcadeCard';
import { Badge } from '../components/ui/Badge';

function pickForCategory(catId, excludeId = null) {
  const pool =
    catId === 'all' ? CHALLENGES : CHALLENGES.filter((c) => c.category === catId);
  return pickRandom(pool, excludeId);
}

export function ChallengesPage() {
  const { sound, addDailyXp, currentDaily } = useApp();
  const [category, setCategory] = useState('all');
  const [current, setCurrent] = useState(() => pickForCategory('all'));
  const [completedIds, setCompletedIds] = useState([]);

  // Built-in countdown for Quick 30-second challenges
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);

  const isTimedChallenge = Boolean(current?.durationSeconds);
  const isCompleted = completedIds.includes(current?.id);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setTimerRunning(false);
          sound.playWin();
          return 0;
        }
        if (prev <= 5) sound.playTick();
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, sound]);

  const handleCategoryChange = (catId) => {
    sound.playClick();
    const next = pickForCategory(catId);
    setCategory(catId);
    setCurrent(next);
    setTimerRunning(false);
    setSecondsLeft(next?.durationSeconds || 30);
  };

  const handleNext = () => {
    sound.playPop();
    const next = pickForCategory(category, current?.id);
    setCurrent(next);
    setTimerRunning(false);
    setSecondsLeft(next?.durationSeconds || 30);
  };

  const handleComplete = () => {
    if (!current || isCompleted) return;
    sound.playWin();
    setCompletedIds((prev) => [...prev, current.id]);
    addDailyXp(current.points, 'challengesDone');
  };

  const catMeta = CHALLENGE_CATEGORIES.find((c) => c.id === current?.category);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Flame className="w-7 h-7 text-[#EC4899]" />
            Random Challenge Generator
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Pick a vibe, spin up a weird or clever challenge, and stack daily XP.
          </p>
        </div>

        <div className="rounded-xl bg-[#211D38] border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300">
          Completed Today: <span className="font-mono text-[#FACC15]">{currentDaily.challengesDone}</span>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CHALLENGE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryChange(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
              category === cat.id
                ? 'bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] text-white border-transparent shadow-md'
                : 'bg-[#211D38] text-slate-300 hover:text-white border-white/10'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Spotlight Challenge Card */}
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            <ArcadeCard accent={catMeta?.accent || 'purple'} className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge color={catMeta?.accent || 'purple'}>
                  {catMeta?.label || current.category}
                </Badge>
                <span className="font-mono text-sm font-bold text-[#FACC15]">
                  +{current.points} XP
                </span>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {current.title}
                </h2>
                <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                  {current.description}
                </p>
              </div>

              {/* 30-second Interactive Timer for Quick30 category */}
              {isTimedChallenge && (
                <div className="rounded-2xl bg-[#171329] border border-[#EC4899]/35 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Timer className="w-6 h-6 text-[#EC4899]" />
                    <div>
                      <div className="text-xs uppercase tracking-wider text-slate-400">
                        30-Second Sprint Clock
                      </div>
                      <div className="text-2xl font-mono font-black text-white">
                        {secondsLeft}s
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <ArcadeButton
                      size="sm"
                      variant={timerRunning ? 'secondary' : 'pink'}
                      onClick={() => {
                        sound.playClick();
                        if (secondsLeft === 0) setSecondsLeft(30);
                        setTimerRunning((r) => !r);
                      }}
                    >
                      {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {timerRunning ? 'Pause' : secondsLeft === 0 ? 'Restart 30s' : 'Start 30s'}
                    </ArcadeButton>

                    <ArcadeButton
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        sound.playClick();
                        setTimerRunning(false);
                        setSecondsLeft(30);
                      }}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </ArcadeButton>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                <ArcadeButton
                  variant={isCompleted ? 'secondary' : 'yellow'}
                  disabled={isCompleted}
                  onClick={handleComplete}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted ? 'Challenge Completed!' : 'Complete Challenge'}
                </ArcadeButton>

                <ArcadeButton variant="primary" onClick={handleNext}>
                  <SkipForward className="w-4 h-4" />
                  Skip / Next Challenge
                </ArcadeButton>
              </div>
            </ArcadeCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
