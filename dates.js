// Date maths on UTC midnights, so time zones and daylight saving never shift a day.
const DAY_MS = 86400000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Date.UTC maps years 0-99 to 1900s, so set the year separately.
function makeDate(y, m, d) {
  const t = new Date(0);
  t.setUTCFullYear(y, m, d);
  return t;
}

// "YYYY-MM-DD" from <input type="date"> -> Date, or null when empty/invalid.
function parseDate(s) {
  const m = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(s || '');
  return m ? makeDate(+m[1], m[2] - 1, +m[3]) : null;
}

function toInput(d) {
  return String(d.getUTCFullYear()).padStart(4, '0') + '-' +
    String(d.getUTCMonth() + 1).padStart(2, '0') + '-' +
    String(d.getUTCDate()).padStart(2, '0');
}

function today() {
  const n = new Date();
  return makeDate(n.getFullYear(), n.getMonth(), n.getDate());
}

const daysBetween = (a, b) => Math.round((b - a) / DAY_MS);
const addDays = (d, n) => new Date(d.getTime() + n * DAY_MS);
const daysInMonth = (y, m) => makeDate(y, m + 1, 0).getUTCDate();
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const weekday = (d) => WEEKDAYS[d.getUTCDay()];
const dayOfYear = (d) => daysBetween(makeDate(d.getUTCFullYear(), 0, 1), d) + 1;

// Adds months, clamping to the month end (Jan 31 + 1 month = Feb 28/29).
function addMonths(d, n) {
  const total = d.getUTCMonth() + n;
  const y = d.getUTCFullYear() + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  return makeDate(y, m, Math.min(d.getUTCDate(), daysInMonth(y, m)));
}

// Calendar difference as { years, months, days }; order of a and b does not matter.
function diff(a, b) {
  if (a > b) [a, b] = [b, a];
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (addMonths(a, months) > b) months--;
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: daysBetween(addMonths(a, months), b),
    totalMonths: months,
  };
}

// Next birthday on or after `from`. Feb 29 birthdays fall on Feb 28 in normal years.
function nextBirthday(birth, from) {
  for (let y = from.getUTCFullYear(); ; y++) {
    const m = birth.getUTCMonth();
    const d = makeDate(y, m, Math.min(birth.getUTCDate(), daysInMonth(y, m)));
    if (d >= from) return d;
  }
}

// Monday-Friday days from a up to b (b counted only when includeEnd).
function workingDays(a, b, includeEnd) {
  if (a > b) [a, b] = [b, a];
  const total = daysBetween(a, b) + (includeEnd ? 1 : 0);
  const fullWeeks = Math.floor(total / 7);
  let count = fullWeeks * 5;
  for (let i = fullWeeks * 7; i < total; i++) {
    const wd = (a.getUTCDay() + i) % 7;
    if (wd !== 0 && wd !== 6) count++;
  }
  return count;
}

if (typeof module !== 'undefined') {
  module.exports = { makeDate, parseDate, toInput, today, daysBetween, addDays, daysInMonth, isLeap, weekday, dayOfYear, addMonths, diff, nextBirthday, workingDays };
}
