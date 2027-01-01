(function () {
  'use strict';

  const { getResult, chooseMove, other } = window.TTT;
  const STORE_KEY = 'ttt-minimax';

  const boardEl = document.getElementById('board');
  const statusEl = document.getElementById('status');
  const scoreEls = {
    you: document.getElementById('score-you'),
    draw: document.getElementById('score-draw'),
    ai: document.getElementById('score-ai'),
  };

  const saved = load();
  const state = {
    board: Array(9).fill(null),
    turn: 'X',
    human: saved.human || 'X',
    level: saved.level || 'hard',
    score: saved.score || { you: 0, draw: 0, ai: 0 },
    over: false,
    thinking: false,
    gameId: 0,
  };

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        human: state.human, level: state.level, score: state.score,
      }));
    } catch (e) { /* storage unavailable: keep playing in memory */ }
  }

  const cells = Array.from({ length: 9 }, (_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell';
    btn.setAttribute('role', 'gridcell');
    btn.setAttribute('aria-label', 'Cell ' + (i + 1));
    btn.addEventListener('click', () => humanMove(i));
    boardEl.appendChild(btn);
    return btn;
  });

  function render(lastMove) {
    const result = getResult(state.board);
    cells.forEach((btn, i) => {
      const v = state.board[i];
      btn.textContent = v || '';
      btn.className = 'cell' + (v ? ' ' + v : '') + (i === lastMove ? ' placed' : '');
      btn.disabled = Boolean(v) || state.over || state.thinking;
      if (result && result.line && result.line.includes(i)) btn.classList.add('win');
    });
    scoreEls.you.textContent = state.score.you;
    scoreEls.draw.textContent = state.score.draw;
    scoreEls.ai.textContent = state.score.ai;
    document.querySelectorAll('[data-level]').forEach((b) =>
      b.setAttribute('aria-checked', String(b.dataset.level === state.level)));
    document.querySelectorAll('[data-side]').forEach((b) =>
      b.setAttribute('aria-checked', String(b.dataset.side === state.human)));
  }

  function setStatus(text, cls) {
    statusEl.textContent = text;
    statusEl.className = 'status' + (cls ? ' ' + cls : '');
  }

  function place(i) {
    state.board[i] = state.turn;
    state.turn = other(state.turn);
    const result = getResult(state.board);
    if (result) {
      state.over = true;
      if (result.winner === 'draw') { state.score.draw++; setStatus("It's a draw."); }
      else if (result.winner === state.human) { state.score.you++; setStatus('You win! 🎉', 'win'); }
      else { state.score.ai++; setStatus('The AI wins.', 'lose'); }
      save();
    }
    render(i);
    return result;
  }

  function humanMove(i) {
    if (state.over || state.thinking || state.board[i] || state.turn !== state.human) return;
    if (place(i)) return;
    aiMove();
  }

  function aiMove() {
    state.thinking = true;
    setStatus('AI is thinking…');
    render();
    const id = state.gameId;
    setTimeout(() => {
      if (id !== state.gameId) return; // a new game started meanwhile
      state.thinking = false;
      const move = chooseMove(state.board, other(state.human), state.level);
      if (!place(move)) setStatus('Your move.');
    }, 350);
  }

  function newGame() {
    state.gameId++;
    state.board = Array(9).fill(null);
    state.turn = 'X';
    state.over = false;
    state.thinking = false;
    setStatus('Your move.');
    render();
    if (state.human === 'O') aiMove();
  }

  document.querySelectorAll('[data-level]').forEach((b) =>
    b.addEventListener('click', () => { state.level = b.dataset.level; save(); newGame(); }));
  document.querySelectorAll('[data-side]').forEach((b) =>
    b.addEventListener('click', () => { state.human = b.dataset.side; save(); newGame(); }));
  document.getElementById('restart').addEventListener('click', newGame);
  document.getElementById('reset-score').addEventListener('click', () => {
    state.score = { you: 0, draw: 0, ai: 0 };
    save();
    render();
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (/^[1-9]$/.test(e.key)) humanMove(Number(e.key) - 1);
    else if (e.key === 'r' || e.key === 'R') newGame();
  });

  newGame();
})();
