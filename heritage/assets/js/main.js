/* 옛샘교회 — 세 칸이 펼쳐지는 첫 화면과 같은 자리의 옛 사진 비교 */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const motion = document.documentElement.classList.contains('motion');

  /* ---------- 함께한 해 ---------- */
  const FOUNDED = new Date(1958, 3, 6);
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const now = new Date();
  const roundedSundays = Math.floor((now - FOUNDED) / WEEK_MS / 100) * 100;
  $('#yearsCount').textContent = now.getFullYear() - FOUNDED.getFullYear();
  $('#sundayCount').textContent = roundedSundays.toLocaleString('ko-KR');

  /* ---------- 첫 화면 세 칸 ---------- */
  const doorsBox = $('#doors');
  const doors = $$('[data-door]', doorsBox);
  const closeButton = $('#doorsClose');
  const video = $('#heroVideo');
  let heroVisible = true;

  const syncVideo = () => {
    const isOpen = video.closest('.door').classList.contains('is-open');
    if (motion && isOpen && heroVisible) {
      const started = video.play();
      if (started) started.catch(() => { /* 재생이 막히면 첫 장면 사진이 보인다 */ });
    } else video.pause();
  };
  const setOpen = (target) => {
    doorsBox.classList.toggle('has-open', Boolean(target));
    doors.forEach((door) => {
      const isOpen = door === target;
      door.classList.toggle('is-open', isOpen);
      $('.door-open', door).setAttribute('aria-expanded', String(isOpen));
      $('.door-text', door).inert = !isOpen;
    });
    closeButton.hidden = !target;
    syncVideo();
  };
  const closeDoors = () => {
    const opened = doors.find((d) => d.classList.contains('is-open'));
    setOpen(null);
    if (opened) $('.door-open', opened).focus({ preventScroll: true });
  };
  doors.forEach((door) => $('.door-open', door).addEventListener('click', () => {
    if (door.classList.contains('is-open')) closeDoors(); else setOpen(door);
  }));
  closeButton.addEventListener('click', closeDoors);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && doorsBox.classList.contains('has-open')) closeDoors(); });
  setOpen(null);

  /* ---------- 같은 자리, 다른 해 ---------- */
  const START = 50;
  const spots = $$('.spot');
  const years = $('#years');

  const addHandle = (spot) => {
    const pair = $('.pair', spot);
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.value = String(START);
    range.setAttribute('aria-label', `${spot.dataset.name}, ${spot.dataset.old}년 사진이 보이는 너비`);
    const bar = document.createElement('i');
    bar.setAttribute('aria-hidden', 'true');
    const tagOld = document.createElement('span');
    tagOld.className = 'tag tag-old';
    tagOld.textContent = `${spot.dataset.old}년`;
    const tagNow = document.createElement('span');
    tagNow.className = 'tag tag-now';
    tagNow.textContent = '지금';
    const draw = () => {
      pair.style.setProperty('--x', `${range.value}%`);
      range.setAttribute('aria-valuetext', `${spot.dataset.old}년 ${range.value}%, 지금 ${100 - range.value}%`);
    };
    range.addEventListener('input', draw);
    pair.append(tagOld, tagNow, bar, range);
    draw();
  };
  const showSpot = (index) => {
    spots.forEach((s, i) => { s.hidden = i !== index; });
    $$('button', years).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  };
  spots.forEach((spot, i) => {
    addHandle(spot);
    const button = document.createElement('button');
    button.type = 'button';
    const year = document.createElement('b');
    year.textContent = spot.dataset.old;
    button.append(year, ` ${spot.dataset.name}`);
    button.addEventListener('click', () => showSpot(i));
    years.appendChild(button);
  });
  showSpot(0);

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
  } else risers.forEach((el) => el.classList.add('is-in'));

  /* ---------- 상단과 전화 버튼 ---------- */
  const callBar = $('#callBar');
  let comeVisible = false;
  const drawBar = () => callBar.classList.toggle('is-up', !heroVisible && !comeVisible);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncVideo(); drawBar(); }).observe($('#hero'));
    new IntersectionObserver(([en]) => { comeVisible = en.isIntersecting; drawBar(); }).observe($('#come'));
  }
})();
