/* 큰나루교회 — 첫 화면 장면 바꾸기, 예배 찾기 */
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

  /* ---------- 첫 화면 ---------- */
  const shots = $$('#shots .shot');
  const LABELS = ['함께 드리는 예배', '처음 오시는 분', '아이와 함께', '청년'];
  const tabs = LABELS.map((label, i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => showShot(i));
    li.appendChild(button);
    $('#tabs').appendChild(li);
    return button;
  });
  function showShot(index) {
    shots.forEach((shot, i) => {
      shot.classList.toggle('is-on', i === index);
      shot.setAttribute('aria-hidden', String(i !== index));
    });
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
    hero.classList.toggle('on-film', index === 0);
  }
  showShot(0);

  /* ---------- 나에게 맞는 예배 ---------- */
  const SERVICES = {
    first: { name: '주일 1부 예배', time: '오전 7:30', hall: '소예배실, 본관 1층' },
    second: { name: '주일 2부 예배', time: '오전 9:30', hall: '대예배실, 본관 2층' },
    third: { name: '주일 3부 예배', time: '오전 11:30', hall: '대예배실, 본관 2층' },
    young: { name: '청년 예배', time: '오후 2:00', hall: '소예배실, 본관 1층' },
  };
  const BY_TIME = { early: 'first', mid: 'second', noon: 'third', after: 'young' };
  const GUIDE = {
    alone: { park: '강변 주차장, 셔틀로 2분', seat: '어디든 편한 자리', after: '1층 찻집에서 차 한잔' },
    child: { park: '지하 주차장, 교육관으로 바로 연결', seat: '교육관 1층에서 아이를 먼저 맡기세요', after: '아이를 데리러 갈 때 반 선생님과 인사' },
    parent: { park: '정문 주차장, 봉사자가 부축해 드립니다', seat: '앞에서 셋째 줄까지, 큰 글씨 성경', after: '승강기 옆 쉬는 방' },
    young: { park: '강변역에서 셔틀', seat: '가운데 자리', after: '예배 뒤 여덟 명씩 소그룹' },
  };
  /* 고른 시간에 맞지 않으면 까닭을 함께 알려 준다 */
  const pick = (who, when) => {
    if (who === 'child' && when !== 'mid') return ['second', '아이들 예배는 오전 9시 30분에만 있어서 2부를 권합니다.'];
    if (who === 'young' && when !== 'after') return [BY_TIME[when], '청년 예배는 오후 2시에 따로 있습니다. 소그룹에 함께하시려면 그때 오세요.'];
    if (who !== 'young' && when === 'after') return ['third', '오후 예배는 청년 예배입니다. 가장 늦은 3부를 권하지만, 오후 2시에 오셔도 환영합니다.'];
    if (who === 'parent' && when === 'early') return ['first', '찬송가를 부르는 조용한 예배입니다. 계단 없이 들어오실 수 있습니다.'];
    if (when === 'noon') return ['third', '성가대와 관현악이 함께합니다. 수어 통역도 있습니다.'];
    if (when === 'early') return ['first', '피아노 반주로 드리는 조용한 예배입니다.'];
    if (who === 'young') return ['young', '예배 뒤 여덟 명씩 모여 말씀을 나눕니다. 1시 45분쯤 오시면 좋습니다.'];
    return [BY_TIME[when], who === 'child' ? '부모님과 아이가 같은 시간에 같은 본문으로 예배드립니다.' : '자리가 가장 넉넉합니다. 9시 15분쯤 오시면 좋습니다.'];
  };
  const finder = $('#finder');
  const make = (tag, text, name) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (name) el.className = name;
    return el;
  };
  const drawAnswer = () => {
    const data = new FormData(finder);
    const who = data.get('who');
    const [key, why] = pick(who, data.get('when'));
    const service = SERVICES[key];
    const guide = who === 'young' && key !== 'young' ? { ...GUIDE.alone, park: GUIDE.young.park } : GUIDE[who];
    const dl = make('dl');
    [['곳', service.hall], ['주차', guide.park], ['자리', guide.seat], ['예배 뒤', guide.after]].forEach(([k, v]) => {
      const row = make('div');
      row.append(make('dt', k), make('dd', v));
      dl.appendChild(row);
    });
    $('#answer').replaceChildren(make('h3', service.name), make('p', service.time, 'big'), make('p', why), dl);
  };
  finder.addEventListener('change', drawAnswer);
  finder.addEventListener('submit', (e) => e.preventDefault());
  drawAnswer();
})();
