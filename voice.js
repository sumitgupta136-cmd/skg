// ===== SHARED UNIFIED STATE, SOUND & BILINGUAL VOICE ENGINE =====
const state = {
  subject: 'science', // 'science' | 'social'
  xp: 0,
  badges: new Set(),
  sound: true,
  voiceOn: true,
  lang: 'en',
  currentWorld: { science: 0, social: 0 }
};

let worldScripts = { science: [], social: [] };
let cachedVoices = [];
let manualVoiceURI = null;

function isIndianEnglish(v) {
  const lang = (v.lang || '').toLowerCase().replace('_', '-');
  const name = (v.name || '').toLowerCase();
  return lang === 'en-in' || name.includes('india') || name.includes('neerja') || name.includes('prabhat') || name.includes('heera') || name.includes('ravi');
}

function pickVoice(lang) {
  const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
  if (manualVoiceURI) {
    const manual = voices.find(v => v.voiceURI === manualVoiceURI);
    if (manual) return manual;
  }
  if (lang === 'hi') {
    return voices.find(v => v.lang && v.lang.toLowerCase().replace('_', '-') === 'hi-in' && v.name.toLowerCase().includes('natural'))
      || voices.find(v => v.lang && v.lang.toLowerCase().replace('_', '-') === 'hi-in')
      || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('hi'))
      || voices.find(v => v.name && v.name.toLowerCase().includes('hindi'));
  }
  return voices.find(v => isIndianEnglish(v) && (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('online') || v.name.toLowerCase().includes('google')))
    || voices.find(v => isIndianEnglish(v))
    || voices.find(v => v.lang && v.lang.toLowerCase().replace('_', '-') === 'en-gb')
    || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
}

function populateVoiceSelect() {
  const sel = document.getElementById('voice-select');
  if (!sel || !('speechSynthesis' in window)) return;
  const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis.getVoices() || []);
  let relevant;
  if (state.lang === 'hi') {
    relevant = voices.filter(v => (v.lang || '').toLowerCase().startsWith('hi'));
  } else {
    const indianVoices = voices.filter(isIndianEnglish);
    relevant = indianVoices.length
      ? indianVoices
      : voices.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
  }
  const list = relevant.length ? relevant : voices;
  sel.innerHTML = '';
  if (!list.length) {
    sel.innerHTML = '<option value="">Default Browser Voice</option>';
    return;
  }
  const best = pickVoice(state.lang);
  if (state.lang === 'en' && !voices.some(isIndianEnglish)) {
    const infoOpt = document.createElement('option');
    infoOpt.value = '';
    infoOpt.disabled = true;
    infoOpt.textContent = 'ℹ️ No en-IN in this browser (use Edge for Indian English)';
    sel.appendChild(infoOpt);
  }
  list.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.voiceURI;
    opt.textContent = `${v.name} (${v.lang})`;
    if (best && v.voiceURI === best.voiceURI) opt.selected = true;
    sel.appendChild(opt);
  });
}

function loadVoices() {
  if ('speechSynthesis' in window) {
    cachedVoices = window.speechSynthesis.getVoices() || [];
    populateVoiceSelect();
  }
}
loadVoices();
if ('speechSynthesis' in window && 'onvoiceschanged' in window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function speak(textEn, textHi) {
  if (!state.voiceOn || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const text = state.lang === 'hi' ? textHi : textEn;
    if (!text) return;
    const utter = new SpeechSynthesisUtterance(text);
    const chosenVoice = pickVoice(state.lang);
    utter.lang = state.lang === 'hi' ? 'hi-IN' : 'en-IN';
    if (chosenVoice) utter.voice = chosenVoice;
    utter.rate = 0.95;
    utter.pitch = 1.02;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

function updateVoiceLabels() {
  const explainBtn = document.getElementById('btn-explain-page');
  const hintBtn = document.getElementById('btn-hint-page');
  if (!explainBtn || !hintBtn) return;
  if (state.lang === 'hi') {
    explainBtn.textContent = '🔊 पेज समझें';
    hintBtn.textContent = '💡 क्या करें?';
  } else {
    explainBtn.textContent = '🔊 Explain Page';
    hintBtn.textContent = '💡 Hint';
  }
}

let audioCtx = null;
function playTone(freq, duration = 0.14, type = 'sine') {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

// ===== ARCADE FX: STREAKS, LEVELS, CONFETTI, TOASTS, TROPHY ROOM & SAVE =====
const ALL_BADGES = [
  { id: 'seasons', icon: '🌦️', name: 'Season Master', cat: 'Science • World 1' },
  { id: 'soil', icon: '🪱', name: 'Soil Scientist', cat: 'Science • World 2' },
  { id: 'seeds', icon: '🌱', name: 'Seed Doctor', cat: 'Science • World 3' },
  { id: 'nutrition', icon: '🧪', name: 'Plant Nutritionist', cat: 'Science • World 4' },
  { id: 'irrigation', icon: '💧', name: 'Water Engineer', cat: 'Science • World 5' },
  { id: 'boss', icon: '🏆', name: 'Master Farmer', cat: 'Science • World 6' },
  { id: 'soc-states', icon: '🗺️', name: 'State Explorer', cat: 'Social • World 5' },
  { id: 'soc-cities', icon: '🧩', name: 'City Navigator', cat: 'Social • World 5' },
  { id: 'soc-mcq', icon: '🏛️', name: 'Architecture Quizzer', cat: 'Social • World 6' },
  { id: 'soc-ar', icon: '🧠', name: 'Critical Thinker', cat: 'Social • World 6' },
  { id: 'streak-5', icon: '🔥', name: 'Combo Champion (5×)', cat: 'Bonus Streak' },
  { id: 'lv-3', icon: '⭐', name: 'Rising Scholar (Lv 3)', cat: 'Level Milestone' }
];

const RANKS = [
  'Sprout Explorer 🌱',
  'Crop Scout 🌾',
  'Heritage Builder 🏗️',
  'Village Genius 💡',
  'Royal Architect 🏛️',
  'Grand Master Scholar 🏆'
];

const SAVE_KEY = 'learnquest_hub_progress_v1';
let lastPointer = { x: window.innerWidth / 2, y: 120 };
document.addEventListener('pointerdown', (e) => {
  lastPointer = { x: e.clientX, y: e.clientY };
}, true);

state.streak = 0;
state.bestStreak = 0;

function getLevel(xp) {
  return Math.floor(xp / 100) + 1;
}

function getRank(level) {
  return RANKS[Math.min(level - 1, RANKS.length - 1)];
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      xp: state.xp,
      badges: Array.from(state.badges),
      bestStreak: state.bestStreak
    }));
  } catch (_) {}
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.xp === 'number') state.xp = saved.xp;
    if (Array.isArray(saved.badges)) state.badges = new Set(saved.badges);
    if (typeof saved.bestStreak === 'number') state.bestStreak = saved.bestStreak;
  } catch (_) {}
}

function updateHUD() {
  const xpEl = document.getElementById('xp-count');
  const badgeEl = document.getElementById('badge-count');
  const levelEl = document.getElementById('level-num');
  const barEl = document.getElementById('xp-bar-fill');
  const streakEl = document.getElementById('streak-count');
  const streakPill = document.getElementById('streak-pill');
  const lv = getLevel(state.xp);
  if (xpEl) xpEl.textContent = state.xp;
  if (badgeEl) badgeEl.textContent = `${state.badges.size} / ${ALL_BADGES.length}`;
  if (levelEl) levelEl.textContent = lv;
  if (barEl) barEl.style.width = `${state.xp % 100}%`;
  if (streakEl) streakEl.textContent = state.streak;
  if (streakPill) streakPill.classList.toggle('hot', state.streak >= 3);
}

function showFloatingXP(text, color = '#f59e0b') {
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = 'xp-float';
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${Math.max(50, Math.min(window.innerWidth - 50, lastPointer.x))}px`;
  el.style.top = `${Math.max(60, lastPointer.y - 10)}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function showToast(icon, title, subtitle, isLevelUp = false) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const t = document.createElement('div');
  t.className = `game-toast${isLevelUp ? ' level-up' : ''}`;
  t.innerHTML = `<span class="toast-icon">${icon}</span><div><div>${title}</div>${subtitle ? `<div class="toast-sub">${subtitle}</div>` : ''}</div>`;
  container.appendChild(t);
  setTimeout(() => {
    t.classList.add('fade-out');
    setTimeout(() => t.remove(), 350);
  }, 3000);
}

function launchConfetti(count = 65) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7', '#fde047'];
  const particles = Array.from({ length: count }, () => ({
    x: window.innerWidth * (0.2 + Math.random() * 0.6),
    y: -10 - Math.random() * 40,
    vx: (Math.random() - 0.5) * 9,
    vy: 3 + Math.random() * 6,
    size: 6 + Math.random() * 6,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.25,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    frame++;
    if (frame < 110) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(tick);
}

function playFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.22, 'triangle'), i * 95);
  });
}

function playSuccess() {
  state.streak++;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  playTone(523.25, 0.1);
  setTimeout(() => playTone(659.25, 0.15), 90);
  if (state.streak === 3) {
    showToast('🔥', '3× Hot Streak!', 'Keep going for bonus XP!');
  } else if (state.streak === 5) {
    launchConfetti(50);
    earnBadge('streak-5', 'Combo Champion (5×)', 'कॉम्बो चैंपियन');
  }
  updateHUD();
  saveProgress();
}

function playWrong() {
  state.streak = 0;
  playTone(220, 0.18, 'triangle');
  updateHUD();
}

function addXP(amount) {
  const prevLevel = getLevel(state.xp);
  const bonus = state.streak >= 3 ? 5 : 0;
  const total = amount + bonus;
  state.xp += total;
  const newLevel = getLevel(state.xp);
  showFloatingXP(bonus ? `+${total} XP 🔥` : `+${total} XP`, bonus ? '#f97316' : '#f59e0b');
  if (newLevel > prevLevel) {
    playFanfare();
    launchConfetti(80);
    showToast('⬆️', `LEVEL UP! Level ${newLevel}`, getRank(newLevel), true);
    if (newLevel >= 3) earnBadge('lv-3', 'Rising Scholar (Lv 3)', 'उभरता विद्वान');
  }
  updateHUD();
  saveProgress();
}

function earnBadge(id, label, labelHi) {
  if (!state.badges.has(id)) {
    state.badges.add(id);
    const meta = ALL_BADGES.find(b => b.id === id);
    playFanfare();
    launchConfetti(75);
    showToast(meta ? meta.icon : '🏅', `Badge Unlocked!`, label);
    updateHUD();
    saveProgress();
    setGuide(
      '👧',
      'Paheli says:',
      `Awesome! You unlocked the "${label}" badge!`,
      `शाबाश! आपने "${labelHi || label}" बैज जीत लिया है!`
    );
  }
}

function renderTrophyRoom() {
  const grid = document.getElementById('badge-grid');
  if (!grid) return;
  const lv = getLevel(state.xp);
  document.getElementById('rank-display').textContent = `Rank: ${getRank(lv)}`;
  document.getElementById('modal-level').textContent = lv;
  document.getElementById('modal-xp').textContent = state.xp;
  document.getElementById('modal-best-streak').textContent = state.bestStreak;
  grid.innerHTML = ALL_BADGES.map(b => {
    const unlocked = state.badges.has(b.id);
    return `<div class="badge-tile ${unlocked ? 'unlocked' : ''}">
      <div class="badge-tile-icon">${unlocked ? b.icon : '🔒'}</div>
      <div class="badge-tile-name">${b.name}</div>
      <div class="badge-tile-cat">${b.cat}</div>
    </div>`;
  }).join('');
}

function setGuide(avatar, name, textEn, textHi, shouldSpeak = true) {
  document.getElementById('guide-avatar').textContent = avatar;
  document.getElementById('guide-name').textContent = state.lang === 'hi'
    ? (name.includes('Paheli') ? 'पहेली कहती है:' : 'बूझो कहता है:')
    : name;
  const shown = state.lang === 'hi' ? (textHi || textEn) : textEn;
  document.getElementById('guide-text').textContent = shown;
  if (shouldSpeak) speak(textEn, textHi);
}

function explainCurrentWorld(type = 'explain') {
  const scripts = worldScripts[state.subject] || [];
  const idx = state.currentWorld[state.subject] || 0;
  const script = scripts[idx];
  if (!script) return;
  const item = script[type] || script.explain;
  const avatar = type === 'hint' ? '👦' : '👧';
  const name = type === 'hint' ? 'Boojho says:' : 'Paheli says:';
  setGuide(avatar, name, item.en, item.hi, true);
}

function switchSubject(subj) {
  state.subject = subj;
  document.querySelectorAll('.subject-btn').forEach(b => b.classList.toggle('active', b.dataset.subject === subj));
  document.querySelectorAll('.subject-view').forEach(v => v.classList.toggle('active', v.id === `subject-${subj}`));
  const subtitle = document.getElementById('hud-subtitle');
  if (subj === 'science') {
    subtitle.textContent = 'Science • Ch 1: Crop Production & Management';
  } else {
    subtitle.textContent = 'Social Science • Ch 4: A Journey Through Indian Architecture';
  }
  explainCurrentWorld('explain');
}

function initSharedControls() {
  document.querySelectorAll('.subject-btn').forEach(btn => {
    btn.addEventListener('click', () => switchSubject(btn.dataset.subject));
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      manualVoiceURI = null;
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateVoiceLabels();
      populateVoiceSelect();
      explainCurrentWorld('explain');
    });
  });

  document.getElementById('voice-select').addEventListener('change', (e) => {
    manualVoiceURI = e.target.value || null;
    explainCurrentWorld('explain');
  });

  document.getElementById('voice-toggle').addEventListener('click', (e) => {
    state.voiceOn = !state.voiceOn;
    e.target.classList.toggle('muted', !state.voiceOn);
    if (!state.voiceOn && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else {
      explainCurrentWorld('explain');
    }
  });

  document.getElementById('btn-explain-page').addEventListener('click', () => explainCurrentWorld('explain'));
  document.getElementById('btn-hint-page').addEventListener('click', () => explainCurrentWorld('hint'));

  document.getElementById('sound-toggle').addEventListener('click', (e) => {
    state.sound = !state.sound;
    e.target.classList.toggle('muted', !state.sound);
    if (state.sound) playTone(659.25, 0.12);
  });

  const trophyModal = document.getElementById('trophy-modal');
  const trophyBtn = document.getElementById('trophy-btn');
  const trophyClose = document.getElementById('trophy-close');
  if (trophyBtn && trophyModal) {
    trophyBtn.addEventListener('click', () => {
      renderTrophyRoom();
      trophyModal.classList.add('open');
      playTone(587.33, 0.08);
    });
  }
  if (trophyClose && trophyModal) {
    trophyClose.addEventListener('click', () => trophyModal.classList.remove('open'));
  }
  if (trophyModal) {
    trophyModal.addEventListener('click', (e) => {
      if (e.target === trophyModal) trophyModal.classList.remove('open');
    });
  }

  document.getElementById('reset-btn').addEventListener('click', () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    location.reload();
  });

  loadProgress();
  updateHUD();
}
