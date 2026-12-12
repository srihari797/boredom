import { useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Eye,
  Flame,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INTERESTING_FACTS, RIDDLES } from '../data/dailyFunData';
import { pickRandom } from '../utils/random';
import { ArcadeButton } from '../components/ui/ArcadeButton';
import { ArcadeCard } from '../components/ui/ArcadeCard';
import { Badge } from '../components/ui/Badge';

export function DailyFunPage() {
  const {
    sound,
    todaysDailyChallenge,
    currentDaily,
    completeDailyChallenge,
    addDailyXp,
    dailyLeaderboard,
    playerName,
    setPlayerName,
  } = useApp();

  const [fact, setFact] = useState(() => pickRandom(INTERESTING_FACTS));
  const [riddle, setRiddle] = useState(() => pickRandom(RIDDLES));
  const [showAnswer, setShowAnswer] = useState(false);
  const [solvedRiddleIds, setSolvedRiddleIds] = useState([]);

  const nextFact = () => {
    sound.playPop();
    setFact((prev) => pickRandom(INTERESTING_FACTS, prev?.id));
  };

  const nextRiddle = () => {
    sound.playPop();
    setShowAnswer(false);
    setRiddle((prev) => pickRandom(RIDDLES, prev?.id));
  };

  const markRiddleSolved = () => {
    if (solvedRiddleIds.includes(riddle.id)) return;
    sound.playWin();
    setSolvedRiddleIds((prev) => [...prev, riddle.id]);
    addDailyXp(15, 'riddlesSolved');
  };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
          <Trophy className="w-7 h-7 text-[#FACC15]" />
          Daily Fun Universe
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Fresh daily quest, strange-but-true facts, brain-twisting riddles, and today’s leaderboard.
        </p>
      </div>

      {/* Daily Challenge Hero Card */}
      <ArcadeCard accent="yellow" className="p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <Badge color="yellow">
                <Flame className="w-3.5 h-3.5" /> Today’s Featured Quest
              </Badge>
              <span className="font-mono text-xs font-bold text-[#22D3EE]">
                +{todaysDailyChallenge.rewardXp} XP
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">
              {todaysDailyChallenge.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {todaysDailyChallenge.description}
            </p>
          </div>

          {currentDaily.completedDailyChallenge ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold text-sm shrink-0">
              <CheckCircle2 className="w-5 h-5" />
              Daily Quest Completed!
            </div>
          ) : (
            <ArcadeButton
              variant="yellow"
              size="lg"
              onClick={completeDailyChallenge}
              className="shrink-0"
            >
              <Sparkles className="w-5 h-5" />
              Mark Complete
            </ArcadeButton>
          )}
        </div>
      </ArcadeCard>

      {/* Facts + Riddles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Random Interesting Facts */}
        <ArcadeCard accent="cyan" className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                <Lightbulb className="w-4 h-4" /> Random Fact
              </span>
              <Badge color="cyan">{fact.topic}</Badge>
            </div>
            <p className="text-lg font-semibold text-white leading-relaxed">{fact.fact}</p>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <ArcadeButton size="sm" variant="cyan" onClick={nextFact}>
              <RefreshCw className="w-4 h-4" />
              Another Fact
            </ArcadeButton>
          </div>
        </ArcadeCard>

        {/* Riddles with Answers */}
        <ArcadeCard accent="pink" className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EC4899]">
                <Brain className="w-4 h-4" /> Daily Riddle
              </span>
              <span className="text-xs font-mono text-slate-400">
                Solved today: {currentDaily.riddlesSolved}
              </span>
            </div>

            <p className="text-lg font-semibold text-white leading-relaxed">
              {riddle.question}
            </p>

            {showAnswer && (
              <div className="rounded-xl bg-[#171329] border border-[#EC4899]/40 px-4 py-3 text-sm font-bold text-[#F9A8D4]">
                Answer: {riddle.answer}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <ArcadeButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  sound.playPop();
                  setShowAnswer((s) => !s);
                }}
              >
                <Eye className="w-4 h-4" />
                {showAnswer ? 'Hide Answer' : 'Reveal Answer'}
              </ArcadeButton>

              {showAnswer && !solvedRiddleIds.includes(riddle.id) && (
                <ArcadeButton size="sm" variant="yellow" onClick={markRiddleSolved}>
                  Got It (+15 XP)
                </ArcadeButton>
              )}
            </div>

            <ArcadeButton size="sm" variant="pink" onClick={nextRiddle}>
              Next Riddle
            </ArcadeButton>
          </div>
        </ArcadeCard>
      </div>

      {/* Daily Leaderboard */}
      <ArcadeCard accent="purple" className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">Today’s Arcade Leaderboard</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Play mini-games, crack riddles, and finish challenges to climb today’s local rank.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#171329] border border-white/10 px-3 py-2">
            <span className="text-xs text-slate-400">Your Tag:</span>
            <input
              type="text"
              maxLength={16}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              aria-label="Your leaderboard nickname"
              className="w-28 bg-transparent text-sm font-bold text-[#FACC15] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {dailyLeaderboard.map((entry, idx) => (
            <div
              key={entry.id}
              className={`flex items-center justify-between rounded-xl px-4 py-3 border ${
                entry.isUser
                  ? 'bg-gradient-to-r from-[#8B5CF6]/25 to-[#EC4899]/20 border-[#8B5CF6]/60'
                  : 'bg-[#171329]/80 border-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs ${
                    idx === 0
                      ? 'bg-[#FACC15] text-slate-950'
                      : idx === 1
                      ? 'bg-slate-300 text-slate-950'
                      : idx === 2
                      ? 'bg-amber-600 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  #{idx + 1}
                </span>
                <div>
                  <div className="font-bold text-sm text-white">
                    {entry.name} {entry.isUser && <span className="text-xs text-[#22D3EE]">(You)</span>}
                  </div>
                  <div className="text-[11px] text-slate-400">{entry.badge}</div>
                </div>
              </div>

              <div className="font-mono font-bold text-sm text-[#FACC15]">
                {entry.score} XP
              </div>
            </div>
          ))}
        </div>
      </ArcadeCard>
    </div>
  );
}
