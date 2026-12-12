import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, HelpCircle, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getGameMeta } from '../../data/gamesMeta';
import { ArcadeCard } from '../ui/ArcadeCard';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';

export function GameShell({ gameId, currentScoreLabel, children }) {
  const [showInstructions, setShowInstructions] = useState(false);
  const { favorites, toggleFavorite, highScores, sound } = useApp();
  const meta = getGameMeta(gameId);

  if (!meta) return null;

  const isFav = favorites.includes(gameId);
  const best = highScores[gameId];
  const bestText =
    best === null || best === undefined || best === 0
      ? 'No record yet'
      : `${best} ${meta.scoreUnit}`;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/games"
          onClick={() => sound.playClick()}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white px-3 py-2 rounded-xl bg-[#211D38] border border-white/10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All Mini-Games
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowInstructions(true);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-white px-3.5 py-2 rounded-xl bg-[#211D38] hover:bg-[#2B2648] border border-white/10 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-[#22D3EE]" />
            How to Play
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(gameId)}
            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3.5 py-2 rounded-xl border transition-colors ${
              isFav
                ? 'bg-[#EC4899]/20 text-[#F9A8D4] border-[#EC4899]/50'
                : 'bg-[#211D38] text-slate-300 hover:text-white border-white/10'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-[#EC4899] text-[#EC4899]' : ''}`} />
            {isFav ? 'Saved' : 'Favorite'}
          </button>
        </div>
      </div>

      {/* Main Game Container */}
      <ArcadeCard accent={meta.accent} className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <Badge color={meta.accent}>{meta.category}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-[#FACC15]">
                <Trophy className="w-3.5 h-3.5" />
                {meta.scoreLabel}: {bestText}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {meta.title}
            </h1>
            <p className="text-sm text-slate-300 mt-1">{meta.shortDesc}</p>
          </div>

          {currentScoreLabel && (
            <div className="rounded-xl bg-[#171329] border border-white/10 px-4 py-2.5 text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Live Score</div>
              <div className="font-mono font-bold text-lg text-[#22D3EE]">
                {currentScoreLabel}
              </div>
            </div>
          )}
        </div>

        {children}
      </ArcadeCard>

      {/* Instructions Modal */}
      <Modal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        title={`${meta.title} — How to Play`}
      >
        <ol className="space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
          {meta.instructions.map((step, idx) => (
            <li key={idx} className="leading-relaxed">
              {step}
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  );
}
