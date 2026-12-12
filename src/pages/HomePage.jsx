import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Dices,
  Flame,
  Gamepad2,
  Heart,
  Play,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CHALLENGES, RANDOM_ACTIVITIES } from '../data/challengesData';
import { INTERESTING_FACTS, RIDDLES } from '../data/dailyFunData';
import { GAMES_META } from '../data/gamesMeta';
import { getDynamicGreeting } from '../utils/formatters';
import { pickRandom } from '../utils/random';
import { ArcadeButton } from '../components/ui/ArcadeButton';
import { ArcadeCard } from '../components/ui/ArcadeCard';
import { Badge } from '../components/ui/Badge';

function createSurprise(lastId = null) {
  const buckets = ['challenge', 'activity', 'game', 'fact', 'riddle'];
  const bucket = buckets[Math.floor(Math.random() * buckets.length)];

  if (bucket === 'challenge') {
    const ch = pickRandom(CHALLENGES, lastId);
    return {
      uid: `ch-${ch.id}-${Date.now()}`,
      sourceId: ch.id,
      kind: 'Challenge',
      color: 'pink',
      title: ch.title,
      description: ch.description,
      points: ch.points,
      actionLabel: 'Open Challenges',
      actionPath: '/challenges',
    };
  }

  if (bucket === 'activity') {
    const act = pickRandom(RANDOM_ACTIVITIES, lastId);
    return {
      uid: `act-${act.id}-${Date.now()}`,
      sourceId: act.id,
      kind: act.tag,
      color: 'cyan',
      title: act.title,
      description: act.description,
      points: 20,
      actionLabel: act.ctaLabel,
      actionPath: act.ctaPath,
    };
  }

  if (bucket === 'game') {
    const game = pickRandom(GAMES_META, lastId);
    return {
      uid: `game-${game.id}-${Date.now()}`,
      sourceId: game.id,
      kind: 'Mini-Game Drop',
      color: 'yellow',
      title: `Play ${game.title}`,
      description: game.shortDesc,
      actionLabel: 'Launch Game',
      actionPath: `/games/${game.id}`,
    };
  }

  if (bucket === 'fact') {
    const fact = pickRandom(INTERESTING_FACTS, lastId);
    return {
      uid: `fact-${fact.id}-${Date.now()}`,
      sourceId: fact.id,
      kind: `Fact • ${fact.topic}`,
      color: 'purple',
      title: 'Did You Know?',
      description: fact.fact,
      actionLabel: 'More Daily Fun',
      actionPath: '/daily',
    };
  }

  const riddle = pickRandom(RIDDLES, lastId);
  return {
    uid: `riddle-${riddle.id}-${Date.now()}`,
    sourceId: riddle.id,
    kind: 'Mystery Riddle',
    color: 'cyan',
    title: 'Solve This Riddle',
    description: riddle.question,
    answer: riddle.answer,
    actionLabel: 'All Riddles',
    actionPath: '/daily',
  };
}

export function HomePage() {
  const navigate = useNavigate();
  const {
    sound,
    favorites,
    highScores,
    addDailyXp,
    todaysDailyChallenge,
    currentDaily,
    completeDailyChallenge,
  } = useApp();

  const greeting = getDynamicGreeting();
  const [surprise, setSurprise] = useState(() => createSurprise());
  const [isSpinning, setIsSpinning] = useState(false);
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false);
  const [claimedUid, setClaimedUid] = useState(null);

  const [activity, setActivity] = useState(() => pickRandom(RANDOM_ACTIVITIES));

  const triggerKillBoredom = () => {
    sound.playLaunch();
    setIsSpinning(true);
    setShowRiddleAnswer(false);

    setTimeout(() => {
      setSurprise((prev) => createSurprise(prev?.sourceId));
      setIsSpinning(false);
      sound.playPop();
    }, 320);
  };

  const rollActivity = () => {
    sound.playPop();
    setActivity((prev) => pickRandom(RANDOM_ACTIVITIES, prev?.id));
  };

  const handleClaimSurprise = () => {
    if (!surprise || claimedUid === surprise.uid) return;
    sound.playWin();
    setClaimedUid(surprise.uid);
    addDailyXp(surprise.points || 20, 'challengesDone');
  };

  const favoriteGames = GAMES_META.filter((g) => favorites.includes(g.id));
  const spotlightGames = favoriteGames.length > 0 ? favoriteGames.slice(0, 4) : GAMES_META.slice(0, 4);

  return (
    <div className="space-y-7">
      {/* Hero Dashboard */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#28214B] via-[#211D38] to-[#1A1530] border border-[#8B5CF6]/35 p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(7,5,18,0.6)]">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="space-y-4 max-w-xl">
            <Badge color="cyan">
              <Sparkles className="w-3.5 h-3.5" />
              No Login • Instant Play • Always Fresh
            </Badge>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.1]">
              {greeting.headline}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {greeting.subline}
            </p>
          </div>

          {/* Primary Animated Kill My Boredom CTA */}
          <div className="flex flex-col items-start lg:items-center gap-3 shrink-0">
            <motion.button
              type="button"
              onClick={triggerKillBoredom}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="relative group px-8 py-5 rounded-2xl bg-gradient-to-r from-[#EC4899] via-[#8B5CF6] to-[#22D3EE] text-white font-black text-lg sm:text-xl tracking-wide shadow-[0_0_36px_rgba(236,72,153,0.45)] hover:shadow-[0_0_48px_rgba(34,211,238,0.55)] transition-shadow"
            >
              <span className="relative z-10 flex items-center gap-3">
                <Zap className={`w-6 h-6 text-[#FACC15] ${isSpinning ? 'animate-spin' : ''}`} />
                Kill My Boredom
              </span>
            </motion.button>
            <span className="text-xs text-slate-400">
              Drops a random game, challenge, fact, or riddle
            </span>
          </div>
        </div>
      </section>

      {/* Surprise Output Card + Random Activity Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Surprise Result */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={surprise.uid}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="h-full"
            >
              <ArcadeCard accent={surprise.color} className="p-6 h-full flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge color={surprise.color}>{surprise.kind}</Badge>
                    <button
                      type="button"
                      onClick={triggerKillBoredom}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin' : ''}`} />
                      Roll Again
                    </button>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                    {surprise.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {surprise.description}
                  </p>

                  {surprise.answer && (
                    <div className="pt-1">
                      {showRiddleAnswer ? (
                        <div className="rounded-xl bg-[#171329] border border-[#22D3EE]/40 px-4 py-2.5 text-sm font-semibold text-[#67E8F9]">
                          Answer: {surprise.answer}
                        </div>
                      ) : (
                        <ArcadeButton
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            sound.playPop();
                            setShowRiddleAnswer(true);
                          }}
                        >
                          Reveal Answer
                        </ArcadeButton>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-5 mt-5 border-t border-white/10">
                  <ArcadeButton
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      sound.playClick();
                      navigate(surprise.actionPath);
                    }}
                  >
                    <Play className="w-4 h-4" />
                    {surprise.actionLabel}
                  </ArcadeButton>

                  {surprise.points && (
                    <ArcadeButton
                      size="sm"
                      variant={claimedUid === surprise.uid ? 'secondary' : 'yellow'}
                      disabled={claimedUid === surprise.uid}
                      onClick={handleClaimSurprise}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {claimedUid === surprise.uid
                        ? 'Completed!'
                        : `Done (+${surprise.points} XP)`}
                    </ArcadeButton>
                  )}
                </div>
              </ArcadeCard>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Random Activity Generator */}
        <div className="lg:col-span-5">
          <ArcadeCard accent="cyan" className="p-6 h-full flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
                  <Dices className="w-4 h-4" /> Random Activity
                </span>
                <button
                  type="button"
                  onClick={rollActivity}
                  className="text-xs font-semibold text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  New Idea
                </button>
              </div>

              <h3 className="text-lg font-bold text-white">{activity.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activity.description}</p>
            </div>

            <div className="pt-5 mt-5 border-t border-white/10 flex items-center justify-between">
              <Link
                to={activity.ctaPath}
                onClick={() => sound.playClick()}
                className="text-sm font-semibold text-[#22D3EE] hover:underline"
              >
                {activity.ctaLabel} →
              </Link>
              <span className="text-xs text-slate-400">{activity.tag}</span>
            </div>
          </ArcadeCard>
        </div>
      </div>

      {/* Mobile / Tablet Daily Quest Strip (hidden on xl where RightPanel is shown) */}
      <div className="xl:hidden">
        <ArcadeCard accent="yellow" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FACC15] mb-1">
              <Flame className="w-4 h-4" /> Daily Challenge • +{todaysDailyChallenge.rewardXp} XP
            </div>
            <div className="font-bold text-white">{todaysDailyChallenge.title}</div>
            <p className="text-xs text-slate-300 mt-0.5">{todaysDailyChallenge.description}</p>
          </div>
          {currentDaily.completedDailyChallenge ? (
            <Badge color="emerald">Completed Today</Badge>
          ) : (
            <ArcadeButton size="sm" variant="yellow" onClick={completeDailyChallenge}>
              Complete Quest
            </ArcadeButton>
          )}
        </ArcadeCard>
      </div>

      {/* Favorite / Spotlight Mini-Games */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
            {favoriteGames.length > 0 ? (
              <>
                <Heart className="w-5 h-5 text-[#EC4899] fill-[#EC4899]" /> Your Saved Favorites
              </>
            ) : (
              <>
                <Gamepad2 className="w-5 h-5 text-[#22D3EE]" /> Jump Right Into Arcade
              </>
            )}
          </h2>
          <Link
            to="/games"
            onClick={() => sound.playClick()}
            className="text-sm font-semibold text-[#C4B5FD] hover:text-white"
          >
            View all 7 games →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {spotlightGames.map((game) => {
            const best = highScores[game.id];
            return (
              <ArcadeCard
                key={game.id}
                interactive
                accent={game.accent}
                onClick={() => {
                  sound.playClick();
                  navigate(`/games/${game.id}`);
                }}
                className="p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={game.accent}>{game.category}</Badge>
                    {best ? (
                      <span className="text-xs font-mono text-[#FACC15]">
                        Best: {best} {game.scoreUnit}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-bold text-white truncate">{game.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{game.shortDesc}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 text-white" />
                </div>
              </ArcadeCard>
            );
          })}
        </div>
      </section>

      {/* Explore Universes */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ArcadeCard
          interactive
          accent="pink"
          onClick={() => {
            sound.playClick();
            navigate('/challenges');
          }}
          className="p-5 space-y-2"
        >
          <Flame className="w-6 h-6 text-[#EC4899]" />
          <h3 className="font-bold text-white">Challenge Generator</h3>
          <p className="text-xs text-slate-300">
            5 categories including timed 30-second sprints and brain teasers.
          </p>
        </ArcadeCard>

        <ArcadeCard
          interactive
          accent="cyan"
          onClick={() => {
            sound.playClick();
            navigate('/multiplayer');
          }}
          className="p-5 space-y-2"
        >
          <Users className="w-6 h-6 text-[#22D3EE]" />
          <h3 className="font-bold text-white">Multiplayer Corner</h3>
          <p className="text-xs text-slate-300">
            Local 2P Tic-Tac-Toe & room-code Trivia challenges with friends.
          </p>
        </ArcadeCard>

        <ArcadeCard
          interactive
          accent="yellow"
          onClick={() => {
            sound.playClick();
            navigate('/daily');
          }}
          className="p-5 space-y-2"
        >
          <Trophy className="w-6 h-6 text-[#FACC15]" />
          <h3 className="font-bold text-white">Daily Fun & Riddles</h3>
          <p className="text-xs text-slate-300">
            Weird facts, mind-bending riddles, and the daily XP leaderboard.
          </p>
        </ArcadeCard>
      </section>
    </div>
  );
}
