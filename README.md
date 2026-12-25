# Fortune Reading — BaZi (Four Pillars of Destiny)

A [Claude Skill](https://docs.claude.com) that generates a comprehensive Chinese **BaZi (八字, Four Pillars of Destiny)** fortune reading as a formatted, multi-section Microsoft Word (`.docx`) document.

Give it a date of birth, time of birth, birth location, and sex, and it produces a polished nine-section report covering the natal chart, five-element balance, career, wealth, relationships, health, ten-year luck pillars, and a three-year annual outlook.

## What it produces

A `.docx` report with nine sections:

1. **The Four Pillars** — pillar table + Day Master analysis
2. **Five Elements Balance** — element distribution + favourable/unfavourable elements
3. **Career & Life Purpose** — archetype, strengths, blind spots
4. **Wealth & Financial Fortune** — wealth pattern, behaviour, upcoming windows
5. **Relationships & Marriage** — spouse palace, private self, compatibility
6. **Health & Vitality** — constitutional profile by organ system
7. **Ten-Year Luck Pillars** — full pillar table + current/next pillar deep dive
8. **Annual Outlook** — year-by-year reading for the next three years
9. **Master Summary** — integrated reading + strategic priorities

## How it works

The skill splits the work in three:

- **`scripts/calc_pillars.js`** computes the Four Pillars and the luck pillar direction, start age and sequence.
- **The language model** counts the elements and writes all the interpretive content.
- **`scripts/generate_report.js`** is purely a formatter. It takes the prepared strings and renders the styled `.docx`.

## Requirements

- An environment that runs [Claude Skills](https://docs.claude.com) (e.g. Claude.ai with skills, or Claude Code).
- **Node.js** with the [`docx`](https://www.npmjs.com/package/docx) package available (the skill installs it at run time).

## Installation

**Option A — one-click install (recommended):** download `fortune-reading.skill` from this repo and install it into your Claude skills.

**Option B — manual:** copy the `fortune-reading/` folder (containing `SKILL.md` and `scripts/`) into your skills directory.

## Usage

Once installed, just give Claude the four inputs in natural language, for example:

> Do a BaZi reading for me — born 01 Jan 2000, 0800, Singapore, male.

The skill triggers on phrases like *fortune reading*, *bazi reading*, *four pillars reading*, *read my fortune*, or any request that combines birth data with a destiny/fortune analysis. If any of the four inputs is missing, it will ask before proceeding.

| Input | Format | Example |
|-------|--------|---------|
| Date of birth | DD MMM YYYY | 01 Jan 2000 |
| Time of birth | HHMM (24h) | 0800 |
| Birth location | City, Country | Singapore |
| Sex | Male / Female | Male |

## Accuracy & limitations — please read

This skill is built for reflection and entertainment, and it has real technical limitations you should understand before relying on any output:

- **The interpretation is written by an AI model.** The pillars and luck pillars come from code, but the element counts, chart strength and star mapping are worked out by the language model and can be wrong.
- **Solar terms are calculated to within about 15 minutes.** The calculator warns when a birth falls within 30 minutes of a boundary, where the month pillar (and in early February the year pillar) should be checked against an almanac.
- **Schools differ.** The day pillar changes at midnight, and births from 23:00 to 23:59 take the next day's hour stem. Clock time is used with no true-solar-time correction.

**Correction:** the first release used a wrong day pillar anchor (1 Jan 2000 as 甲辰 instead of 戊午) and took the luck pillar direction from the day stem instead of the year stem. Reports made with it may have a wrong day pillar, hour stem or luck pillars and should be regenerated.

**Bottom line:** verify the computed chart against a dedicated BaZi calculator before drawing conclusions, and treat the interpretation as a thinking tool rather than a precise forecast.

## Tests

```bash
node --test tests/*.test.js
```

## Disclaimer

This project is provided for cultural, philosophical, and entertainment purposes only. A BaZi reading is **not** a prediction of fixed fate and is **not** a substitute for professional medical, legal, financial, or psychological advice. Make important life decisions based on real-world counsel, not on this report.

## License

Released under the MIT License — see [`LICENSE`](LICENSE).
