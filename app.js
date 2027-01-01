// ===== STATE & SOUND =====
const state = {
  xp: 0,
  badges: new Set(),
  sound: true,
  voiceOn: true,
  lang: 'en',
  currentWorld: 0,
  selectedCrop: null,
  sortedCrops: 0,
  stepIndex: 0,
  fertIndex: 0,
  fertScore: 0,
  irrQuizIndex: 0,
  irrScore: 0,
  bossIndex: 0,
  bossScore: 0
};

// ===== BILINGUAL VOICE NARRATOR (Web Speech API) =====
const worldScripts = [
  {
    explain: {
      en: 'When plants of the same kind are grown on a large scale at one place, it is called a crop. Rainy season crops from June to September are Kharif, and winter crops from October to March are Rabi.',
      hi: 'जब एक ही तरह के पौधे बड़े पैमाने पर एक जगह उगाए जाते हैं, तो उसे फसल कहते हैं। जून से सितंबर तक बारिश में उगने वाली फसलें खरीफ होती हैं, और अक्टूबर से मार्च तक सर्दी में उगने वाली फसलें रबी होती हैं।'
    },
    hint: {
      en: 'Click any crop card first, then click the Kharif or Rabi box. Below that, click the 7 farming steps in the exact order a farmer follows!',
      hi: 'पहले ऊपर किसी फसल के कार्ड पर क्लिक करें, फिर खरीफ या रबी बॉक्स पर क्लिक करें। उसके नीचे, खेती के 7 कदमों को सही क्रम में चुनें!'
    }
  },
  {
    explain: {
      en: 'Preparing the soil by ploughing loosens it so roots can breathe deep and friendly earthworms can add humus. Farmers use a plough, a hoe, or a tractor cultivator.',
      hi: 'मिट्टी की जुताई करने से मिट्टी ढीली हो जाती है, जिससे जड़ें गहराई तक सांस ले पाती हैं और केंचुए मिट्टी को उपजाऊ बनाते हैं। किसान इसके लिए हल, कुदाली या ट्रैक्टर कल्टीवेटर का इस्तेमाल करते हैं।'
    },
    hint: {
      en: 'Click the 3 buttons in order: Plough, Level, and Mix Manure to see what happens underground. Then click the glowing parts on the Plough, Hoe, and Cultivator!',
      hi: 'ज़मीन के नीचे का जादू देखने के लिए तीनों बटन एक-एक करके दबाएं: जुताई करें, समतल करें, और खाद मिलाएं। फिर नीचे हल, कुदाली और कल्टीवेटर के भागों पर क्लिक करें!'
    }
  },
  {
    explain: {
      en: 'Before sowing, farmers put seeds in water. Damaged seeds are hollow and lighter so they float on top, while healthy seeds sink. A tractor seed drill sows seeds at equal distance and depth.',
      hi: 'बुआई से पहले किसान बीजों को पानी में डालते हैं। खराब बीज अंदर से खोखले और हल्के होते हैं इसलिए ऊपर तैरने लगते हैं, जबकि अच्छे बीज नीचे बैठ जाते हैं। सीड ड्रिल से बीज बराबर दूरी और गहराई पर बोए जाते हैं।'
    },
    hint: {
      en: 'In the beaker lab, click Pour Seeds, then Stir, then Remove Damaged Seeds. Below that, click Traditional Funnel, Seed Drill, or Paddy Nursery to watch how each works!',
      hi: 'बीकर लैब में पहले बीज डालें, फिर हिलाएं, और तैरते हुए खराब बीजों को हटाएं। नीचे पारंपरिक तरीका, सीड ड्रिल और धान की नर्सरी पर क्लिक करके देखें!'
    }
  },
  {
    explain: {
      en: 'Plants need nutrients to grow. Fertilisers are factory chemicals rich in specific nutrients like urea, while natural manure adds humus and helpful microbes. Crop rotation with legumes refills nitrogen naturally.',
      hi: 'पौधों को बढ़ने के लिए पोषक तत्व चाहिए। उर्वरक यानी खाद फैक्ट्री में बनते हैं जैसे यूरिया, जबकि जैविक खाद मिट्टी में ह्यूमस और मित्र जीवाणु बढ़ाती है। फलीदार फसलें उगाने से मिट्टी में नाइट्रोजन वापस आ जाती है।'
    },
    hint: {
      en: 'Click Water and Wait 10 Days to compare the 3 glasses. Then play the Fertiliser versus Manure quick-sort game below!',
      hi: 'तीनों गिलासों में पौधों की बढ़त देखने के लिए पानी दें और 10 दिन इंतज़ार करें बटन दबाएं। फिर नीचे उर्वरक और जैविक खाद का मिलान खेल खेलें!'
    }
  },
  {
    explain: {
      en: 'Plants are nearly 90 percent water! Water helps seeds germinate and protects crops from frost and hot air. Traditional irrigation methods include Moat, Chain Pump, Dhekli, and Rahat.',
      hi: 'पौधों में लगभग 90 प्रतिशत पानी होता है! पानी बीजों को अंकुरित करने और फसल को ठंड व लू से बचाने में मदद करता है। सिंचाई के पुराने तरीकों में मोट, चेन पंप, ढेकली और रहट शामिल हैं।'
    },
    hint: {
      en: 'Click Moat, Chain Pump, Dhekli, and Rahat to watch their animated working models, then answer the 4 identification questions below!',
      hi: 'मोट, चेन पंप, ढेकली और रहट पर क्लिक करके उनके चलते हुए मॉडल देखें, और फिर नीचे दिए गए 4 सवालों के सही जवाब चुनें!'
    }
  },
  {
    explain: {
      en: 'Welcome to the Master Farmer Boss Challenge! Here you will answer real-life WHY questions from Paheli and Boojho to prove you understand everything without memorizing.',
      hi: 'मास्टर किसान चैलेंज में आपका स्वागत है! यहाँ पहेली और बूझो आपसे क्यों वाले मज़ेदार सवाल पूछेंगे ताकि आप बिना रट्टा मारे अपनी समझ दिखा सकें।'
    },
    hint: {
      en: 'Read each question carefully, think about WHY it happens in nature, and click the best answer to win the Master Farmer Trophy!',
      hi: 'हर सवाल को ध्यान से पढ़ें, सोचें कि ऐसा क्यों होता है, और मास्टर किसान ट्रॉफी जीतने के लिए सही उत्तर चुनें!'
    }
  }
];

let cachedVoices = [];
let manualVoiceURI = null;

function isIndianEnglish(v) {
  const lang = (v.lang || '').toLowerCase().replace('_', '-');
  const name = (v.name || '').toLowerCase();
  return lang === 'en-in' || name.includes('india') || name.includes('neerja') || name.includes('prabhat') || name.includes('heera') || name.includes('ravi');
}

function pickVoice(lang) {
  const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis.getVoices() || []);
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
  // Prefer Indian English (en-IN), especially Natural/Online voices
  return voices.find(v => isIndianEnglish(v) && (v.name.toLowerCase().includes('natural') || v.name.toLowerCase().includes('online') || v.name.toLowerCase().includes('google')))
    || voices.find(v => isIndianEnglish(v))
    || voices.find(v => v.lang && v.lang.toLowerCase().replace('_', '-') === 'en-gb')
    || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
}

function populateVoiceSelect() {
  const sel = document.getElementById('voice-select');
  if (!sel) return;
  const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis.getVoices() || []);
  const relevant = voices.filter(v => {
    const l = (v.lang || '').toLowerCase();
    return state.lang === 'hi' ? l.startsWith('hi') : l.startsWith('en');
  });
  const list = relevant.length ? relevant : voices;
  sel.innerHTML = '';
  if (!list.length) {
    sel.innerHTML = '<option value="">Default Browser Voice</option>';
    return;
  }
  const best = pickVoice(state.lang);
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

document.getElementById('voice-select').addEventListener('change', (e) => {
  manualVoiceURI = e.target.value || null;
  explainCurrentWorld('explain');
});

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
    document.getElementById('badge-count').textContent = `${state.badges.size} / 6`;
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
  const script = worldScripts[state.currentWorld];
  if (!script) return;
  const item = script[type] || script.explain;
  const avatar = type === 'hint' ? '👦' : '👧';
  const name = type === 'hint' ? 'Boojho says:' : 'Paheli says:';
  setGuide(avatar, name, item.en, item.hi, true);
}

// ===== NAVIGATION =====
document.querySelectorAll('.world-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.world);
    state.currentWorld = idx;
    document.querySelectorAll('.world-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.world').forEach(w => w.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`world-${idx}`).classList.add('active');
    explainCurrentWorld('explain');
  });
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

document.getElementById('voice-toggle').addEventListener('click', (e) => {
  state.voiceOn = !state.voiceOn;
  e.target.classList.toggle('muted', !state.voiceOn);
  if (!state.voiceOn && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  } else {
    explainCurrentWorld('explain');
  }
});

document.getElementById('btn-explain-page').addEventListener('click', () => {
  explainCurrentWorld('explain');
});

document.getElementById('btn-hint-page').addEventListener('click', () => {
  explainCurrentWorld('hint');
});

document.getElementById('sound-toggle').addEventListener('click', (e) => {
  state.sound = !state.sound;
  e.target.classList.toggle('muted', !state.sound);
  if (state.sound) playSuccess();
});

document.getElementById('reset-btn').addEventListener('click', () => location.reload());

// ===== WORLD 1A: KHARIF VS RABI SORTER =====
const cropsData = [
  { name: 'Paddy (Rice)', icon: '🌾', season: 'kharif', why: 'Paddy needs standing water, so it grows in the rainy season (June–Sept)!', whyHi: 'धान को बहुत पानी चाहिए, इसलिए यह बारिश के मौसम यानी खरीफ में उगता है!' },
  { name: 'Wheat', icon: '🥖', season: 'rabi', why: 'Wheat grows best in cool winter weather (Oct–March)!', whyHi: 'गेहूं ठंडे सर्दी के मौसम यानी रबी में सबसे अच्छा उगता है!' },
  { name: 'Maize', icon: '🌽', season: 'kharif', why: 'Maize is a rainy-season Kharif crop!', whyHi: 'मक्का बारिश के मौसम की खरीफ फसल है!' },
  { name: 'Gram (Chana)', icon: '🫘', season: 'rabi', why: 'Gram is a winter Rabi crop!', whyHi: 'चना सर्दी के मौसम की रबी फसल है!' },
  { name: 'Soyabean', icon: '🫛', season: 'kharif', why: 'Soyabean is sown in June–Sept (Kharif)!', whyHi: 'सोयाबीन जून से सितंबर यानी खरीफ में बोया जाता है!' },
  { name: 'Pea', icon: '🟢', season: 'rabi', why: 'Peas love cool winter weather (Rabi)!', whyHi: 'मटर को ठंडा सर्दी का मौसम यानी रबी पसंद है!' },
  { name: 'Groundnut', icon: '🥜', season: 'kharif', why: 'Groundnut is a Kharif crop!', whyHi: 'मूंगफली एक खरीफ फसल है!' },
  { name: 'Mustard', icon: '🌼', season: 'rabi', why: 'Mustard blooms in winter (Rabi)!', whyHi: 'सरसों सर्दी यानी रबी में उगती है!' },
  { name: 'Cotton', icon: '☁️', season: 'kharif', why: 'Cotton is grown in the Kharif season!', whyHi: 'कपास खरीफ के मौसम में उगाया जाता है!' },
  { name: 'Linseed', icon: '🌱', season: 'rabi', why: 'Linseed is a winter Rabi crop!', whyHi: 'अलसी सर्दी की रबी फसल है!' }
];

function initCropSorter() {
  const pool = document.getElementById('crop-pool');
  pool.innerHTML = '';
  const shuffled = [...cropsData].sort(() => Math.random() - 0.5);
  shuffled.forEach(crop => {
    const chip = document.createElement('button');
    chip.className = 'crop-chip';
    chip.textContent = `${crop.icon} ${crop.name}`;
    chip.addEventListener('click', () => {
      document.querySelectorAll('.crop-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      state.selectedCrop = { crop, el: chip };
    });
    pool.appendChild(chip);
  });
}

document.querySelectorAll('.season-zone').forEach(zone => {
  zone.addEventListener('click', () => {
    if (!state.selectedCrop) {
      setGuide(
        '👦',
        'Boojho says:',
        'First click a crop card above, then click Kharif or Rabi!',
        'पहले ऊपर किसी फसल के कार्ड पर क्लिक करें, फिर खरीफ या रबी बॉक्स चुनें!'
      );
      return;
    }
    const { crop, el } = state.selectedCrop;
    const chosen = zone.dataset.season;
    if (crop.season === chosen) {
      playSuccess();
      addXP(10);
      state.sortedCrops++;
      document.getElementById('sort-score').textContent = `Sorted: ${state.sortedCrops} / 10`;
      const badge = document.createElement('span');
      badge.className = 'dropped-badge';
      badge.textContent = `${crop.icon} ${crop.name}`;
      document.getElementById(`${chosen}-items`).appendChild(badge);
      el.remove();
      state.selectedCrop = null;
      setGuide('👧', 'Paheli says:', `Spot on! ${crop.why}`, `बिलकुल सही! ${crop.whyHi}`);
      if (state.sortedCrops === 10) earnBadge('seasons', 'Season Master', 'मौसम मास्टर');
    } else {
      playWrong();
      setGuide('👦', 'Boojho says:', `Oops! Think again: ${crop.why}`, `अरे! फिर से सोचें: ${crop.whyHi}`);
    }
  });
});

// ===== WORLD 1B: 7 AGRICULTURAL PRACTICES =====
const farmingSteps = [
  '1. Preparation of soil',
  '2. Sowing',
  '3. Adding manure & fertilisers',
  '4. Irrigation',
  '5. Protecting from weeds',
  '6. Harvesting',
  '7. Storage'
];

function initTimeline() {
  const slots = document.getElementById('timeline-slots');
  const choices = document.getElementById('step-choices');
  slots.innerHTML = '';
  choices.innerHTML = '';

  farmingSteps.forEach((_, i) => {
    const slot = document.createElement('div');
    slot.className = 'timeline-slot';
    slot.id = `slot-${i}`;
    slot.textContent = `Step ${i + 1}`;
    slots.appendChild(slot);
  });

  const shuffled = [...farmingSteps].sort(() => Math.random() - 0.5);
  shuffled.forEach(stepText => {
    const btn = document.createElement('button');
    btn.className = 'step-btn';
    btn.textContent = stepText.replace(/^\d+\.\s/, '');
    btn.addEventListener('click', () => {
      if (stepText === farmingSteps[state.stepIndex]) {
        playSuccess();
        addXP(10);
        const slot = document.getElementById(`slot-${state.stepIndex}`);
        slot.classList.add('filled');
        slot.textContent = stepText;
        btn.disabled = true;
        state.stepIndex++;
        document.getElementById('steps-score').textContent = `Step: ${state.stepIndex} / 7`;
        if (state.stepIndex === 7) {
          setGuide(
            '👧',
            'Paheli says:',
            'You built the entire 7-step farming journey!',
            'शाबाश! आपने खेती के सभी 7 कदम सही क्रम में लगा दिए!'
          );
        }
      } else {
        playWrong();
        setGuide(
          '👦',
          'Boojho says:',
          `Not yet! What should happen at Step ${state.stepIndex + 1}?`,
          `अभी नहीं! सोचिए कदम नंबर ${state.stepIndex + 1} पर क्या होना चाहिए?`
        );
      }
    });
    choices.appendChild(btn);
  });
}

// ===== WORLD 2A: SOIL SIMULATOR =====
const btnPlough = document.getElementById('btn-plough');
const btnLevel = document.getElementById('btn-level');
const btnManureSoil = document.getElementById('btn-manure-soil');
const btnResetSoil = document.getElementById('btn-reset-soil');

btnPlough.addEventListener('click', () => {
  playSuccess();
  addXP(15);
  document.getElementById('soil-underground').classList.add('loosened');
  document.getElementById('soil-status-tag').textContent = 'Loosened & Turned Soil (Air & Water can enter!)';
  document.getElementById('soil-creatures').textContent = '🪱  🦠  🪱  🦠';
  document.getElementById('air-pockets').textContent = '💨 Air pockets let roots breathe deep & bring nutrient-rich soil to the top!';
  document.getElementById('soil-why-box').innerHTML = '<strong>Why Plough?</strong> Loose soil lets roots penetrate deep and breathe easily, and helps earthworms & microbes add humus!';
  btnPlough.disabled = true;
  btnLevel.disabled = false;
});

btnLevel.addEventListener('click', () => {
  playSuccess();
  addXP(15);
  document.getElementById('soil-clumps').style.opacity = '0';
  document.getElementById('soil-why-box').innerHTML = '<strong>Why Level?</strong> Ploughed fields have big soil clumps called <em>crumbs</em>. A leveller breaks them for smooth sowing and even irrigation!';
  btnLevel.disabled = true;
  btnManureSoil.disabled = false;
});

btnManureSoil.addEventListener('click', () => {
  playSuccess();
  addXP(20);
  document.getElementById('soil-underground').classList.add('fertile');
  document.getElementById('soil-plants').textContent = '🌱 🌱 🌱 🌱';
  document.getElementById('soil-status-tag').textContent = 'Rich, Moist, Ready for Sowing!';
  document.getElementById('soil-why-box').innerHTML = '<strong>Ready!</strong> Adding manure before tilling mixes it evenly, and moistening the soil prepares it for healthy seed germination.';
  btnManureSoil.disabled = true;
  earnBadge('soil', 'Soil Scientist', 'मिट्टी वैज्ञानिक');
});

btnResetSoil.addEventListener('click', () => {
  document.getElementById('soil-underground').classList.remove('loosened', 'fertile');
  document.getElementById('soil-clumps').style.opacity = '1';
  document.getElementById('soil-plants').textContent = '';
  document.getElementById('soil-creatures').textContent = '';
  document.getElementById('air-pockets').textContent = '';
  document.getElementById('soil-status-tag').textContent = "Hard, Packed Soil (Roots can't breathe!)";
  btnPlough.disabled = false;
  btnLevel.disabled = true;
  btnManureSoil.disabled = true;
});

// ===== WORLD 2B: TOOL EXPLORER =====
const toolsInfo = {
  plough: {
    svg: `<svg viewBox="0 0 360 180" width="100%">
      <rect x="0" y="135" width="360" height="45" fill="#8d6e63"/>
      <line x1="30" y1="55" x2="220" y2="95" stroke="#5d4037" stroke-width="10" stroke-linecap="round"/>
      <line x1="175" y1="86" x2="290" y2="140" stroke="#795548" stroke-width="12" stroke-linecap="round"/>
      <polygon points="275,135 320,145 285,155" fill="#64748b"/>
      <line x1="290" y1="140" x2="310" y2="95" stroke="#4e342e" stroke-width="7" stroke-linecap="round"/>
      <circle cx="95" cy="68" r="8" fill="#f59e0b"/>
      <circle cx="220" cy="108" r="8" fill="#f59e0b"/>
      <circle cx="295" cy="145" r="8" fill="#f59e0b"/>
    </svg>`,
    parts: [
      { name: 'Beam', desc: 'Long wooden beam placed on the bulls\' necks to pull the plough.' },
      { name: 'Ploughshaft', desc: 'The main long log of wood connecting the beam to the share.' },
      { name: 'Ploughshare', desc: 'Strong triangular iron strip that cuts and turns the soil.' }
    ]
  },
  hoe: {
    svg: `<svg viewBox="0 0 360 180" width="100%">
      <rect x="0" y="140" width="360" height="40" fill="#8d6e63"/>
      <line x1="40" y1="70" x2="260" y2="115" stroke="#5d4037" stroke-width="10" stroke-linecap="round"/>
      <line x1="255" y1="70" x2="260" y2="135" stroke="#475569" stroke-width="8"/>
      <path d="M 245 130 Q 265 155 295 138" fill="none" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
      <line x1="230" y1="68" x2="280" y2="68" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
      <circle cx="255" cy="68" r="7" fill="#f59e0b"/>
      <circle cx="150" cy="92" r="7" fill="#f59e0b"/>
      <circle cx="270" cy="142" r="7" fill="#f59e0b"/>
    </svg>`,
    parts: [
      { name: 'Grip & Handle', desc: 'Held to guide the hoe while removing weeds and loosening soil.' },
      { name: 'Rod / Beam', desc: 'Long rod of wood or iron pulled by animals.' },
      { name: 'Bent Iron Plate', desc: 'Strong, broad, bent plate fixed at one end that works like a blade!' }
    ]
  },
  cultivator: {
    svg: `<svg viewBox="0 0 360 180" width="100%">
      <rect x="0" y="140" width="360" height="40" fill="#8d6e63"/>
      <rect x="40" y="65" width="110" height="55" rx="8" fill="#dc2626"/>
      <rect x="85" y="35" width="55" height="35" rx="4" fill="#93c5fd"/>
      <circle cx="65" cy="122" r="18" fill="#1e293b"/>
      <circle cx="135" cy="115" r="26" fill="#1e293b"/>
      <line x1="160" y1="105" x2="290" y2="105" stroke="#475569" stroke-width="8"/>
      <path d="M190,105 L190,145 M225,105 L225,145 M260,105 L260,145" stroke="#334155" stroke-width="6"/>
    </svg>`,
    parts: [
      { name: 'Tractor-Driven Cultivator', desc: 'Modern ploughing tool pulled by a tractor!' },
      { name: 'Saves Time & Labour', desc: 'Multiple blades till a wide strip of land in one pass.' }
    ]
  }
};

function renderTool(toolKey) {
  const data = toolsInfo[toolKey];
  const stage = document.getElementById('tool-stage');
  stage.innerHTML = `
    <div>${data.svg}</div>
    <div>
      ${data.parts.map((p, i) => `<button class="hotspot-btn ${i === 0 ? 'active' : ''}" data-desc="${p.desc}">🔹 ${p.name}</button>`).join('')}
      <div class="why-box" id="tool-desc">${data.parts[0].desc}</div>
    </div>
  `;
  stage.querySelectorAll('.hotspot-btn').forEach(b => {
    b.addEventListener('click', () => {
      stage.querySelectorAll('.hotspot-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      document.getElementById('tool-desc').textContent = b.dataset.desc;
      playTone(440, 0.08);
    });
  });
}

document.querySelectorAll('.tool-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tool-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderTool(tab.dataset.tool);
  });
});

// ===== WORLD 3A: FLOATING SEEDS =====
const btnDrop = document.getElementById('btn-drop-seeds');
const btnStir = document.getElementById('btn-stir-seeds');
const btnSkim = document.getElementById('btn-skim-seeds');

btnDrop.addEventListener('click', () => {
  playTone(350, 0.12);
  document.getElementById('seeds-sinking').textContent = '🫘 🫘 🫘 🫘 🫘';
  document.getElementById('seeds-floating').textContent = '🫧 🫧';
  document.getElementById('seed-why-box').textContent = 'Seeds are in the beaker! Now stir and wait...';
  btnDrop.disabled = true;
  btnStir.disabled = false;
});

btnStir.addEventListener('click', () => {
  playSuccess();
  addXP(15);
  document.getElementById('seeds-floating').textContent = '🌰 🌰 🌰';
  document.getElementById('seed-why-box').innerHTML = '<strong>Look!</strong> Damaged seeds are eaten/hollow inside, so they are <strong>lighter</strong> and float on top. Healthy seeds are heavy and sink!';
  btnStir.disabled = true;
  btnSkim.disabled = false;
});

btnSkim.addEventListener('click', () => {
  playSuccess();
  addXP(15);
  document.getElementById('seeds-floating').style.opacity = '0';
  document.getElementById('seed-why-box').innerHTML = '<strong>Clean &amp; Healthy!</strong> By skimming off floating seeds, farmers ensure only high-yield healthy seeds are sown!';
  btnSkim.disabled = true;
  earnBadge('seeds', 'Seed Doctor', 'बीज डॉक्टर');
});

// ===== WORLD 3B: SOWING SIMULATOR =====
document.getElementById('btn-sow-traditional').addEventListener('click', () => {
  playTone(400, 0.1);
  document.getElementById('sowing-field').innerHTML = `
    <div style="font-size:1.8rem">🐂 🔽 🌱 &nbsp; 🌱 &nbsp;&nbsp; 🌱</div>
    <p><strong>Traditional Funnel Tool:</strong> Seeds pass through 2–3 sharp pipes that pierce the soil.</p>
  `;
});

document.getElementById('btn-sow-drill').addEventListener('click', () => {
  playSuccess();
  addXP(10);
  document.getElementById('sowing-field').innerHTML = `
    <div style="font-size:1.8rem">🚜 🌱 — 🌱 — 🌱 — 🌱 — 🌱</div>
    <p><strong>Seed Drill:</strong> Sows at <em>equal distance &amp; depth</em>, covers seeds with soil (protects from birds!), and saves time &amp; labour!</p>
  `;
});

document.getElementById('btn-sow-nursery').addEventListener('click', () => {
  playTone(500, 0.1);
  document.getElementById('sowing-field').innerHTML = `
    <div style="font-size:1.8rem">🪴 🌱 ➡️ 🌾🌾🌾</div>
    <p><strong>Nursery &amp; Transplanting:</strong> Plants like <em>Paddy</em> are first grown in small bags in a nursery, then seedlings are transplanted manually to the field!</p>
  `;
});

// ===== WORLD 4A: 3 GLASSES =====
document.getElementById('btn-grow-glasses').addEventListener('click', () => {
  playSuccess();
  addXP(20);
  document.getElementById('seedling-a').style.transform = 'scale(1.6)';
  document.getElementById('seedling-b').style.transform = 'scale(2.1)';
  document.getElementById('seedling-c').style.transform = 'scale(1.1)';
  document.getElementById('tag-a').textContent = 'Day 10: Strong & Healthy';
  document.getElementById('tag-b').textContent = 'Day 10: Tallest / Fastest!';
  document.getElementById('tag-c').textContent = 'Day 10: Slowest';
  document.getElementById('glasses-why-box').innerHTML = '<strong>Result:</strong> Glass B (Urea fertiliser) grew fastest because fertilisers are rich in specific nutrients. Glass A (Manure) also grew well AND keeps soil healthy long-term!';
  earnBadge('nutrition', 'Plant Nutritionist', 'पौधा पोषण विशेषज्ञ');
});

document.getElementById('btn-reset-glasses').addEventListener('click', () => {
  ['a', 'b', 'c'].forEach(id => {
    document.getElementById(`seedling-${id}`).style.transform = 'scale(1)';
    document.getElementById(`tag-${id}`).textContent = 'Day 0';
  });
});

// ===== WORLD 4B: FERTILISER VS MANURE QUIZ =====
const fertQuestions = [
  { q: 'Made in factories as a man-made inorganic salt:', ans: 'Fertiliser' },
  { q: 'Provides a lot of humus and improves soil texture:', ans: 'Manure' },
  { q: 'Prepared in fields from decomposed cattle dung & plant waste:', ans: 'Manure' },
  { q: 'Very rich in Nitrogen, Phosphorus & Potassium (NPK), but causes water pollution if overused:', ans: 'Fertiliser' },
  { q: 'Increases friendly microbes and water-holding capacity:', ans: 'Manure' },
  { q: 'Does NOT provide any humus to the soil:', ans: 'Fertiliser' }
];

function renderFertQuiz() {
  const area = document.getElementById('fert-quiz-area');
  if (state.fertIndex >= fertQuestions.length) {
    area.innerHTML = `<div class="why-box">🎉 Completed! Score: ${state.fertScore} / 6. You understand Manure vs Fertiliser without memorizing Table 1.1!</div>`;
    return;
  }
  const item = fertQuestions[state.fertIndex];
  area.innerHTML = `
    <p><strong>${state.fertIndex + 1}. ${item.q}</strong></p>
    <div class="quiz-options">
      <button class="quiz-opt" data-val="Fertiliser">🏭 Fertiliser</button>
      <button class="quiz-opt" data-val="Manure">🌿 Manure</button>
    </div>
  `;
  area.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.val === item.ans) {
        playSuccess();
        addXP(10);
        state.fertScore++;
        btn.classList.add('correct');
      } else {
        playWrong();
        btn.classList.add('wrong');
      }
      document.getElementById('fert-score').textContent = `Matched: ${state.fertScore} / 6`;
      setTimeout(() => {
        state.fertIndex++;
        renderFertQuiz();
      }, 650);
    });
  });
}

// ===== WORLD 5: IRRIGATION GALLERY & QUIZ =====
const irrData = {
  moat: {
    title: 'Moat (Pulley-System)',
    desc: 'A rope passes over a pulley wheel above a well. A person or animal pulls the rope to lift a bucket of water and pour it into the field channel.',
    svg: `<svg viewBox="0 0 300 180" width="100%">
      <rect x="0" y="130" width="300" height="50" fill="#a1887f"/>
      <rect x="95" y="100" width="70" height="75" fill="#94a3b8" stroke="#475569" stroke-width="3"/>
      <rect x="100" y="135" width="60" height="35" fill="#38bdf8"/>
      <line x1="130" y1="30" x2="130" y2="100" stroke="#5d4037" stroke-width="6"/>
      <circle cx="130" cy="35" r="14" fill="#f59e0b" class="spin-wheel"/>
      <g class="bob-bucket">
        <line x1="130" y1="35" x2="130" y2="115" stroke="#334155" stroke-width="3"/>
        <rect x="118" y="110" width="24" height="22" rx="3" fill="#0284c7"/>
      </g>
    </svg>`
  },
  chain: {
    title: 'Chain Pump',
    desc: 'Two large wheels are connected by an endless chain with buckets/discs. As the upper wheel turns, the chain lifts water up from the stream into troughs.',
    svg: `<svg viewBox="0 0 300 180" width="100%">
      <rect x="0" y="130" width="300" height="50" fill="#38bdf8"/>
      <circle cx="90" cy="55" r="26" fill="none" stroke="#b45309" stroke-width="6" class="spin-wheel"/>
      <circle cx="90" cy="145" r="16" fill="none" stroke="#b45309" stroke-width="5" class="spin-wheel"/>
      <line x1="65" y1="55" x2="74" y2="145" stroke="#475569" stroke-width="4" stroke-dasharray="6,4"/>
      <line x1="115" y1="55" x2="106" y2="145" stroke="#475569" stroke-width="4" stroke-dasharray="6,4"/>
      <rect x="115" y="75" width="160" height="16" fill="#78350f"/>
      <rect x="120" y="77" width="150" height="6" fill="#38bdf8"/>
    </svg>`
  },
  dhekli: {
    title: 'Dhekli (Lever System)',
    desc: 'A long wooden pole rests on a forked support like a seesaw. A heavy stone (counterweight) on one end helps lift the water bucket on the other end!',
    svg: `<svg viewBox="0 0 300 180" width="100%">
      <rect x="0" y="135" width="300" height="45" fill="#a1887f"/>
      <rect x="45" y="110" width="55" height="65" fill="#94a3b8"/>
      <rect x="50" y="140" width="45" height="30" fill="#38bdf8"/>
      <line x1="150" y1="70" x2="150" y2="140" stroke="#5d4037" stroke-width="8"/>
      <line x1="70" y1="60" x2="245" y2="95" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
      <circle cx="245" cy="105" r="14" fill="#64748b"/>
      <g class="bob-bucket">
        <line x1="72" y1="60" x2="72" y2="115" stroke="#334155" stroke-width="3"/>
        <rect x="62" y="112" width="20" height="18" fill="#0284c7"/>
      </g>
    </svg>`
  },
  rahat: {
    title: 'Rahat (Lever & Wheel System)',
    desc: 'A bullock walks in a circle turning a shaft, which rotates a large vertical wheel with water pots attached, continuously pouring water into a channel!',
    svg: `<svg viewBox="0 0 300 180" width="100%">
      <rect x="0" y="135" width="300" height="45" fill="#a1887f"/>
      <circle cx="95" cy="85" r="42" fill="none" stroke="#78350f" stroke-width="7" class="spin-wheel"/>
      <line x1="53" y1="85" x2="137" y2="85" stroke="#78350f" stroke-width="4" class="spin-wheel"/>
      <line x1="95" y1="43" x2="95" y2="127" stroke="#78350f" stroke-width="4" class="spin-wheel"/>
      <line x1="137" y1="100" x2="240" y2="100" stroke="#5d4037" stroke-width="7"/>
      <text x="210" y="128" font-size="34">🐂</text>
    </svg>`
  }
};

function renderIrrigation(key) {
  const d = irrData[key];
  document.getElementById('irr-viewer').innerHTML = `
    <div>${d.svg}</div>
    <div>
      <h4>${d.title}</h4>
      <p style="margin-top:8px">${d.desc}</p>
      <p class="hint-text" style="margin-top:10px">Modern pumps use Diesel, Biogas, Electricity, or Solar Energy!</p>
    </div>
  `;
}

document.querySelectorAll('.irr-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.irr-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderIrrigation(btn.dataset.irr);
    playTone(480, 0.08);
  });
});

const irrQuiz = [
  { q: 'Which traditional method uses a pulley wheel and rope over a well?', ans: 'Moat' },
  { q: 'Which method uses a long pole with a heavy stone counterweight like a seesaw?', ans: 'Dhekli' },
  { q: 'Which method uses a bullock walking in a circle to turn a water-pot wheel?', ans: 'Rahat' },
  { q: 'Which method uses an endless chain connecting two wheels?', ans: 'Chain Pump' }
];

function renderIrrQuiz() {
  const area = document.getElementById('irr-quiz-area');
  if (state.irrQuizIndex >= irrQuiz.length) {
    area.innerHTML = `<div class="why-box">💧 Irrigation Mastered! Score: ${state.irrScore} / 4</div>`;
    earnBadge('irrigation', 'Water Engineer', 'जल इंजीनियर');
    return;
  }
  const item = irrQuiz[state.irrQuizIndex];
  const opts = ['Moat', 'Chain Pump', 'Dhekli', 'Rahat'];
  area.innerHTML = `
    <p><strong>${item.q}</strong></p>
    <div class="quiz-options">
      ${opts.map(o => `<button class="quiz-opt" data-val="${o}">${o}</button>`).join('')}
    </div>
  `;
  area.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.val === item.ans) {
        playSuccess();
        addXP(10);
        state.irrScore++;
        btn.classList.add('correct');
      } else {
        playWrong();
        btn.classList.add('wrong');
      }
      document.getElementById('irr-score').textContent = `Score: ${state.irrScore} / 4`;
      setTimeout(() => {
        state.irrQuizIndex++;
        renderIrrQuiz();
      }, 650);
    });
  });
}

// ===== WORLD 6: BOSS CHALLENGE =====
const bossQuestions = [
  {
    q: 'Why can Paddy NOT be grown in the winter season?',
    opts: ['Paddy needs lots of water (rainy season)', 'Paddy hates sunlight', 'Paddy only grows in snow'],
    ans: 0
  },
  {
    q: 'Why do damaged gram seeds float on water?',
    opts: ['They are full of water', 'They become hollow and lighter', 'They have extra nutrients'],
    ans: 1
  },
  {
    q: 'Why is loosening soil (ploughing) important for roots?',
    opts: ['It traps roots on the surface', 'Loose soil lets roots breathe easily even deep down', 'It removes all microbes'],
    ans: 1
  },
  {
    q: 'Which tool sows seeds at equal distance & depth and covers them from birds?',
    opts: ['Seed Drill', 'Hoe', 'Moat'],
    ans: 0
  },
  {
    q: 'Why is organic Manure considered better than chemical Fertilisers?',
    opts: ['It adds humus, friendly microbes, and water-holding capacity', 'It is made in factories', 'It has zero nutrients'],
    ans: 0
  },
  {
    q: 'How does Crop Rotation with legumes help wheat crops?',
    opts: ['Legumes block sunlight', 'Rhizobium bacteria in legume roots fix atmospheric nitrogen', 'Legumes eat earthworms'],
    ans: 1
  },
  {
    q: 'Why is watering frequency higher in summer?',
    opts: ['Plants drink less in summer', 'Increased evaporation of water from soil and leaves', 'Wells have less water'],
    ans: 1
  },
  {
    q: 'What are big clumps of soil left after ploughing called?',
    opts: ['Crumbs (broken by a leveller)', 'Humus', 'Kharif'],
    ans: 0
  }
];

function renderBoss() {
  const box = document.getElementById('boss-question-box');
  if (state.bossIndex >= bossQuestions.length) {
    earnBadge('boss', 'Master Farmer', 'मास्टर किसान');
    box.innerHTML = `
      <div style="text-align:center; padding: 20px;">
        <div style="font-size:4rem;">🏆</div>
        <h3>Congratulations, Master Farmer!</h3>
        <p style="margin:10px 0;">You scored <strong>${state.bossScore} / ${bossQuestions.length}</strong> and earned <strong>${state.xp} XP</strong>!</p>
        <p class="hint-text">You understood every "WHY" in Chapter 1 — no ratta needed!</p>
      </div>
    `;
    return;
  }
  const item = bossQuestions[state.bossIndex];
  document.getElementById('boss-score').textContent = `Question ${state.bossIndex + 1} / ${bossQuestions.length}`;
  box.innerHTML = `
    <p style="font-size:1.05rem;"><strong>${item.q}</strong></p>
    <div class="quiz-options">
      ${item.opts.map((o, i) => `<button class="quiz-opt" data-idx="${i}">${o}</button>`).join('')}
    </div>
  `;
  box.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const chosen = Number(btn.dataset.idx);
      if (chosen === item.ans) {
        playSuccess();
        addXP(20);
        state.bossScore++;
        btn.classList.add('correct');
      } else {
        playWrong();
        btn.classList.add('wrong');
      }
      setTimeout(() => {
        state.bossIndex++;
        renderBoss();
      }, 700);
    });
  });
}

// ===== INIT ALL =====
initCropSorter();
initTimeline();
renderTool('plough');
renderFertQuiz();
renderIrrigation('moat');
renderIrrQuiz();
renderBoss();
