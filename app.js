'use strict';
const found = new Set();
let letterOpen = false;
const $ = (id) => document.getElementById(id);
function chime() {}
function addSeal(name) {
  if (found.has(name)) return;
  found.add(name);
  document.querySelector(`[data-seal="${name}"]`).classList.add('found');
  const sealNames = { cipher: 'расшифруй записку', uv: 'прояви три слова', wish: 'выбери желание в портале Форда' };
  const remaining = Object.keys(sealNames).filter((key) => !found.has(key)).map((key) => sealNames[key]);
  $('progress-text').textContent = `Найдено печатей: ${found.size} из 3` + (remaining.length ? `. Осталось: ${remaining.join('; ')}.` : '.');
  if (found.size < 3) {
    $('lock-note').textContent = 'Письмо запечатано. Осталось: ' + remaining.join('; ') + '.';
    $('open-letter').textContent = `Нужно найти печати: ${found.size} из 3`;
  }
  chime();
  if (found.size === 3 && !letterOpen) {
    $('lock-note').textContent = 'Все печати на месте! Открой последнюю страницу — письмо с поздравлением.';
    $('letter-shortcut').hidden = false;
    $('open-letter').textContent = 'Прочитать поздравление';
    $('open-letter').disabled = false;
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
const scanned = new Set();
let beamX = 50, beamY = 50;
function scanAt(x, y) {
  beamX = Math.max(0, Math.min(100, x)); beamY = Math.max(0, Math.min(100, y));
  $('uv-sheet').style.setProperty('--beam-x', `${beamX}%`);
  $('uv-sheet').style.setProperty('--beam-y', `${beamY}%`);
  $('uv-sheet').classList.add('scanning');
  document.querySelectorAll('.ink-clue').forEach((clue) => {
    const near = Math.hypot(beamX - parseFloat(clue.style.left), beamY - parseFloat(clue.style.top)) < 15;
    if (near) { scanned.add(clue.dataset.clue); clue.classList.add('discovered'); }
  });
  $('uv-result').textContent = `Проявлено слов: ${scanned.size} из 3`;
  if (scanned.size === 3) {
    $('uv-result').textContent = '«Доверяй своему чутью». Послание Форда восстановлено. Вторая печать твоя.';
    $('uv-sheet').classList.add('solved'); addSeal('uv');
  }
}
function pointerScan(event) {
  const r = $('uv-sheet').getBoundingClientRect();
  scanAt((event.clientX - r.left) / r.width * 100, (event.clientY - r.top) / r.height * 100);
}
$('uv-sheet').addEventListener('pointerdown', (event) => {
  $('uv-sheet').setPointerCapture(event.pointerId); pointerScan(event);
});
$('uv-sheet').addEventListener('pointermove', pointerScan);
$('uv-sheet').addEventListener('keydown', (event) => {
  const moves = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
  if (!moves[event.key]) return;
  event.preventDefault(); scanAt(beamX + moves[event.key][0], beamY + moves[event.key][1]);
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
    $('wish-result').textContent = wishes[button.dataset.wish] + ' Третья печать — «Желание» — получена!';
    addSeal('wish');
  });
});
$('open-letter').addEventListener('click', () => {
  if (found.size < 3) {
    $('lock-note').textContent = 'Сначала найди все три печати. Подсказки — на доске расследования выше.';
    return;
  }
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

const themeAudio = $('theme-audio');
themeAudio.volume = .4;
let audioBusy = false;
function syncAudioButton() {
  const playing = !themeAudio.paused;
  $('sound').setAttribute('aria-pressed', String(playing));
  $('sound').textContent = playing ? 'Музыка: вкл.' : 'Музыка: выкл.';
}
async function startMusic() {
  if (audioBusy || !themeAudio.paused) return;
  audioBusy = true;
  $('audio-status').hidden = true;
  try { await themeAudio.play(); }
  catch {
    $('audio-status').textContent = 'Не удалось включить музыку. Попробуй кнопку сверху.';
    $('audio-status').hidden = false;
  } finally { syncAudioButton(); audioBusy = false; }
}
$('open-case').addEventListener('click', startMusic);
$('sound').addEventListener('click', () => {
  if (themeAudio.paused) startMusic();
  else { themeAudio.pause(); syncAudioButton(); }
});
themeAudio.addEventListener('play', syncAudioButton);
themeAudio.addEventListener('pause', syncAudioButton);
themeAudio.addEventListener('error', () => {
  syncAudioButton();
  $('audio-status').textContent = 'Не удалось загрузить музыку. Обнови страницу и попробуй ещё раз.';
  $('audio-status').hidden = false;
});
$('bill').addEventListener('click', () => {
  $('bill-dialog').showModal();
});
$('close-bill').addEventListener('click', () => $('bill-dialog').close());
$('refuse-bill').addEventListener('click', () => {
  $('bill-dialog').classList.add('defeated');
  $('bill-dialog-text').textContent = 'Билл возмущён, но сделка сорвалась. Реальность в безопасности.';
  $('bill-outcome').textContent = 'Подсказка от Форда: ищи невидимые чернила по всему листу. Никому не доверяй — кроме своего чутья.';
  $('bill-note').textContent = 'Билл остался без сделки. Катя — без апокалипсиса. Отличный день.';
  $('bill-dialog').close();
  $('bill').focus({ preventScroll: true });
});
$('read-contract').addEventListener('click', () => {
  $('bill-outcome').textContent = 'Пункт 666: Билл получает портал, торт и право переименовать вторник. Кажется, стоит отказаться.';
});
const hideMessages = {
 box: 'В ящике только фальшивые усы Стэна. И счёт за торт.',
 hat: 'Шляпа пуста. Подозрительно. Но хотя бы без демонов.',
 book: '«Не кормить аномалии тортом». Кто-то явно не дочитал.',
 portrait: 'Это нарисованный Пухля. Настоящий гораздо голоднее.',
 sweater: 'Свитеры шевелятся. Кто-то розовый прячется за ними!'
};
document.querySelectorAll('[data-hide]').forEach((spot) => {
 spot.addEventListener('click', () => {
   spot.classList.add('searched');
   $('pig-status').textContent = hideMessages[spot.dataset.hide];
   if (spot.dataset.hide === 'sweater') $('pig-hideout').hidden = false;
 });
});
$('catch-pig').addEventListener('click', () => {
 $('pig-hideout').classList.add('caught');
 $('pig-status').textContent = 'Пухля найден! Следы крема на пятачке объясняют исчезновение торта. Мэйбл благодарит за помощь.';
 $('catch-pig').disabled = true;
 $('waddles-note').textContent = 'Пухля уже найден. Торт, к сожалению, нет.';
});
