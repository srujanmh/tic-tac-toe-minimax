/* Tic-tac-toe engine: board helpers + minimax AI with alpha-beta pruning.
 * Works in the browser (window.TTT) and in Node (module.exports). */
(function (root) {
  'use strict';

  const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6],            // diagonals
  ];

  /** Returns { winner: 'X'|'O', line: [a,b,c] }, { winner: 'draw' } or null. */
  function getResult(board) {
    for (const line of LINES) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line };
      }
    }
    return board.every(Boolean) ? { winner: 'draw' } : null;
  }

  function emptyCells(board) {
    const cells = [];
    board.forEach((v, i) => { if (!v) cells.push(i); });
    return cells;
  }

  const other = (p) => (p === 'X' ? 'O' : 'X');

  /* Score from the AI's point of view. Faster wins and slower losses score
   * higher, so the AI finishes quickly and defends as long as possible. */
  function minimax(board, turn, ai, depth, alpha, beta) {
    const result = getResult(board);
    if (result) {
      if (result.winner === 'draw') return 0;
      return result.winner === ai ? 10 - depth : depth - 10;
    }
    const maximizing = turn === ai;
    let best = maximizing ? -Infinity : Infinity;
    for (const i of emptyCells(board)) {
      board[i] = turn;
      const score = minimax(board, other(turn), ai, depth + 1, alpha, beta);
      board[i] = null;
      if (maximizing) {
        best = Math.max(best, score);
        alpha = Math.max(alpha, score);
      } else {
        best = Math.min(best, score);
        beta = Math.min(beta, score);
      }
      if (beta <= alpha) break;
    }
    return best;
  }

  /** Best move for `ai` on `board` (copied, never mutated). Ties prefer the
   * centre, then corners, so opening play looks natural. */
  function bestMove(board, ai) {
    const work = board.slice();
    const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
    let bestScore = -Infinity;
    let move = -1;
    for (const i of order) {
      if (work[i]) continue;
      work[i] = ai;
      const score = minimax(work, other(ai), ai, 1, -Infinity, Infinity);
      work[i] = null;
      if (score > bestScore) { bestScore = score; move = i; }
    }
    return move;
  }

  /** Pick a move by difficulty: 'easy' (random), 'medium' (70% perfect) or
   * 'hard' (always perfect). `rand` is injectable for tests. */
  function chooseMove(board, ai, difficulty, rand) {
    rand = rand || Math.random;
    const cells = emptyCells(board);
    if (!cells.length) return -1;
    const randomMove = () => cells[Math.floor(rand() * cells.length)];
    if (difficulty === 'easy') return randomMove();
    if (difficulty === 'medium' && rand() < 0.3) return randomMove();
    return bestMove(board, ai);
  }

  const api = { LINES, getResult, emptyCells, bestMove, chooseMove, other };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TTT = api;
})(typeof window !== 'undefined' ? window : globalThis);
