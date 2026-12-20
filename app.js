'use strict';
/* Mis Gastos — app de gastos personales. Todo se guarda en el celular (IndexedDB). */

// ---------- utilidades ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = () => $('#app');
const fmtNum = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const money = (n) => '$ ' + fmtNum.format(Math.round(n || 0));
const digits = (s) => String(s || '').replace(/\D/g, '');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MES_CORTO = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const pad2 = (n) => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
const thisMonth = () => todayISO().slice(0, 7);
const addMonths = (ym, k) => { let [y, m] = ym.split('-').map(Number); m += k; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return `${y}-${pad2(m)}`; };
const monthName = (ym) => { const [y, m] = ym.split('-').map(Number); return `${MESES[m - 1]}`; };
const monthLong = (ym) => { const [y, m] = ym.split('-').map(Number); const n = MESES[m - 1]; return n[0].toUpperCase() + n.slice(1) + ' ' + y; };
const monthShort = (ym) => { const [y, m] = ym.split('-').map(Number); return MES_CORTO[m - 1] + ' ' + y; };
const dayLabel = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MES_CORTO[m - 1].toLowerCase()}`; };
const tint = (hex) => hex + '22';

const I = {
  back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
  prev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-8 9 8v10H3z"/></svg>',
  cats: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  scan: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M7 12h10"/></svg>',
  months: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  eye: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  receipt: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#5EEAD4" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
  receiptS: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/></svg>',
  trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  camera: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8a2 2 0 012-2h2l2-2h6l2 2h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="4"/></svg>',
  gallery: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>',
  plus: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F766E" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
  q: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/></svg>',
  tags: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  down: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21V9M7 14l5-5 5 5M4 3h16"/></svg>',
  phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

// ---------- base de datos ----------
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('mis-gastos', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('kv'); d.createObjectStore('expenses', { keyPath: 'id' }); d.createObjectStore('photos'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode); const r = fn(t.objectStore(store)); let out;
    if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
const kvGet = (k) => tx('kv', 'readonly', (s) => s.get(k));
const kvSet = (k, v) => tx('kv', 'readwrite', (s) => s.put(v, k));
const expAll = () => tx('expenses', 'readonly', (s) => s.getAll());
const expPut = (e) => tx('expenses', 'readwrite', (s) => s.put(e));
const expDel = (id) => tx('expenses', 'readwrite', (s) => s.delete(id));
const photoGet = (id) => tx('photos', 'readonly', (s) => s.get(id));
const photoPut = (id, b) => tx('photos', 'readwrite', (s) => s.put(b, id));
const photoDel = (id) => tx('photos', 'readwrite', (s) => s.delete(id));

// ---------- seguridad ----------
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function hashSecret(secret, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, key, 256);
  return { salt: b64(salt), hash: b64(bits) };
}
async function verifySecret(secret, rec) { return (await hashSecret(secret, rec.salt)).hash === rec.hash; }
const normAns = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const normUser = (s) => String(s || '').trim().toLowerCase();
const PREGUNTAS = [
  '¿Cuál es el nombre de tu primera mascota?',
  '¿En qué ciudad naciste?',
  '¿Cuál es el segundo nombre de tu mamá?',
  '¿Cómo se llamaba tu colegio de primaria?',
  '¿Cómo se llamaba tu mejor amigo de la infancia?',
  '¿Cuál es tu comida favorita?',
];
let fails = 0, lockUntil = 0;
function tooMany() { return Date.now() < lockUntil ? Math.ceil((lockUntil - Date.now()) / 1000) : 0; }
function failed() { fails++; if (fails >= 5) { lockUntil = Date.now() + 30000; fails = 0; } }
function pwStrength(p) { let s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[0-9]/.test(p) && /[a-zA-Z]/.test(p)) s++; if (/[^a-zA-Z0-9]/.test(p) || (/[A-Z]/.test(p) && /[a-z]/.test(p))) s++; return s; }

// ---------- estado ----------
const DEFAULT_CATS = [
  { id: 'hogar', name: 'Hogar', color: '#2563EB' },
  { id: 'alimentacion', name: 'Alimentación', color: '#0F766E' },
  { id: 'educacion', name: 'Educación', color: '#7C3AED' },
  { id: 'creditos', name: 'Créditos', color: '#EA580C' },
  { id: 'transporte', name: 'Transporte', color: '#B45309' },
  { id: 'salud', name: 'Salud', color: '#DB2777' },
  { id: 'ocio', name: 'Ocio', color: '#0891B2' },
  { id: 'otros', name: 'Otros', color: '#64748B' },
];
const COLORS = ['#2563EB', '#0F766E', '#7C3AED', '#65A30D', '#EA580C', '#DB2777', '#0891B2', '#B45309', '#DC2626', '#4F46E5', '#A16207', '#64748B'];
const KEYWORDS = {
  hogar: ['energia', 'electrica', 'enel', 'codensa', 'epm', 'acueducto', 'alcantarillado', 'agua', 'gas natural', 'vanti', 'arriendo', 'administracion', 'internet', 'claro', 'movistar', 'tigo', 'etb', 'ferreteria', 'homecenter', 'aseo', 'servicios publicos'],
  alimentacion: ['supermercado', 'mercado', 'exito', 'carulla', 'jumbo', 'olimpica', 'd1', 'ara', 'restaurante', 'panaderia', 'comidas', 'pizza', 'cafe', 'fruver', 'carniceria', 'almuerzo'],
  educacion: ['colegio', 'universidad', 'matricula', 'pension', 'libreria', 'libros', 'curso', 'academia', 'papeleria', 'icetex', 'escuela'],
  creditos: ['credito', 'cuota', 'prestamo', 'banco', 'tarjeta', 'financiera', 'bancolombia', 'davivienda', 'bbva', 'interes'],
  transporte: ['gasolina', 'combustible', 'estacion de servicio', 'terpel', 'primax', 'peaje', 'parqueadero', 'taxi', 'uber', 'transmilenio', 'didi', 'cabify', 'taller', 'soat'],
  salud: ['farmacia', 'drogueria', 'clinica', 'hospital', 'medic', 'eps', 'laboratorio', 'optica', 'odontolog', 'cruz verde', 'farmatodo'],
  ocio: ['cine', 'cinemark', 'cinecolombia', 'netflix', 'spotify', 'bar', 'teatro', 'concierto', 'hotel', 'viaje'],
};
const S = { month: thisMonth(), exps: [], cats: [], profile: {}, draft: null, unlocked: false, installEvt: null };
const catById = (id) => S.cats.find((c) => c.id === id) || S.cats.find((c) => c.id === 'otros') || S.cats[0];
const monthExps = (ym) => S.exps.filter((e) => e.date.slice(0, 7) === ym);
const sum = (arr) => arr.reduce((a, e) => a + (e.amount || 0), 0);

async function loadData() {
  S.cats = (await kvGet('categories')) || DEFAULT_CATS.slice();
  if (!S.cats.some((c) => c.id === 'otros')) S.cats.push({ id: 'otros', name: 'Otros', color: '#64748B' });
  S.profile = (await kvGet('profile')) || {};
  S.exps = await expAll();
}
const saveCats = () => kvSet('categories', S.cats);

// ---------- ruteo ----------
function go(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener('hashchange', render);
let lastHidden = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) lastHidden = Date.now();
  else if (S.unlocked && lastHidden && Date.now() - lastHidden > 5 * 60 * 1000) { lock(); }
});
function lock() { S.unlocked = false; sessionStorage.removeItem('mg_ok'); S.draft = null; go('#/ingresar'); }

async function render() {
  const auth = await kvGet('auth');
  const h = location.hash || '#/inicio';
  const [path, qs] = h.slice(1).split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');
  window.scrollTo(0, 0);
  if (!auth) return viewSetup();
  if (!S.unlocked && sessionStorage.getItem('mg_ok') === auth.user) { S.unlocked = true; await loadData(); }
  if (!S.unlocked) { if (parts[0] === 'recuperar') return viewRecover(auth); return viewLogin(auth); }
  if (params.get('m') && /^\d{4}-\d{2}$/.test(params.get('m'))) S.month = params.get('m');
  switch (parts[0]) {
    case 'escanear': return viewScan();
    case 'gasto': return viewExpense(parts[1]);
    case 'categoria': return viewCategory(parts[1]);
    case 'categorias': return viewCats();
    case 'meses': return viewMonths();
    case 'ajustes': return viewSettings(auth);
    case 'clave': return viewPassword(auth);
    case 'preguntas': return viewQuestions(auth);
    default: return viewHome();
  }
}

function nav(on) {
  const t = (id, href, label, icon) => `<a href="${href}" class="${on === id ? 'on' : ''}" ${on === id ? 'aria-current="page"' : ''}>${icon}${label}</a>`;
  return `<nav class="tabs" aria-label="Menú principal"><div class="in">
    ${t('inicio', '#/inicio', 'Inicio', I.home)}
    ${t('categorias', '#/categorias', 'Categorías', I.cats)}
    <a href="#/escanear" class="fab" aria-label="Escanear factura">${I.scan}</a>
    ${t('meses', '#/meses', 'Meses', I.months)}
    ${t('ajustes', '#/ajustes', 'Ajustes', I.gear)}
  </div></nav>`;
}
const topBar = (title, back, extra = '') => `<div class="top"><a class="icon-btn" href="${back}" aria-label="Volver">${I.back}</a><h1>${esc(title)}</h1>${extra}</div>`;
function pwField(id, label, auto, extra = '') {
  return `<div class="field"><label for="${id}">${label}</label><div class="pw"><input id="${id}" type="password" autocomplete="${auto}" ${extra}><button type="button" aria-label="Mostrar contraseña" data-eye="${id}">${I.eye}</button></div></div>`;
}
function wireEyes(root) {
  $$('[data-eye]', root).forEach((b) => b.addEventListener('click', () => { const i = $('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; }));
}
function questionFields(n, cur) {
  const opts = PREGUNTAS.map((p) => `<option ${cur && cur === p ? 'selected' : ''}>${esc(p)}</option>`).join('');
  const custom = cur && !PREGUNTAS.includes(cur);
  return `<div class="field"><label for="q${n}">Pregunta ${n}</label>
    <select id="q${n}">${opts}<option value="__otra" ${custom ? 'selected' : ''}>Escribir mi propia pregunta…</option></select>
    <input id="q${n}c" placeholder="Escribe tu pregunta" value="${custom ? esc(cur) : ''}" ${custom ? '' : 'hidden'} aria-label="Tu propia pregunta ${n}"></div>
    <div class="field"><label for="a${n}">Respuesta ${n}</label><input id="a${n}" autocomplete="off"></div>`;
}
function wireQuestions(root) {
  [1, 2].forEach((n) => { const s = $('#q' + n, root); const c = $('#q' + n + 'c', root); s.addEventListener('change', () => { c.hidden = s.value !== '__otra'; if (!c.hidden) c.focus(); }); });
  const s2 = $('#q2', root); if (s2 && s2.selectedIndex === 0 && $('#q1', root).selectedIndex === 0) s2.selectedIndex = 1;
}
async function readQuestions(root) {
  const qs = [];
  for (const n of [1, 2]) {
    const s = $('#q' + n, root).value; const q = s === '__otra' ? $('#q' + n + 'c', root).value.trim() : s; const a = normAns($('#a' + n, root).value);
    if (!q) throw new Error(`Escribe la pregunta ${n}.`);
    if (a.length < 2) throw new Error(`Escribe la respuesta ${n}.`);
    qs.push({ q, a });
  }
  if (qs[0].q === qs[1].q) throw new Error('Elige dos preguntas diferentes.');
  return Promise.all(qs.map(async (x) => ({ q: x.q, ...(await hashSecret(x.a)) })));
}

// ---------- primera vez ----------
function viewSetup() {
  app().innerHTML = `<div class="login"><div class="brand"><div class="logo">${I.receipt}</div><h1>Bienvenido a Mis Gastos</h1><p>Crea tu cuenta. Tus datos se guardan solo en este celular.</p></div>
  <form class="form" id="f" style="margin-top:28px" novalidate>
    <div class="field"><label for="nombre">Nombre</label><input id="nombre" autocomplete="name"></div>
    <div class="field"><label for="correo">Correo electrónico</label><input id="correo" type="email" autocomplete="email"></div>
    <div class="field"><label for="usuario">Usuario</label><input id="usuario" autocomplete="username" autocapitalize="none"></div>
    ${pwField('p1', 'Contraseña', 'new-password')}
    <div class="field"><span class="hint">Mínimo 8 caracteres.</span></div>
    ${pwField('p2', 'Repetir contraseña', 'new-password')}
    <div class="h3" style="margin:10px 0 0">Preguntas de seguridad</div>
    <div class="tip">${I.info}<span>Si olvidas la contraseña, la recuperas respondiendo estas dos preguntas. No importan mayúsculas ni tildes.</span></div>
    ${questionFields(1)}${questionFields(2)}
    <p class="err" id="err"></p>
    <button class="btn" type="submit">Crear cuenta</button>
  </form></div>`;
  wireEyes(app()); wireQuestions(app());
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault(); const err = $('#err'); err.textContent = '';
    const user = normUser($('#usuario').value); const p1 = $('#p1').value; const p2 = $('#p2').value;
    try {
      if (user.length < 3) throw new Error('El usuario debe tener al menos 3 caracteres.');
      if (p1.length < 8) throw new Error('La contraseña debe tener mínimo 8 caracteres.');
      if (p1 !== p2) throw new Error('Las contraseñas no coinciden.');
      ev.submitter && (ev.submitter.disabled = true);
      const questions = await readQuestions(app());
      const pass = await hashSecret(p1);
      await kvSet('profile', { name: $('#nombre').value.trim(), email: $('#correo').value.trim() });
      if (!(await kvGet('categories'))) await kvSet('categories', DEFAULT_CATS);
      await kvSet('auth', { user, pass, questions });
      sessionStorage.setItem('mg_ok', user); S.unlocked = true; await loadData();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      toast('Cuenta creada'); go('#/inicio');
    } catch (e) { err.textContent = e.message; ev.submitter && (ev.submitter.disabled = false); }
  });
}

// ---------- ingresar ----------
function viewLogin(auth) {
  const remembered = localStorage.getItem('mg_user') || '';
  app().innerHTML = `<div class="login"><div class="brand"><div class="logo">${I.receipt}</div><h1>Mis Gastos</h1><p>Ingresa para ver tus gastos</p></div>
  <form class="form" id="f" style="margin-top:40px" novalidate>
    <div class="field"><label for="usuario">Usuario</label><input id="usuario" autocomplete="username" autocapitalize="none" value="${esc(remembered)}"></div>
    ${pwField('pass', 'Contraseña', 'current-password')}
    <label class="check"><input type="checkbox" id="rec" ${remembered ? 'checked' : ''}> Recordar usuario</label>
    <p class="err" id="err"></p>
    <button class="btn" type="submit">Ingresar</button>
    <a class="btn ghost" href="#/recuperar">¿Olvidaste tu contraseña?</a>
  </form></div>`;
  wireEyes(app());
  (remembered ? $('#pass') : $('#usuario')).focus();
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault(); const err = $('#err');
    const wait = tooMany(); if (wait) { err.textContent = `Demasiados intentos. Espera ${wait} segundos.`; return; }
    const user = normUser($('#usuario').value); const ok = user === auth.user && (await verifySecret($('#pass').value, auth.pass));
    if (!ok) { failed(); err.textContent = 'Usuario o contraseña incorrectos.'; $('#pass').value = ''; return; }
    fails = 0;
    if ($('#rec').checked) localStorage.setItem('mg_user', user); else localStorage.removeItem('mg_user');
    sessionStorage.setItem('mg_ok', user); S.unlocked = true; S.month = thisMonth(); await loadData();
    go('#/inicio');
  });
}

// ---------- recuperar contraseña ----------
function viewRecover(auth) {
  app().innerHTML = `<div class="screen no-nav">${topBar('Recuperar contraseña', '#/ingresar')}
  <form class="form" id="f" novalidate>
    <div class="tip">${I.info}<span>Responde tus preguntas de seguridad para crear una contraseña nueva. Tus gastos no se borran.</span></div>
    <div class="field"><label for="usuario">Usuario</label><input id="usuario" autocomplete="username" autocapitalize="none" value="${esc(localStorage.getItem('mg_user') || '')}"></div>
    ${auth.questions.map((q, i) => `<div class="field"><label for="r${i}">${esc(q.q)}</label><input id="r${i}" autocomplete="off"></div>`).join('')}
    ${pwField('p1', 'Nueva contraseña', 'new-password')}
    ${pwField('p2', 'Repetir nueva contraseña', 'new-password')}
    <p class="err" id="err"></p>
    <button class="btn" type="submit">Cambiar contraseña</button>
  </form></div>`;
  wireEyes(app());
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault(); const err = $('#err'); err.textContent = '';
    const wait = tooMany(); if (wait) { err.textContent = `Demasiados intentos. Espera ${wait} segundos.`; return; }
    let ok = normUser($('#usuario').value) === auth.user;
    for (let i = 0; i < auth.questions.length; i++) ok = (await verifySecret(normAns($('#r' + i).value), auth.questions[i])) && ok;
    if (!ok) { failed(); err.textContent = 'El usuario o alguna respuesta no coincide.'; return; }
    const p1 = $('#p1').value; if (p1.length < 8) { err.textContent = 'La contraseña debe tener mínimo 8 caracteres.'; return; }
    if (p1 !== $('#p2').value) { err.textContent = 'Las contraseñas no coinciden.'; return; }
    auth.pass = await hashSecret(p1); await kvSet('auth', auth); fails = 0;
    toast('Contraseña actualizada. Ya puedes ingresar.'); go('#/ingresar');
  });
}

// ---------- inicio ----------
function viewHome() {
  const m = S.month, cur = thisMonth();
  const exps = monthExps(m).sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
  const total = sum(exps); const prevM = addMonths(m, -1); const prevTotal = sum(monthExps(prevM));
  const byCat = {}; exps.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; });
  const rows = Object.entries(byCat).map(([id, v]) => ({ c: catById(id), v })).sort((a, b) => b.v - a.v);
  const max = rows.length ? rows[0].v : 1;
  const isCur = m === cur;
  const name = S.profile.name ? esc(S.profile.name.split(' ')[0]) : '';
  app().innerHTML = `<div class="screen">
  <div class="top"><div class="hello"><small>Hola${name ? ', ' + name : ''}</small><h1>Mis Gastos</h1></div>
    <div class="month-sw"><button id="pm" aria-label="Mes anterior">${I.prev}</button><span>${monthShort(m)}</span><button id="nm" aria-label="Mes siguiente" ${isCur ? 'disabled' : ''}>${I.next}</button></div></div>
  <section class="hero" aria-label="Total del mes">
    <div class="lbl"><span>Gastado en ${monthName(m)}</span>${isCur ? `<span class="pill live">Mes en curso · desde el 1 ${MES_CORTO[+m.slice(5) - 1].toLowerCase()}</span>` : '<span class="pill closed">Mes cerrado</span>'}</div>
    <div class="big">${money(total)}</div>
    <div class="row"><div class="mini"><small>${esc(monthLong(prevM))}</small><b>${money(prevTotal)}</b></div>
    <div class="mini"><small>Gastos registrados</small><b>${exps.length}${exps.filter((e) => e.photoId).length ? ' · ' + exps.filter((e) => e.photoId).length + ' con factura' : ''}</b></div></div>
  </section>
  ${installCard()}
  <div class="sec"><h2>¿En qué gastaste más?</h2></div>
  ${rows.length ? `<div class="card bars">${rows.map((r) => `<a class="bar-row" href="#/categoria/${esc(r.c.id)}">
      <div class="bar-top"><b><span class="dot" style="background:${r.c.color}"></span>${esc(r.c.name)}</b><span>${money(r.v)} · ${Math.round((r.v / total) * 100)} %</span></div>
      <div class="track"><div class="fill" style="width:${Math.max(2, (r.v / max) * 100)}%;background:${r.c.color}"></div></div></a>`).join('')}</div>`
    : `<div class="card empty">${isCur ? 'Aún no hay gastos este mes.<br>Toca el botón del centro para escanear tu primera factura.' : 'No registraste gastos en este mes.'}</div>`}
  ${exps.length ? `<div class="sec"><h2>Gastos del mes</h2><small>Toca uno para editarlo</small></div><div class="list">${exps.map(expRow).join('')}</div>` : ''}
  </div>${nav('inicio')}`;
  $('#pm').onclick = () => { S.month = addMonths(S.month, -1); viewHome(); };
  $('#nm').onclick = () => { if (S.month < cur) { S.month = addMonths(S.month, 1); viewHome(); } };
  wireInstall();
}
function expRow(e) {
  const c = catById(e.cat);
  return `<a class="exp" href="#/gasto/${esc(e.id)}"><div class="av" style="background:${tint(c.color)};color:${c.color}">${esc(c.name[0])}</div>
    <div class="grow"><b>${esc(e.desc || c.name)}</b><small>${esc(c.name)} · ${dayLabel(e.date)}</small></div>
    ${e.photoId ? '<span class="tag">Factura</span>' : ''}<span class="amt">${money(e.amount)}</span></a>`;
}
function installCard() {
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return '';
  if (S.installEvt) return `<div class="card install"><span class="av" style="background:var(--brand-soft);color:var(--brand)">${I.phone}</span><div class="grow"><b>Instala Mis Gastos en tu celular</b><small>Queda como una app más en tu pantalla</small></div><button class="btn" style="width:auto;height:40px;padding:0 14px;font-size:14px" id="inst">Instalar</button></div>`;
  return '';
}
function wireInstall() { const b = $('#inst'); if (b) b.onclick = async () => { S.installEvt.prompt(); await S.installEvt.userChoice; S.installEvt = null; render(); }; }
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installEvt = e; if (S.unlocked && (location.hash || '#/inicio').startsWith('#/inicio')) render(); });

// ---------- escanear ----------
function viewScan() {
  app().innerHTML = `<div class="screen no-nav">${topBar('Agregar gasto', '#/inicio')}
  <div class="scan-opts">
    <button class="scan-opt main" id="cam"><span class="ic">${I.camera}</span><span><b>Tomar foto de la factura</b><small>La app lee el valor, la fecha y el comercio</small></span></button>
    <button class="scan-opt" id="gal"><span class="ic">${I.gallery}</span><span><b>Elegir foto de la galería</b><small>Una factura que ya fotografiaste</small></span></button>
    <a class="scan-opt" href="#/gasto/nuevo?manual=1" style="text-decoration:none;color:inherit"><span class="ic">${I.plus}</span><span><b>Ingresar a mano</b><small>Sin factura: escribe el valor y la categoría</small></span></a>
  </div>
  <div class="tip" style="margin-top:18px">${I.info}<span>Para leer mejor: pon la factura sobre una superficie plana, con buena luz y que se vea completa. Siempre podrás revisar y corregir los datos antes de guardar.</span></div>
  <input type="file" accept="image/*" capture="environment" id="fcam" hidden>
  <input type="file" accept="image/*" id="fgal" hidden>
  </div>`;
  $('#cam').onclick = () => $('#fcam').click();
  $('#gal').onclick = () => $('#fgal').click();
  const onFile = (ev) => { const f = ev.target.files && ev.target.files[0]; if (f) processReceipt(f); };
  $('#fcam').onchange = onFile; $('#fgal').onchange = onFile;
}

async function loadBitmap(file) {
  if (window.createImageBitmap) { try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (_) { /* sigue */ } }
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => res(img); img.onerror = rej; img.src = URL.createObjectURL(file); });
}
function drawScaled(src, maxSide, gray) {
  const w = src.width, h = src.height; const k = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height);
  if (gray) {
    const d = g.getImageData(0, 0, c.width, c.height); const p = d.data;
    for (let i = 0; i < p.length; i += 4) { let v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; v = Math.max(0, Math.min(255, (v - 128) * 1.35 + 140)); p[i] = p[i + 1] = p[i + 2] = v; }
    g.putImageData(d, 0, 0);
  }
  return c;
}
const toBlob = (c, q) => new Promise((res) => c.toBlob(res, 'image/jpeg', q));

let tessP = null;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.head.appendChild(s); }); }
async function getWorker(onProgress) {
  if (!tessP) tessP = (async () => {
    if (!window.Tesseract) await loadScript('vendor/tesseract/tesseract.min.js');
    const base = new URL('vendor/', location.href).href;
    return Tesseract.createWorker('spa', 1, {
      workerPath: base + 'tesseract/worker.min.js', corePath: base + 'tesseract-core', langPath: base + 'lang', gzip: true,
      logger: (m) => S.ocrLogger && S.ocrLogger(m),
    });
  })().catch((e) => { tessP = null; throw e; });
  S.ocrLogger = onProgress;
  return tessP;
}

async function processReceipt(file) {
  app().innerHTML = `<div class="screen no-nav"><div class="progress"><img id="prev" alt="Foto de la factura"><h2 style="margin:0;font-size:18px" id="ptitle">Leyendo la factura…</h2>
    <div class="pbar" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100"><div id="pb" style="width:5%"></div></div><p style="margin:0;color:var(--muted);font-size:13px" id="pmsg">Preparando la imagen</p></div></div>`;
  let photo = null, text = '';
  try {
    const bmp = await loadBitmap(file);
    const keep = drawScaled(bmp, 1400, false); photo = await toBlob(keep, 0.72);
    $('#prev').src = URL.createObjectURL(photo);
    const ocrCanvas = drawScaled(bmp, 2000, true);
    const pb = $('#pb'), msg = $('#pmsg');
    const worker = await getWorker((m) => {
      if (!pb.isConnected) return;
      if (m.status === 'recognizing text') { pb.style.width = Math.round(30 + m.progress * 70) + '%'; msg.textContent = 'Reconociendo el texto…'; }
      else { pb.style.width = '20%'; msg.textContent = 'Preparando el lector (la primera vez tarda un poco más)'; }
    });
    const r = await worker.recognize(ocrCanvas);
    text = r.data.text || '';
  } catch (e) {
    console.error(e);
    toast('No pude leer la factura. Completa los datos a mano.');
  }
  const parsed = parseReceipt(text);
  S.draft = { ...parsed, photo, ocr: text };
  go('#/gasto/nuevo?scan=1');
}

// Interpreta el texto de una factura
function toNumber(s) {
  s = s.replace(/[\s$]/g, '');
  if (/[.,]\d{1,2}$/.test(s)) s = s.replace(/[.,]\d{1,2}$/, '');
  return Number(s.replace(/[.,]/g, '')) || 0;
}
function amountsIn(line) {
  const out = []; const re = /\$?\s?(\d{1,3}(?:\s?[.,]\s?\d{3})+(?:[.,]\d{1,2})?|\d{3,9}(?:[.,]\d{1,2})?)(?![\d-])/g; let m;
  while ((m = re.exec(line))) { const n = toNumber(m[1]); if (n >= 100 && n < 100000000) out.push(n); }
  return out;
}
function parseReceipt(text) {
  const lines = String(text || '').split(/\n/).map((l) => l.trim()).filter(Boolean);
  const flat = normAns(text);
  let amount = 0;
  const totalRe = /(total\s*a\s*pagar|valor\s*a\s*pagar|neto\s*a\s*pagar|valor\s*total|vr\.?\s*total|total)/i;
  const badRe = /(sub\s*-?\s*total|total\s*(iva|items?|art|unid|descuento|impuesto|base|bruto)|cambio|efectivo|recibido)/i;
  const cands = [];
  lines.forEach((l, i) => {
    const n = normAns(l);
    if (totalRe.test(n) && !badRe.test(n)) { let a = amountsIn(l); if (!a.length && lines[i + 1]) a = amountsIn(lines[i + 1]); if (a.length) cands.push(Math.max(...a)); }
  });
  if (cands.length) amount = Math.max(...cands);
  else {
    const all = lines.filter((l) => !/nit|tel|cel|cc\b|c\.c|resoluc|autoriz/i.test(l)).flatMap(amountsIn);
    if (all.length) amount = Math.max(...all);
  }
  let date = '';
  for (const l of lines) {
    let m = l.match(/(\d{1,2})\s?[\/\-.]\s?(\d{1,2})\s?[\/\-.]\s?(\d{4}|\d{2})(?!\d)/);
    if (m) { let [, d, mo, y] = m.map(Number); if (y < 100) y += 2000; if (mo > 12 && d <= 12) [d, mo] = [mo, d]; if (valid(y, mo, d)) { date = `${y}-${pad2(mo)}-${pad2(d)}`; break; } }
    m = l.match(/(20\d{2})\s?[\/\-.]\s?(\d{1,2})\s?[\/\-.]\s?(\d{1,2})(?!\d)/);
    if (m) { const [, y, mo, d] = m.map(Number); if (valid(y, mo, d)) { date = `${y}-${pad2(mo)}-${pad2(d)}`; break; } }
  }
  function valid(y, mo, d) { const t = new Date(y, mo - 1, d); return y >= 2015 && t.getMonth() === mo - 1 && t <= new Date(Date.now() + 86400000); }
  let invoice = '';
  const im = String(text || '').match(/(?:factura|fact\.?|fe|pos|no\.?|n[°º.o]|numero|número)\s*(?:electr[oó]nica|de venta|venta)?\s*(?:no\.?|n[°º.o]|#|:)?\s*([A-Z]{0,6}\s?-?\s?\d{3,12})/i);
  if (im) invoice = im[1].replace(/\s+/g, '').toUpperCase();
  let desc = '';
  for (const l of lines.slice(0, 6)) {
    const letters = (l.match(/[A-Za-zÁÉÍÓÚÑáéíóúñ]/g) || []).length;
    if (letters >= 4 && letters / l.length > 0.5 && !/nit|factura|fecha|tel|direcc|r[eé]gimen|resoluc|cliente|www|@/i.test(l)) { desc = l.replace(/\s+/g, ' ').slice(0, 40); break; }
  }
  if (desc) desc = desc.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  return { amount, date: date || todayISO(), invoice, desc, cat: suggestCat(flat, lines.slice(0, 3).join(' ')) };
}
function suggestCat(flat, head) {
  if (!flat) return '';
  head = normAns(head || '');
  const hit = (txt, w) => new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(txt);
  const score = {};
  for (const c of S.cats) {
    const words = (KEYWORDS[c.id] || []).concat(c.name.length > 3 ? [normAns(c.name)] : []);
    let sc = 0;
    for (const w of words) { if (hit(head, w)) sc += 5; if (hit(flat, w)) sc += 1; }
    if (sc) score[c.id] = sc;
  }
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : '';
}

// ---------- agregar / editar gasto ----------
async function viewExpense(id) {
  const params = new URLSearchParams((location.hash.split('?')[1]) || '');
  const isNew = id === 'nuevo';
  let e, photoBlob = null;
  if (isNew) {
    const d = params.get('scan') && S.draft ? S.draft : null;
    if (params.get('scan') && !S.draft) return go('#/escanear');
    e = { id: uid(), amount: d ? d.amount : 0, desc: d ? d.desc : '', date: d ? d.date : (S.month === thisMonth() ? todayISO() : S.month + '-01'), invoice: d ? d.invoice : '', cat: d ? d.cat : '', photoId: null, created: Date.now() };
    photoBlob = d ? d.photo : null;
  } else {
    e = S.exps.find((x) => x.id === id); if (!e) return go('#/inicio');
    e = { ...e }; if (e.photoId) photoBlob = await photoGet(e.photoId);
  }
  const originalCat = e.cat;
  const fromScan = isNew && !!params.get('scan');
  const back = isNew ? '#/escanear' : '#/inicio';
  const photoURL = photoBlob ? URL.createObjectURL(photoBlob) : '';
  app().innerHTML = `<div class="screen no-nav">
  ${topBar(isNew ? (fromScan ? 'Confirmar gasto' : 'Nuevo gasto') : 'Editar gasto', back, isNew ? '' : `<button class="icon-btn danger" id="del" aria-label="Eliminar gasto">${I.trash}</button>`)}
  ${fromScan ? `<div class="card receipt">${photoURL ? `<img src="${photoURL}" alt="Factura">` : ''}<div class="grow"><b>${S.draft.ocr ? 'Datos leídos de la factura' : 'No se pudo leer el texto'}</b><small>Revisa y corrige si algo no está bien</small></div></div>` : ''}
  <form class="form" id="f" style="margin-top:14px" novalidate>
    <div class="card pad form">
      <div class="field"><label for="valor">Valor</label><input id="valor" class="money" inputmode="numeric" autocomplete="off" placeholder="$ 0" value="${e.amount ? money(e.amount) : ''}"></div>
      <div class="field"><label for="desc">Descripción o comercio</label><input id="desc" value="${esc(e.desc)}" placeholder="Ej.: Factura de energía" maxlength="60"></div>
      <div class="grid2">
        <div class="field"><label for="fecha">Fecha</label><input id="fecha" type="date" value="${esc(e.date)}" max="${todayISO()}"></div>
        <div class="field"><label for="nfact">N.º factura</label><input id="nfact" value="${esc(e.invoice || '')}" placeholder="Opcional" maxlength="30"></div>
      </div>
      ${photoURL && !fromScan ? `<button type="button" class="btn outline" id="vf" style="height:46px;font-size:14px">${I.receiptS} Ver foto de la factura</button>` : ''}
      ${!photoURL && !isNew ? `<button type="button" class="btn outline" id="addph" style="height:46px;font-size:14px">${I.camera} Agregar foto de factura</button><input type="file" accept="image/*" id="fph" hidden>` : ''}
    </div>
    <div class="field" style="margin-top:4px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="l" id="catl">${isNew ? 'Tipo de gasto' : 'Cambiar categoría'}</span>
      <span class="hint">${isNew ? (e.cat ? 'Sugerido: ' + esc(catById(e.cat).name) : 'Elige una') : 'Antes: ' + esc(catById(originalCat).name)}</span></div>
      <div class="chips" role="group" aria-labelledby="catl">${S.cats.map((c) => `<button type="button" class="chip" data-cat="${esc(c.id)}" aria-pressed="${c.id === e.cat}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join('')}
      <button type="button" class="chip" id="newcat" style="color:var(--brand)">+ Nueva</button></div></div>
    <p class="err" id="err"></p>
    <div class="actions" style="margin-top:4px">
      <button class="btn" type="submit">${isNew ? 'Guardar gasto' : 'Guardar cambios'}</button>
      ${fromScan ? '<a class="btn ghost" href="#/escanear">Escanear otra vez</a>' : ''}
      ${!isNew ? '<button type="button" class="btn danger" id="del2">Eliminar este gasto</button>' : ''}
    </div>
  </form></div>`;
  const val = $('#valor');
  val.addEventListener('input', () => { const n = digits(val.value); val.value = n ? money(Number(n)) : ''; });
  const wireChips = () => $$('.chip[data-cat]').forEach((b) => b.addEventListener('click', () => { e.cat = b.dataset.cat; $$('.chip[data-cat]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.cat === e.cat)); }));
  wireChips();
  $('#newcat').onclick = () => catSheet(null, (nc) => {
    e.cat = nc.id; $$('.chip[data-cat]').forEach((x) => x.remove());
    $('#newcat').insertAdjacentHTML('beforebegin', S.cats.map((c) => `<button type="button" class="chip" data-cat="${esc(c.id)}" aria-pressed="${c.id === e.cat}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join(''));
    wireChips();
  });
  if ($('#vf')) $('#vf').onclick = () => showPhoto(photoURL);
  if ($('#addph')) { $('#addph').onclick = () => $('#fph').click(); $('#fph').onchange = async (ev) => { const f = ev.target.files[0]; if (!f) return; const c = drawScaled(await loadBitmap(f), 1400, false); photoBlob = await toBlob(c, 0.72); e.photoId = e.photoId || uid(); toast('Foto agregada. Guarda para conservarla.'); }; }
  const del = async () => {
    if (!confirm('¿Eliminar este gasto? No se puede deshacer.')) return;
    await expDel(e.id); if (e.photoId) await photoDel(e.photoId).catch(() => {});
    S.exps = S.exps.filter((x) => x.id !== e.id); toast('Gasto eliminado'); go('#/inicio');
  };
  if ($('#del')) { $('#del').onclick = del; $('#del2').onclick = del; }
  $('#f').addEventListener('submit', async (ev) => {
    ev.preventDefault(); const err = $('#err');
    e.amount = Number(digits(val.value)); e.desc = $('#desc').value.trim(); e.date = $('#fecha').value; e.invoice = $('#nfact').value.trim();
    if (!e.amount) { err.textContent = 'Escribe el valor del gasto.'; val.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) { err.textContent = 'Elige la fecha.'; return; }
    if (!e.cat) { err.textContent = 'Elige el tipo de gasto.'; return; }
    if (photoBlob && (isNew || !e.photoId || !(await photoGet(e.photoId)))) { e.photoId = e.photoId || uid(); await photoPut(e.photoId, photoBlob); }
    await expPut(e);
    const i = S.exps.findIndex((x) => x.id === e.id); if (i >= 0) S.exps[i] = e; else S.exps.push(e);
    if (isNew) S.draft = null;
    S.month = e.date.slice(0, 7);
    toast(isNew ? 'Gasto guardado' : (originalCat !== e.cat ? `Movido a ${catById(e.cat).name}` : 'Cambios guardados'));
    go('#/inicio');
  });
}
function showPhoto(url) {
  const v = document.createElement('div'); v.className = 'viewer'; v.innerHTML = `<img src="${url}" alt="Foto de la factura"><button class="icon-btn" aria-label="Cerrar">${I.close}</button>`;
  document.body.appendChild(v); const b = $('button', v); b.focus(); const close = () => v.remove(); b.onclick = close; v.onclick = (ev) => { if (ev.target === v) close(); };
}

// ---------- detalle de categoría ----------
function viewCategory(id) {
  const c = S.cats.find((x) => x.id === id); if (!c) return go('#/inicio');
  const m = S.month; const exps = monthExps(m).filter((e) => e.cat === id).sort((a, b) => b.date.localeCompare(a.date));
  const total = sum(exps); const mt = sum(monthExps(m));
  const months = []; for (let k = 5; k >= 0; k--) { const ym = addMonths(m, -k); months.push({ ym, v: sum(monthExps(ym).filter((e) => e.cat === id)) }); }
  const max = Math.max(1, ...months.map((x) => x.v));
  app().innerHTML = `<div class="screen">
  <div class="top"><a class="icon-btn" href="#/inicio" aria-label="Volver">${I.back}</a><span class="av" style="width:32px;height:32px;background:${tint(c.color)};color:${c.color}">${esc(c.name[0])}</span><h1>${esc(c.name)}</h1></div>
  <div class="card pad"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:8px"><div style="display:flex;flex-direction:column;gap:2px"><small style="font-size:12px;color:var(--muted)">${monthLong(m)}</small><b style="font-size:26px">${money(total)}</b></div>
    ${mt ? `<span class="pill" style="background:${tint(c.color)};color:var(--ink)">${Math.round((total / mt) * 100)} % del mes</span>` : ''}</div>
    <div style="font-size:12px;font-weight:600;color:var(--ink2);margin-top:14px">Últimos 6 meses</div>
    <div class="chart">${months.map((x) => `<a class="col ${x.ym === m ? 'on' : ''}" href="#/categoria/${esc(id)}?m=${x.ym}" aria-label="${monthLong(x.ym)}: ${money(x.v)}"><div class="b" style="height:${(x.v / max) * 100}%;background:${c.color};opacity:${x.ym === m ? 1 : 0.3}"></div><small>${MES_CORTO[+x.ym.slice(5) - 1]}</small></a>`).join('')}</div></div>
  <div class="sec"><h2>Gastos de ${esc(c.name)}</h2><small>${exps.length ? 'Toca uno para editarlo' : ''}</small></div>
  ${exps.length ? `<div class="list">${exps.map(expRow).join('')}</div>` : '<div class="card empty">No hay gastos de esta categoría en este mes.</div>'}
  </div>${nav('')}`;
}

// ---------- historial de meses ----------
function viewMonths() {
  const cur = thisMonth();
  let first = S.exps.reduce((a, e) => (e.date.slice(0, 7) < a ? e.date.slice(0, 7) : a), cur);
  const list = []; for (let ym = cur; ym >= first; ym = addMonths(ym, -1)) { const ex = monthExps(ym); const byCat = {}; ex.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; }); const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]; list.push({ ym, total: sum(ex), n: ex.length, top: top ? catById(top[0]).name : '' }); if (list.length > 120) break; }
  const chart = []; for (let k = 5; k >= 0; k--) { const ym = addMonths(cur, -k); chart.push({ ym, total: sum(monthExps(ym)) }); }
  const max = Math.max(1, ...chart.map((x) => x.total));
  const closed = list.filter((x) => x.ym !== cur && x.n); const avg = closed.length ? sum(closed.map((x) => ({ amount: x.total }))) / closed.length : 0;
  app().innerHTML = `<div class="screen">${topBar('Historial de meses', '#/inicio')}
  <div class="card pad"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:14px">Gasto por mes</b>${avg ? `<small style="font-size:12px;color:var(--muted)">Promedio ${money(avg)}</small>` : ''}</div>
    <div class="chart" style="height:120px">${chart.map((x) => `<a class="col ${x.ym === cur ? 'on' : ''}" href="#/inicio?m=${x.ym}" aria-label="${monthLong(x.ym)}: ${money(x.total)}"><div class="b" style="height:${(x.total / max) * 100}%;background:${x.ym === cur ? 'var(--brand)' : '#99D5CD'}"></div><small>${MES_CORTO[+x.ym.slice(5) - 1]}</small></a>`).join('')}</div></div>
  <div class="tip" style="margin-top:12px">${I.info}<span>Cada mes empieza en $ 0 el día 1. Los meses anteriores quedan cerrados y guardados aquí.</span></div>
  <div class="card menu" style="margin-top:12px">${list.map((x) => `<a href="#/inicio?m=${x.ym}"><span class="grow"><b style="font-size:15px">${monthLong(x.ym)}</b><small>${x.n} ${x.n === 1 ? 'gasto' : 'gastos'}${x.top ? ' · mayor: ' + esc(x.top) : ''}</small></span>
    <span class="pill" style="background:${x.ym === cur ? '#CCFBF1' : 'var(--line2)'};color:${x.ym === cur ? 'var(--brand)' : 'var(--ink2)'}">${x.ym === cur ? 'En curso' : 'Cerrado'}</span><b style="min-width:92px;text-align:right;font-size:14px">${money(x.total)}</b></a>`).join('')}</div>
  </div>${nav('meses')}`;
}

// ---------- categorías ----------
function viewCats() {
  app().innerHTML = `<div class="screen">${topBar('Mis categorías', '#/ajustes')}
  <div class="card catgrid">${S.cats.map((c) => `<button data-id="${esc(c.id)}"><span class="dot" style="width:12px;height:12px;border-radius:4px;background:${c.color}"></span>${esc(c.name)}</button>`).join('')}</div>
  <p style="font-size:12px;color:var(--muted);margin:10px 2px 0">Toca una categoría para cambiarle el nombre o el color.</p>
  <div class="actions"><button class="btn" id="nueva">${I.plus} Nueva categoría</button></div>
  </div>${nav('categorias')}`;
  $$('.catgrid button').forEach((b) => b.onclick = () => catSheet(S.cats.find((c) => c.id === b.dataset.id)));
  $('#nueva').onclick = () => catSheet(null);
}
function catSheet(cat, onDone) {
  const isNew = !cat; let color = cat ? cat.color : COLORS.find((c) => !S.cats.some((x) => x.color === c)) || COLORS[0];
  const used = cat ? S.exps.filter((e) => e.cat === cat.id).length : 0;
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<form class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh" novalidate><span class="grab"></span><h2 id="sh">${isNew ? 'Nueva categoría' : 'Editar categoría'}</h2>
    <div class="field"><label for="cn">Nombre</label><input id="cn" value="${cat ? esc(cat.name) : ''}" maxlength="24" placeholder="Ej.: Mascotas"></div>
    <div class="field"><span class="l">Color</span><div class="swatches">${COLORS.map((c, i) => `<button type="button" class="sw" data-c="${c}" aria-label="Color ${i + 1}" aria-pressed="${c === color}" style="background:${c}"></button>`).join('')}</div></div>
    <p class="err" id="cerr"></p>
    <button class="btn" type="submit">${isNew ? 'Agregar categoría' : 'Guardar'}</button>
    ${!isNew && cat.id !== 'otros' ? `<button type="button" class="btn danger" id="cdel">Eliminar categoría${used ? ` (sus ${used} gastos pasan a Otros)` : ''}</button>` : ''}
    <button type="button" class="btn ghost" id="ccancel">Cancelar</button></form>`;
  document.body.appendChild(bg); $('#cn', bg).focus();
  const close = () => bg.remove();
  bg.onclick = (ev) => { if (ev.target === bg) close(); };
  $('#ccancel', bg).onclick = close;
  $$('.sw', bg).forEach((b) => b.onclick = () => { color = b.dataset.c; $$('.sw', bg).forEach((x) => x.setAttribute('aria-pressed', x.dataset.c === color)); });
  $('form', bg).onsubmit = async (ev) => {
    ev.preventDefault(); const name = $('#cn', bg).value.trim().replace(/\s+/g, ' ');
    if (!name) { $('#cerr', bg).textContent = 'Escribe un nombre.'; return; }
    if (S.cats.some((c) => normAns(c.name) === normAns(name) && c !== cat)) { $('#cerr', bg).textContent = 'Ya tienes una categoría con ese nombre.'; return; }
    let target = cat;
    if (isNew) { target = { id: 'c' + uid(), name, color }; S.cats.splice(S.cats.length - (S.cats[S.cats.length - 1].id === 'otros' ? 1 : 0), 0, target); }
    else { cat.name = name; cat.color = color; }
    await saveCats(); close(); toast(isNew ? 'Categoría agregada' : 'Categoría actualizada'); if (onDone) onDone(target); else render();
  };
  if ($('#cdel', bg)) $('#cdel', bg).onclick = async () => {
    if (!confirm(`¿Eliminar la categoría ${cat.name}?${used ? ` Sus ${used} gastos pasarán a Otros.` : ''}`)) return;
    for (const e of S.exps.filter((x) => x.cat === cat.id)) { e.cat = 'otros'; await expPut(e); }
    S.cats = S.cats.filter((c) => c !== cat); await saveCats(); close(); toast('Categoría eliminada'); render();
  };
}

// ---------- ajustes ----------
function viewSettings(auth) {
  const p = S.profile; const ini = (p.name || auth.user).split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  app().innerHTML = `<div class="screen"><div class="top"><h1>Configuración</h1></div>
  <div class="profile"><div class="av">${esc(ini)}</div><div class="grow"><b style="font-size:16px">${esc(p.name || 'Tus datos')}</b><small>Usuario: ${esc(auth.user)}</small></div></div>
  <div class="h3">Datos personales</div>
  <form class="card pad form" id="pf" novalidate>
    <div class="field"><label for="nombre">Nombre</label><input id="nombre" autocomplete="name" value="${esc(p.name || '')}" placeholder="Tu nombre completo"></div>
    <div class="field"><label for="correo">Correo electrónico</label><input id="correo" type="email" autocomplete="email" value="${esc(p.email || '')}" placeholder="tucorreo@ejemplo.com"></div>
    <button class="btn" style="height:48px;font-size:15px" type="submit">Guardar datos</button>
  </form>
  <div class="h3">Seguridad y app</div>
  <div class="card menu">
    <a href="#/clave"><span class="ic">${I.lock}</span><span class="grow"><b>Usuario y contraseña</b><small>Cambia tu usuario o tu clave</small></span>${I.next}</a>
    <a href="#/preguntas"><span class="ic">${I.q}</span><span class="grow"><b>Preguntas de seguridad</b><small>Para recuperar la contraseña</small></span>${I.next}</a>
    <a href="#/categorias"><span class="ic">${I.tags}</span><span class="grow"><b>Mis categorías</b><small>Agrega, edita o elimina tipos de gasto</small></span>${I.next}</a>
    <button id="exp"><span class="ic">${I.down}</span><span class="grow"><b>Guardar copia de seguridad</b><small>Descarga tus gastos en un archivo</small></span></button>
    <button id="imp"><span class="ic">${I.up}</span><span class="grow"><b>Restaurar copia</b><small>Carga un archivo de copia de seguridad</small></span></button>
  </div>
  <input type="file" id="fimp" accept="application/json,.json" hidden>
  <div class="actions"><button class="btn danger" id="out">Cerrar sesión</button></div>
  </div>${nav('ajustes')}`;
  $('#pf').onsubmit = async (ev) => { ev.preventDefault(); S.profile = { name: $('#nombre').value.trim(), email: $('#correo').value.trim() }; await kvSet('profile', S.profile); toast('Datos guardados'); render(); };
  $('#out').onclick = lock;
  $('#exp').onclick = exportBackup;
  $('#imp').onclick = () => $('#fimp').click();
  $('#fimp').onchange = (ev) => { const f = ev.target.files[0]; if (f) importBackup(f); };
}
async function blobToDataURL(b) { return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); }); }
async function exportBackup() {
  toast('Preparando la copia…');
  const photos = {};
  for (const e of S.exps) if (e.photoId) { const b = await photoGet(e.photoId); if (b) photos[e.photoId] = await blobToDataURL(b); }
  const data = { app: 'mis-gastos', version: 1, exported: new Date().toISOString(), profile: S.profile, categories: S.cats, expenses: S.exps, photos };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const name = `mis-gastos-copia-${todayISO()}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Copia de Mis Gastos' }); return; } catch (_) { /* descarga */ } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
async function importBackup(f) {
  try {
    const data = JSON.parse(await f.text());
    if (data.app !== 'mis-gastos' || !Array.isArray(data.expenses)) throw new Error();
    if (!confirm(`Esta copia tiene ${data.expenses.length} gastos. Se agregarán a los que ya tienes (los repetidos se actualizan). ¿Continuar?`)) return;
    for (const c of data.categories || []) if (!S.cats.some((x) => x.id === c.id)) S.cats.splice(S.cats.length - 1, 0, c);
    await saveCats();
    for (const e of data.expenses) { if (!e.id || !e.date || !e.amount) continue; await expPut(e); if (e.photoId && data.photos && data.photos[e.photoId]) await photoPut(e.photoId, await (await fetch(data.photos[e.photoId])).blob()); }
    if (data.profile && !S.profile.name) { S.profile = data.profile; await kvSet('profile', S.profile); }
    await loadData(); toast('Copia restaurada'); go('#/inicio');
  } catch (_) { toast('Ese archivo no es una copia válida de Mis Gastos.'); }
}

function viewPassword(auth) {
  app().innerHTML = `<div class="screen no-nav">${topBar('Usuario y contraseña', '#/ajustes')}
  <form class="card pad form" id="f" novalidate>
    <div class="field"><label for="usuario">Usuario</label><input id="usuario" autocomplete="username" autocapitalize="none" value="${esc(auth.user)}"></div>
    <div style="height:1px;background:var(--line2)"></div>
    ${pwField('pa', 'Contraseña actual', 'current-password')}
    ${pwField('p1', 'Nueva contraseña (opcional si solo cambias el usuario)', 'new-password')}
    <div class="strength" aria-hidden="true"><span></span><span></span><span></span><span></span></div><small class="hint" id="st" style="font-size:12px;color:var(--muted)">Mínimo 8 caracteres.</small>
    ${pwField('p2', 'Repetir nueva contraseña', 'new-password')}
    <p class="err" id="err"></p>
    <button class="btn" type="submit">Guardar cambios</button>
  </form></div>`;
  wireEyes(app());
  $('#p1').addEventListener('input', () => { const s = pwStrength($('#p1').value); $$('.strength span').forEach((x, i) => x.style.background = i < s ? 'var(--brand)' : ''); $('#st').textContent = !$('#p1').value ? 'Mínimo 8 caracteres.' : ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Segura'][s]; });
  $('#f').onsubmit = async (ev) => {
    ev.preventDefault(); const err = $('#err'); err.textContent = '';
    const wait = tooMany(); if (wait) { err.textContent = `Demasiados intentos. Espera ${wait} segundos.`; return; }
    if (!(await verifySecret($('#pa').value, auth.pass))) { failed(); err.textContent = 'La contraseña actual no es correcta.'; return; }
    const user = normUser($('#usuario').value); const p1 = $('#p1').value;
    if (user.length < 3) { err.textContent = 'El usuario debe tener al menos 3 caracteres.'; return; }
    if (p1) { if (p1.length < 8) { err.textContent = 'La contraseña debe tener mínimo 8 caracteres.'; return; } if (p1 !== $('#p2').value) { err.textContent = 'Las contraseñas no coinciden.'; return; } auth.pass = await hashSecret(p1); }
    auth.user = user; await kvSet('auth', auth); sessionStorage.setItem('mg_ok', user); if (localStorage.getItem('mg_user')) localStorage.setItem('mg_user', user);
    toast('Cambios guardados'); go('#/ajustes');
  };
}
function viewQuestions(auth) {
  app().innerHTML = `<div class="screen no-nav">${topBar('Preguntas de seguridad', '#/ajustes')}
  <form class="card pad form" id="f" novalidate>
    <div class="tip">${I.info}<span>Se usan para recuperar la contraseña si la olvidas. No importan mayúsculas ni tildes.</span></div>
    ${questionFields(1, auth.questions[0] && auth.questions[0].q)}${questionFields(2, auth.questions[1] && auth.questions[1].q)}
    ${pwField('pa', 'Tu contraseña actual (para confirmar)', 'current-password')}
    <p class="err" id="err"></p>
    <button class="btn" type="submit">Guardar preguntas</button>
  </form></div>`;
  wireEyes(app()); wireQuestions(app());
  $('#f').onsubmit = async (ev) => {
    ev.preventDefault(); const err = $('#err'); err.textContent = '';
    if (!(await verifySecret($('#pa').value, auth.pass))) { failed(); err.textContent = 'La contraseña actual no es correcta.'; return; }
    try { auth.questions = await readQuestions(app()); await kvSet('auth', auth); toast('Preguntas actualizadas'); go('#/ajustes'); } catch (e) { err.textContent = e.message; }
  };
}

// ---------- arranque ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();
