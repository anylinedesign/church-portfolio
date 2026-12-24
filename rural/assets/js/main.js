/* 너른들녘교회 — 마을을 누르면 차 시간이 크게 나온다. 글씨 크기를 기억한다. */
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

  /* ---------- 마을 차 시간 ---------- */
  const SAVED_VILLAGE = 'rural-village';
  const SAVED_SIZE = 'rural-big';
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* 저장이 막힌 브라우저에서는 기억하지 않는다 */ } };

  const stops = $$('#busTable tbody tr').map((row) => {
    const [where, time, driver] = $$('td', row).map((td) => td.textContent);
    return { village: $('th', row).textContent, where, time, driver };
  });
  const villages = $('#villages');
  const ticket = $('#ticket');
  const line = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = text;
    return el;
  };
  const showStop = (stop) => {
    const words = document.createElement('div');
    const call = line('a', '', '차 부탁 전화하기');
    call.href = 'tel:020000000';
    words.append(line('p', 't-where', `${stop.village}, ${stop.where}`), line('p', '', `${stop.driver}가 운전합니다. 5분쯤 먼저 나와 계시면 좋습니다.`), call);
    const time = line('p', 't-time', stop.time);
    time.prepend(line('span', 'sr', '주일 오전 '));
    ticket.replaceChildren(time, words);
    $$('button', villages).forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === stop.village)));
  };
  stops.forEach((stop) => {
    const button = line('button', '', stop.village);
    button.type = 'button';
    button.addEventListener('click', () => { showStop(stop); save(SAVED_VILLAGE, stop.village); });
    villages.appendChild(button);
  });
  showStop(stops.find((s) => s.village === read(SAVED_VILLAGE)) || stops[1]);

  /* ---------- 글씨 크게 ---------- */
  const bigger = $('#bigger');
  const setBig = (isBig) => {
    document.documentElement.classList.toggle('is-big', isBig);
    bigger.setAttribute('aria-pressed', String(isBig));
  };
  bigger.addEventListener('click', () => {
    const isBig = !document.documentElement.classList.contains('is-big');
    setBig(isBig);
    save(SAVED_SIZE, isBig ? '1' : '');
  });
  setBig(read(SAVED_SIZE) === '1');
})();
