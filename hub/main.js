/* 교회 샘플 허브: 상황으로 고르기 */
(() => {
  'use strict';
  const buttons = Array.from(document.querySelectorAll('.bar button'));
  const cards = Array.from(document.querySelectorAll('.card'));
  const count = document.getElementById('count');
  buttons.forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.filter;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    cards.forEach((card) => { card.hidden = key !== 'all' && !card.dataset.tags.split(' ').includes(key); });
    count.textContent = `${cards.filter((c) => !c.hidden).length}곳`;
    button.scrollIntoView({ block: 'nearest', inline: 'center' });
  }));
})();
