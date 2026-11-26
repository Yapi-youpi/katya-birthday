'use strict';
const found = new Set();
let letterOpen = false;
const $ = (id) => document.getElementById(id);
function chime() {}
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

$('sound').addEventListener('click', () => {
  const opening = $('music-panel').hidden;
  $('music-panel').hidden = !opening;
  $('sound').setAttribute('aria-expanded', String(opening));
  if (opening && !$('music-frame').firstChild) {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/xr6WClFQfuY?rel=0';
    frame.title = 'Gravity Falls Theme Song — Disney Channel Animation';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    $('music-frame').appendChild(frame);
  } else if (!opening) $('music-frame').replaceChildren();
});
$('close-music').addEventListener('click', () => {
  $('music-panel').hidden = true; $('music-frame').replaceChildren();
  $('sound').setAttribute('aria-expanded', 'false'); $('sound').focus();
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
