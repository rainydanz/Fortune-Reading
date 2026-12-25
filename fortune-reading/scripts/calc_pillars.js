#!/usr/bin/env node
/**
 * BaZi chart calculator: Four Pillars, luck pillar direction, start age and sequence.
 * No dependencies.
 *
 * Usage: node calc_pillars.js --dob "01 Jan 2000" --tob "0800" --sex "Male" --tz "Asia/Singapore"
 *        (--utc-offset "+08:00" can replace --tz)
 *
 * Prints JSON. "pillars" and "dayMaster" use the field names generate_report.js expects.
 *
 * Conventions:
 * - Day pillar: sexagenary index = (JDN - 11) mod 60, 0 = Jia Zi, JDN of the civil date.
 *   Anchors: 2000-01-01 (JDN 2451545) = Wu Wu (54); 1949-10-01 = Jia Zi (0).
 * - The day changes at midnight. For 23:00-23:59 the hour stem comes from the next day
 *   ("late Zi"). Some schools change the day at 23:00, so a warning is printed.
 * - Year and month change at the solar terms (year at Li Chun, solar longitude 315 degrees).
 * - Clock time is used as given, with no true-solar-time correction.
 * - Luck pillars run forward for Yang-year males and Yin-year females, otherwise backward.
 *   Start age: 3 days to the governing solar term = 1 year.
 */

const STEMS = [
  ['甲', 'Jia', 'Yang', 'Wood', '木'], ['乙', 'Yi', 'Yin', 'Wood', '木'],
  ['丙', 'Bing', 'Yang', 'Fire', '火'], ['丁', 'Ding', 'Yin', 'Fire', '火'],
  ['戊', 'Wu', 'Yang', 'Earth', '土'], ['己', 'Ji', 'Yin', 'Earth', '土'],
  ['庚', 'Geng', 'Yang', 'Metal', '金'], ['辛', 'Xin', 'Yin', 'Metal', '金'],
  ['壬', 'Ren', 'Yang', 'Water', '水'], ['癸', 'Gui', 'Yin', 'Water', '水'],
];
const BRANCHES = [
  ['子', 'Zi', 'Rat'], ['丑', 'Chou', 'Ox'], ['寅', 'Yin', 'Tiger'], ['卯', 'Mao', 'Rabbit'],
  ['辰', 'Chen', 'Dragon'], ['巳', 'Si', 'Snake'], ['午', 'Wu', 'Horse'], ['未', 'Wei', 'Goat'],
  ['申', 'Shen', 'Monkey'], ['酉', 'You', 'Rooster'], ['戌', 'Xu', 'Dog'], ['亥', 'Hai', 'Pig'],
];
const NOTES = {
  hour: 'Inner self / late life', day: 'Identity / spouse palace',
  month: 'Career / parents', year: 'Ancestry / social image',
};
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAY_MS = 86400000;
const TERM_WARNING_MS = 30 * 60000;

const mod = (n, m) => ((n % m) + m) % m;
const rad = d => d * Math.PI / 180;

// Julian Day Number of a Gregorian civil date (1970-01-01 = 2440588).
function julianDayNumber(y, m, d) {
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS) + 2440588;
}

function dayIndex(y, m, d) {
  return mod(julianDayNumber(y, m, d) - 11, 60);
}

// The one sexagenary index that has this stem and branch.
function sexagenary(stem, branch) {
  return mod(6 * stem - 5 * branch, 60);
}

// Apparent solar longitude in degrees (Meeus, Astronomical Algorithms, ch. 25, low accuracy).
function solarLongitude(ms) {
  const T = (ms / DAY_MS + 2440587.5 + 65 / 86400 - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
    + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(rad(125.04 - 1934.136 * T)), 360);
}

// Moment (ms) the sun reaches targetLongitude, refined from a guess within half a year of it.
function solarTermNear(targetLongitude, guessMs) {
  let t = guessMs;
  for (let i = 0; i < 20; i++) {
    const diff = mod(targetLongitude - solarLongitude(t) + 180, 360) - 180;
    t += diff * (365.2422 / 360) * DAY_MS;
    if (Math.abs(diff) < 1e-7) break;
  }
  return t;
}

function parseDate(text) {
  const s = String(text || '').trim();
  let y, m, d;
  let hit = /^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/.exec(s);
  if (hit) {
    [d, m, y] = [Number(hit[1]), MONTHS.indexOf(hit[2].toLowerCase()) + 1, Number(hit[3])];
  } else {
    hit = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (hit) [y, m, d] = hit.slice(1).map(Number);
  }
  const check = hit && m ? new Date(Date.UTC(y, m - 1, d)) : null;
  if (!check || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    throw new Error(`Invalid date of birth "${s}". Use DD MMM YYYY.`);
  }
  if (y < 1900 || y > 2100) throw new Error('Date of birth must be between 1900 and 2100.');
  return { y, m, d };
}

function parseTime(text) {
  const hit = /^(\d{2}):?(\d{2})$/.exec(String(text || '').trim());
  if (!hit || Number(hit[1]) > 23 || Number(hit[2]) > 59) {
    throw new Error(`Invalid time of birth "${text}". Use HHMM (24h).`);
  }
  return { hh: Number(hit[1]), mi: Number(hit[2]) };
}

function parseSex(text) {
  const s = String(text || '').trim().toLowerCase();
  if (s === 'male' || s === 'm') return 'Male';
  if (s === 'female' || s === 'f') return 'Female';
  throw new Error(`Invalid sex "${text}". Use Male or Female.`);
}

// UTC offset (ms) of an IANA zone at a moment, including historical and daylight-saving changes.
function zoneOffset(tz, ms) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const p = Object.fromEntries(f.formatToParts(ms).map(x => [x.type, Number(x.value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

function resolveOffset({ tz, utcOffset }, wallMs, year, warnings) {
  if (utcOffset) {
    const hit = /^([+-])(\d{2}):?(\d{2})$/.exec(utcOffset);
    if (!hit) throw new Error(`Invalid UTC offset "${utcOffset}". Use +HH:MM.`);
    return (hit[1] === '-' ? -1 : 1) * (Number(hit[2]) * 60 + Number(hit[3])) * 60000;
  }
  if (!tz) throw new Error('Give the birth time zone: --tz "Asia/Singapore" or --utc-offset "+08:00".');
  let offset;
  try {
    offset = zoneOffset(tz, wallMs - zoneOffset(tz, wallMs));
  } catch (e) {
    throw new Error(`Unknown time zone "${tz}". Use an IANA name such as Asia/Singapore.`);
  }
  const standard = Math.min(zoneOffset(tz, Date.UTC(year, 0, 1)), zoneOffset(tz, Date.UTC(year, 6, 1)));
  if (offset > standard) {
    warnings.push('Daylight saving time may have been in force. The hour pillar uses the clock time given; many practitioners convert to standard time first.');
  }
  return offset;
}

function describe(index) {
  const s = STEMS[index % 10];
  const b = BRANCHES[index % 12];
  return {
    chinese: s[0] + b[0], romanized: `${s[1]} ${b[1]}`, element: `${s[2]} ${s[3]}`, animal: b[2],
  };
}

function calculateChart({ dob, tob, sex, tz, utcOffset }) {
  const { y, m, d } = parseDate(dob);
  const { hh, mi } = parseTime(tob);
  const who = parseSex(sex);
  const warnings = [];

  const wallMs = Date.UTC(y, m - 1, d, hh, mi);
  const birthMs = wallMs - resolveOffset({ tz, utcOffset }, wallMs, y, warnings);

  // Month number 0 = Yin month, which starts at Li Chun (315 degrees).
  const sinceLiChun = mod(solarLongitude(birthMs) - 315, 360);
  const monthNo = Math.floor(sinceLiChun / 30);
  const baziYear = m <= 2 && monthNo >= 10 ? y - 1 : y;

  const year = mod(baziYear - 4, 60);
  const monthStem = mod((year % 5) * 2 + 2 + monthNo, 10);
  const month = sexagenary(monthStem, mod(monthNo + 2, 12));

  const day = dayIndex(y, m, d);
  const hourBranch = Math.floor((hh + 1) / 2) % 12;
  const hourDay = hh === 23 ? day + 1 : day;
  const hour = sexagenary(((hourDay % 5) * 2 + hourBranch) % 10, hourBranch);

  const termBefore = solarTermNear(mod(315 + monthNo * 30, 360), birthMs - (sinceLiChun % 30) * DAY_MS);
  const termAfter = solarTermNear(mod(345 + monthNo * 30, 360), birthMs + (30 - sinceLiChun % 30) * DAY_MS);

  if (hh === 23) {
    warnings.push('Born 23:00-23:59: the day pillar here changes at midnight. Schools that change the day at 23:00 would use the next day pillar.');
  }
  if (Math.min(birthMs - termBefore, termAfter - birthMs) < TERM_WARNING_MS) {
    warnings.push('Born within 30 minutes of a solar term: check the month pillar (and the year pillar in early February) against an almanac.');
  }

  const yangYear = year % 2 === 0;
  const forward = yangYear === (who === 'Male');
  const step = forward ? 1 : -1;
  const startYears = (forward ? termAfter - birthMs : birthMs - termBefore) / DAY_MS / 3;
  const startMonths = Math.round(startYears * 12);
  const luckPillars = Array.from({ length: 8 }, (_, i) => {
    const from = startMonths / 12 + i * 10;
    return {
      startAge: Number(from.toFixed(1)),
      endAge: Number((from + 10).toFixed(1)),
      ...describe(mod(month + step * (i + 1), 60)),
    };
  });

  const dm = STEMS[day % 10];
  const pillar = (key, index) => ({ ...describe(index), note: NOTES[key] });
  return {
    pillars: {
      hour: pillar('hour', hour), day: pillar('day', day),
      month: pillar('month', month), year: pillar('year', year),
    },
    dayMaster: { stem: `${dm[1]} ${dm[3]} (${dm[0]}${dm[4]})`, polarity: dm[2] },
    luck: {
      direction: forward ? 'Forward' : 'Backward',
      basis: `${yangYear ? 'Yang' : 'Yin'} year stem, ${who}`,
      startAge: { years: Math.floor(startMonths / 12), months: startMonths % 12 },
      pillars: luckPillars,
    },
    working: {
      julianDayNumber: julianDayNumber(y, m, d),
      dayIndex: day,
      birthUtc: new Date(birthMs).toISOString(),
      solarTermBefore: new Date(termBefore).toISOString(),
      solarTermAfter: new Date(termAfter).toISOString(),
    },
    warnings,
  };
}

module.exports = { calculateChart, dayIndex, describe, julianDayNumber, solarTermNear };

if (require.main === module) {
  const args = process.argv.slice(2);
  const get = name => {
    const i = args.indexOf(`--${name}`);
    return i === -1 ? undefined : args[i + 1];
  };
  try {
    const chart = calculateChart({
      dob: get('dob'), tob: get('tob'), sex: get('sex'), tz: get('tz'), utcOffset: get('utc-offset'),
    });
    console.log(JSON.stringify(chart, null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
