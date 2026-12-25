// Run from the repo root: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const path = require('node:path');
const {
  calculateChart, dayIndex, describe, julianDayNumber, solarTermNear,
} = require('../fortune-reading/scripts/calc_pillars.js');

const SCRIPT = path.join(__dirname, '../fortune-reading/scripts/calc_pillars.js');
const chart = (dob, tob, sex = 'Male', tz = 'Asia/Singapore') => calculateChart({ dob, tob, sex, tz });
const chars = c => ['year', 'month', 'day', 'hour'].map(k => c.pillars[k].chinese).join(' ');

test('day pillar matches known dates', () => {
  assert.equal(julianDayNumber(2000, 1, 1), 2451545);
  for (const [y, m, d, index, name] of [
    [1949, 10, 1, 0, '甲子'],
    [2000, 1, 1, 54, '戊午'],
    [1984, 2, 2, 2, '丙寅'],
    [2024, 2, 10, 40, '甲辰'],
  ]) {
    assert.equal(dayIndex(y, m, d), index);
    assert.equal(describe(index).chinese, name);
  }
});

test('day pillar advances by one across leap days and year ends', () => {
  assert.equal(dayIndex(2000, 3, 1) - dayIndex(2000, 2, 28), 2);
  assert.equal(dayIndex(1900, 3, 1) - dayIndex(1900, 2, 28), 1);
  assert.equal((dayIndex(2000, 1, 1) - dayIndex(1999, 12, 31) + 60) % 60, 1);
});

test('full chart for 1 Jan 2000, 08:00, Singapore', () => {
  assert.equal(chars(chart('01 Jan 2000', '0800')), '己卯 丙子 戊午 丙辰');
});

test('year and month change at Li Chun, not on 1 January', () => {
  // Li Chun 2024 was 4 Feb 2024, 16:27 (UTC+8).
  assert.equal(chars(chart('04 Feb 2024', '1530')).slice(0, 5), '癸卯 乙丑');
  assert.equal(chars(chart('04 Feb 2024', '1730')).slice(0, 5), '甲辰 丙寅');
  assert.equal(chart('04 Feb 2024', '1630').warnings.length, 1);
});

test('solar terms are within 15 minutes of published times', () => {
  const published = Date.UTC(2024, 1, 4, 8, 27);
  assert.ok(Math.abs(solarTermNear(315, published + 5 * 86400000) - published) < 15 * 60000);
});

test('late Zi hour keeps the civil day and takes the next day hour stem', () => {
  const late = chart('01 Jan 2000', '2330');
  assert.equal(late.pillars.day.chinese, '戊午');
  assert.equal(late.pillars.hour.chinese, '甲子');
  assert.match(late.warnings[0], /23:00/);
  assert.equal(chart('02 Jan 2000', '0030').pillars.hour.chinese, '甲子');
});

test('luck direction follows the year stem and sex, not the day stem', () => {
  // 1 Jan 2000: Yin year (己) but Yang day (戊), so the day-stem rule would give the opposite.
  const male = chart('01 Jan 2000', '0800', 'Male').luck;
  const female = chart('01 Jan 2000', '0800', 'Female').luck;
  assert.equal(male.direction, 'Backward');
  assert.equal(male.pillars[0].chinese, '乙亥');
  assert.deepEqual(male.startAge, { years: 8, months: 2 });
  assert.equal(female.direction, 'Forward');
  assert.equal(female.pillars[0].chinese, '丁丑');
  // 1 Jul 2000: Yang year (庚).
  assert.equal(chart('01 Jul 2000', '1200', 'Male').luck.direction, 'Forward');
  assert.equal(chart('01 Jul 2000', '1200', 'Female').luck.direction, 'Backward');
});

test('time zone history and daylight saving are applied', () => {
  assert.equal(chart('01 Jan 1970', '0730').working.birthUtc, '1970-01-01T00:00:00.000Z');
  const summer = chart('01 Jul 2000', '1200', 'Male', 'America/New_York');
  assert.equal(summer.working.birthUtc, '2000-07-01T16:00:00.000Z');
  assert.match(summer.warnings[0], /Daylight saving/);
});

test('invalid input is rejected', () => {
  assert.throws(() => chart('31 Feb 2000', '0800'), /date of birth/);
  assert.throws(() => chart('01 Jan 2000', '2460'), /time of birth/);
  assert.throws(() => chart('01 Jan 2000', '0800', 'x'), /sex/);
  assert.throws(() => chart('01 Jan 2000', '0800', 'Male', 'Mars/Base'), /time zone/);
});

test('command line prints JSON and fails with a message', () => {
  const args = ['--dob', '01 Jan 2000', '--tob', '0800', '--sex', 'Male'];
  const out = execFileSync(process.execPath, [SCRIPT, ...args, '--tz', 'Asia/Singapore'], { encoding: 'utf8' });
  assert.equal(JSON.parse(out).pillars.day.chinese, '戊午');
  const bad = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /time zone/);
});
