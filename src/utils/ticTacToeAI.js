const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(Boolean)) {
    return { winner: 'draw', line: [] };
  }
  return null;
}

function minimax(board, isMaximizing, aiMark, humanMark, depth = 0) {
  const result = checkWinner(board);
  if (result) {
    if (result.winner === aiMark) return 10 - depth;
    if (result.winner === humanMark) return depth - 10;
    return 0;
  }

  let bestScore = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (!board[i]) {
      board[i] = isMaximizing ? aiMark : humanMark;
      const score = minimax(board, !isMaximizing, aiMark, humanMark, depth + 1);
      board[i] = null;
      bestScore = isMaximizing ? Math.max(score, bestScore) : Math.min(score, bestScore);
    }
  }
  return bestScore;
}

export function getBestMove(board, difficulty = 'hard', aiMark = 'O', humanMark = 'X') {
  const available = board
    .map((val, idx) => (val === null ? idx : null))
    .filter((idx) => idx !== null);

  if (available.length === 0) return null;

  if (difficulty === 'easy') {
    return available[Math.floor(Math.random() * available.length)];
  }

  if (difficulty === 'medium' && Math.random() < 0.35) {
    return available[Math.floor(Math.random() * available.length)];
  }

  // Opening center optimization so minimax is instant
  if (available.length === 9) return 4;

  let bestScore = -Infinity;
  let move = available[0];
  const draft = [...board];

  for (const idx of available) {
    draft[idx] = aiMark;
    const score = minimax(draft, false, aiMark, humanMark, 0);
    draft[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      move = idx;
    }
  }

  return move;
}
