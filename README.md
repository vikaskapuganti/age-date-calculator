# Kaalam - Age and Date Calculator

**Live:** https://vikaskapuganti.github.io/age-date-calculator/

A small, interactive date toolkit that runs fully in the browser:

- **Age**: exact age in years, months and days, days/weeks/hours lived, the weekday you were born, days to your next birthday, and a "life in weeks" grid you can hover over.
- **Between dates**: years/months/days between two dates, total days, working days and weekend days.
- **Day finder**: the weekday of any date (15 Aug 1947 was a Friday), shown on a flipping calendar page.
- **Countdown**: a live countdown to your birthday, New Year, Republic Day, Independence Day or any date.

![Screenshot](screenshot.png)

No frameworks, no build step, no tracking. Your date of birth is kept only in your browser's local storage.

## Run it

Open `index.html` in a browser. Or serve the folder:

```bash
python3 -m http.server 5173
```

Then visit http://localhost:5173.

## Tests

The date maths (month ends, leap years, Feb 29 birthdays, working days) lives in `dates.js` and has tests:

```bash
node dates.test.js
```

## Files

- `index.html`: the page
- `style.css`: the look
- `dates.js`: pure date maths
- `app.js`: interactions
