import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Flame, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GAMES_META } from '../../data/gamesMeta';
import { ArcadeButton } from '../ui/ArcadeButton';

export function RightPanel() {
  const {
    todaysDailyChallenge,
    currentDaily,
    completeDailyChallenge,
    highScores,
    sound,
  } = useApp();

  return (
    <aside className="hidden xl:flex flex-col w-72 shrink-0 border-l border-white/10 bg-[#1B1630]/80 backdrop-blur-md p-5 gap-5 sticky top-0 h-screen overflow-y-auto">
      {/* Daily Challenge Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#272145] to-[#1D1834] border border-[#8B5CF6]/35 p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FACC15]">
            <Flame className="w-4 h-4" /> Daily Quest
          </span>
          <span className="text-xs font-mono font-bold text-[#22D3EE]">
            +{todaysDailyChallenge.rewardXp} XP
          </span>
        </div>

        <h3 className="font-bold text-white text-sm mb-1.5">
          {todaysDailyChallenge.title}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
          {todaysDailyChallenge.description}
        </p>

        {currentDaily.completedDailyChallenge ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-xl px-3 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Completed for today!
          </div>
        ) : (
          <ArcadeButton
            size="sm"
            variant="yellow"
            className="w-full"
            onClick={completeDailyChallenge}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Claim Daily Complete
          </ArcadeButton>
        )}
      </div>

      {/* Today's Stats */}
      <div className="rounded-2xl bg-[#211D38] border border-white/10 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#EC4899]" /> Session Pulse
          </h3>
          <Link
            to="/daily"
            onClick={() => sound.playClick()}
            className="text-xs text-[#22D3EE] hover:underline"
          >
            Leaderboard
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="rounded-xl bg-[#171329] border border-white/5 p-2.5">
            <div className="text-lg font-mono font-bold text-white">
              {currentDaily.gamesPlayed}
            </div>
            <div className="text-[11px] text-slate-400">Games Played</div>
          </div>
          <div className="rounded-xl bg-[#171329] border border-white/5 p-2.5">
            <div className="text-lg font-mono font-bold text-[#FACC15]">
              {currentDaily.challengesDone}
            </div>
            <div className="text-[11px] text-slate-400">Challenges</div>
          </div>
        </div>
      </div>

      {/* Personal High Scores */}
      <div className="rounded-2xl bg-[#211D38] border border-white/10 p-4 flex-1">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[#22D3EE]" /> Personal Bests
          </h3>
        </div>

        <div className="space-y-2">
          {GAMES_META.map((game) => {
            const raw = highScores[game.id];
            const display =
              raw === null || raw === undefined || raw === 0
                ? '—'
                : `${raw} ${game.scoreUnit}`;
            return (
              <Link
                key={game.id}
                to={`/games/${game.id}`}
                onClick={() => sound.playClick()}
                className="flex items-center justify-between rounded-xl bg-[#171329]/80 hover:bg-[#171329] border border-white/5 px-3 py-2 transition-colors group"
              >
                <span className="text-xs font-medium text-slate-300 group-hover:text-white truncate pr-2">
                  {game.title}
                </span>
                <span className="text-xs font-mono font-bold text-[#22D3EE] shrink-0">
                  {display}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
