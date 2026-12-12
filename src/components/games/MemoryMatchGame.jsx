import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { shuffleArray } from '../../utils/random';
import { ArcadeButton } from '../ui/ArcadeButton';
import { GameShell } from './GameShell';

const SYMBOLS = ['🚀', '🎮', '⚡', '👾', '💎', '🔥', '🎧', '🌈'];

function buildDeck() {
  const doubled = [...SYMBOLS, ...SYMBOLS].map((symbol, idx) => ({
    uid: `${idx}-${symbol}`,
    symbol,
    matched: false,
  }));
  return shuffleArray(doubled);
}

export function MemoryMatchGame() {
  const { recordGameScore, sound } = useApp();
  const [cards, setCards] = useState(buildDeck);
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const mismatchTimerRef = useRef(null);

  const matchedCount = cards.filter((c) => c.matched).length;

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
    };
  }, []);

  const restartGame = () => {
    if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
    sound.playClick();
    setCards(buildDeck());
    setFlipped([]);
    setMoves(0);
    setIsLocked(false);
    setIsWon(false);
    setIsNewRecord(false);
  };

  const handleFlip = (idx) => {
    if (isLocked || isWon) return;
    if (flipped.includes(idx) || cards[idx].matched) return;

    sound.playClick();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length !== 2) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const [firstIdx, secondIdx] = nextFlipped;
    if (cards[firstIdx].symbol === cards[secondIdx].symbol) {
      sound.playPop();
      const updated = cards.map((card, i) =>
        i === firstIdx || i === secondIdx ? { ...card, matched: true } : card
      );
      setCards(updated);
      setFlipped([]);

      if (updated.every((c) => c.matched)) {
        const record = recordGameScore('memory', nextMoves, {
          lowerIsBetter: true,
          xpEarned: 30,
        });
        setIsNewRecord(record);
        setIsWon(true);
        sound.playWin();
      }
    } else {
      setIsLocked(true);
      mismatchTimerRef.current = setTimeout(() => {
        setFlipped([]);
        setIsLocked(false);
      }, 700);
    }
  };

  return (
    <GameShell
      gameId="memory"
      currentScoreLabel={`${moves} Moves • ${matchedCount / 2}/8 Pairs`}
    >
      <div className="space-y-5">
        {isWon && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm sm:text-base">
              <Sparkles className="w-5 h-5 text-[#FACC15]" />
              Cleared all 8 pairs in {moves} moves! {isNewRecord ? 'New Best Record!' : ''}
            </div>
            <ArcadeButton size="sm" variant="yellow" onClick={restartGame}>
              Play Again
            </ArcadeButton>
          </motion.div>
        )}

        <div className="max-w-md mx-auto grid grid-cols-4 gap-3">
          {cards.map((card, idx) => {
            const isFaceUp = flipped.includes(idx) || card.matched;
            return (
              <motion.button
                key={card.uid}
                type="button"
                whileHover={!isFaceUp && !isLocked ? { scale: 1.04 } : undefined}
                whileTap={!isFaceUp && !isLocked ? { scale: 0.94 } : undefined}
                onClick={() => handleFlip(idx)}
                className={`aspect-square rounded-2xl border-2 text-3xl sm:text-4xl flex items-center justify-center transition-all duration-200 select-none ${
                  card.matched
                    ? 'bg-emerald-500/20 border-emerald-400/60 shadow-[0_0_16px_rgba(52,211,153,0.25)]'
                    : isFaceUp
                    ? 'bg-[#2C2552] border-[#22D3EE]'
                    : 'bg-[#171329] border-white/10 hover:border-[#8B5CF6]/60'
                }`}
              >
                {isFaceUp ? card.symbol : <span className="text-lg text-[#8B5CF6]/60 font-bold">?</span>}
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <span className="text-sm text-slate-300">
            Pairs found: <strong className="text-white">{matchedCount / 2} / 8</strong>
          </span>
          <ArcadeButton variant="secondary" size="sm" onClick={restartGame}>
            <RotateCcw className="w-4 h-4" />
            Shuffle Deck
          </ArcadeButton>
        </div>
      </div>
    </GameShell>
  );
}
