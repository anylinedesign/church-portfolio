(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');

  /* 상단 메뉴 */
  const top = $('.top');
  const burger = $('.burger');
  const solid = () => top.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', solid, { passive: true });
  solid();
  const setMenu = (open) => {
    top.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  burger.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  $$('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); burger.focus(); } });

  /* 등장 */
  const risers = $$('.rise');
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .08 });
    risers.forEach((el) => io.observe(el));
  } else risers.forEach((el) => el.classList.add('on'));

  /* 첫 화면 영상 */
  const film = $('.film');
  if (film) {
    const v = $('.hero video');
    const draw = () => { film.textContent = v.paused ? '영상 재생' : '영상 멈춤'; };
    ['play', 'pause'].forEach((n) => v.addEventListener(n, draw));
    const play = () => v.play().catch(draw);
    film.addEventListener('click', () => (v.paused ? play() : v.pause()));
    if (motion) play(); else draw();
  }

  /* 사진 크게 보기 */
  const box = $('dialog');
  if (box) {
    const shots = $$('.gal button');
    let at = 0;
    const show = (n) => {
      at = (n + shots.length) % shots.length;
      const img = $('img', shots[at]);
      Object.assign($('img', box), { src: img.src, alt: img.alt });
      $('p', box).textContent = $('span', shots[at]).textContent;
    };
    shots.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); }));
    $$('[data-step]', box).forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.step))));
    $('[data-close]', box).addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  }

  /* 사진 옆으로 넘기기 */
  $$('.arrows button').forEach((b) => b.addEventListener('click', () => $('.gal').scrollBy({ left: Number(b.dataset.dir) * Math.min(660, innerWidth * .8), behavior: motion ? 'smooth' : 'auto' })));

  /* 게시판 목록: 형식 바꾸기, 구분, 검색, 쪽 나눔 */
  const list = $('.posts');
  if (list) {
    const items = $$('li[data-cat]', list);
    const size = Number(list.dataset.size);
    const pager = $('.pager');
    const state = { cat: '', key: '', field: 'all', page: 1 };
    const text = (li) => (state.field === 'all' ? li.textContent : $$(`.${state.field}`, li).map((e) => e.textContent).join(' ')).toLowerCase();
    const draw = () => {
      const hits = items.filter((li) => (!state.cat || li.dataset.cat === state.cat) && (!state.key || text(li).includes(state.key)));
      const pins = hits.filter((li) => li.classList.contains('pin'));
      const rest = hits.filter((li) => !li.classList.contains('pin'));
      const shown = new Set([...pins, ...rest.slice((state.page - 1) * size, state.page * size)]);
      items.forEach((li) => { li.hidden = !shown.has(li); });
      $('.count b').textContent = hits.length;
      $('.none').hidden = hits.length > 0;
      const pages = Math.max(1, Math.ceil(rest.length / size));
      pager.replaceChildren(...Array.from({ length: pages }, (_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = i + 1;
        b.setAttribute('aria-label', `${i + 1}쪽`);
        if (i + 1 === state.page) b.setAttribute('aria-current', 'page');
        b.addEventListener('click', () => { state.page = i + 1; draw(); $('.tool').scrollIntoView({ block: 'start' }); $('[aria-current]', pager).focus({ preventScroll: true }); });
        return b;
      }));
    };
    const press = (group, on) => group.forEach((b) => b.setAttribute('aria-pressed', b === on));
    const cats = $$('.cats button');
    cats.forEach((b) => b.addEventListener('click', () => { press(cats, b); state.cat = b.dataset.cat; state.page = 1; draw(); }));
    const types = $$('.types button');
    types.forEach((b) => b.addEventListener('click', () => { press(types, b); list.classList.remove('t1', 't2', 't3'); list.classList.add(b.dataset.type); }));
    $('.find').addEventListener('submit', (e) => {
      e.preventDefault();
      state.field = $('.find select').value;
      state.key = $('.find input').value.trim().toLowerCase();
      state.page = 1;
      draw();
    });
    draw();
  }

  /* 글 보기 */
  const play = $('[data-play]');
  if (play) play.addEventListener('click', () => { const v = $('.player video'); v.scrollIntoView({ block: 'center' }); v.play().catch(() => v.focus()); });
  $$('[data-share]').forEach((a) => { a.href = a.dataset.share + encodeURIComponent(location.href); });
  const copy = $('[data-copy]');
  if (copy) copy.addEventListener('click', async () => {
    const say = (t) => { copy.textContent = t; setTimeout(() => { copy.textContent = '주소복사'; }, 1800); };
    try { await navigator.clipboard.writeText(location.href); say('복사했습니다'); } catch { say('복사하지 못했습니다'); }
  });
})();
