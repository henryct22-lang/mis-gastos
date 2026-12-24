/* Regalo Robado: saca un número y una orden al azar. Todo se guarda en el celular. */
const KEY = 'regalo-robado-v1';
const DEFAULTS = [
  'Roba el regalo de quien quieras',
  'Obliga a dos personas a intercambiar sus regalos',
  'Todos pasan su regalo a la derecha',
  'Todos pasan su regalo a la izquierda',
  'Roba el regalo más grande',
  'Roba el regalo más pequeño',
  'El regalo viaja cuatro veces a la derecha',
  'Intercambia tu regalo con alguien que tenga una prenda roja',
  'Intercambia tu regalo con la persona que llegó más tarde',
  'Intercambia tu regalo con la persona que esté más cerca de la puerta',
  'Intercambia tu regalo con la persona que tenga el cabello más largo',
  'Intercambia tu regalo con alguien que tenga accesorios',
  'Elige a alguien para que robe un regalo por ti',
  'Intercambia tu regalo con quien llegaste'
];
const $ = (id) => document.getElementById(id);
const any = (xs) => xs[Math.floor(Math.random() * xs.length)];

/* Lo que se guarda: órdenes, personas y la ronda en curso (por si se cierra la app a mitad del juego). */
const game = {
  orders: DEFAULTS.map((text, id) => ({ id, text })),
  people: 10,
  nums: [],   // números que ya salieron en esta ronda
  used: [],   // órdenes que ya salieron
  num: null, order: ''
};
try { Object.assign(game, JSON.parse(localStorage.getItem(KEY))); } catch { /* sin datos guardados */ }

/* Lo que no se guarda. */
let view = 'play', mixing = false, landed = false, timer, editing = null, removed = null;

const pending = () => {
  const out = [];
  for (let n = 1; n <= game.people; n++) if (!game.nums.includes(n)) out.push(n);
  return out;
};

function update() {
  try { localStorage.setItem(KEY, JSON.stringify(game)); } catch { /* el juego sigue aunque no se pueda guardar */ }
  render();
}

function newRound() {
  clearTimeout(timer);
  mixing = landed = false;
  Object.assign(game, { nums: [], used: [], num: null, order: '' });
  update();
}

function draw() {
  if (mixing) return;
  if (!game.orders.length) return go('list');
  if (!pending().length) return newRound();
  mixing = true;
  landed = false;
  render();
  spin(0);
}

/* El número gira por varios valores, cada vez más despacio, hasta que sale el definitivo (unos 3 segundos). */
const TURNS = 20;
let shown = 0;
function spin(turn) {
  if (turn === TURNS) return reveal();
  let n;
  do n = 1 + Math.floor(Math.random() * game.people); while (n === shown);
  shown = n;
  const ms = 60 + 300 * (turn / TURNS) ** 3;
  roll(n, ms);
  timer = setTimeout(spin, ms, turn + 1);
}

function roll(n, ms) {
  $('digits').textContent = n;
  // Con las animaciones del celular reducidas, los números cambian igual, pero sin deslizarse.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('digits').animate?.([{ transform: 'translateY(-90%)' }, { transform: 'none' }], { duration: ms * .8, easing: 'ease-out' });
}

function reveal() {
  mixing = false;
  landed = true;
  // Si hay más personas que órdenes, las órdenes vuelven a entrar.
  let free = game.orders.filter((o) => !game.used.includes(o.id));
  if (!free.length) {
    game.used = [];
    free = game.orders.filter((o) => o.text !== game.order);
    if (!free.length) free = game.orders;
  }
  if (!free.length) return render();
  const order = any(free);
  game.num = any(pending());
  game.order = order.text;
  game.nums.push(game.num);
  game.used.push(order.id);
  update();
}

function step(d) {
  if (mixing) return;
  game.people = Math.min(99, Math.max(2, game.people + d));
  update();
}

function go(to) { view = to; landed = false; removed = null; render(); }

function stopEditing() { editing = null; $('draft').value = ''; }

function save(e) {
  e.preventDefault();
  const text = $('draft').value.trim().replace(/\s+/g, ' ');
  if (!text) return $('draft').focus();
  if (editing !== null) game.orders.find((o) => o.id === editing).text = text;
  else game.orders.unshift({ id: Math.max(-1, ...game.orders.map((o) => o.id), ...game.used, removed ? removed.order.id : -1) + 1, text });
  stopEditing();
  update();
}

function onRow(e) {
  const b = e.target.closest('button');
  if (!b) return;
  const id = Number(b.closest('li').dataset.id);
  const at = game.orders.findIndex((o) => o.id === id);
  if (b.dataset.do === 'edit') {
    editing = id;
    $('draft').value = game.orders[at].text;
    render();
    $('draft').focus();
    return;
  }
  removed = { at, order: game.orders.splice(at, 1)[0] };
  if (editing === id) stopEditing();
  update();
}

const ICON = (d) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const EDIT = ICON('M4 20l1-5L16 4l4 4L9 19z'), TRASH = ICON('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13');

function row(o) {
  const li = document.createElement('li');
  li.dataset.id = o.id;
  li.innerHTML = `<span></span><button type="button" data-do="edit">${EDIT}</button><button type="button" data-do="remove">${TRASH}</button>`;
  li.firstChild.textContent = o.text;
  li.children[1].setAttribute('aria-label', 'Editar: ' + o.text);
  li.children[2].setAttribute('aria-label', 'Eliminar: ' + o.text);
  return li;
}

function render() {
  $('play').hidden = view !== 'play';
  $('list').hidden = view !== 'list';
  $('goPlay').toggleAttribute('aria-current', view === 'play');
  $('goList').toggleAttribute('aria-current', view === 'list');

  const started = game.nums.length > 0, open = started || mixing, n = pending().length;
  $('play').classList.toggle('mixing', mixing);
  $('play').classList.toggle('landed', landed);
  $('slip').parentElement.setAttribute('aria-busy', mixing);
  $('title').hidden = open;
  $('boxClosed').toggleAttribute('hidden', open);
  $('boxOpen').toggleAttribute('hidden', !open);
  $('slip').hidden = !open;
  if (!mixing) $('digits').textContent = started ? game.num : '';
  $('order').textContent = mixing ? 'Buscando…' : game.order;
  $('setup').hidden = started;
  $('people').textContent = game.people;
  $('left').hidden = $('reset').hidden = !started;
  $('left').textContent = n === 0 ? 'Ya salieron todos los números' : n === 1 ? 'Falta 1 número' : `Faltan ${n} números`;
  $('draw').textContent = mixing ? 'Girando…' : !game.orders.length ? 'Agregar órdenes' : n === 0 ? 'Jugar otra ronda' : started ? 'Sacar otro número' : 'Sacar número';

  $('formLabel').textContent = editing !== null ? 'Cambia esta orden' : 'Escribe una orden nueva';
  $('save').textContent = editing !== null ? 'Guardar cambio' : 'Agregar orden';
  $('cancel').hidden = editing === null;
  $('count').textContent = game.orders.length === 1 ? '1 orden en el juego' : `${game.orders.length} órdenes en el juego`;
  $('rows').replaceChildren(...game.orders.map(row));
  $('undoBar').hidden = !removed;
  fit();
}

/* Achica la letra (y si hace falta, el número) hasta que la orden completa quepa en el papelito. */
function fit() {
  const slip = $('slip'), order = $('order');
  slip.classList.remove('tight');
  if (!slip.clientHeight) return;
  const css = getComputedStyle(slip), row = css.flexDirection === 'row';
  const room = slip.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  const fits = () => order.offsetHeight + (row ? 0 : order.previousElementSibling.offsetHeight + parseFloat(css.rowGap)) <= room;
  const shrink = (from, to) => {
    for (let px = from; px >= to; px--) { order.style.fontSize = px + 'px'; if (fits()) return true; }
    return false;
  };
  if (shrink(31, 19)) return;
  slip.classList.add('tight');
  shrink(24, 11);
}
addEventListener('resize', fit);
document.fonts?.ready.then(fit);

$('draw').onclick = draw;
$('reset').onclick = newRound;
$('less').onclick = () => step(-1);
$('more').onclick = () => step(1);
$('goPlay').onclick = () => go('play');
$('goList').onclick = () => go('list');
$('form').onsubmit = save;
$('draft').onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) save(e); };
$('cancel').onclick = () => { stopEditing(); render(); };
$('rows').onclick = onRow;
$('undo').onclick = () => { game.orders.splice(removed.at, 0, removed.order); removed = null; update(); };
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
