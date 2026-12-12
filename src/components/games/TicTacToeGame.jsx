import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkWinner, getBestMove } from '../../utils/ticTacToeAI';
import { ArcadeButton } from '../ui/ArcadeButton';
import { GameShell } from './GameShell';

export function TicTacToeGame() {
  const { recordGameScore, highScores, sound } = useApp();
  const [board, setBoard] = useState(Array(9).fill(null));
  const [difficulty, setDifficulty] = useState('medium');
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [sessionStats, setSessionStats] = useState({ wins: 0, losses: 0, draws: 0 });
  const [result, setResult] = useState(null);

  const resetRound = () => {
    sound.playClick();
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setResult(null);
  };

  const handleCellClick = (index) => {
    if (!isPlayerTurn || board[index] || result) return;
    sound.playPop();

    const nextBoard = [...board];
    nextBoard[index] = 'X';
    setBoard(nextBoard);

    const check = checkWinner(nextBoard);
    if (check) {
      setResult(check);
      if (check.winner === 'X') {
        sound.playWin();
        setSessionStats((s) => ({ ...s, wins: s.wins + 1 }));
        const nextTotalPts = (highScores.tictactoe || 0) + 10;
        recordGameScore('tictactoe', nextTotalPts, { lowerIsBetter: false, xpEarned: 20 });
      } else {
        sound.playClick();
        setSessionStats((s) => ({ ...s, draws: s.draws + 1 }));
      }
      return;
    }

    setIsPlayerTurn(false);
  };

  useEffect(() => {
    if (isPlayerTurn || result) return undefined;

    const timer = setTimeout(() => {
      const aiIdx = getBestMove(board, difficulty, 'O', 'X');
      if (aiIdx === null) return;

      const nextBoard = [...board];
      nextBoard[aiIdx] = 'O';
      setBoard(nextBoard);

      const check = checkWinner(nextBoard);
      if (check) {
        setResult(check);
        if (check.winner === 'O') {
          sound.playLose();
          setSessionStats((s) => ({ ...s, losses: s.losses + 1 }));
        } else {
          sound.playPop();
          setSessionStats((s) => ({ ...s, draws: s.draws + 1 }));
        }
      } else {
        sound.playClick();
        setIsPlayerTurn(true);
      }
    }, 340);

    return () => clearTimeout(timer);
  }, [board, difficulty, isPlayerTurn, result, sound]);

  return (
    <GameShell gameId="tictactoe" currentScoreLabel={`${sessionStats.wins} Wins`}>
      <div className="space-y-6">
        {/* Difficulty selector */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              CPU Difficulty:
            </span>
            {['easy', 'medium', 'hard'].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setDifficulty(level);
                  setBoard(Array(9).fill(null));
                  setIsPlayerTurn(true);
                  setResult(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border transition-colors ${
                  difficulty === level
                    ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                    : 'bg-[#171329] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                {level === 'hard' ? 'Unbeatable' : level}
              </button>
            ))}
          </div>

          <div className="text-sm font-semibold">
            {result ? (
              result.winner === 'X' ? (
                <span className="text-emerald-300">You Win! (+10 pts)</span>
              ) : result.winner === 'O' ? (
                <span className="text-rose-300">CPU Wins!</span>
              ) : (
                <span className="text-[#FACC15]">It’s a Draw!</span>
              )
            ) : isPlayerTurn ? (
              <span className="text-[#22D3EE]">Your Turn (X)</span>
            ) : (
              <span className="text-[#EC4899]">CPU thinking (O)...</span>
            )}
          </div>
        </div>

        {/* 3x3 Board */}
        <div className="max-w-xs mx-auto grid grid-cols-3 gap-3">
          {board.map((cell, idx) => {
            const isWinCell = result?.line?.includes(idx);
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={!cell && !result && isPlayerTurn ? { scale: 0.92 } : undefined}
                onClick={() => handleCellClick(idx)}
                disabled={Boolean(cell) || Boolean(result) || !isPlayerTurn}
                className={`aspect-square rounded-2xl border-2 text-4xl font-black flex items-center justify-center transition-all ${
                  isWinCell
                    ? 'bg-[#FACC15]/20 border-[#FACC15] shadow-[0_0_20px_rgba(250,204,21,0.35)]'
                    : 'bg-[#171329] border-white/10 hover:border-[#8B5CF6]/60'
                }`}
              >
                {cell === 'X' && <span className="text-[#22D3EE]">X</span>}
                {cell === 'O' && <span className="text-[#EC4899]">O</span>}
              </motion.button>
            );
          })}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[#22D3EE] font-semibold">You: {sessionStats.wins}</span>
            <span className="text-[#EC4899] font-semibold">CPU: {sessionStats.losses}</span>
            <span className="text-slate-300 font-semibold">Draws: {sessionStats.draws}</span>
          </div>
          <ArcadeButton variant="secondary" size="sm" onClick={resetRound}>
            <RotateCcw className="w-4 h-4" />
            New Round
          </ArcadeButton>
        </div>
      </div>
    </GameShell>
  );
}
