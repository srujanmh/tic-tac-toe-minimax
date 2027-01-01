// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const { getResult, bestMove, chooseMove, emptyCells, other } = require('../ai.js');

const B = (s) => s.split('').map((c) => (c === '.' ? null : c));

test('detects row, column and diagonal wins', () => {
  assert.deepStrictEqual(getResult(B('XXX.OO...')), { winner: 'X', line: [0, 1, 2] });
  assert.deepStrictEqual(getResult(B('O..O..O..')), { winner: 'O', line: [0, 3, 6] });
  assert.deepStrictEqual(getResult(B('X.O.XO..X')), { winner: 'X', line: [0, 4, 8] });
});

test('detects draws and unfinished games', () => {
  assert.deepStrictEqual(getResult(B('XOXXOOOXX')), { winner: 'draw' });
  assert.strictEqual(getResult(B('X...O....')), null);
});

test('AI takes an immediate win', () => {
  assert.strictEqual(bestMove(B('OO.XX....'), 'O'), 2);
});

test('AI blocks an immediate threat', () => {
  assert.strictEqual(bestMove(B('XX..O....'), 'O'), 2);
});

test('AI opens in the centre and does not mutate the board', () => {
  const board = Array(9).fill(null);
  assert.strictEqual(bestMove(board, 'X'), 4);
  assert.ok(board.every((v) => v === null));
});

// Play every possible human line against the hard AI: it must never lose.
function explore(board, turn, ai) {
  const r = getResult(board);
  if (r) return r.winner === other(ai) ? 1 : 0;
  if (turn === ai) {
    const b = board.slice();
    b[bestMove(b, ai)] = ai;
    return explore(b, other(turn), ai);
  }
  let losses = 0;
  for (const i of emptyCells(board)) {
    const b = board.slice();
    b[i] = turn;
    losses += explore(b, other(turn), ai);
  }
  return losses;
}

test('hard AI never loses as X or as O', () => {
  assert.strictEqual(explore(Array(9).fill(null), 'X', 'X'), 0);
  assert.strictEqual(explore(Array(9).fill(null), 'X', 'O'), 0);
});

test('easy mode picks a legal random cell', () => {
  const board = B('XO.X.O...');
  const move = chooseMove(board, 'O', 'easy', () => 0.99);
  assert.ok(emptyCells(board).includes(move));
  assert.strictEqual(chooseMove(B('XOXXOOOXX'), 'O', 'hard'), -1);
});
