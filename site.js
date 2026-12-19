const $ = (selector) => document.querySelector(selector);
$('#copy').hidden = false;
let copyTimer;
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#email').textContent);
    $('#copy-status').textContent = 'Email copied';
  } catch {
    $('#copy-status').textContent = 'Select the address to copy it.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => ($('#copy-status').textContent = ''), 2400);
};
const lines = $('.sculpture svg');
const orbits = $('#orbits');
for (let i = 0; i < 34; i++) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  el.setAttribute('rx', 155 - i * 1.4);
  el.setAttribute('ry', 55 + i * 1.6);
  el.setAttribute('transform', 'rotate(' + i * 4.7 + ') translate(' + i * 0.95 + ' 0)');
  orbits.append(el);
}
const bloom = $('#bloom');
const scores = [...document.querySelectorAll('#education .result')];
const grades = $('.grades');
const education = $('#education');
let hovering = false;
let warmth = 0;
let bloomFrame = 0;

function paintBloom() {
  bloomFrame = 0;
  const rect = lines.parentElement.getBoundingClientRect();
  if (rect.bottom < -100 || rect.top > innerHeight + 100) return;
  const progress = (innerHeight - rect.top) / (innerHeight + rect.height);
  const phase = progress * Math.PI * 2;
  const target = hovering ? 1 : 0;
  warmth = window.still ? target : warmth + (target - warmth) * 0.105;
  if (Math.abs(target - warmth) < 0.004) warmth = target;
  const travel = window.still ? 0 : progress;
  const light = window.still ? 0 : ease(progress / 0.55) * (1 - ease((progress - 0.72) / 0.28));
  const size = window.still ? 1 : 1 + 0.065 * light + warmth * (0.1 - 0.065 * light);
  orbits.setAttribute('transform', 'rotate(' + (travel * 122 - 42) + ') scale(' + size + ')');
  const distance = 400 - 275 * light;
  const radius = distance * (1 - warmth) + 30 * warmth;
  bloom.setAttribute('cx', radius * Math.cos(phase));
  bloom.setAttribute('cy', radius * Math.sin(phase));
  bloom.setAttribute('r', 204 + 46 * warmth);
  if (warmth !== target) bloomFrame = requestAnimationFrame(paintBloom);
}
for (const type of ['pointerenter', 'pointerleave']) {
  lines.parentElement.addEventListener(type, (event) => {
    if (event.pointerType === 'touch') return;
    hovering = type === 'pointerenter';
    if (!bloomFrame) paintBloom();
  });
}

// A band of colour stays near eye level. The nearest grade takes the strongest tint.
function paintSpectrum() {
  if (!bloomFrame) paintBloom();
  const bounds = education.getBoundingClientRect();
  if (bounds.bottom < 0 || bounds.top > innerHeight) return;
  const focus = innerHeight * 0.46;
  const positions = scores.map((node) => {
    const box = node.getBoundingClientRect();
    return box.height ? box.top + box.height / 2 - focus : Infinity;
  });
  const nearest = Math.min(...positions.map(Math.abs));
  const spread = Math.min(124, innerHeight * 0.13);
  scores.forEach((node, i) => {
    const distance = positions[i];
    if (!Number.isFinite(distance)) return;
    const fade = ease((Math.abs(distance) - nearest) / spread);
    node.style.setProperty('--shade', fade.toFixed(3));
    node.style.setProperty('--phase', (50 + 48 * Math.sin(distance / 98 + i * 0.63)).toFixed(2) + '%');
  });
}
grades.addEventListener('toggle', onScroll);

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(pointer:fine)');
let preference = false;
try {
  preference = localStorage.getItem('prism-motion') === 'off';
} catch {}
let loaded = false;
function sync() {
  window.still = reduced.matches || preference;
  $('#motion').hidden = reduced.matches;
  $('#motion').innerHTML = '<b></b> Motion ' + (window.still ? 'off' : 'on');
  $('#motion').setAttribute('aria-pressed', String(!window.still));
  document.body.classList.toggle('still', window.still);
  measure();
  if (!loaded && !window.still && fine.matches) {
    loaded = true;
    const script = document.createElement('script');
    script.src = 'fluid.js?v=5';
    script.type = 'module';
    document.head.append(script);
  }
}
$('#motion').onclick = () => {
  preference = !preference;
  try {
    localStorage.setItem('prism-motion', preference ? 'off' : 'on');
  } catch {}
  sync();
};
// The name stays in document order. The header takes over at exactly the same scale.
const hero = $('.hero'),
  about = $('#about'),
  title = $('h1'),
  mark = $('.mark');
const bio = $('.identity p'),
  cue = $('.down'),
  header = $('header');
const scenes = [...document.querySelectorAll('.portrait,.label,.project,#contact')];
let geometry,
  scheduled = false;
const ease = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
function measure() {
  title.style.transform = 'none';

  const from = title.getBoundingClientRect(),
    to = mark.getBoundingClientRect();
  geometry = {
    x: to.left - from.left,
    y: to.top - from.top + hero.getBoundingClientRect().top,
    ratio: parseFloat(getComputedStyle(mark).fontSize) / parseFloat(getComputedStyle(title).fontSize),
    height: hero.offsetHeight,
    bar: header.offsetHeight,
  };
  renderScroll();
}
function renderScroll() {
  scheduled = false;
  const { x, y, ratio, height, bar } = geometry;
  const offset = Math.max(0, scrollY);
  // Let the introduction follow the moving name without a second scroll pause.
  const end = Math.min(height * 0.69, height * 0.82 - bar);
  const start = height * 0.07;
  const p = window.still ? 0 : ease((offset - start) / Math.max(1, end - start));
  const reveal = ease(offset / (height * 0.38));
  about.style.setProperty('--intro-shift', window.still ? '0px' : (18 * (1 - reveal)) + 'svh');
  const dock = window.still ? offset > height * 0.7 : p >= 1;
  const intro = window.still ? 1 : 1 - ease(offset / (height * 0.27));
  const scale = 1 - (1 - ratio) * p;
  title.style.transform =
    'translate3d(' + x * p + 'px,' + (y * p + (window.still ? 0 : Math.min(offset, height))) + 'px,0) scale(' + scale + ')';
  title.style.opacity = dock ? '0' : '1';
  mark.style.visibility = dock ? 'visible' : 'hidden';
  bio.style.opacity = cue.style.opacity = intro;
  // Keep the subtitle below the moving title until it has faded out.
  const subtitleY = window.still ? 0 : Math.min(offset, height) + y * p;
  bio.style.transform = 'translateY(' + subtitleY + 'px)';
  cue.style.visibility = intro < 0.05 ? 'hidden' : 'visible';
  paintSpectrum();
  hero.style.setProperty('--ink', window.still ? 0 : 1 - ease(offset / (height * 0.52)));
  header.classList.toggle('docked', dock);
  paintScenes();
}
function onScroll() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(renderScroll);
  }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', measure);
addEventListener('pageshow', measure);
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = links.map((link) => $(link.hash));
function highlight() {
  const active = sections
    .filter(
      (s) =>
        s.getBoundingClientRect().top <= innerHeight * 0.43 ||
        (s.id === 'contact' && scrollY + innerHeight >= document.documentElement.scrollHeight - 3),
    )
    .pop();
  links.forEach((link, i) => {
    if (sections[i] === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlight, { passive: true });
highlight();
document.fonts.ready.then(measure);
reduced.onchange = fine.onchange = sync;
sync();

// Keep the controls stationary. Move the two product layers at different speeds.
function paintScenes() {
  if (window.still) {
    return;
  }
  const h = innerHeight;
  const positions = scenes.map((el) => el.getBoundingClientRect());
  positions.forEach(({ top, bottom, height }, i) => {
    if (bottom < 0 || top > h) return;
    const scene = scenes[i];
    const entry = 1 - ease((h - top) / (h * 0.52));
    const travel = 2 * ease((top + height * 0.5) / h) - 1;
    scene.style.setProperty('--rise', -Math.min(32, h * 0.04) * entry + 'px');
    scene.style.setProperty('--depth', travel * Math.min(innerWidth * 0.025, 24) + 'px');
    scene.style.setProperty('--zoom', 1 - 0.065 * entry);
    if (scene.id === 'pinkbook') scene.style.setProperty('--turn', -4 + travel * 6 + 'deg');
    if (scene.id === 'arcana') scene.style.setProperty('--spread', String(1 - 0.65 * entry));
  });
}

const nzTime = new Intl.DateTimeFormat('en-NZ', {
  timeZone: 'Pacific/Auckland',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
function clock() {
  $('#localtime').textContent = nzTime.format(new Date());
}
clock();
setInterval(clock, 30000);
const view = $('#view'),
  work = $('#work');
function setIndex(enabled) {
  work.classList.toggle('compact', enabled);
  view.setAttribute('aria-pressed', String(enabled));
  view.textContent = enabled ? 'Gallery view' : 'Index view';
  onScroll();
}
view.hidden = false;
view.onclick = () => {
  setIndex(!work.classList.contains('compact'));
  work.scrollIntoView();
};

const compare = $('#reveal');
const dish = $('.dish');
const edge = $('#fridge-edge path');
const seam = $('.seam-line');
dish.classList.add('ready');
compare.oninput = () => {
  const x = compare.valueAsNumber;
  // A single S-curve crosses the drag handle and relaxes at the edges.
  const bend = Math.min(13, x, 100 - x);
  const curve = 'M' + x + ' 0 C' + (x - bend) + ' 42 ' + (x + bend) + ' 58 ' + x + ' 100';
  edge.setAttribute('d', curve + ' H0 V0 Z');
  seam.setAttribute('d', curve);
  dish.style.setProperty('--cut', x + '%');
  dish.style.setProperty('--hint', ease((x - 47) / 29));
  dish.style.setProperty('--meal', ease((53 - x) / 28));
  dish.classList.toggle('showing-meal', x < 50);
  compare.setAttribute('aria-valuetext', x + '% fridge photo, ' + (100 - x) + '% generated recipe');
};
compare.oninput();

const deck = [
  ['The Sun', '#ffcc64', 'Look for what gives you energy.', '<circle r="23" fill="#ffad44"/>'],
  [
    'The Moon',
    '#a9baff',
    'Leave room for uncertainty.',
    '<path d="M0 -32A32 32 0 1 0 28 19A35 35 0 0 1 0 -32Z" fill="#fff9cf"/>',
  ],
  [
    'The Star',
    '#8fd7d8',
    'Keep one small hope in view.',
    '<path d="M0 -46 7 -8 32 -23 12 0 38 13 8 10 0 46 -8 10 -38 13 -12 0 -32 -23 -7 -8Z" fill="#fffccc"/>',
  ],
  [
    'The World',
    '#b3d99b',
    'Notice what has come full circle.',
    '<circle r="27"/><ellipse rx="13" ry="27"/><ellipse rx="27" ry="11"/>',
  ],
  [
    'The Fool',
    '#ffab99',
    'Try a first step before you feel ready.',
    '<circle cy="-14" r="11"/><path d="M-36 20 -12 -6 0 14 12 0 34 20Z" fill="#fff4c4"/>',
  ],
];
const rays = Array.from(
  { length: 36 },
  (_, i) => '<path transform="rotate(' + i * 10 + ')" d="M0 -35V-' + (i % 2 ? 44 : 52) + '"/>',
).join('');
// The deck shares one engraved back. Each face keeps its own illustration.
const engraving = Array.from({ length: 48 }, (_, n) => {
  const length = [55, 42, 47, 42][n % 4];
  return '<path transform="rotate(' + n * 7.5 + ')" d="M0 -31V-' + length + '"/>';
}).join('');
const back = `<svg viewBox="0 0 130 220" aria-hidden="true" class="card-back">
  <g stroke="#f1d59e" fill="none">
    <rect x="5" y="5" width="120" height="210" rx="7" stroke-width="1.4"/>
    <path d="M10 28Q28 28 28 10H102Q102 28 120 28V192Q102 192 102 210H28Q28 192 10 192Z" opacity=".75"/>
    <g transform="translate(65 110)">
      <ellipse rx="50" ry="79" opacity=".65"/>
      <ellipse rx="46" ry="75" stroke-dasharray="1 4" stroke-linecap="round"/>
      <g stroke-width=".85" transform="scale(.88 1.16)">${engraving}</g>
      <circle r="29" opacity=".58"/>
      <path d="M-29 0Q0-30 29 0Q0 30-29 0Z" stroke-width="1.7"/>
      <circle r="12" fill="#f5d494"/><circle r="6" stroke="none" fill="#201838"/>
      <circle cx="3" cy="-3" r="2" stroke="none" fill="white"/>
      <path fill="#fae1a5" d="M0-95Q1-87 8-86Q1-85 0-77Q-1-85-8-86Q-1-87 0-95M0 95Q1 87 8 86Q1 85 0 77Q-1 85-8 86Q-1 87 0 95"/>
      <path d="M-49-94l4-4 4 4-4 4ZM41-94l4-4 4 4-4 4ZM-49 94l4-4 4 4-4 4ZM41 94l4-4 4 4-4 4Z"/>
    </g>
  </g>
</svg>`;
function face(card) {
  const [name, bg, , symbol] = card;
  const ink = '#342953';
  return (
    '<svg viewBox="0 0 130 220" aria-hidden="true"><rect width="130" height="220" fill="' +
    bg +
    '"/><g fill="none" stroke="' +
    ink +
    '"><rect x="6" y="6" width="118" height="208" rx="6"/><rect x="10" y="10" width="110" height="200" rx="4" stroke-width=".5"/><g transform="translate(65 106)"><ellipse rx="48" ry="74"/><circle r="46" stroke-width=".6"/>' +
    rays +
    symbol +
    '</g></g><g text-anchor="middle" fill="' +
    ink +
    '" font-family="Georgia"><text x="65" y="27">✦</text><text x="65" y="200" font-size="13">' +
    name +
    '</text></g></svg>'
  );
}
function shuffle() {
  const cards = deck.slice();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  const fan = $('.fan'),
    status = $('.oracle p'),
    drawn = [];
  fan.replaceChildren();
  fan.parentElement.classList.add('inviting');
  const marks = document.querySelectorAll('.draw-count i');
  marks.forEach((mark) => mark.classList.remove('filled'));
  status.textContent = 'Choose three cards.';
  cards.forEach((card, i) => {
    const button = document.createElement('button');
    button.className = 'tarot';
    button.setAttribute('aria-label', 'Draw card ' + (i + 1));
    button.setAttribute('aria-pressed', 'false');
    button.style.setProperty('--angle', (i - 2) * 11 + 'deg');
    button.style.setProperty('--lift', (i - 2) ** 2 * 5 + '%');
    button.innerHTML = back + face(card);
    button.onclick = () => {
      if (drawn.includes(card) || drawn.length >= 3) return;
      fan.parentElement.classList.remove('inviting');
      marks[drawn.length].classList.add('filled');
      drawn.push(card);
      button.setAttribute('aria-label', card[0]);
      button.setAttribute('aria-pressed', 'true');
      status.textContent =
        drawn.length === 3 ? reflection(drawn) : card[0] + (drawn.length === 1 ? ' · Choose two more' : ' · One more card');
      if (drawn.length === 3)
        fan.querySelectorAll('[aria-pressed=false]').forEach((b) => (b.disabled = true));
    };
    fan.append(button);
  });
}
$('.again').onclick = shuffle;
shuffle();

const covers = [
  ['mountain', 'Walking', 'Mountain landscape'],
  ['paris1', 'A slower way to see a city', 'Paris'],
  ['music1', 'Listening together', 'Music'],
];
let page = 0;
function turn(delta) {
  page = (page + delta + covers.length) % covers.length;
  const [src, text, alt] = covers[page];
  const picture = $('.cover img');
  picture.src = 'assets/editorial/' + src + '.jpg';
  picture.alt = alt;
  $('.cover p').textContent = text;
  $('.turn span').textContent = '0' + (page + 1) + ' / 03';
  if (!window.still)
    $('.cover').animate(
      [
        { transform: 'perspective(800px) rotateY(' + -delta * 25 + 'deg)', opacity: 0.58 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 400, easing: 'ease-out' },
    );
}
$('.turn button').onclick = () => turn(-1);
$('.turn button:last-child').onclick = () => turn(1);
let touchX;
$('.cover').ontouchstart = (e) => (touchX = e.touches[0].clientX);
$('.cover').ontouchend = (e) => {
  const delta = e.changedTouches[0].clientX - touchX;
  if (Math.abs(delta) > 55) turn(delta < 0 ? 1 : -1);
};

const art = $('#art'),
  twist = $('#twist'),
  layers = $('#layers');
function redraw() {
  const n = Number(layers.value);
  let shapes = '';
  for (let i = 0; i < n; i++) {
    const t = i / n;
    shapes +=
      '<ellipse fill="none" stroke="hsl(' +
      Math.floor(t * 320 + 190) +
      ',90%,52%)" stroke-width="1.1" rx="' +
      (153 - 52 * t) +
      '" ry="' +
      (38 + 50 * t) +
      '" transform="rotate(' +
      (i * twist.value) / 5 +
      ') translate(' +
      t * 83 +
      ' 0)"/>';
  }
  art.innerHTML = shapes;
}
twist.oninput = layers.oninput = redraw;
$('#mix').onclick = () => {
  twist.value = 2 + Math.random() * 85;
  layers.value = 24 + Math.random() * 70;
  redraw();
};
$('#save').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(art)], { type: 'image/svg+xml' }),
  );
  link.download = 'karson-lines.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
};
redraw();
$('#contact').addEventListener('pointermove', (e) => {
  if (window.still) return;
  const el = e.currentTarget,
    rect = el.getBoundingClientRect();
  el.style.setProperty('--x', e.clientX - rect.left + 'px');
  el.style.setProperty('--y', e.clientY - rect.top + 'px');
});

// These local writing prompts use all three cards and never call an AI service.
let lastPrompt = -1;
function reflection(cards) {
  const [a, b, c] = cards.map((card) => card[0]);
  const prompts = [
    `${a} opens the day. ${b} asks for a pause. With ${c} in mind, what small decision could you make before lunch?`,
    `Read ${a} as a memory and ${b} as a possibility. ${c} is the bridge. ${cards[2][2]}`,
    `If ${a} is what you know and ${b} is what you’re guessing, let ${c} guide one question worth asking out loud.`,
    `${a} and ${b} are two ways of looking at the same choice. Take the advice of ${c} for one day. ${cards[2][2]}`,
    `Imagine ${a} on the first page of a letter and ${c} at the end. What would ${b} help you say in the middle?`,
    `${a} sets the scene. ${cards[0][2]} Between ${b} and ${c}, choose the image you want to carry into tomorrow.`,
    `Give ${a} a minute of quiet. What comes up? Let ${b} challenge that thought, then use ${c} to name your next step.`,
    `You’ve drawn ${a}, ${b} and ${c}. Focus on the middle card for a moment. ${cards[1][2]}`,
    `Picture a conversation between ${a} and ${b}. If ${c} could ask them one honest question, what would it be?`,
    `Leave one worry with ${a}. Take one idea from ${b}. For the week ahead, remember ${c}. ${cards[2][2]}`,
  ];
  lastPrompt =
    lastPrompt < 0
      ? Math.floor(Math.random() * prompts.length)
      : (lastPrompt + 1 + Math.floor(Math.random() * (prompts.length - 1))) % prompts.length;
  return prompts[lastPrompt];
}

for (const project of document.querySelectorAll('#work .project')) {
  const trigger = project.querySelector('.try'),
    demo = project.querySelector('.experiment'),
    preview = project.querySelector('.preview'),
    label = trigger.dataset.feature;
  const nav = project.querySelector('.peek');
  const link = project.querySelector('.details-link');
  preview.id = project.id + '-interface';
  nav.id = project.id + '-screens';
  trigger.setAttribute('aria-controls', preview.id + ' ' + nav.id);
  function showDemo(active) {
    demo.hidden = !active;
    preview.hidden = nav.hidden = active;
    trigger.setAttribute('aria-expanded', String(!active));
    trigger.textContent = active ? 'Show interface' : label;
    if (!window.still)
      (active ? demo : preview).animate(
        [
          { opacity: 0, translate: '0 9px' },
          { opacity: 1, translate: '0' },
        ],
        { duration: 300 },
      );
  }
  trigger.onclick = () => showDemo(demo.hidden);
  const buttons = [...nav.querySelectorAll('button')];
  buttons.forEach(
    (btn) =>
      (btn.onclick = () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        preview.querySelector('img').src = btn.dataset.src;
        preview.querySelector('img').alt = btn.dataset.alt;
        preview.href = link.href = 'work/' + btn.dataset.slug + '/?screen=' + btn.dataset.screen;
        if (!window.still) preview.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 200 });
      }),
  );
}
