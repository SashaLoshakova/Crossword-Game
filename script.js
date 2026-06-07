(function () {
  'use strict';

  const VIEW_W = 1241;
  const VIEW_H = 1383;

  const COL_X = [130, 220, 310, 400, 490, 580, 670, 760, 850, 940, 1030, 1120];
  const ROW_Y = [420, 500, 580, 660, 740, 815, 895, 980, 1060, 1130, 1220, 1300];

  function cell(col, row) {
    return { col, row, x: COL_X[col], y: ROW_Y[row] };
  }

  function lineCells(cells) {
    return cells.map(([c, r]) => cell(c, r));
  }

  const CLUES = [
    {
      id: 1,
      answer: 'парижа',
      marker: { x: 130, y: 500 },
      question: 'assets/question1.svg',
      cells: lineCells([
        [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1],
      ]),
    },
    {
      id: 2,
      answer: 'трансфер',
      marker: { x: 310, y: 420 },
      question: 'assets/question2.svg',
      cells: lineCells([
        [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7],
      ]),
    },
    {
      id: 3,
      answer: 'натюрморт',
      marker: { x: 580, y: 420 },
      question: 'assets/question3.svg',
      cells: lineCells([
        [5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [5, 8],
      ]),
    },
    {
      id: 4,
      answer: 'виза',
      marker: { x: 760, y: 660 },
      question: 'assets/question4.svg',
      cells: lineCells([
        [7, 3], [7, 4], [7, 5], [7, 6],
      ]),
    },
    {
      id: 5,
      answer: 'похабов',
      marker: { x: 490, y: 895 },
      question: 'assets/question5.svg',
      cells: lineCells([
        [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6],
      ]),
    },
    {
      id: 6,
      answer: 'колизей',
      marker: { x: 940, y: 815 },
      question: 'assets/question6.svg',
      cells: lineCells([
        [9, 5], [9, 6], [9, 7], [9, 8], [9, 9], [9, 10], [9, 11],
      ]),
    },
    {
      id: 7,
      answer: 'оазис',
      marker: { x: 760, y: 1130 },
      question: 'assets/question7.svg',
      cells: lineCells([
        [7, 9], [8, 9], [9, 9], [10, 9], [11, 9],
      ]),
    },
  ];

  const board = document.getElementById('board');
  const lettersLayer = document.getElementById('letters');
  const hotspotsLayer = document.getElementById('hotspots');
  const modal = document.getElementById('modal');
  const modalNum = document.getElementById('modal-num');
  const modalQuestion = document.getElementById('modal-question');
  const answerForm = document.getElementById('answer-form');
  const answerInput = document.getElementById('answer-input');


  const solved = new Set();
  let activeClue = null;

  function normalizeAnswer(value) {
    return value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/ё/g, 'е');
  }

  function pctX(x) {
    return (x / VIEW_W) * 100;
  }

  function pctY(y) {
    return (y / VIEW_H) * 100;
  }



  function placeLetter(letter, x, y, cls) {
     const existing = lettersLayer.querySelector(`span[data-x="${x}"][data-y="${y}"]`);
     if (existing) return;

     const el = document.createElement('span');
     el.className = 'letter' + (cls ? ' ' + cls : '');
     el.textContent = letter;
    el.dataset.x = String(x);
    el.dataset.y = String(y);
    el.style.left = `${pctX(x)}%`;
    el.style.top = `${pctY(y)}%`;
    lettersLayer.appendChild(el);
  }

  function revealWord(clue) {
     const text = clue.answer.toUpperCase();
     clue.cells.forEach((c, i) => {
       placeLetter(text[i], c.x, c.y, i === 0 ? 'letter-first' : '');
     });
   }

  function openModal(clue) {
    if (solved.has(clue.id)) return;
    activeClue = clue;
    modalNum.textContent = String(clue.id);
    modalQuestion.innerHTML = `<img src="${clue.question}" alt="Вопрос ${clue.id}">`;
    answerInput.value = '';
    answerInput.classList.remove('error');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => answerInput.focus());
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    activeClue = null;
  }

function markSolved(clue) {
     solved.add(clue.id);
     revealWord(clue);
     const btn = hotspotsLayer.querySelector(`[data-id="${clue.id}"]`);
     if (btn) btn.classList.add('solved');
     closeModal();
   }

  function checkAnswer() {
    if (!activeClue) return;
    const guess = normalizeAnswer(answerInput.value);
    const expected = normalizeAnswer(activeClue.answer);

    if (guess === expected) {
      markSolved(activeClue);
      return;
    }

    answerInput.classList.add('error');
    answerInput.focus();
    answerInput.select();
  }

  CLUES.forEach((clue) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.id = String(clue.id);
    btn.setAttribute('aria-label', `Вопрос ${clue.id}`);
    btn.style.left = `${pctX(clue.marker.x)}%`;
    btn.style.top = `${pctY(clue.marker.y)}%`;

    const num = document.createElement('span');
    num.className = 'hotspot-num';
    num.textContent = String(clue.id);
    btn.appendChild(num);

    btn.addEventListener('click', () => openModal(clue));
    hotspotsLayer.appendChild(btn);
  });

  answerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkAnswer();
  });

  answerInput.addEventListener('input', () => {
    answerInput.classList.remove('error');
  });

  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });


})();