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

function playSuccess() {
  playTone(523.25, 0.1);
  setTimeout(() => playTone(659.25, 0.15), 90);
}

function playWrong() {
  playTone(220, 0.18, 'triangle');
}

function addXP(amount) {
  state.xp += amount;
  document.getElementById('xp-count').textContent = state.xp;
}

function earnBadge(id, label, labelHi) {
  if (!state.badges.has(id)) {
    state.badges.add(id);
    document.getElementById('badge-count').textContent = `${state.badges.size} / 12`;
    setGuide(
      '👧',
      'Paheli says:',
      `Awesome! You unlocked the "${label}" badge!`,
      `शाबाश! आपने "${labelHi || label}" बैज जीत लिया है!`
    );
  }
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
    if (state.sound) playSuccess();
  });

  document.getElementById('reset-btn').addEventListener('click', () => location.reload());
}
