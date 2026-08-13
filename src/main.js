import { AmbientScene } from './visual.js';

const $ = (id) => document.getElementById(id);

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
const SESSION_SECONDS = DEBUG ? Math.max(10, Number(params.get('debug')) || 30) : 300;

const I18N = {
  zh: {
    idleLine: '在这里待五分钟。',
    remaining: (m) => `约 ${m} 分钟`,
    endSession: '退出',
    endLine: '好了。',
    beginLabel: '开始'
  },
  en: {
    idleLine: 'Stay here for five minutes.',
    remaining: (m) => `about ${m} min`,
    endSession: 'End session',
    endLine: 'That\u2019s enough.',
    beginLabel: 'Begin'
  }
};

const lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
const el = {
  idle: $('idle'),
  ending: $('ending'),
  idleLine: $('idle-line'),
  endLine: $('end-line'),
  controls: $('controls'),
  remaining: $('remaining'),
  more: $('more'),
  menu: $('more-menu'),
  btnEnd: $('btn-end')
};

const scene = new AmbientScene($('stage'));
scene.start();

let state = 'idle'; // idle | running | ending | still
let t0 = 0;
let tickId = 0;
let menuOpen = false;
let controlsTimer = 0;

function applyLang() {
  const t = I18N[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  el.idle.setAttribute('aria-label', t.beginLabel);
  el.idleLine.textContent = t.idleLine;
  el.endLine.textContent = t.endLine;
  el.btnEnd.textContent = t.endSession;
}

function setLayer(name) {
  el.idle.classList.toggle('visible', name === 'idle');
  el.ending.classList.toggle('visible', name === 'ending');
  if (name !== 'ending') el.ending.classList.remove('show-text');
}

function hideMenu() {
  el.menu.classList.remove('open');
  menuOpen = false;
}

function showControls() {
  el.controls.classList.add('visible');
  clearTimeout(controlsTimer);
  controlsTimer = setTimeout(() => {
    if (!menuOpen) el.controls.classList.remove('visible');
  }, 6000);
}

function hideControls() {
  el.controls.classList.remove('visible');
  hideMenu();
  clearTimeout(controlsTimer);
}

function tryFullscreen() {
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!request) return;
  try {
    const result = request.call(root);
    if (result?.catch) result.catch(() => {});
  } catch {
    // Fullscreen is an enhancement, never a requirement.
  }
}

function exitFullscreen() {
  if (!document.fullscreenElement) return;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (!exit) return;
  try {
    const result = exit.call(document);
    if (result?.catch) result.catch(() => {});
  } catch {
    // Ignore browser-specific fullscreen failures.
  }
}

function setState(next) {
  state = next;
  hideMenu();
  if (next === 'idle') setLayer('idle');
  else if (next === 'ending' || next === 'still') setLayer('ending');
  else setLayer(null);
  if (next === 'still') el.remaining.textContent = '';
}

function beginSession() {
  if (state !== 'idle') return;
  clearInterval(tickId);
  scene.setMode('session', { duration: SESSION_SECONDS });
  t0 = performance.now();
  setState('running');
  tryFullscreen();
  tickId = setInterval(tick, 500);
}

function tick() {
  if (state !== 'running') return;
  const remaining = SESSION_SECONDS - (performance.now() - t0) / 1000;
  if (remaining <= 0) {
    endOfSession();
    return;
  }
  if (el.controls.classList.contains('visible')) {
    el.remaining.textContent = I18N[lang].remaining(Math.max(1, Math.ceil(remaining / 60)));
  }
}

function endOfSession() {
  if (state !== 'running') return;
  clearInterval(tickId);
  hideControls();
  scene.setMode('still');
  setState('ending');
  requestAnimationFrame(() => {
    el.ending.classList.add('show-text');
    state = 'still';
  });
}

function exitSession() {
  if (state !== 'running') return;
  clearInterval(tickId);
  hideControls();
  exitFullscreen();
  scene.setMode('idle');
  setState('idle');
  el.idle.focus({ preventScroll: true });
}

function returnToIdle() {
  if (state !== 'still') return;
  exitFullscreen();
  scene.setMode('idle');
  setState('idle');
  el.idle.focus({ preventScroll: true });
}

function wire() {
  el.idle.addEventListener('pointerup', beginSession);

  el.ending.addEventListener('pointerup', returnToIdle);

  el.more.addEventListener('click', (event) => {
    event.stopPropagation();
    menuOpen = !menuOpen;
    el.menu.classList.toggle('open', menuOpen);
    clearTimeout(controlsTimer);
    if (!menuOpen) showControls();
  });

  el.btnEnd.addEventListener('click', (event) => {
    event.stopPropagation();
    exitSession();
  });

  window.addEventListener('pointermove', (event) => {
    if (state === 'running' && event.clientX > window.innerWidth - 160 && event.clientY > window.innerHeight - 80) {
      showControls();
    }
  });

  window.addEventListener('pointerdown', (event) => {
    if (state === 'running' && event.clientX > window.innerWidth - 160 && event.clientY > window.innerHeight - 80) {
      showControls();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (state === 'idle' && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      beginSession();
    } else if (state === 'still' && (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      returnToIdle();
    }
  });

  window.addEventListener('resize', () => scene.resize());
}

applyLang();
wire();
window.__AR__ = { sessionSeconds: SESSION_SECONDS, debug: DEBUG };
