'use strict';
const found = new Set();
let letterOpen = false;
let audioContext;
let musicTimer;
let musicBus;
let soundBusy = false;
let nextStepTime = 0;
let musicStep = 0;
let soundEnabled = false;
const $ = (id) => document.getElementById(id);

function chime() {
  if (!soundEnabled || !audioContext) return;
  const now = audioContext.currentTime;
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, now + index * .12);
    gain.gain.linearRampToValueAtTime(.055, now + index * .12 + .03);
    gain.gain.exponentialRampToValueAtTime(.001, now + index * .12 + .7);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now + index * .12); oscillator.stop(now + index * .12 + .8);
  });
}
function addSeal(name) {
  if (found.has(name)) return;
  found.add(name);
  document.querySelector(`[data-seal="${name}"]`).classList.add('found');
  $('progress-text').textContent = `Найдено печатей: ${found.size} из 3`;
  chime();
  if (found.size === 3 && !letterOpen) {
    $('lock-note').textContent = 'Все печати на месте. Секретная страница доступна!';
    $('open-letter').textContent = 'Прочитать поздравление';
    $('progress-text').textContent = 'Все три печати найдены! Поздравление ждёт ниже.';
  }
}
$('surname').addEventListener('click', () => {
  $('surname').textContent = 'Бердникова';
  $('surname').classList.add('corrected');
  $('real-name').textContent = 'Бердникова. Теперь точно.';
  $('surname-note').textContent = 'Бред остался в архиве. Катя — Бердникова. Исправлено!';
  $('case-stamp').textContent = 'ЛИЧНОСТЬ ПОДТВЕРЖДЕНА';
});
$('cipher-hint').addEventListener('click', () => {
  const expanded = $('cipher-hint').getAttribute('aria-expanded') === 'true';
  $('cipher-hint').setAttribute('aria-expanded', String(!expanded));
  $('cipher-help').hidden = expanded;
  $('cipher-hint').textContent = expanded ? 'Нужна подсказка?' : 'Скрыть подсказку';
});
$('cipher-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const answer = $('answer').value.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^а-я]/g, '');
  if (answer === 'сднемрождения') {
    $('cipher-result').textContent = 'Именно! С днём рождения. Первая печать твоя.';
    $('answer').setAttribute('aria-invalid', 'false');
    addSeal('cipher');
  } else {
    $('cipher-result').textContent = 'Пока не сходится. Попробуй «С днём…» и не забудь про Ё в алфавите.';
    $('answer').setAttribute('aria-invalid', 'true');
  }
});
$('uv').addEventListener('click', () => {
  const active = $('uv').getAttribute('aria-pressed') !== 'true';
  $('uv').setAttribute('aria-pressed', String(active));
  $('uv').textContent = active ? 'Выключить УФ-фонарик' : 'Включить УФ-фонарик';
  $('uv-sheet').classList.toggle('revealed', active);
  if (active) { $('uv-result').textContent = 'Невидимое стало видимым. Вторая печать найдена.'; addSeal('uv'); }
});
const wishes = {
  adventure: 'Координаты приняты: новые места, интересные знакомства и истории, которые хочется рассказывать.',
  calm: 'Координаты приняты: больше спокойных утр, ясных мыслей и времени для себя.',
  luck: 'Координаты приняты: пусть нужные двери открываются, а хорошие совпадения случаются чаще.'
};
document.querySelectorAll('[data-wish]').forEach((button) => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-wish]').forEach((option) => {
      option.classList.toggle('selected', option === button);
      option.setAttribute('aria-pressed', String(option === button));
    });
    document.querySelector('.portal').classList.add('active');
    $('wish-result').textContent = wishes[button.dataset.wish];
    addSeal('wish');
  });
});
$('open-letter').addEventListener('click', () => {
  letterOpen = true;
  $('final-lock').hidden = true;
  $('letter').hidden = false;
  $('letter').setAttribute('tabindex', '-1');
  $('letter').focus({ preventScroll: true });
  $('letter').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  chime();
});
let skyBusy = false;
$('sky-button').addEventListener('click', () => {
  if (skyBusy) return;
  skyBusy = true;
  $('sky-result').textContent = 'Отправлено. Пусть всё хорошее обязательно найдёт дорогу.';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    for (let i = 0; i < 24; i++) {
      const particle = document.createElement('span');
      particle.className = 'particle'; particle.textContent = i % 3 ? '✦' : '✧';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.setProperty('--drift', `${Math.random() * 140 - 70}px`);
      particle.style.animationDelay = `${Math.random() * 1.1}s`;
      $('particles').appendChild(particle);
      setTimeout(() => particle.remove(), 5000);
    }
  }
  chime(); setTimeout(() => { skyBusy = false; }, 5000);
});
// Original miniature in A minor: plucked arpeggios, a music-box melody,
// changing harmonies and soft echoes. Every note decays to silence.
const harmony = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [40, 47, 56, 59]];
const melody = [
  [81, null, 84, 83, 76, null, 79, null, 81, null, 88, 84, 83, null, 79, null],
  [81, null, 84, 88, 86, null, 84, null, 81, null, 79, 77, 76, null, null, null],
  [79, null, 84, 88, 86, null, 83, null, 79, null, 76, 79, 84, null, null, null],
  [80, null, 83, 86, 88, null, 86, null, 83, null, 80, 76, 81, null, null, null]
];
function note(midi, time, duration, volume, timbre = 'sine') {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = timbre;
  oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  envelope.gain.setValueAtTime(0, time);
  envelope.gain.linearRampToValueAtTime(volume, time + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
  oscillator.connect(envelope).connect(musicBus);
  oscillator.start(time);
  oscillator.stop(time + duration + .02);
  oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
}
function scheduleMusic() {
  if (!soundEnabled) return;
  while (nextStepTime < audioContext.currentTime + .18) {
    const phrase = Math.floor(musicStep / 16) % harmony.length;
    const step = musicStep % 16;
    const chord = harmony[phrase];
    // An alternating pattern with space between the notes, never a held drone.
    note(chord[[0, 2, 1, 3, 2, 1, 3, 2][step % 8]] + 12, nextStepTime, .7, .12, 'triangle');
    if (step % 8 === 0) note(chord[0], nextStepTime, 1.2, .14);
    const pitch = melody[phrase][step];
    if (pitch !== null) {
      note(pitch, nextStepTime, 1.15, .19);
      note(pitch + 12, nextStepTime, .35, .025);
    }
    nextStepTime += 60 / 86 / 2;
    musicStep++;
  }
}
function prepareMusic() {
  musicBus = audioContext.createGain();
  musicBus.gain.value = .48;
  const dry = audioContext.createGain(); dry.gain.value = .8;
  musicBus.connect(dry).connect(audioContext.destination);
  const delay = audioContext.createDelay(1); delay.delayTime.value = .43;
  const feedback = audioContext.createGain(); feedback.gain.value = .27;
  const wet = audioContext.createGain(); wet.gain.value = .25;
  const filter = audioContext.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 2300;
  musicBus.connect(delay); delay.connect(filter); filter.connect(wet).connect(audioContext.destination);
  filter.connect(feedback).connect(delay);
}
$('sound').addEventListener('click', async () => {
  if (soundBusy) return;
  soundBusy = true;
  const Audio = window.AudioContext || window.webkitAudioContext;
  try {
    if (!Audio) throw new Error('Audio unavailable');
    if (!audioContext) { audioContext = new Audio(); prepareMusic(); }
    if (!soundEnabled) {
      await audioContext.resume();
      soundEnabled = true;
      nextStepTime = audioContext.currentTime + .05;
      scheduleMusic();
      musicTimer = setInterval(scheduleMusic, 60);
    } else {
      soundEnabled = false;
      clearInterval(musicTimer);
      await audioContext.suspend();
    }
    $('sound').setAttribute('aria-pressed', String(soundEnabled));
    $('sound').textContent = soundEnabled ? 'Музыка: вкл.' : 'Музыка: выкл.';
  } catch {
    soundEnabled = false;
    clearInterval(musicTimer);
    $('sound').setAttribute('aria-pressed', 'false');
    $('sound').textContent = 'Звук недоступен';
  } finally { soundBusy = false; }
});
document.addEventListener('visibilitychange', async () => {
  if (!soundEnabled || !audioContext) return;
  clearInterval(musicTimer);
  if (document.hidden) { await audioContext.suspend(); }
  else {
    await audioContext.resume();
    nextStepTime = audioContext.currentTime + .05;
    scheduleMusic(); musicTimer = setInterval(scheduleMusic, 60);
  }
});
const billLines = [
  '«Всего-то подпись здесь…» Нет, Билл. Сегодня никаких сделок.',
  'Билл обещал вечную вечеринку. Стэн уже продаёт билеты.',
  'Странногеддон отменяется. У Кати день рождения.',
  'Никому не доверяй. Кроме поздравлений. Этим можно.'
];
let billLine = 0;
$('bill').addEventListener('click', () => {
  $('bill-note').textContent = billLines[billLine++ % billLines.length];
  chime();
});
$('waddles').addEventListener('click', () => {
  $('waddles').textContent = '🐷 Пухля найден!';
  $('waddles-note').textContent = 'Пухля съел праздничную улику. Мэйбл утверждает, что это был торт.';
});
