import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useSound } from '../hooks/useSound';
import { DAILY_CHALLENGES, DAILY_RIVALS } from '../data/dailyFunData';
import { getTodayKey } from '../utils/formatters';
import { hashString } from '../utils/random';

const AppContext = createContext(null);

const DEFAULT_HIGH_SCORES = {
  reaction: null, // lower ms is better
  rps: 0, // best win streak
  tictactoe: 0, // total win points
  memory: null, // fewest moves
  'number-guess': 0, // highest score
  'word-scramble': 0, // highest score
  'quick-math': 0, // highest score
};

export function AppProvider({ children }) {
  const [isMuted, setIsMuted] = useLocalStorage('boredom_exe_muted', false);
  const [favorites, setFavorites] = useLocalStorage('boredom_exe_favorites', ['reaction', 'quick-math']);
  const [highScores, setHighScores] = useLocalStorage('boredom_exe_highscores', DEFAULT_HIGH_SCORES);
  const [dailyProgress, setDailyProgress] = useLocalStorage('boredom_exe_daily', {
    date: getTodayKey(),
    xp: 0,
    completedDailyChallenge: false,
    challengesDone: 0,
    riddlesSolved: 0,
    gamesPlayed: 0,
  });
  const [matchHistory, setMatchHistory] = useLocalStorage('boredom_exe_matches', []);
  const [playerName, setPlayerName] = useLocalStorage('boredom_exe_player_name', 'You');

  const sound = useSound(isMuted);
  const todayKey = getTodayKey();

  // Normalize daily progress if a new calendar day started
  const currentDaily = useMemo(() => {
    if (dailyProgress.date !== todayKey) {
      return {
        date: todayKey,
        xp: 0,
        completedDailyChallenge: false,
        challengesDone: 0,
        riddlesSolved: 0,
        gamesPlayed: 0,
      };
    }
    return dailyProgress;
  }, [dailyProgress, todayKey]);

  const todaysDailyChallenge = useMemo(() => {
    const idx = hashString(todayKey) % DAILY_CHALLENGES.length;
    return DAILY_CHALLENGES[idx];
  }, [todayKey]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, [setIsMuted]);

  const toggleFavorite = useCallback(
    (gameId) => {
      sound.playPop();
      setFavorites((prev) =>
        prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
      );
    },
    [setFavorites, sound]
  );

  const addDailyXp = useCallback(
    (amount, fieldToIncrement = null) => {
      setDailyProgress((prev) => {
        const base =
          prev.date === todayKey
            ? prev
            : {
                date: todayKey,
                xp: 0,
                completedDailyChallenge: false,
                challengesDone: 0,
                riddlesSolved: 0,
                gamesPlayed: 0,
              };
        const updated = {
          ...base,
          xp: base.xp + amount,
        };
        if (fieldToIncrement) {
          updated[fieldToIncrement] = (base[fieldToIncrement] || 0) + 1;
        }
        return updated;
      });
    },
    [setDailyProgress, todayKey]
  );

  const completeDailyChallenge = useCallback(() => {
    if (currentDaily.completedDailyChallenge) return;
    sound.playWin();
    setDailyProgress((prev) => {
      const base =
        prev.date === todayKey
          ? prev
          : {
              date: todayKey,
              xp: 0,
              completedDailyChallenge: false,
              challengesDone: 0,
              riddlesSolved: 0,
              gamesPlayed: 0,
            };
      return {
        ...base,
        completedDailyChallenge: true,
        xp: base.xp + todaysDailyChallenge.rewardXp,
      };
    });
  }, [currentDaily.completedDailyChallenge, setDailyProgress, sound, todayKey, todaysDailyChallenge.rewardXp]);

  /**
   * Update high score for a game. For lowerIsBetter (e.g. reaction ms, memory moves),
   * lower positive numbers beat existing scores. Returns true if a new record was set.
   */
  const recordGameScore = useCallback(
    (gameId, value, { lowerIsBetter = false, xpEarned = 15 } = {}) => {
      const current = highScores[gameId];
      const isNewRecord = lowerIsBetter
        ? value > 0 && (current === null || current === undefined || value < current)
        : value > (current || 0);

      if (isNewRecord) {
        setHighScores((prev) => {
          const latest = prev[gameId];
          const shouldUpdate = lowerIsBetter
            ? value > 0 && (latest === null || latest === undefined || value < latest)
            : value > (latest || 0);
          return shouldUpdate ? { ...prev, [gameId]: value } : prev;
        });
      }
      addDailyXp(xpEarned, 'gamesPlayed');
      return isNewRecord;
    },
    [highScores, setHighScores, addDailyXp]
  );

  const addMatchResult = useCallback(
    (match) => {
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        ...match,
      };
      setMatchHistory((prev) => [entry, ...prev].slice(0, 25));
      addDailyXp(25, 'gamesPlayed');
    },
    [setMatchHistory, addDailyXp]
  );

  const clearMatchHistory = useCallback(() => {
    setMatchHistory([]);
  }, [setMatchHistory]);

  const dailyLeaderboard = useMemo(() => {
    const entries = [
      ...DAILY_RIVALS.map((rival) => ({
        id: rival.name,
        name: rival.name,
        badge: rival.badge,
        score: rival.baseScore + (hashString(`${todayKey}-${rival.name}`) % 45),
        isUser: false,
      })),
      {
        id: 'local-user',
        name: playerName?.trim() || 'You',
        badge: currentDaily.completedDailyChallenge ? 'Daily Hero' : 'Active Player',
        score: currentDaily.xp,
        isUser: true,
      },
    ];
    return entries.sort((a, b) => b.score - a.score);
  }, [currentDaily.completedDailyChallenge, currentDaily.xp, playerName, todayKey]);

  const value = {
    isMuted,
    toggleMute,
    sound,
    favorites,
    toggleFavorite,
    highScores,
    recordGameScore,
    currentDaily,
    todaysDailyChallenge,
    completeDailyChallenge,
    addDailyXp,
    matchHistory,
    addMatchResult,
    clearMatchHistory,
    playerName,
    setPlayerName,
    dailyLeaderboard,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
