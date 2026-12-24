/* 고요한뜰교회 — 오늘의 절기를 계산해 색과 설명을 바꾼다 */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motion = document.documentElement.classList.contains('motion');

  /* ---------- 등장 ---------- */
  const risers = $$('[data-rise]');
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: .12 });
    risers.forEach((el) => io.observe(el));
  } else risers.forEach((el) => el.classList.add('is-in'));

  /* ---------- 영상, 상단, 전화 버튼 ---------- */
  const hero = $('#hero');
  const video = $('#heroVideo');
  const toggle = $('#filmToggle');
  const top = $('#top');
  const callBar = $('#callBar');
  let heroVisible = true;
  let comeVisible = false;
  let userPaused = !motion;
  const drawToggle = () => { if (toggle) toggle.textContent = userPaused ? '영상 재생' : '영상 멈춤'; };
  const syncVideo = () => {
    if (!video) return;
    if (heroVisible && !userPaused) {
      const started = video.play();
      if (started) started.catch((err) => { if (err.name === 'NotAllowedError') { userPaused = true; drawToggle(); } });
    } else video.pause();
    drawToggle();
  };
  if (video && toggle) {
    $('source', video).addEventListener('error', () => { toggle.hidden = true; });
    toggle.hidden = video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;
    toggle.addEventListener('click', () => { userPaused = !userPaused; syncVideo(); });
  }
  const drawBars = () => {
    top.classList.toggle('is-solid', !heroVisible || window.scrollY > 8);
    callBar.classList.toggle('is-up', !heroVisible && !comeVisible);
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncVideo(); drawBars(); }).observe(hero);
    new IntersectionObserver(([en]) => { comeVisible = en.isIntersecting; drawBars(); }).observe($('#come'));
  } else syncVideo();
  window.addEventListener('scroll', drawBars, { passive: true });
  drawBars();

  /* ---------- 교회력 계산 ---------- */
  const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  /* 서방 교회의 부활주일(그레고리력) */
  const easterOf = (y) => {
    const a = y % 19;
    const b = Math.floor(y / 100);
    const c = y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  };
  const adventOf = (y) => {
    const christmas = new Date(y, 11, 25);
    return addDays(christmas, -(christmas.getDay() || 7) - 21);
  };
  /* 대림절에 시작해 다음 대림절 전날에 끝나는 한 해 */
  const churchYear = (startYear) => {
    const easter = easterOf(startYear + 1);
    const starts = [
      ['advent', adventOf(startYear)],
      ['christmas', new Date(startYear, 11, 25)],
      ['epiphany', new Date(startYear + 1, 0, 6)],
      ['lent', addDays(easter, -46)],
      ['easter', easter],
      ['pentecost', addDays(easter, 49)],
      ['ordinary', addDays(easter, 56)],
    ];
    const end = adventOf(startYear + 1);
    return starts.map(([key, from], i) => ({ key, from, to: i < starts.length - 1 ? starts[i + 1][1] : end }));
  };
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startYear = today >= adventOf(today.getFullYear()) ? today.getFullYear() : today.getFullYear() - 1;
  const seasons = churchYear(startYear);
  const current = seasons.find((s) => today >= s.from && today < s.to);

  /* ---------- 절기 원 ---------- */
  const SVG = 'http://www.w3.org/2000/svg';
  const SIZE = 480;
  const MID = SIZE / 2;
  const OUTER = 226;
  const INNER = 150;
  const first = seasons[0].from;
  const total = seasons[seasons.length - 1].to - first;
  const angleOf = (date) => ((date - first) / total) * Math.PI * 2 - Math.PI / 2;
  const point = (angle, r) => `${(MID + Math.cos(angle) * r).toFixed(1)} ${(MID + Math.sin(angle) * r).toFixed(1)}`;
  const make = (tag, attrs, text) => {
    const el = document.createElementNS(SVG, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (text) el.textContent = text;
    return el;
  };
  const items = $$('#seasonList li');
  const itemOf = (key) => items.find((li) => li.dataset.key === key);
  const nameOf = (key) => $('h3', itemOf(key)).textContent;
  const label = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`;

  const svg = make('svg', { viewBox: `0 0 ${SIZE} ${SIZE}`, 'aria-hidden': 'true' });
  seasons.forEach((s) => {
    const a = angleOf(s.from);
    const b = angleOf(s.to);
    const large = b - a > Math.PI ? 1 : 0;
    const arc = make('path', {
      d: `M${point(a, OUTER)}A${OUTER} ${OUTER} 0 ${large} 1 ${point(b, OUTER)}L${point(b, INNER)}A${INNER} ${INNER} 0 ${large} 0 ${point(a, INNER)}Z`,
      fill: itemOf(s.key).dataset.color,
      'data-key': s.key,
    });
    arc.addEventListener('click', () => showSeason(s.key));
    svg.appendChild(arc);
  });
  const hand = angleOf(today);
  svg.append(
    make('path', { class: 'hand is-on', d: `M${point(hand, INNER - 22)}L${point(hand, OUTER + 12)}` }),
    make('circle', { class: 'hand-dot', cx: point(hand, OUTER + 12).split(' ')[0], cy: point(hand, OUTER + 12).split(' ')[1], r: 6 }),
  );
  const middle = document.createElement('p');
  const middleName = document.createElement('b');
  middleName.textContent = nameOf(current.key);
  middle.append(middleName, `오늘 ${label(today)}`);
  $('#wheel').append(svg, middle);

  /* ---------- 절기 고르기 ---------- */
  const seasonNow = $('#seasonNow');
  items.forEach((li) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = $('h3', li).textContent;
    button.addEventListener('click', () => showSeason(li.dataset.key));
    $('h3', li).hidden = true;
    li.prepend(button);
  });
  function showSeason(key) {
    const li = itemOf(key);
    const season = seasons.find((s) => s.key === key);
    const title = document.createElement('h3');
    title.textContent = $('h3', li).textContent;
    const when = document.createElement('p');
    when.className = 'when';
    const last = addDays(season.to, -1);
    when.textContent = `${label(season.from)}부터 ${label(last)}까지, 강단 색은 ${$('.color', li).textContent}`;
    const rest = $$('p:not(.when):not(.color)', li).map((p) => p.cloneNode(true));
    seasonNow.replaceChildren(title, when, ...rest);
    document.documentElement.style.setProperty('--season', li.dataset.color);
    $$('path[data-key]', svg).forEach((p) => p.classList.toggle('is-on', p.dataset.key === key));
    items.forEach((el) => $('button', el).setAttribute('aria-pressed', String(el === li)));
  }
  showSeason(current.key);
  $$('[data-season-name]').forEach((el) => { el.textContent = nameOf(current.key); });
})();
