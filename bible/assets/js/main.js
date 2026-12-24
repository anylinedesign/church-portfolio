/* 등불길교회 — 넘어가는 책장, 말씀 넘겨 보기 */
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

  /* ---------- 첫 화면: 내리면 책장이 넘어간다 ---------- */
  const book = $('.book');
  if (motion) {
    let waiting = false;
    const drawBook = () => {
      waiting = false;
      const room = hero.offsetHeight - book.offsetHeight;
      const turn = Math.min(1, Math.max(0, (window.scrollY / room - .06) / .72));
      book.style.setProperty('--turn', turn.toFixed(4));
      hero.classList.toggle('is-turned', turn > .8);
    };
    const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(drawBook); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    drawBook();
  }

  /* ---------- 말씀 넘겨 보기 ---------- */
  const talks = $$('#talks li');
  const nextButton = $('#talkNext');
  const prevButton = $('#talkPrev');
  let at = 0;
  const showTalk = (i) => {
    if (!talks[i]) return;
    at = i;
    talks.forEach((t, n) => { t.hidden = n !== at; });
    nextButton.setAttribute('aria-disabled', String(at === talks.length - 1));
    prevButton.setAttribute('aria-disabled', String(at === 0));
  };
  $('#talks').setAttribute('aria-live', 'polite');
  nextButton.addEventListener('click', () => showTalk(at + 1));
  prevButton.addEventListener('click', () => showTalk(at - 1));
  showTalk(0);
})();
