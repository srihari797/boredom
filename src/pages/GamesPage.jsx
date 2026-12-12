import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Gamepad2, Heart, Play, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAMES_META } from '../data/gamesMeta';
import { ArcadeButton } from '../components/ui/ArcadeButton';
import { ArcadeCard } from '../components/ui/ArcadeCard';
import { Badge } from '../components/ui/Badge';
import { ReactionSpeedGame } from '../components/games/ReactionSpeedGame';
import { RockPaperScissorsGame } from '../components/games/RockPaperScissorsGame';
import { TicTacToeGame } from '../components/games/TicTacToeGame';
import { MemoryMatchGame } from '../components/games/MemoryMatchGame';
import { NumberGuessGame } from '../components/games/NumberGuessGame';
import { WordScrambleGame } from '../components/games/WordScrambleGame';
import { QuickMathGame } from '../components/games/QuickMathGame';

const GAME_COMPONENTS = {
  reaction: ReactionSpeedGame,
  rps: RockPaperScissorsGame,
  tictactoe: TicTacToeGame,
  memory: MemoryMatchGame,
  'number-guess': NumberGuessGame,
  'word-scramble': WordScrambleGame,
  'quick-math': QuickMathGame,
};

export function GamesPage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { favorites, toggleFavorite, highScores, sound } = useApp();
  const [filter, setFilter] = useState('all'); // all | favorites

  if (gameId && GAME_COMPONENTS[gameId]) {
    const ActiveGame = GAME_COMPONENTS[gameId];
    return <ActiveGame />;
  }

  const displayedGames =
    filter === 'favorites'
      ? GAMES_META.filter((g) => favorites.includes(g.id))
      : GAMES_META;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Gamepad2 className="w-7 h-7 text-[#22D3EE]" />
            Arcade Mini-Games
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            7 instant browser games with local high scores and sound effects.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 bg-[#211D38] p-1.5 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setFilter('all');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              filter === 'all'
                ? 'bg-[#8B5CF6] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            All Games ({GAMES_META.length})
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setFilter('favorites');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              filter === 'favorites'
                ? 'bg-[#EC4899] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Favorites ({favorites.length})
          </button>
        </div>
      </div>

      {displayedGames.length === 0 ? (
        <ArcadeCard className="p-8 text-center space-y-3">
          <p className="text-slate-300">No favorite games saved yet.</p>
          <ArcadeButton variant="secondary" size="sm" onClick={() => setFilter('all')}>
            Browse All Games
          </ArcadeButton>
        </ArcadeCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedGames.map((game) => {
            const isFav = favorites.includes(game.id);
            const best = highScores[game.id];
            const bestDisplay =
              best === null || best === undefined || best === 0
                ? 'No score yet'
                : `${best} ${game.scoreUnit}`;

            return (
              <ArcadeCard
                key={game.id}
                interactive
                accent={game.accent}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge color={game.accent}>{game.category}</Badge>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(game.id);
                      }}
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'fill-[#EC4899] text-[#EC4899]' : 'text-slate-400'
                        }`}
                      />
                    </button>
                  </div>

                  <h2 className="text-lg font-extrabold text-white">{game.title}</h2>
                  <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                    {game.shortDesc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FACC15]">
                    <Trophy className="w-3.5 h-3.5" />
                    {bestDisplay}
                  </span>

                  <ArcadeButton
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      sound.playClick();
                      navigate(`/games/${game.id}`);
                    }}
                  >
                    <Play className="w-3.5 h-3.5" />
                    Play
                  </ArcadeButton>
                </div>
              </ArcadeCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
