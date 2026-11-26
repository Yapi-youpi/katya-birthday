'use strict';
const found = new Set();
let letterOpen = false;
let audioContext;
let ambientNodes = [];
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
$('sound').addEventListener('click', async () => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) { $('sound').textContent = 'Звук недоступен'; return; }
  try {
    if (!audioContext) audioContext = new Audio();
    if (!soundEnabled) {
      await audioContext.resume();
      [130.81, 196, 261.63].forEach((frequency) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'sine'; oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(.012, audioContext.currentTime + 1);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(); ambientNodes.push(oscillator);
      });
      soundEnabled = true;
    } else {
      ambientNodes.forEach((node) => node.stop()); ambientNodes = []; soundEnabled = false;
    }
    $('sound').setAttribute('aria-pressed', String(soundEnabled));
    $('sound').textContent = soundEnabled ? 'Звук: вкл.' : 'Звук: выкл.';
  } catch { $('sound').textContent = 'Звук недоступен'; }
});
