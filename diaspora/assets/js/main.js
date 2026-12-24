/* 먼길한인교회 — 두 곳의 시각, 첫 주 안내의 언어 바꾸기 */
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

  /* ---------- 이곳과 한국의 시각 ---------- */
  const HERE = 'America/New_York';
  const KOREA = 'Asia/Seoul';
  const show = (date, zone, options) => new Intl.DateTimeFormat('ko-KR', { timeZone: zone, ...options }).format(date);
  const CLOCK = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
  const DATE = { month: 'long', day: 'numeric', weekday: 'long' };
  const parts = (date, zone) => Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(date).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
  /* 그 지역의 벽시계 시각을 실제 순간으로 바꾼다(서머타임 반영) */
  const moment = (y, m, d, hour, zone) => {
    const guess = Date.UTC(y, m - 1, d, hour);
    const seen = parts(new Date(guess), zone);
    return new Date(guess * 2 - Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute));
  };
  const nextSunday = (now) => {
    const p = parts(now, HERE);
    const weekday = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
    const ahead = weekday === 0 && p.hour < 11 ? 0 : 7 - weekday;
    const day = new Date(Date.UTC(p.year, p.month - 1, p.day + ahead));
    return moment(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), 11, HERE);
  };
  const drawClocks = () => {
    const now = new Date();
    $('#clockHere').textContent = show(now, HERE, CLOCK);
    $('#dateHere').textContent = show(now, HERE, DATE);
    $('#clockKorea').textContent = show(now, KOREA, CLOCK);
    $('#dateKorea').textContent = show(now, KOREA, DATE);
    const sunday = nextSunday(now);
    const koreaHour = parts(sunday, KOREA).hour;
    $('#nextWorship').textContent = `다음 주일 예배는 이곳 시각 ${show(sunday, HERE, DATE)} 오전 11시, 한국 시각 ${show(sunday, KOREA, DATE)} ${koreaHour === 0 ? '0시(밤 12시)' : `새벽 ${koreaHour}시`}입니다.`;
  };
  drawClocks();
  setInterval(drawClocks, 10000);

  /* ---------- 한국어 / English ---------- */
  const week = $('#week');
  const langs = $$('.lang button');
  $$('[data-en]', week).forEach((el) => { el.hidden = true; });
  langs.forEach((button) => button.addEventListener('click', () => {
    const lang = button.dataset.lang;
    langs.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    $$('[data-ko]', week).forEach((el) => { el.hidden = lang !== 'ko'; });
    $$('[data-en]', week).forEach((el) => { el.hidden = lang !== 'en'; });
  }));
})();
