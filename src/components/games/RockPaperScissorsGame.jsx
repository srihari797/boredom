import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArcadeButton } from '../ui/ArcadeButton';
import { GameShell } from './GameShell';

const CHOICES = [
  { id: 'rock', label: 'Rock', emoji: '🪨', beats: 'scissors' },
  { id: 'paper', label: 'Paper', emoji: '📄', beats: 'rock' },
  { id: 'scissors', label: 'Scissors', emoji: '✂️', beats: 'paper' },
];

export function RockPaperScissorsGame() {
  const { recordGameScore, sound } = useApp();
  const [playerChoice, setPlayerChoice] = useState(null);
  const [cpuChoice, setCpuChoice] = useState(null);
  const [outcome, setOutcome] = useState(null); // win | lose | draw
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState({ wins: 0, losses: 0, draws: 0 });
  const [roundId, setRoundId] = useState(0);

  const playTurn = (choice) => {
    const cpu = CHOICES[Math.floor(Math.random() * CHOICES.length)];
    setPlayerChoice(choice);
    setCpuChoice(cpu);
    setRoundId((r) => r + 1);

    if (choice.id === cpu.id) {
      sound.playPop();
      setOutcome('draw');
      setStats((s) => ({ ...s, draws: s.draws + 1 }));
    } else if (choice.beats === cpu.id) {
      sound.playWin();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setOutcome('win');
      setStats((s) => ({ ...s, wins: s.wins + 1 }));
      recordGameScore('rps', nextStreak, { lowerIsBetter: false, xpEarned: 10 });
    } else {
      sound.playLose();
      setStreak(0);
      setOutcome('lose');
      setStats((s) => ({ ...s, losses: s.losses + 1 }));
    }
  };

  const resetMatch = () => {
    sound.playClick();
    setPlayerChoice(null);
    setCpuChoice(null);
    setOutcome(null);
    setStreak(0);
    setStats({ wins: 0, losses: 0, draws: 0 });
  };

  const outcomeBanner = {
    win: { text: 'You Win This Round!', cls: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40' },
    lose: { text: 'CPU Takes the Point!', cls: 'text-rose-300 bg-rose-500/15 border-rose-500/40' },
    draw: { text: 'Draw — Streak Preserved!', cls: 'text-[#FACC15] bg-[#FACC15]/15 border-[#FACC15]/40' },
  };

  return (
    <GameShell gameId="rps" currentScoreLabel={`${streak} Win Streak`}>
      <div className="space-y-6">
        {/* Arena */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center rounded-2xl bg-[#171329] border border-white/10 p-6 text-center">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#22D3EE] mb-2">
              You
            </div>
            <motion.div
              key={`p-${roundId}`}
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="text-5xl sm:text-6xl h-20 flex items-center justify-center"
            >
              {playerChoice ? playerChoice.emoji : '❔'}
            </motion.div>
            <div className="text-sm font-semibold text-white">
              {playerChoice ? playerChoice.label : 'Pick below'}
            </div>
          </div>

          <div className="py-2">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">
              VS
            </div>
            {outcome ? (
              <div
                className={`inline-block px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold ${outcomeBanner[outcome].cls}`}
              >
                {outcomeBanner[outcome].text}
              </div>
            ) : (
              <div className="text-sm text-slate-400">Ready to throw</div>
            )}
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-2">
              Arcade CPU
            </div>
            <motion.div
              key={`c-${roundId}`}
              initial={{ scale: 0.8, rotate: 10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="text-5xl sm:text-6xl h-20 flex items-center justify-center"
            >
              {cpuChoice ? cpuChoice.emoji : '🤖'}
            </motion.div>
            <div className="text-sm font-semibold text-white">
              {cpuChoice ? cpuChoice.label : 'Waiting...'}
            </div>
          </div>
        </div>

        {/* Throw Buttons */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {CHOICES.map((choice) => (
            <motion.button
              key={choice.id}
              type="button"
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playTurn(choice)}
              className="rounded-2xl bg-[#272246] hover:bg-[#322B59] border border-white/15 hover:border-[#EC4899]/60 p-4 sm:p-5 flex flex-col items-center gap-2 transition-colors"
            >
              <span className="text-4xl sm:text-5xl">{choice.emoji}</span>
              <span className="text-sm sm:text-base font-bold text-white">{choice.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Score Summary & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-emerald-300 font-semibold">Wins: {stats.wins}</span>
            <span className="text-rose-300 font-semibold">Losses: {stats.losses}</span>
            <span className="text-slate-300 font-semibold">Draws: {stats.draws}</span>
          </div>
          <ArcadeButton variant="secondary" size="sm" onClick={resetMatch}>
            <RotateCcw className="w-4 h-4" />
            Reset Session
          </ArcadeButton>
        </div>
      </div>
    </GameShell>
  );
}
