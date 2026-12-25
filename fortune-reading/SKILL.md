---
name: fortune-reading
description: >
  Generates a full Chinese BaZi (Four Pillars of Destiny) fortune reading report as a
  downloadable .docx file. Use this skill whenever the user provides date of birth, time of
  birth, birth location, and sex for a fortune reading. Triggers on: fortune reading,
  bazi reading, four pillars reading, read my fortune, do a bazi, chinese fortune telling,
  or any phrasing that combines birth data with a request for a destiny or fortune analysis.
  Always produces a multi-section Word document report covering career, wealth, relationships,
  health, luck pillars, and annual outlook. Never produce a text-only reading when this skill
  is available - always generate the .docx.
---

# Fortune Reading — BaZi (Four Pillars of Destiny)

Generates a comprehensive BaZi fortune report as a formatted .docx file from four inputs: date of birth, time of birth, birth location, and sex.

> **Note on accuracy:** `scripts/calc_pillars.js` computes the pillars, luck pillar direction, start age and sequence. The element counts and the interpretation are the language model's work. See the project README for the conventions, limitations and disclaimer.

## Required inputs

| Field | Format | Example |
|-------|--------|---------|
| Date of birth | DD MMM YYYY | 01 Jan 2000 |
| Time of birth | HHMM (24h) | 0800 |
| Birth location | City, Country | City, Country |
| Sex | Male / Female | Male |

If any input is missing, ask for it before proceeding. Do not guess.

## Step 1 — Calculate the Four Pillars

Run the calculator. Do not count days or work out pillars by hand:

```bash
node scripts/calc_pillars.js --dob "01 Jan 2000" --tob "0800" --sex "Male" --tz "Asia/Singapore"
```

- Resolve the path against this skill's folder. No packages are needed.
- `--tz` is the IANA time zone of the birth location (historical offsets are handled). Use `--utc-offset "+08:00"` if you only know the offset.
- Copy `pillars` into the report data unchanged. Take `stem` and `polarity` from `dayMaster`, then add the archetype and summary yourself.
- Build the `luckPillars` rows from `luck.pillars` and `luck.startAge`.
- Tell the user about anything in `warnings`.
- If Node.js is unavailable, stop and say so. Do not estimate the chart.

The rules below explain the calculator's output. Use them to show the working, not to recompute it.

### Hour branches (Chinese double-hour system)
| Time | Branch | Animal |
|------|--------|--------|
| 23:00–00:59 | 子 Zi | Rat |
| 01:00–02:59 | 丑 Chou | Ox |
| 03:00–04:59 | 寅 Yin | Tiger |
| 05:00–06:59 | 卯 Mao | Rabbit |
| 07:00–08:59 | 辰 Chen | Dragon |
| 09:00–10:59 | 巳 Si | Snake |
| 11:00–12:59 | 午 Wu | Horse |
| 13:00–14:59 | 未 Wei | Goat |
| 15:00–16:59 | 申 Shen | Monkey |
| 17:00–18:59 | 酉 You | Rooster |
| 19:00–20:59 | 戌 Xu | Dog |
| 21:00–22:59 | 亥 Hai | Pig |

### Year pillar stems cycle (Heavenly Stems repeat every 10 years)
Year stem = (year - 4) mod 10 → 0=Jia,1=Yi,2=Bing,3=Ding,4=Wu,5=Ji,6=Geng,7=Xin,8=Ren,9=Gui

Year branch = (year - 4) mod 12 → 0=Zi,1=Chou,2=Yin,3=Mao,4=Chen,5=Si,6=Wu,7=Wei,8=Shen,9=You,10=Xu,11=Hai

The year changes at Li Chun (~4 Feb), not on 1 January. A birth before Li Chun uses the previous year.

### Month pillar (solar months, approximate start dates)
| Month | Start | Branch | Animal |
|-------|-------|--------|--------|
| Month 1 | ~4 Feb | 寅 Yin | Tiger |
| Month 2 | ~6 Mar | 卯 Mao | Rabbit |
| Month 3 | ~5 Apr | 辰 Chen | Dragon |
| Month 4 | ~6 May | 巳 Si | Snake |
| Month 5 | ~7 Jun | 午 Wu | Horse |
| Month 6 | ~7 Jul | 未 Wei | Goat |
| Month 7 | ~8 Aug | 申 Shen | Monkey |
| Month 8 | ~8 Sep | 酉 You | Rooster |
| Month 9 | ~8 Oct | 戌 Xu | Dog |
| Month 10 | ~7 Nov | 亥 Hai | Pig |
| Month 11 | ~7 Dec | 子 Zi | Rat |
| Month 12 | ~6 Jan | 丑 Chou | Ox |

Month stem index = ((year stem index mod 5) × 2 + 2 + month number - 1) mod 10. The calculator uses the actual solar term moment, not the approximate dates above.

### Day pillar
Sexagenary index = (JDN - 11) mod 60, where JDN is the Julian Day Number of the civil date and 0 = Jia Zi (甲子).

Stem index = index mod 10
Branch index = index mod 12

Anchors: 1 Jan 2000 (JDN 2451545) = Wu Wu (戊午), index 54. 1 Oct 1949 = Jia Zi (甲子), index 0.

### Hour stem
Hour stem index = ((day stem index mod 5) × 2 + hour branch index) mod 10.
Example: day stem Jia/Ji → Hour Zi = Jia, Chou = Yi, Yin = Bing, and so on.

For 23:00–23:59 the day pillar stays on the civil date and the hour stem uses the next day's stem.

### Luck pillar direction
Direction depends on the polarity of the YEAR stem and sex, never the day stem.

- Male + Yang year stem → Forward (順)
- Male + Yin year stem → Backward (逆)
- Female + Yang year stem → Backward (逆)
- Female + Yin year stem → Forward (順)

Yang stems: Jia, Bing, Wu, Geng, Ren
Yin stems: Yi, Ding, Ji, Xin, Gui

The first luck pillar is the one after (forward) or before (backward) the month pillar.

Luck pillar start age = days from birth to the next (forward) or previous (backward) month-starting solar term ÷ 3

## Step 2 — Derive the reading content

Before running the script, prepare the full interpretive content by working through each section below. The script takes pre-computed strings — you are the BaZi interpreter, the script is the formatter.

### Day Master analysis
Identify the Day Master element and polarity. Map to archetype:
- Jia Wood (甲): Great Oak — pioneer, leader, upright, inflexible
- Yi Wood (乙): Vine — adaptable, persistent, creative, indirect
- Bing Fire (丙): Sun — radiant, generous, expressive, attention-seeking
- Ding Fire (丁): Candle — focused, warm, perfectionist, sensitive
- Wu Earth (戊): Mountain — stable, reliable, stubborn, protective
- Ji Earth (己): Garden Soil — nurturing, detail-oriented, overthinking
- Geng Metal (庚): Sword — decisive, disciplined, blunt, aggressive
- Xin Metal (辛): Jewel — refined, precise, vain, aesthetic
- Ren Water (壬): Ocean — strategic, ambitious, restless, deep
- Gui Water (癸): Rain — intuitive, perceptive, emotional, secretive

### Five elements balance
Count element occurrences across all 8 characters (4 stems + 4 branches, noting hidden stems where significant). Rate each as: Dominant / Strong / Present / Weak / Absent.

### Chart strength
Assess whether the Day Master is Strong or Weak based on:
- Season of birth (month branch supports or drains Day Master?)
- Number of same-element or resource-element characters present

### Star mapping for Jia/Yi Wood charts (adjust for other Day Masters)
| Star type | Element | Career | Wealth | Officer | Resource |
|-----------|---------|--------|--------|---------|----------|
| Output | Fire | Expression, creativity, output | — | — | — |
| Wealth | Earth | — | Material assets | — | — |
| Officer | Metal | Authority, structure | — | Discipline | — |
| Resource | Water | — | — | — | Support, nourishment |
| Companion | Wood | Peers, competition | — | — | — |

Adjust star mappings based on the actual Day Master element using standard BaZi five-element relationships (Day Master produces → Output; Output produces → Wealth; Wealth controls → Officer; Officer controls → Day Master → Resource controls Officer's target = Day Master's resource).

### Luck pillars (7 pillars covering ages 1–70+)
Use the sequence and ages from the calculator. Identify current pillar based on subject's age. For the current pillar provide a detailed interpretation. For the next pillar, provide a preview.

### Annual outlook
Cover the next 3 years from the current year. For each year: identify the year stem and branch, derive the element, and interpret interactions with the natal chart across career, wealth, relationships, and health.

## Step 3 — Run the report generator script

Once all content is prepared, install the dependency and run via a Node.js runner script. Writing data to a temp file avoids shell escaping issues with large JSON.

```bash
npm install -g docx 2>/dev/null || true
```

Write a runner at `/home/claude/run_fortune.js`:

```javascript
const fs = require('fs');

// Write the fully-computed data object to a temp file
const data = { /* your complete data object per the schema in the script header */ };
fs.writeFileSync('/home/claude/fortune_data.json', JSON.stringify(data, null, 2));

// Inject as CLI args and run
process.argv = ['node', 'script',
  '--subject',  'NAME',
  '--dob',      'DD MMM YYYY',
  '--tob',      'HHMM',
  '--location', 'City, Country',
  '--sex',      'Male',
  '--output',   '/mnt/user-data/outputs/BaZi_Fortune_Report_NAME.docx',
  '--data',     fs.readFileSync('/home/claude/fortune_data.json', 'utf8')
];
require('/home/claude/fortune-reading/scripts/generate_report.js');
```

Then run it:

```bash
node /home/claude/run_fortune.js
```

**Adjust the `require()` path to match wherever the skill's `scripts/generate_report.js` is installed.**

## Step 4 — Validate and present

If a docx validator is available in your environment, validate the output:

```bash
python /mnt/skills/public/docx/scripts/office/validate.py /mnt/user-data/outputs/BaZi_Fortune_Report_NAME.docx
```

Then call `present_files` with the output path (or otherwise return the file to the user).

## Report sections (always include all 9)

1. The Four Pillars — pillar table + Day Master analysis
2. Five Elements Balance — element table + favourable/unfavourable table
3. Career & Life Purpose — archetype, strengths, blind spots, current pillar career implications
4. Wealth & Financial Fortune — wealth profile, behaviour, upcoming windows (next 3 years)
5. Relationships & Marriage — spouse palace, hour pillar private self, compatibility guidance
6. Health & Vitality — organ system table, health guidance
7. Ten-Year Luck Pillars — full pillar table + deep dive on current pillar + next pillar preview
8. Annual Outlook — 3-year year-by-year reading (career, wealth, relationships, health per year)
9. Master Summary — integrated reading paragraph, strategic priorities table (5 domains), closing reflection

## Quality standards

- Never invent pillar calculations: use the calculator output and show its working in the derivation step
- Interpretations must be grounded in BaZi principles (five element relationships, star types, branch hidden stems)
- Tone: direct, insightful, occasionally poetic — not generic horoscope language
- The closing reflection must be personalised to the specific Day Master archetype
- All shaded boxes (shadeBox) should contain a specific, actionable insight — not generic platitudes
