/* 낮은파도교회 — 글자 뒤에서 열리는 예배 영상, 옆으로 넘기는 부서 */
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

  /* ---------- 첫 화면: 내리면 예배 장면이 열린다 ---------- */
  const film = $('.film');
  if (motion) {
    let waiting = false;
    const drawFilm = () => {
      waiting = false;
      const room = hero.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, window.scrollY / (room * .85)));
      film.style.setProperty('--p', p.toFixed(4));
      hero.classList.toggle('wide', p > .75);
    };
    const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(drawFilm); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    drawFilm();
  }

  /* ---------- 부서 넘기기 ---------- */
  const reel = $('#reel');
  const prev = $('#prev');
  const next = $('#next');
  const cards = $$('li', reel);
  const move = (dir) => {
    const lefts = cards.map((c) => c.offsetLeft - cards[0].offsetLeft);
    const here = reel.scrollLeft;
    const target = dir > 0 ? lefts.find((x) => x > here + 20) : [...lefts].reverse().find((x) => x < here - 20);
    if (target !== undefined) reel.scrollTo({ left: target, behavior: motion ? 'smooth' : 'auto' });
  };
  const drawArrows = () => {
    prev.setAttribute('aria-disabled', String(reel.scrollLeft < 10));
    next.setAttribute('aria-disabled', String(reel.scrollLeft > reel.scrollWidth - reel.clientWidth - 10));
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  reel.addEventListener('scroll', drawArrows, { passive: true });
  window.addEventListener('resize', drawArrows);
  drawArrows();

  /* ---------- 모임 고르기 ---------- */
  const groups = $$('#groups li');
  const picker = $('#picker');
  const buttons = ['전체', ...groups.map((g) => g.dataset.day)].map((day, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = i ? `${day}요일` : day;
    button.setAttribute('aria-pressed', String(!i));
    button.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      groups.forEach((g) => g.classList.toggle('is-off', Boolean(i) && g.dataset.day !== day));
    });
    picker.appendChild(button);
    return button;
  });
})();
