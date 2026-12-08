const hero = document.querySelector('.hero-video');
const toggleVideo = document.querySelector('.video-toggle');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const playHero = async () => {
  if (!hero.hasAttribute('src')) hero.src = hero.dataset.src;
  try { await hero.play(); } catch { toggleVideo.textContent = 'Смотреть заставку'; }
};
toggleVideo.hidden = false;
hero.addEventListener('play', () => { toggleVideo.textContent = 'Пауза видео'; });
hero.addEventListener('pause', () => { toggleVideo.textContent = 'Смотреть заставку'; });
toggleVideo.addEventListener('click', () => { if (hero.paused) playHero(); else hero.pause(); });
if (!reduceMotion.matches) playHero(); else toggleVideo.textContent = 'Смотреть заставку';
reduceMotion.addEventListener('change', event => { if (event.matches) hero.pause(); });

const hover = matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('.offer').forEach(card => {
  const front = card.querySelector('.front');
  const back = card.querySelector('.back');
  const openButton = front.querySelector('button');
  const closeButton = back.querySelector('button');
  const firstAction = back.querySelector('a');
  let pinned = false;
  let suppressHover = false;
  const flip = open => {
    card.toggleAttribute('data-open', open);
    openButton.setAttribute('aria-expanded', String(open));
    back.inert = !open;
  };
  card.addEventListener('pointerenter', event => {
    if (hover.matches && event.pointerType === 'mouse' && !suppressHover) flip(true);
  });
  card.addEventListener('pointerleave', () => {
    suppressHover = false;
    if (!pinned && !back.contains(document.activeElement)) flip(false);
  });
  back.addEventListener('focusout', event => {
    if (!pinned && !back.contains(event.relatedTarget) && !card.matches(':hover')) flip(false);
  });
  openButton.addEventListener('click', () => {
    pinned = true;
    flip(true);
    firstAction.focus();
  });
  closeButton.addEventListener('click', () => {
    pinned = false;
    suppressHover = true;
    flip(false);
    openButton.focus();
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'Escape' && card.hasAttribute('data-open')) closeButton.click();
  });
});

const dialog = document.querySelector('#video-dialog');
const player = dialog.querySelector('iframe');
const external = dialog.querySelector('a');
document.querySelectorAll('[data-player]').forEach(link => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
  event.preventDefault();
  player.src = link.dataset.player;
  player.title = link.getAttribute('aria-label');
  external.href = link.href;
  dialog.showModal();
}));
dialog.addEventListener('close', () => player.removeAttribute('src'));

const topBar = document.querySelector('.top');
const syncTopBar = () => topBar.classList.toggle('is-scrolled', window.scrollY > 24);
window.addEventListener('scroll', syncTopBar, { passive: true });
syncTopBar();
