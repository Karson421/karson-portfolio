const $ = (selector) => document.querySelector(selector);
const dialog = $('dialog');
let step;
function swipe(target, move) {
  let start;
  target.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  target.addEventListener('touchend', (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX,
      dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    start = null;
  });
}
for (const project of document.querySelectorAll('.project')) {
  const shots = [...project.querySelectorAll('.shot')];
  const buttons = [...project.querySelectorAll('.choices button')];
  let current = 0;
  function select(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current],
      image = shot.querySelector('img');
    shots.forEach((el, i) => (el.hidden = i !== current));
    buttons.forEach((el, i) => el.setAttribute('aria-pressed', String(i === current)));
    project.querySelector('.caption').textContent = shot.dataset.caption;
    if (dialog.open) {
      $('dialog img').src = image.src;
      $('dialog img').alt = image.alt;
      $('dialog span').textContent = image.alt;
    }
  }
  const preferred = { arcana: 2, pinkbook: 1 }[project.id] || 0;
  const screen = new URLSearchParams(location.search).get('screen');
  select(
    screen !== null && /^[0-9]+$/.test(screen) && Number(screen) < shots.length
      ? Number(screen)
      : preferred,
  );
  const move = (delta) => select(current + delta);
  buttons.forEach((el, i) => (el.onclick = () => select(i)));
  shots.forEach(
    (el, i) =>
      (el.onclick = (e) => {
        if (!dialog.showModal || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        step = move;
        dialog.showModal();
        select(i);
        dialog.onclose = () => shots[current].focus({ preventScroll: true });
      }),
  );
  swipe(project.querySelector('.screen'), move);
  project.querySelector('.strip').classList.add('ready');
}
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#close').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
dialog.onkeydown = (e) => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
};
swipe(dialog, (delta) => step(delta));

const recording = document.querySelector('.walk details');
recording.ontoggle = () => {
  if (!recording.open) recording.querySelector('video').pause();
};
$('#enlarge').onclick = () => {
  const active = $('.shot:not([hidden])');
  active.focus({ preventScroll: true });
  active.click();
  dialog.onclose = () => $('#enlarge').focus({ preventScroll: true });
};

document.querySelectorAll('.walk details').forEach((panel) => {
  const video = panel.querySelector('video');
  const chapters = [...panel.querySelectorAll('[data-time]')];
  if (!video || !chapters.length) return;
  for (const button of chapters) {
    button.addEventListener('click', () => {
      video.currentTime = Number(button.dataset.time);
      video.play().catch(() => video.focus());
    });
  }
  video.addEventListener('timeupdate', () => {
    const current = chapters.filter(button => Number(button.dataset.time) <= video.currentTime).pop();
    for (const button of chapters) {
      if (button === current) button.setAttribute('aria-current', 'time');
      else button.removeAttribute('aria-current');
    }
  });
});
