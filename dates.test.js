// Run with: node dates.test.js
const assert = require('assert');
const D = require('./dates.js');
const p = D.parseDate;
const ymd = (a, b) => { const r = D.diff(p(a), p(b)); return [r.years, r.months, r.days]; };

// Calendar differences, including month ends and leap years
assert.deepStrictEqual(ymd('1990-05-15', '2024-05-15'), [34, 0, 0]);
assert.deepStrictEqual(ymd('2024-05-15', '1990-05-15'), [34, 0, 0]);
assert.deepStrictEqual(ymd('2023-12-25', '2024-01-05'), [0, 0, 11]);
assert.deepStrictEqual(ymd('2023-01-31', '2023-03-01'), [0, 1, 1]);
assert.deepStrictEqual(ymd('2000-01-31', '2000-03-01'), [0, 1, 1]);
assert.deepStrictEqual(ymd('2000-02-29', '2001-02-28'), [1, 0, 0]);
assert.deepStrictEqual(ymd('2000-03-20', '2024-02-10'), [23, 10, 21]);

// Weekdays of known dates
assert.strictEqual(D.weekday(p('1947-08-15')), 'Friday');
assert.strictEqual(D.weekday(p('1950-01-26')), 'Thursday');
assert.strictEqual(D.weekday(p('2000-01-01')), 'Saturday');

// Day counts
assert.strictEqual(D.daysBetween(p('2024-01-01'), p('2025-01-01')), 366);
assert.strictEqual(D.daysBetween(p('2023-01-01'), p('2024-01-01')), 365);
assert.strictEqual(D.dayOfYear(p('2024-12-31')), 366);
assert.ok(D.isLeap(2000) && !D.isLeap(1900) && D.isLeap(2024));

// Birthdays, including Feb 29
assert.strictEqual(D.toInput(D.nextBirthday(p('2000-02-29'), p('2025-01-10'))), '2025-02-28');
assert.strictEqual(D.toInput(D.nextBirthday(p('2000-02-29'), p('2027-03-01'))), '2028-02-29');
assert.strictEqual(D.toInput(D.nextBirthday(p('1995-06-10'), p('2025-06-10'))), '2025-06-10');
assert.strictEqual(D.toInput(D.nextBirthday(p('1995-06-10'), p('2025-06-11'))), '2026-06-10');

// Working days (Mon 2 Dec 2024 to Mon 9 Dec 2024)
assert.strictEqual(D.workingDays(p('2024-12-02'), p('2024-12-09'), false), 5);
assert.strictEqual(D.workingDays(p('2024-12-02'), p('2024-12-09'), true), 6);
assert.strictEqual(D.workingDays(p('2024-12-07'), p('2024-12-08'), true), 0);

// Input parsing
assert.strictEqual(D.parseDate(''), null);
assert.strictEqual(D.toInput(p('0050-03-01')), '0050-03-01');

console.log('All date tests passed');
