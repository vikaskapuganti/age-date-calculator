/* global makeDate, parseDate, toInput, today, daysBetween, addDays, isLeap, weekday, dayOfYear, diff, nextBirthday, workingDays */
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('en-IN');
const longDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? '' : 's'}`;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LIFE_YEARS = 80;

// Counts a number up or down to its new value instead of jumping.
function setNum(el, value) {
  const from = el._value ?? 0;
  el._value = value;
  if (reduceMotion || from === value) { el.textContent = fmt(value); return; }
  const start = performance.now();
  const step = (t) => {
    const k = Math.min((t - start) / 600, 1);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(from + (value - from) * eased));
    if (k < 1 && el._value === value) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Tabs, with arrow-key support
const tabs = [...document.querySelectorAll('[role="tab"]')];
function openTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
  location.hash = tab.getAttribute('aria-controls');
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openTab(t));
  t.addEventListener('keydown', (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    const next = tabs[(i + move + tabs.length) % tabs.length];
    openTab(next);
    next.focus();
  });
});

const now = today();
$('todayLine').textContent = `Today is ${weekday(now)}, ${longDate(now)}`;

/* ---------- Age ---------- */
const grid = $('lifeGrid');
let lifeBirth = null;

function buildGrid(years) {
  if (grid.childElementCount === years * 52) return;
  grid.innerHTML = '<i></i>'.repeat(years * 52);
}

function renderAge() {
  const birth = parseDate($('birth').value);
  if (!birth || birth > now) {
    $('ageNote').textContent = birth ? 'That date is in the future. Pick a date of birth up to today.' : 'Pick your date of birth.';
    return;
  }
  localStorage.setItem('birth', $('birth').value);
  const a = diff(birth, now);
  const days = daysBetween(birth, now);
  setNum($('ageY'), a.years);
  setNum($('ageM'), a.months);
  setNum($('ageD'), a.days);
  setNum($('ageDays'), days);
  setNum($('ageWeeks'), Math.floor(days / 7));
  setNum($('ageMonths'), a.totalMonths);
  setNum($('ageHours'), days * 24);

  const next = nextBirthday(birth, now);
  const left = daysBetween(now, next);
  const turning = next.getUTCFullYear() - birth.getUTCFullYear();
  $('ageNote').innerHTML = left === 0
    ? `Happy birthday! You turn <strong>${turning}</strong> today. You were born on a ${weekday(birth)}.`
    : `You were born on a <strong>${weekday(birth)}</strong>. You turn ${turning} in <strong>${plural(left, 'day')}</strong>, on a ${weekday(next)}.`;

  // Life in weeks: each row is one year of age, each square one week
  lifeBirth = birth;
  const years = Math.max(LIFE_YEARS, a.years + 1);
  buildGrid(years);
  const weeksLived = a.years * 52 + Math.floor(daysBetween(addYearsSafe(birth, a.years), now) / 7);
  [...grid.children].forEach((cell, i) => {
    cell.className = i < weeksLived ? 'done' : i === weeksLived ? 'now' : '';
  });
  $('lifeCaption').textContent = `One row per year of age, ${years} years shown. The red square is this week. Move over any square to see its dates.`;
}

// Birthday in a given year of age (Feb 29 -> Feb 28 when needed)
const addYearsSafe = (birth, n) => nextBirthday(birth, makeDate(birth.getUTCFullYear() + n, 0, 1));

grid.addEventListener('mouseover', (e) => {
  const i = [...grid.children].indexOf(e.target);
  if (i < 0 || !lifeBirth) return;
  const age = Math.floor(i / 52);
  const start = addDays(addYearsSafe(lifeBirth, age), (i % 52) * 7);
  const when = start > now ? 'still ahead' : 'already lived';
  $('lifeCaption').textContent = `Age ${age}, week ${(i % 52) + 1}: ${shortDate(start)} to ${shortDate(addDays(start, 6))}, ${when}.`;
});

$('birth').max = toInput(now);
$('birth').value = localStorage.getItem('birth') || '2000-01-01';
$('birth').addEventListener('input', renderAge);
renderAge();

/* ---------- Between dates ---------- */
function renderBetween() {
  const a = parseDate($('from').value);
  const b = parseDate($('to').value);
  if (!a || !b) { $('btNote').textContent = 'Pick both dates.'; return; }
  const inc = $('includeEnd').checked;
  const lo = a < b ? a : b;
  const total = Math.abs(daysBetween(a, b)) + (inc ? 1 : 0);
  const work = workingDays(a, b, inc);
  const r = diff(lo, addDays(lo, total));
  setNum($('btY'), r.years);
  setNum($('btM'), r.months);
  setNum($('btD'), r.days);
  setNum($('btDays'), total);
  setNum($('btWork'), work);
  setNum($('btWeekend'), total - work);
  $('btWeeks').textContent = `${fmt(Math.floor(total / 7))} w ${total % 7} d`;
  $('btBar').style.width = Math.min(total / 365, 1) * 100 + '%';
  $('btNote').textContent = total >= 365
    ? `That is ${(total / 365.2425).toFixed(2)} years.`
    : `That is ${Math.round((total / 365) * 100)}% of a year.`;
}
$('from').value = toInput(makeDate(now.getUTCFullYear(), 0, 1));
$('to').value = toInput(now);
['from', 'to', 'includeEnd'].forEach((id) => $(id).addEventListener('input', renderBetween));
$('swap').addEventListener('click', () => {
  [$('from').value, $('to').value] = [$('to').value, $('from').value];
  renderBetween();
});
renderBetween();

/* ---------- Day finder ---------- */
function renderDay() {
  const d = parseDate($('pick').value);
  if (!d) return;
  const page = $('page');
  $('pgMonth').textContent = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  $('pgDate').textContent = d.getUTCDate();
  $('pgDay').textContent = weekday(d);
  page.classList.remove('flip');
  void page.offsetWidth; // restart the flip animation
  page.classList.add('flip');

  const gap = daysBetween(now, d);
  const span = diff(d, now);
  const when = gap === 0 ? 'That is today.'
    : `${gap < 0 ? 'That was' : 'That is'} <b>${plural(Math.abs(gap), 'day')}</b> ${gap < 0 ? 'ago' : 'from now'}` +
      (span.years ? ` (${plural(span.years, 'year')}, ${plural(span.months, 'month')})` : '') + '.';
  const y = d.getUTCFullYear();
  $('facts').innerHTML = [
    when,
    `Day <b>${dayOfYear(d)}</b> of ${isLeap(y) ? 366 : 365} in ${y}.`,
    `${y} is ${isLeap(y) ? '<b>a leap year</b>' : 'not a leap year'}.`,
  ].map((t) => `<li>${t}</li>`).join('');

  document.querySelectorAll('#dayChips button').forEach((b) => {
    b.classList.toggle('on', (b.dataset.date === 'today' ? toInput(now) : b.dataset.date) === $('pick').value);
  });
}
$('pick').value = '1947-08-15';
$('pick').addEventListener('input', renderDay);
$('dayChips').addEventListener('click', (e) => {
  const v = e.target.dataset.date;
  if (!v) return;
  $('pick').value = v === 'today' ? toInput(now) : v;
  renderDay();
});
renderDay();

/* ---------- Countdown ---------- */
const PRESETS = {
  birthday: () => {
    const b = parseDate($('birth').value);
    return b && ['My birthday', nextBirthday(b, now)];
  },
  newyear: () => ['New Year', makeDate(now.getUTCFullYear() + 1, 0, 1)],
  republic: () => ['Republic Day', nextBirthday(makeDate(1950, 0, 26), now)],
  independence: () => ['Independence Day', nextBirthday(makeDate(1947, 7, 15), now)],
};
const pad = (n) => String(n).padStart(2, '0');

function tick() {
  const t = parseDate($('cdDate').value);
  const label = $('cdLabel').value.trim() || 'Your date';
  if (!t) { $('cdTitle').textContent = 'Pick a date to count down to.'; return; }
  // Countdown runs to local midnight of the chosen date
  const target = new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  target.setFullYear(t.getUTCFullYear());
  let ms = target - Date.now();
  const past = ms < 0;
  ms = Math.abs(ms);
  const s = Math.floor(ms / 1000);
  $('cdD').textContent = fmt(Math.floor(s / 86400));
  $('cdH').textContent = pad(Math.floor(s / 3600) % 24);
  $('cdM').textContent = pad(Math.floor(s / 60) % 60);
  $('cdS').textContent = pad(s % 60);
  $('cdTitle').textContent = past ? `Since ${label}` : `Until ${label}`;
  $('cdNote').textContent = `${label}: ${weekday(t)}, ${longDate(t)}${past ? '. This date has passed, so the clock shows time since it.' : '.'}`;
}
function usePreset(key) {
  const p = PRESETS[key]();
  if (!p) return;
  $('cdLabel').value = p[0];
  $('cdDate').value = toInput(p[1]);
  document.querySelectorAll('#cdChips button').forEach((b) => b.classList.toggle('on', b.dataset.cd === key));
  tick();
}
$('cdChips').addEventListener('click', (e) => e.target.dataset.cd && usePreset(e.target.dataset.cd));
['cdLabel', 'cdDate'].forEach((id) => $(id).addEventListener('input', () => {
  document.querySelectorAll('#cdChips button').forEach((b) => b.classList.remove('on'));
  tick();
}));
usePreset('birthday');
setInterval(tick, 1000);

// Open the tab named in the URL, e.g. index.html#count
function openFromHash() {
  const t = tabs.find((x) => x.getAttribute('aria-controls') === location.hash.slice(1));
  if (t && t.getAttribute('aria-selected') !== 'true') openTab(t);
}
addEventListener('hashchange', openFromHash);
openFromHash();
