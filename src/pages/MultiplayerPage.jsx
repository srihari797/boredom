import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { formatRelativeTime } from '../utils/formatters';
import { createSeededRng, generateRoomCode, shuffleArray } from '../utils/random';
import { checkWinner } from '../utils/ticTacToeAI';
import { ArcadeButton } from '../components/ui/ArcadeButton';
import { ArcadeCard } from '../components/ui/ArcadeCard';
import { Badge } from '../components/ui/Badge';

function LocalTwoPlayerTicTacToe() {
  const { sound, addMatchResult } = useApp();
  const [p1Name, setP1Name] = useState('Player 1');
  const [p2Name, setP2Name] = useState('Player 2');
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState('X');
  const [result, setResult] = useState(null);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const handleCell = (idx) => {
    if (board[idx] || result) return;
    sound.playPop();

    const nextBoard = [...board];
    nextBoard[idx] = turn;
    setBoard(nextBoard);

    const check = checkWinner(nextBoard);
    if (check) {
      setResult(check);
      if (check.winner === 'X') {
        sound.playWin();
        setScores((s) => ({ ...s, X: s.X + 1 }));
        addMatchResult({
          mode: '2P Tic-Tac-Toe',
          players: `${p1Name || 'Player 1'} vs ${p2Name || 'Player 2'}`,
          winner: p1Name || 'Player 1',
          summary: 'Won as X',
        });
      } else if (check.winner === 'O') {
        sound.playWin();
        setScores((s) => ({ ...s, O: s.O + 1 }));
        addMatchResult({
          mode: '2P Tic-Tac-Toe',
          players: `${p1Name || 'Player 1'} vs ${p2Name || 'Player 2'}`,
          winner: p2Name || 'Player 2',
          summary: 'Won as O',
        });
      } else {
        sound.playClick();
        setScores((s) => ({ ...s, draws: s.draws + 1 }));
        addMatchResult({
          mode: '2P Tic-Tac-Toe',
          players: `${p1Name || 'Player 1'} vs ${p2Name || 'Player 2'}`,
          winner: 'Draw',
          summary: 'Tie Match',
        });
      }
      return;
    }

    setTurn(turn === 'X' ? 'O' : 'X');
  };

  const resetRound = () => {
    sound.playClick();
    setBoard(Array(9).fill(null));
    setTurn('X');
    setResult(null);
  };

  return (
    <ArcadeCard accent="cyan" className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge color="cyan">Pass & Play</Badge>
          <h2 className="text-xl font-extrabold text-white mt-1.5">
            Local 2-Player Tic-Tac-Toe
          </h2>
        </div>

        <div className="text-sm font-semibold">
          {result ? (
            result.winner === 'draw' ? (
              <span className="text-[#FACC15]">Match Draw!</span>
            ) : (
              <span className="text-emerald-300">
                {result.winner === 'X' ? p1Name || 'Player 1' : p2Name || 'Player 2'} Wins!
              </span>
            )
          ) : (
            <span className={turn === 'X' ? 'text-[#22D3EE]' : 'text-[#EC4899]'}>
              {turn === 'X' ? p1Name || 'Player 1' : p2Name || 'Player 2'}’s Turn ({turn})
            </span>
          )}
        </div>
      </div>

      {/* Player Names */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-center gap-2 rounded-xl bg-[#171329] border border-[#22D3EE]/30 px-3 py-2">
          <span className="font-mono font-black text-[#22D3EE]">X</span>
          <input
            type="text"
            maxLength={18}
            value={p1Name}
            onChange={(e) => setP1Name(e.target.value)}
            aria-label="Player 1 name"
            className="bg-transparent text-sm font-semibold text-white focus:outline-none w-full"
          />
          <span className="font-mono text-xs text-slate-400">{scores.X}W</span>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-[#171329] border border-[#EC4899]/30 px-3 py-2">
          <span className="font-mono font-black text-[#EC4899]">O</span>
          <input
            type="text"
            maxLength={18}
            value={p2Name}
            onChange={(e) => setP2Name(e.target.value)}
            aria-label="Player 2 name"
            className="bg-transparent text-sm font-semibold text-white focus:outline-none w-full"
          />
          <span className="font-mono text-xs text-slate-400">{scores.O}W</span>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-xs mx-auto grid grid-cols-3 gap-3">
        {board.map((cell, idx) => {
          const isWin = result?.line?.includes(idx);
          return (
            <motion.button
              key={idx}
              type="button"
              whileTap={!cell && !result ? { scale: 0.92 } : undefined}
              disabled={Boolean(cell) || Boolean(result)}
              onClick={() => handleCell(idx)}
              className={`aspect-square rounded-2xl border-2 text-4xl font-black flex items-center justify-center transition-all ${
                isWin
                  ? 'bg-[#FACC15]/20 border-[#FACC15]'
                  : 'bg-[#171329] border-white/10 hover:border-[#22D3EE]/60'
              }`}
            >
              {cell === 'X' && <span className="text-[#22D3EE]">X</span>}
              {cell === 'O' && <span className="text-[#EC4899]">O</span>}
            </motion.button>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/10">
        <span className="text-xs text-slate-400">Draws: {scores.draws}</span>
        <ArcadeButton size="sm" variant="secondary" onClick={resetRound}>
          <RotateCcw className="w-4 h-4" />
          Next Round
        </ArcadeButton>
      </div>
    </ArcadeCard>
  );
}

function MultiplayerQuizRoom() {
  const { sound, addMatchResult, playerName } = useApp();
  const [roomCode, setRoomCode] = useState(() => generateRoomCode());
  const [joinInput, setJoinInput] = useState('');
  const [players, setPlayers] = useState(() => [
    { id: 'p1', name: playerName || 'Player 1', score: 0 },
    { id: 'p2', name: 'Player 2', score: 0 },
  ]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [phase, setPhase] = useState('lobby'); // lobby | playing | finished
  const [qIndex, setQIndex] = useState(0);
  const [activePlayerIdx, setActivePlayerIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [copied, setCopied] = useState(false);
  const [remotePeers, setRemotePeers] = useState({});

  const channelRef = useRef(null);

  // Deterministic 6-question deck based on Room Code so friends on separate devices share exact same questions
  const roomQuestions = useMemo(() => {
    const rng = createSeededRng(roomCode);
    return shuffleArray(QUIZ_QUESTIONS, rng).slice(0, 6);
  }, [roomCode]);

  // Live BroadcastChannel sync for multi-tab rooms on the same browser
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined;
    const channel = new BroadcastChannel(`boredom-quiz-${roomCode}`);
    channelRef.current = channel;

    channel.onmessage = (event) => {
      const payload = event.data;
      if (payload?.type === 'SCORE_UPDATE') {
        setRemotePeers((prev) => ({
          ...prev,
          [payload.sender]: payload.score,
        }));
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [roomCode]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      sound.playPop();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    const cleaned = joinInput.trim().toUpperCase();
    if (!cleaned) return;
    sound.playPop();
    setRoomCode(cleaned);
    setJoinInput('');
    setRemotePeers({});
    setPhase('lobby');
  };

  const addPlayer = (e) => {
    e.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed || players.length >= 4) return;
    sound.playPop();
    setPlayers((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, name: trimmed, score: 0 },
    ]);
    setNewPlayerName('');
  };

  const removePlayer = (id) => {
    if (players.length <= 1) return;
    sound.playClick();
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const startQuiz = () => {
    sound.playLaunch();
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
    setQIndex(0);
    setActivePlayerIdx(0);
    setSelectedOpt(null);
    setPhase('playing');
  };

  const handleAnswer = (optIdx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);

    const question = roomQuestions[qIndex];
    const isCorrect = optIdx === question.answerIndex;
    const currentPlayer = players[activePlayerIdx];

    let updatedPlayers = players;
    if (isCorrect) {
      sound.playWin();
      updatedPlayers = players.map((p, idx) =>
        idx === activePlayerIdx ? { ...p, score: p.score + 20 } : p
      );
      setPlayers(updatedPlayers);
    } else {
      sound.playLose();
    }

    if (channelRef.current) {
      channelRef.current.postMessage({
        type: 'SCORE_UPDATE',
        sender: currentPlayer.name,
        score: isCorrect ? currentPlayer.score + 20 : currentPlayer.score,
      });
    }

    setTimeout(() => {
      if (qIndex + 1 >= roomQuestions.length) {
        setPhase('finished');
        const sorted = [...updatedPlayers].sort((a, b) => b.score - a.score);
        const top = sorted[0];
        const isTie = sorted.length > 1 && sorted[0].score === sorted[1].score;
        addMatchResult({
          mode: `Quiz Room ${roomCode}`,
          players: updatedPlayers.map((p) => `${p.name} (${p.score})`).join(' • '),
          winner: isTie ? 'Tie Game' : top.name,
          summary: `${top.score} pts`,
        });
      } else {
        setQIndex((i) => i + 1);
        setActivePlayerIdx((idx) => (idx + 1) % updatedPlayers.length);
        setSelectedOpt(null);
      }
    }, 950);
  };

  const currentQuestion = roomQuestions[qIndex];
  const currentPlayer = players[activePlayerIdx];
  const sortedStandings = [...players].sort((a, b) => b.score - a.score);

  return (
    <ArcadeCard accent="pink" className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge color="pink">Room-Seeded Quiz</Badge>
          <h2 className="text-xl font-extrabold text-white mt-1.5">
            Multiplayer Quiz Challenge
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Share the Room Code so friends get the exact same shuffled questions—or play Pass & Play together!
          </p>
        </div>

        {/* Room Code Badge */}
        <div className="flex items-center gap-2 rounded-xl bg-[#171329] border border-[#EC4899]/40 px-3 py-2">
          <span className="text-xs text-slate-400">ROOM:</span>
          <span className="font-mono font-black text-sm text-[#FACC15]">{roomCode}</span>
          <button
            type="button"
            onClick={copyCode}
            aria-label="Copy room code"
            className="text-slate-300 hover:text-white p-1"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {phase === 'lobby' && (
        <div className="space-y-5">
          {/* Create / Join Room */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <form onSubmit={handleJoinRoom} className="flex gap-2">
              <input
                type="text"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                placeholder="Enter friend's Room Code..."
                className="flex-1 rounded-xl bg-[#171329] border border-white/15 px-3 py-2 text-sm font-mono uppercase text-white placeholder:normal-case placeholder:text-slate-500 focus:border-[#EC4899] focus:outline-none"
              />
              <ArcadeButton type="submit" size="sm" variant="secondary">
                Join Room
              </ArcadeButton>
            </form>

            <div className="flex justify-start md:justify-end">
              <ArcadeButton
                size="sm"
                variant="ghost"
                onClick={() => {
                  sound.playClick();
                  setRoomCode(generateRoomCode());
                }}
              >
                <Sparkles className="w-4 h-4 text-[#22D3EE]" />
                Generate New Room
              </ArcadeButton>
            </div>
          </div>

          {/* Roster (1-4 players) */}
          <div className="rounded-2xl bg-[#171329] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Players in Room ({players.length}/4)
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {players.map((p, idx) => (
                <div
                  key={p.id}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#211D38] border border-white/10 px-3 py-1.5 text-sm font-semibold text-white"
                >
                  <span className="w-2 h-2 rounded-full bg-[#22D3EE]" />
                  <span>{p.name}</span>
                  {players.length > 1 && idx > 0 && (
                    <button
                      type="button"
                      onClick={() => removePlayer(p.id)}
                      aria-label={`Remove ${p.name}`}
                      className="text-slate-400 hover:text-rose-400 text-xs ml-1"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            {players.length < 4 && (
              <form onSubmit={addPlayer} className="flex gap-2 pt-1">
                <input
                  type="text"
                  maxLength={16}
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  placeholder="Add local player name..."
                  className="flex-1 rounded-xl bg-[#211D38] border border-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                />
                <ArcadeButton type="submit" size="sm" variant="secondary">
                  <Plus className="w-4 h-4" />
                  Add
                </ArcadeButton>
              </form>
            )}
          </div>

          <ArcadeButton variant="pink" size="lg" className="w-full" onClick={startQuiz}>
            Start 6-Question Room Match
          </ArcadeButton>
        </div>
      )}

      {phase === 'playing' && currentQuestion && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-slate-400">
              Question {qIndex + 1} / {roomQuestions.length} • {currentQuestion.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#22D3EE]/15 text-[#67E8F9] border border-[#22D3EE]/35">
              Answering: {currentPlayer.name}
            </span>
          </div>

          <div className="rounded-2xl bg-[#171329] border border-white/10 p-5">
            <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              const isRight = idx === currentQuestion.answerIndex;
              let btnStyle = 'bg-[#272246] hover:bg-[#342D5B] border-white/15 text-white';
              if (selectedOpt !== null) {
                if (isRight) {
                  btnStyle = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-500/25 border-rose-400 text-rose-200';
                } else {
                  btnStyle = 'bg-[#1B1730] border-white/5 text-slate-400';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selectedOpt !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`rounded-xl border p-4 text-left text-sm sm:text-base font-semibold transition-all ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'finished' && (
        <div className="rounded-2xl bg-[#171329] border border-[#FACC15]/40 p-6 space-y-4">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-[#FACC15]">
              Room {roomCode} Complete
            </div>
            <h3 className="text-2xl font-black text-white mt-1">Final Standings</h3>
          </div>

          <div className="space-y-2">
            {sortedStandings.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl bg-[#211D38] border border-white/10 px-4 py-2.5"
              >
                <span className="font-bold text-white">
                  #{idx + 1} {p.name}
                </span>
                <span className="font-mono font-bold text-[#22D3EE]">{p.score} pts</span>
              </div>
            ))}
          </div>

          {Object.keys(remotePeers).length > 0 && (
            <div className="pt-2 border-t border-white/10 text-xs text-slate-300">
              Other open browser tabs in Room {roomCode}:{' '}
              {Object.entries(remotePeers)
                .map(([name, sc]) => `${name} (${sc} pts)`)
                .join(', ')}
            </div>
          )}

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <ArcadeButton variant="pink" onClick={startQuiz}>
              <RotateCcw className="w-4 h-4" />
              Rematch Same Room
            </ArcadeButton>
            <ArcadeButton variant="secondary" onClick={() => setPhase('lobby')}>
              Back to Lobby
            </ArcadeButton>
          </div>
        </div>
      )}
    </ArcadeCard>
  );
}

export function MultiplayerPage() {
  const { matchHistory, clearMatchHistory, sound } = useApp();

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
          <Users className="w-7 h-7 text-[#22D3EE]" />
          Multiplayer Corner
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Challenge a friend next to you or share a deterministic Room Code for synced quiz battles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LocalTwoPlayerTicTacToe />
        <MultiplayerQuizRoom />
      </div>

      {/* Match Scoreboard */}
      <ArcadeCard accent="purple" className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#FACC15]" />
            Completed Matches Scoreboard
          </h2>
          {matchHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                clearMatchHistory();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Scoreboard
            </button>
          )}
        </div>

        {matchHistory.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">
            No completed multiplayer matches yet. Finish a 2P Tic-Tac-Toe round or Quiz Room to log results here!
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {matchHistory.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#171329] border border-white/10 px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-bold text-white">
                    {m.mode} — <span className="text-[#22D3EE]">{m.winner}</span>
                  </div>
                  <div className="text-xs text-slate-400">{m.players}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-bold text-[#FACC15]">{m.summary}</div>
                  <div className="text-[11px] text-slate-500">
                    {formatRelativeTime(m.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ArcadeCard>
    </div>
  );
}
