/* 새틈교회 — 스크롤에 따라 문이 열리는 연출 */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
  let motion = root.classList.contains('motion');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /* ---------- 다음 주일 날짜 ---------- */
  const WORSHIP_END_HOUR = 12;
  const now = new Date();
  const isSundayMorning = now.getDay() === 0 && now.getHours() < WORSHIP_END_HOUR;
  const days = isSundayMorning ? 0 : 7 - now.getDay();
  const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const sundayWord = isSundayMorning ? '오늘' : (now.getDay() === 0 ? '다음 주일' : '이번 주일');
  $$('[data-sunday]').forEach((el) => { el.textContent = `${sunday.getMonth() + 1}월 ${sunday.getDate()}일`; });
  $$('[data-sunday-label]').forEach((el) => { el.textContent = `${sundayWord} 예배`; });
  $$('[data-sunday-word]').forEach((el) => { el.textContent = sundayWord; });

  /* ---------- 의자 서른 개 ---------- */
  const CHAIRS = 30;
  const EMPTY = new Set([4, 9, 13, 16, 21, 24, 27, 29]);
  const EMPTY_NOTES = [
    '비어 있습니다. 당신 자리여도 좋겠어요.',
    '비어 있습니다. 문이랑 가까워서 먼저 나가기 편해요.',
    '비어 있습니다. 창가라 햇빛이 잘 듭니다.',
    '비어 있습니다. 옆자리 분은 말을 많이 걸지 않아요.',
  ];
  const TAKEN_NOTES = [
    '김 집사님 자리. 찬송을 반 박자 먼저 부르십니다.',
    '밤새 일하고 오는 분 자리. 졸아도 깨우지 않아요.',
    '세 살 하람이 자리. 보통은 의자 밑에 있습니다.',
    '하람이 아빠 자리. 주머니에 늘 물티슈가 있어요.',
    '문 목사님 자리. 설교할 때 말고는 같이 앉아 있습니다.',
    '빵집 사장님 자리. 오븐 때문에 10분 늦게 오십니다.',
    '멀리 이사 간 분 자리. 명절이면 다시 찹니다.',
    '교회를 7년 쉬었던 분 자리. 이제는 맨 앞에 앉으세요.',
    '취업 준비하는 청년 자리. 다들 묻지 않기로 했습니다.',
    '정 권사님 자리. 가방에 늘 사탕이 있습니다.',
    '아직 믿지는 않는다는 분 자리. 점심은 꼭 드시고 가요.',
    '기타 치는 분 자리. 반주할 때는 비어 있습니다.',
    '주일 10시 40분에 1층에서 손 흔드는 분 자리.',
    '계단에서 한 번 쉬고 오시는 분 자리. 문 옆입니다.',
    '정 권사님 손녀 자리. 노란 크레용을 제일 좋아해요.',
    '새벽 배송 하는 분 자리. 두 주에 한 번 오십니다.',
    '서하영 사모님 자리. 앞자리 분 이름을 다 외웁니다.',
    '우리 중 노래를 제일 크게 하는 어르신 자리.',
    '컵라면에 달걀을 챙겨 오는 분 자리.',
    '이웃 빌라에 사는 분 자리. 창밖으로 인사하다 오셨어요.',
    '의자를 제일 먼저 펴고 제일 나중에 접는 분 자리.',
    '말수가 적은 분 자리. 설거지는 늘 먼저 하십니다.',
  ];
  const room = $('#chairRoom');
  const note = $('#chairNote');
  const CHAIR_SVG = '<svg viewBox="0 0 40 50" aria-hidden="true"><path class="leg" d="M9 46 28 25M31 46 12 25M9 4v24M31 4v24"/><rect class="seat" x="8" y="4" width="24" height="13" rx="2"/><path class="seat" d="M7 24h26l3 6H4z"/></svg>';
  const buildChairs = () => {
    let emptyCount = 0;
    let takenCount = 0;
    const list = document.createDocumentFragment();
    for (let i = 0; i < CHAIRS; i += 1) {
      const empty = EMPTY.has(i);
      const text = empty ? EMPTY_NOTES[emptyCount++ % EMPTY_NOTES.length] : TAKEN_NOTES[takenCount++ % TAKEN_NOTES.length];
      const chair = document.createElement('button');
      chair.type = 'button';
      chair.className = `chair${empty ? ' is-empty' : ''}`;
      chair.style.setProperty('--i', i);
      chair.setAttribute('aria-pressed', 'false');
      chair.setAttribute('aria-label', `${i + 1}번 의자${empty ? ', 비어 있음' : ''}`);
      chair.tabIndex = i === 0 ? 0 : -1;
      chair.dataset.note = text;
      chair.innerHTML = CHAIR_SVG;
      list.appendChild(chair);
    }
    room.appendChild(list);
  };
  buildChairs();
  const chairs = $$('.chair', room);
  const defaultNote = note.textContent;
  const makeTabStop = (chair) => chairs.forEach((c) => { c.tabIndex = c === chair ? 0 : -1; });
  room.addEventListener('click', (e) => {
    const chair = e.target.closest('.chair');
    if (!chair) return;
    const wasPressed = chair.getAttribute('aria-pressed') === 'true';
    chairs.forEach((c) => c.setAttribute('aria-pressed', 'false'));
    chair.setAttribute('aria-pressed', String(!wasPressed));
    note.textContent = wasPressed ? defaultNote : chair.dataset.note;
    makeTabStop(chair);
  });
  room.addEventListener('keydown', (e) => {
    const from = chairs.indexOf(document.activeElement);
    if (from < 0) return;
    const columns = getComputedStyle(room).gridTemplateColumns.split(' ').length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = chairs[from + step];
    if (next) { makeTabStop(next); next.focus(); }
  });

  /* ---------- 등장 ---------- */
  const showAll = () => {
    $$('[data-rise]').forEach((el) => el.classList.add('is-in'));
    room.classList.add('is-in', 'is-done');
  };
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
        if (en.target === room) setTimeout(() => room.classList.add('is-done'), 1600);
      });
    }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
    $$('[data-rise]').forEach((el) => io.observe(el));
    io.observe(room);
  } else showAll();

  /* ---------- 영상 ---------- */
  const hero = $('#hero');
  const video = $('#heroVideo');
  const toggle = $('#heroToggle');
  let userPaused = !motion;
  let heroVisible = true;
  const syncVideo = () => {
    if (heroVisible && !userPaused) { const p = video.play(); if (p) p.catch(() => {}); } else video.pause();
    toggle.textContent = userPaused ? '영상 재생' : '영상 멈춤';
  };
  toggle.hidden = !motion;
  toggle.addEventListener('click', () => { userPaused = !userPaused; syncVideo(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncVideo(); }).observe(hero);
  } else syncVideo();

  /* ---------- 스크롤 ---------- */
  const top = $('#top');
  const callBar = $('#callBar');
  const way = $('#way');
  const scenes = $$('.scene');
  const photos = scenes.map((s) => $('.scene-photo', s));
  const wayBar = $('.way-bar');
  const strikes = $$('.nots-list span');
  const drifts = $$('[data-drift]');
  const come = $('#come');
  const narrow = window.matchMedia('(max-width: 820px), (max-width: 1100px) and (orientation: portrait)');
  const progress = (r, vh) => clamp(-r.top / Math.max(1, r.height - vh));

  const drawHeader = (vh, heroBottom, comeTop) => {
    const past = heroBottom < 72;
    /* 움직임이 없는 화면은 첫 화면 글이 상단 밑으로 지나가므로 바로 배경을 깐다 */
    top.classList.toggle('is-solid', motion ? past : window.scrollY > 8);
    callBar.classList.toggle('is-up', heroBottom < vh * .5 && comeTop > vh * .55);
    return past;
  };
  const drawHero = (raw, past) => {
    const p = ease(clamp(raw / .62));
    hero.style.setProperty('--p', p.toFixed(4));
    hero.style.setProperty('--in', clamp((raw - .55) / .2).toFixed(3));
    const open = p > .95;
    hero.classList.toggle('is-open', open);
    hero.classList.toggle('is-mid', p > .4 && !open);
    top.classList.toggle('is-light', p > .9 && !past);
  };
  const drawWay = (p) => {
    const t = p * (scenes.length - 1 + .35);
    let active = 0;
    photos.forEach((photo, i) => {
      const open = i === 0 ? 1 : ease(clamp((t - (i - 1) - .42) / .5));
      photo.style.setProperty('--open', open.toFixed(4));
      if (open > .5) active = i;
    });
    scenes.forEach((s, i) => s.classList.toggle('is-on', i === active));
    wayBar.style.setProperty('--w', clamp(t / (scenes.length - 1)).toFixed(4));
  };
  const drawStrikes = (vh, tops) => strikes.forEach((el, i) => {
    el.style.setProperty('--s', clamp((vh * .66 - tops[i]) / (vh * .2)).toFixed(3));
  });
  const drawDrifts = (vh, wall) => {
    const offset = narrow.matches ? 0 : wall.top + wall.height / 2 - vh / 2;
    drifts.forEach((el) => el.style.setProperty('--y', `${(offset * Number(el.dataset.drift)).toFixed(1)}px`));
  };
  const drawCome = (vh, comeTop) => {
    come.style.setProperty('--p', ease(clamp((vh - comeTop) / (vh * .8))).toFixed(4));
  };

  /* 화면을 돌려도 보던 곳으로 돌아오도록 지금 읽는 단락을 기억한다 */
  const sections = $$('main > section');
  let reading = hero;

  let ticking = false;
  const draw = () => {
    ticking = false;
    const vh = window.innerHeight;
    /* 위치 읽기를 먼저 모으고, 쓰기는 그다음에 한다 */
    const heroRect = hero.getBoundingClientRect();
    const comeTop = come.getBoundingClientRect().top;
    const wayRect = way.getBoundingClientRect();
    const wall = drifts[0].parentElement.getBoundingClientRect();
    const strikeTops = strikes.map((el) => el.getBoundingClientRect().top);

    reading = sections.find((el) => el.getBoundingClientRect().bottom > 72) || reading;

    const past = drawHeader(vh, heroRect.bottom, comeTop);
    if (!motion) return;
    drawHero(progress(heroRect, vh), past);
    drawWay(progress(wayRect, vh));
    drawStrikes(vh, strikeTops);
    if (wall.bottom > -200 && wall.top < vh + 200) drawDrifts(vh, wall);
    drawCome(vh, comeTop);
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  window.addEventListener('scroll', request, { passive: true });

  /* 휴대폰을 돌리면 화면 높이가 달라지므로 움직임을 쓸지 다시 정한다.
     터치 기기에서 주소창이 접히며 높이만 바뀔 때는 그대로 둔다. */
  const hasMouse = window.matchMedia('(hover: hover)');
  const clearDrawn = () => {
    ['--p', '--in'].forEach((v) => hero.style.removeProperty(v));
    hero.classList.remove('is-open', 'is-mid');
    top.classList.remove('is-light');
    photos.forEach((el) => el.style.removeProperty('--open'));
    strikes.forEach((el) => el.style.removeProperty('--s'));
    drifts.forEach((el) => el.style.removeProperty('--y'));
    come.style.removeProperty('--p');
  };
  const updateMotion = () => {
    if (motion === motionQuery.matches) return;
    const target = reading === way && !motionQuery.matches ? $('.scene.is-on') : reading;
    motion = motionQuery.matches;
    root.classList.toggle('motion', motion);
    showAll();
    if (!motion) clearDrawn();
    userPaused = !motion;
    toggle.hidden = !motion;
    syncVideo();
    if (target !== hero) target.scrollIntoView({ behavior: 'instant' });
  };
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    const widthChanged = window.innerWidth !== lastWidth;
    lastWidth = window.innerWidth;
    if (widthChanged || hasMouse.matches) updateMotion();
    request();
  });
  draw();
})();
