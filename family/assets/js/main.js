/* 도담숲교회 — 같은 말씀을 세대마다 어떻게 듣는지 고른다 */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motion = document.documentElement.classList.contains('motion');

  /* ---------- 세대마다 듣는 말씀 ---------- */
  const FIRST_AGE = '40';
  const board = $('#stemBoard');
  const hears = $$('.hear');

  const buildStem = () => {
    board.append(...hears.map((hear) => {
      const leaf = document.createElement('label');
      leaf.className = 'leaf';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'age';
      input.value = hear.dataset.age;
      input.checked = hear.dataset.age === FIRST_AGE;
      const text = document.createElement('span');
      text.textContent = `${hear.dataset.age}살`;
      leaf.append(input, text);
      return leaf;
    }));
  };
  const showAge = (age) => {
    hears.forEach((h) => { h.hidden = h.dataset.age !== age; });
    $$('.leaf', board).forEach((leaf) => leaf.classList.toggle('is-picked', $('input', leaf).value === age));
  };
  buildStem();
  board.addEventListener('change', (e) => showAge(e.target.value));

  /* 줄기는 아래에서 위로 자란다. 위·오른쪽은 다음 나이, 아래·왼쪽은 이전 나이로 옮긴다. */
  const AGE_STEP = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
  board.addEventListener('keydown', (e) => {
    const step = AGE_STEP[e.key];
    if (!step) return;
    e.preventDefault();
    const inputs = $$('input', board);
    const input = inputs[inputs.indexOf(e.target) + step];
    if (!input) return;
    input.focus();
    input.click();
  });
  showAge(FIRST_AGE);

  /* ---------- 등장 ---------- */
  const risers = $$('[data-rise]');
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: .15 });
    risers.forEach((el) => io.observe(el));
  } else {
    risers.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 영상 ---------- */
  const hero = $('#hero');
  const video = $('#heroVideo');
  const toggle = $('#filmToggle');
  let userPaused = !motion;
  let heroVisible = true;
  const drawToggle = () => { toggle.textContent = userPaused ? '영상 재생' : '영상 멈춤'; };
  const syncVideo = () => {
    if (heroVisible && !userPaused) {
      const started = video.play();
      /* 자동 재생이 막히면 첫 장면 사진이 보이고, 버튼은 '영상 재생'으로 남는다 */
      if (started) started.catch((err) => { if (err.name === 'NotAllowedError') { userPaused = true; drawToggle(); } });
    } else video.pause();
    drawToggle();
  };
  $('source', video).addEventListener('error', () => { toggle.hidden = true; });
  toggle.hidden = video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;
  toggle.addEventListener('click', () => { userPaused = !userPaused; syncVideo(); });

  /* ---------- 상단과 전화 버튼 ---------- */
  const top = $('#top');
  const callBar = $('#callBar');
  const come = $('#come');
  let comeVisible = false;
  const drawBars = () => {
    top.classList.toggle('is-solid', !heroVisible || window.scrollY > 8);
    callBar.classList.toggle('is-up', !heroVisible && !comeVisible);
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncVideo(); drawBars(); }).observe(hero);
    new IntersectionObserver(([en]) => { comeVisible = en.isIntersecting; drawBars(); }).observe(come);
  } else syncVideo();
  window.addEventListener('scroll', drawBars, { passive: true });
  drawBars();
})();
