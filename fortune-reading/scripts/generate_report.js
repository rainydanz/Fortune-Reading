#!/usr/bin/env node
/**
 * BaZi Fortune Report Generator
 * Usage: node generate_report.js --subject "Name" --dob "01 Jan 2000" --tob "0800"
 *        --location "City, Country" --sex "Male" --output "/path/to/out.docx" --data '{...}'
 *
 * --data JSON schema:
 * {
 *   "pillars": {
 *     "hour":  { "chinese": "乙酉", "romanized": "Yi You",  "element": "Yin Wood",  "animal": "Rooster", "note": "Inner self / late life" },
 *     "day":   { "chinese": "甲戌", "romanized": "Jia Xu",  "element": "Yang Wood",  "animal": "Dog",    "note": "Identity / spouse palace" },
 *     "month": { "chinese": "丙子", "romanized": "Bing Zi", "element": "Yang Fire",  "animal": "Rat",    "note": "Career / parents" },
 *     "year":  { "chinese": "庚午", "romanized": "Geng Wu", "element": "Yang Metal", "animal": "Horse",  "note": "Ancestry / social image" }
 *   },
 *   "dayMaster": {
 *     "stem": "Jia Wood (甲木)", "polarity": "Yang", "archetype": "The Great Oak",
 *     "summary": "Upright, principled, growth-oriented, ambitious, natural leader, can be inflexible"
 *   },
 *   "elements": [
 *     { "name": "Wood 木", "count": 3, "strength": "Dominant", "bar": "████████░░" },
 *     { "name": "Fire 火", "count": 2, "strength": "Present",  "bar": "██████░░░░" },
 *     { "name": "Earth 土","count": 1, "strength": "Weak",     "bar": "███░░░░░░░" },
 *     { "name": "Metal 金","count": 2, "strength": "Present",  "bar": "██████░░░░" },
 *     { "name": "Water 水","count": 1, "strength": "Weak",     "bar": "███░░░░░░░" }
 *   ],
 *   "favourable":   ["Fire — activates output and wealth indirectly", "Earth — direct wealth element"],
 *   "unfavourable": ["Excess Wood — amplifies stubbornness", "Heavy Metal — stifles expression"],
 *   "career": {
 *     "archetype": "The Strategist-Creator",
 *     "archetypeNote": "Leadership, advisory, strategy, high-visibility roles",
 *     "strengths": ["Strategic vision — sees the long arc others miss", "..."],
 *     "blindSpots": ["Rigidity once a course is decided", "..."],
 *     "currentPillarCareer": ["Geng Metal (Officer Star) pressing down ...", "..."]
 *   },
 *   "wealth": {
 *     "pattern": "Output → Income",
 *     "patternNote": "Wealth earned through creation and expertise, not passive speculation",
 *     "behaviours": ["Accumulates through high-value projects ...", "..."],
 *     "windows": [
 *       { "year": "2025 (Yi Si — Wood Snake)", "bullets": ["Snake carries Fire ...", "..."] },
 *       { "year": "2026 (Bing Wu — Fire Horse)", "bullets": ["Direct Fire year ...", "..."] },
 *       { "year": "2027 (Ding Wei — Fire Goat)", "bullets": ["Consolidation ...", "..."] }
 *     ],
 *     "keyYearHighlight": { "title": "2026 — Key Action Year", "body": "This is your window...", "note": "Prepare in 2025." }
 *   },
 *   "relationships": {
 *     "spousePalace": "Dog (戌)",
 *     "spousePalaceDesc": "Xu: Loyal, Devoted, Protective",
 *     "spousePalaceNote": "Steadfast loyalty, warmth, protectiveness, idealism in love",
 *     "spouseBullets": ["You take relationships seriously ...", "..."],
 *     "hourPillarRelationships": ["Yi Wood (vine) over You (Rooster) creates internal tension ...", "..."],
 *     "guidanceBullets": ["Strongest compatibility with Earth or Water energy partners ...", "..."]
 *   },
 *   "health": {
 *     "organs": [
 *       { "element": "Wood (dominant)", "organs": "Liver, gallbladder, eyes, tendons", "watchFor": "Stress-related liver strain, eye fatigue ...", "color": "EAF3DE", "textColor": "27500A" },
 *       { "element": "Water (weak)",    "organs": "Kidneys, bladder, bones",           "watchFor": "Adrenal depletion from overwork ...",          "color": "E6F1FB", "textColor": "185FA5" },
 *       { "element": "Earth (weak)",    "organs": "Spleen, stomach, digestive system", "watchFor": "Digestive sensitivity under stress ...",          "color": "FDF6E3", "textColor": "854F0B" }
 *     ],
 *     "guidance": ["Prioritise liver care during Metal-heavy years ...", "..."]
 *   },
 *   "luckPillars": [
 *     { "age": "Age 1–10",    "pillar": "Ding Hai (丁亥)", "desc": "Fire Pig",    "quality": "Foundation",                      "color": "EAF3DE", "current": false },
 *     { "age": "Age 11–20",   "pillar": "Wu Zi (戊子)",   "desc": "Earth Rat",   "quality": "Growth",                          "color": "E8EFF7", "current": false },
 *     { "age": "Age 21–30",   "pillar": "Ji Chou (己丑)", "desc": "Earth Ox",    "quality": "Consolidation",                   "color": "FDF6E3", "current": false },
 *     { "age": "Age 31–40 ★", "pillar": "Geng Yin (庚寅)","desc": "Metal Tiger", "quality": "CURRENT — Authority & Disruption","color": "D6E4F0", "current": true  },
 *     { "age": "Age 41–50",   "pillar": "Xin Mao (辛卯)", "desc": "Metal Rabbit","quality": "Refinement & Harvest",            "color": "FDF6E3", "current": false },
 *     { "age": "Age 51–60",   "pillar": "Ren Chen (壬辰)","desc": "Water Dragon","quality": "Expansion & Legacy",              "color": "E8EFF7", "current": false },
 *     { "age": "Age 61–70",   "pillar": "Gui Si (癸巳)",  "desc": "Water Snake", "quality": "Wisdom & Completion",             "color": "EAF3DE", "current": false }
 *   ],
 *   "currentPillarDetail": {
 *     "title": "Geng Yin (庚寅), Age 31–40",
 *     "bullets": ["Geng (庚) — Yang Metal — is your Direct Officer Star ...", "..."],
 *     "highlight": { "title": "Strategic Imperative", "body": "Build credibility ...", "note": "Do not mistake constraint for permanent limitation." }
 *   },
 *   "nextPillarPreview": {
 *     "title": "Xin Mao (辛卯), Age 41–50",
 *     "body": "Xin Metal (Yin Metal) over Mao (Rabbit, pure Wood). This pillar softens officer energy..."
 *   },
 *   "annualOutlook": [
 *     {
 *       "year": "2025 — Yi Si (乙巳), Wood Snake",
 *       "bullets": ["Yi Wood year — same element as Hour Pillar stem ...", "..."]
 *     },
 *     {
 *       "year": "2026 — Bing Wu (丙午), Fire Horse",
 *       "bullets": ["Bing Fire year — Output Star at its most direct ...", "..."],
 *       "highlight": { "title": "2026 — Key Action Year", "body": "This is your window ...", "note": "Prepare in 2025." }
 *     },
 *     {
 *       "year": "2027 — Ding Wei (丁未), Fire Goat",
 *       "bullets": ["Ding Fire (Yin Fire) — softer sustained output ...", "..."]
 *     }
 *   ],
 *   "summary": {
 *     "whoYouAre": "You are a Jia Wood — a builder ...",
 *     "decadeParagraph": "The 30s are your crucible ...",
 *     "strategicPriorities": [
 *       { "domain": "Career",          "priority": "Position for authority ..." },
 *       { "domain": "Wealth",          "priority": "Build through output ..." },
 *       { "domain": "Relationships",   "priority": "Invest in depth over breadth ..." },
 *       { "domain": "Health",          "priority": "Liver and nervous system ..." },
 *       { "domain": "Personal Growth", "priority": "Learning to bend without breaking ..." }
 *     ],
 *     "closingReflection": "BaZi does not predict a fixed fate ...",
 *     "closingMantra": "Favour Fire. Build in Earth. Rest with Water. And do not let Metal make you brittle."
 *   }
 * }
 */

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak, LevelFormat, VerticalAlign, Header, Footer,
  TabStopType, TabStopPosition
} = require('docx');
const fs = require('fs');

// ── Parse CLI args ─────────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getArg(name) {
  const i = args.indexOf('--' + name);
  return i !== -1 ? args[i + 1] : null;
}

const subject  = getArg('subject')  || 'Subject';
const dob      = getArg('dob')      || '';
const tob      = getArg('tob')      || '';
const location = getArg('location') || '';
const sex      = getArg('sex')      || '';
const output   = getArg('output')   || '/mnt/user-data/outputs/BaZi_Fortune_Report.docx';
const dataRaw  = getArg('data')     || '{}';

let D;
try { D = JSON.parse(dataRaw); }
catch(e) { console.error('Invalid --data JSON:', e.message); process.exit(1); }

// ── Design tokens ──────────────────────────────────────────────────────────
const ACCENT      = "1A3A5C";
const ACCENT_LIGHT= "E8EFF7";
const GOLD        = "8B6914";
const GOLD_LIGHT  = "FDF6E3";
const DIVIDER     = "CCCCCC";
const MUTED       = "555555";

// ── Border helpers ─────────────────────────────────────────────────────────
const cb    = { style: BorderStyle.SINGLE, size: 1, color: DIVIDER };
const nb    = { style: BorderStyle.NONE,   size: 0, color: "FFFFFF" };
const allB  = { top: cb, bottom: cb, left: cb, right: cb };
const noB   = { top: nb, bottom: nb, left: nb, right: nb };
const cellM = { top: 80, bottom: 80, left: 120, right: 120 };

// ── Primitive builders ─────────────────────────────────────────────────────
const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 400, after: 120 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: ACCENT, space: 6 } },
  children: [new TextRun({ text, font: "Arial", size: 28, bold: true, color: ACCENT })]
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 300, after: 80 },
  children: [new TextRun({ text, font: "Arial", size: 24, bold: true, color: ACCENT })]
});

const body = (text, opts = {}) => new Paragraph({
  spacing: { before: 60, after: 100 },
  children: [new TextRun({ text, font: "Arial", size: 22,
    color: opts.muted ? MUTED : "000000",
    bold: opts.bold || false,
    italics: opts.italic || false })]
});

const bul = (text, highlight = false) => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  spacing: { before: 40, after: 40 },
  children: [new TextRun({ text, font: "Arial", size: 22, color: highlight ? ACCENT : "000000" })]
});

const sp = (n = 1) => Array.from({ length: n }, () =>
  new Paragraph({ children: [new TextRun({ text: "" })] }));

const divider = () => new Paragraph({
  spacing: { before: 200, after: 200 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: "E0E0E0", space: 1 } },
  children: [new TextRun({ text: "" })]
});

const shadeBox = (label, value, note) => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: [9360],
  rows: [new TableRow({ children: [new TableCell({
    borders: noB,
    shading: { fill: ACCENT_LIGHT, type: ShadingType.CLEAR },
    margins: cellM,
    width: { size: 9360, type: WidthType.DXA },
    children: [
      new Paragraph({ children: [new TextRun({ text: label, font: "Arial", size: 20, bold: true, color: ACCENT })] }),
      new Paragraph({ children: [new TextRun({ text: value, font: "Arial", size: 24, bold: true, color: GOLD })] }),
      ...(note ? [new Paragraph({ children: [new TextRun({ text: note, font: "Arial", size: 20, color: MUTED, italics: true })] })] : [])
    ]
  })]})],
});

const tc = (text, w, fill, textColor, bold = false) => new TableCell({
  borders: allB,
  shading: { fill, type: ShadingType.CLEAR },
  margins: cellM,
  width: { size: w, type: WidthType.DXA },
  children: [new Paragraph({ children: [new TextRun({ text, font: "Arial", size: 20, bold, color: textColor })] })]
});

const thCell = (text, w) => tc(text, w, ACCENT, "FFFFFF", true);

// ── Tables ─────────────────────────────────────────────────────────────────
function pillarsTable(pillars) {
  const order = ['hour','day','month','year'];
  const labels = { hour: 'Hour', day: 'Day Pillar (Day Master)', month: 'Month', year: 'Year' };
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2340, 2340, 2340, 2340],
    rows: [new TableRow({ children: order.map(k => {
      const p = pillars[k];
      const isDay = k === 'day';
      const fill = isDay ? ACCENT : "F5F5F5";
      const textPrimary = isDay ? "FFFFFF" : ACCENT;
      const textSub = isDay ? "DDDDDD" : MUTED;
      const textMain = isDay ? "FFD700" : GOLD;
      const textBody = isDay ? "FFFFFF" : "333333";
      return new TableCell({
        borders: allB,
        shading: { fill, type: ShadingType.CLEAR },
        margins: cellM,
        width: { size: 2340, type: WidthType.DXA },
        verticalAlign: VerticalAlign.CENTER,
        children: [
          new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: labels[k], font: "Arial", size: 18, bold: true, color: textPrimary })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60 }, children: [new TextRun({ text: p.chinese, font: "Arial", size: 36, bold: true, color: textMain })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: p.romanized, font: "Arial", size: 20, color: textSub })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40 }, children: [new TextRun({ text: `${p.element} · ${p.animal}`, font: "Arial", size: 18, color: textBody })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: p.note, font: "Arial", size: 18, italics: true, color: textSub })] }),
        ]
      });
    })})]
  });
}

function elementTable(elements) {
  // Assign colours by element name
  const elColor = { 'Wood': ['EAF3DE','27500A'], 'Fire': ['FAECE7','993C1D'], 'Earth': ['FDF6E3','854F0B'], 'Metal': ['F1EFE8','5F5E5A'], 'Water': ['E6F1FB','185FA5'] };
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2000, 1200, 2000, 4160],
    rows: [
      new TableRow({ children: [thCell("Element",16,2000), thCell("Count",16,1200), thCell("Strength",16,2000), thCell("Relative Weight",16,4160)].map((c,i) => {
        const widths = [2000,1200,2000,4160];
        return new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: widths[i], type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: ["Element","Count","Strength","Relative Weight"][i], font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] });
      })}),
      ...elements.map(e => {
        const elKey = Object.keys(elColor).find(k => e.name.includes(k)) || 'Metal';
        const [fill, textColor] = elColor[elKey];
        return new TableRow({ children: [
          new TableCell({ borders: allB, shading: { fill, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: e.name, font: "Arial", size: 20, bold: true, color: textColor })] })] }),
          new TableCell({ borders: allB, shading: { fill, type: ShadingType.CLEAR }, margins: cellM, width: { size: 1200, type: WidthType.DXA }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(e.count), font: "Arial", size: 20 })] })] }),
          new TableCell({ borders: allB, shading: { fill, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: e.strength, font: "Arial", size: 20, color: textColor })] })] }),
          new TableCell({ borders: allB, shading: { fill, type: ShadingType.CLEAR }, margins: cellM, width: { size: 4160, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: e.bar, font: "Courier New", size: 20, color: textColor })] })] }),
        ]});
      })
    ]
  });
}

function favUnfavTable(fav, unfav) {
  const maxRows = Math.max(fav.length, unfav.length);
  const rows = [];
  // Header
  rows.push(new TableRow({ children: [
    new TableCell({ borders: allB, shading: { fill: "EAF3DE", type: ShadingType.CLEAR }, margins: cellM, width: { size: 4680, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Favourable elements", font: "Arial", size: 20, bold: true, color: "27500A" })] })] }),
    new TableCell({ borders: allB, shading: { fill: "FCEBEB", type: ShadingType.CLEAR }, margins: cellM, width: { size: 4680, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Unfavourable elements", font: "Arial", size: 20, bold: true, color: "791F1F" })] })] }),
  ]}));
  // Data
  rows.push(new TableRow({ children: [
    new TableCell({ borders: allB, shading: { fill: "EAF3DE", type: ShadingType.CLEAR }, margins: cellM, width: { size: 4680, type: WidthType.DXA }, children: fav.map(t => new Paragraph({ children: [new TextRun({ text: t, font: "Arial", size: 20, color: "27500A" })] })) }),
    new TableCell({ borders: allB, shading: { fill: "FCEBEB", type: ShadingType.CLEAR }, margins: cellM, width: { size: 4680, type: WidthType.DXA }, children: unfav.map(t => new Paragraph({ children: [new TextRun({ text: t, font: "Arial", size: 20, color: "791F1F" })] })) }),
  ]}));
  return new Table({ width: { size: 9360, type: WidthType.DXA }, columnWidths: [4680, 4680], rows });
}

function healthTable(organs) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1800, 3780, 3780],
    rows: [
      new TableRow({ children: [
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 1800, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Element", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 3780, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Organ system", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 3780, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Watch for", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
      ]}),
      ...organs.map(o => new TableRow({ children: [
        new TableCell({ borders: allB, shading: { fill: o.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 1800, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: o.element, font: "Arial", size: 20, bold: true, color: o.textColor })] })] }),
        new TableCell({ borders: allB, shading: { fill: o.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 3780, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: o.organs, font: "Arial", size: 20, color: o.textColor })] })] }),
        new TableCell({ borders: allB, shading: { fill: o.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 3780, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: o.watchFor, font: "Arial", size: 20, color: o.textColor })] })] }),
      ]}))
    ]
  });
}

function luckPillarsTable(pillars) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1800, 2400, 2000, 3160],
    rows: [
      new TableRow({ children: [
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 1800, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Period", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2400, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Luck pillar", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Animal / element", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 3160, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Theme", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
      ]}),
      ...pillars.map(p => new TableRow({ children: [
        new TableCell({ borders: allB, shading: { fill: p.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 1800, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: p.age, font: "Arial", size: 20, bold: p.current, color: p.current ? ACCENT : "000000" })] })] }),
        new TableCell({ borders: allB, shading: { fill: p.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2400, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: p.pillar, font: "Arial", size: 20, bold: p.current })] })] }),
        new TableCell({ borders: allB, shading: { fill: p.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: p.desc, font: "Arial", size: 20 })] })] }),
        new TableCell({ borders: allB, shading: { fill: p.color, type: ShadingType.CLEAR }, margins: cellM, width: { size: 3160, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: p.quality, font: "Arial", size: 20, bold: p.current, color: p.current ? ACCENT : "000000" })] })] }),
      ]}))
    ]
  });
}

function strategicPrioritiesTable(priorities) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2000, 7360],
    rows: [
      new TableRow({ children: [
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Domain", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
        new TableCell({ borders: allB, shading: { fill: ACCENT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 7360, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: "Strategic priority", font: "Arial", size: 20, bold: true, color: "FFFFFF" })] })] }),
      ]}),
      ...priorities.map(p => new TableRow({ children: [
        new TableCell({ borders: allB, shading: { fill: GOLD_LIGHT, type: ShadingType.CLEAR }, margins: cellM, width: { size: 2000, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: p.domain, font: "Arial", size: 20, bold: true, color: GOLD })] })] }),
        new TableCell({ borders: allB, shading: { fill: "FAFAFA", type: ShadingType.CLEAR }, margins: cellM, width: { size: 7360, type: WidthType.DXA }, children: [new Paragraph({ children: [new TextRun({ text: p.priority, font: "Arial", size: 20 })] })] }),
      ]}))
    ]
  });
}

// ── Assemble document ──────────────────────────────────────────────────────
const headerLine = `${subject}  ·  ${dob}, ${tob}  ·  ${location}  ·  ${sex}`;

const doc = new Document({
  numbering: {
    config: [{
      reference: "bullets",
      levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
    }]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: ACCENT },
        paragraph: { spacing: { before: 400, after: 120 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: ACCENT },
        paragraph: { spacing: { before: 300, after: 80 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
    },
    headers: {
      default: new Header({ children: [
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: ACCENT, space: 4 } },
          children: [new TextRun({ text: `BaZi Fortune Report  ·  ${headerLine}`, font: "Arial", size: 18, color: MUTED })]
        })
      ]})
    },
    footers: {
      default: new Footer({ children: [
        new Paragraph({
          border: { top: { style: BorderStyle.SINGLE, size: 2, color: DIVIDER, space: 4 } },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({ text: "Chinese Metaphysics · BaZi Analysis", font: "Arial", size: 18, color: MUTED }),
            new TextRun({ text: "\tPage ", font: "Arial", size: 18, color: MUTED }),
            new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 18, color: MUTED }),
          ]
        })
      ]})
    },
    children: [

      // ── COVER ──────────────────────────────────────────────────────────
      new Paragraph({ spacing: { before: 1440, after: 80 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "四柱命理", font: "Arial", size: 64, bold: true, color: ACCENT })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: "BaZi Fortune Report", font: "Arial", size: 48, bold: true, color: ACCENT })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: "Four Pillars of Destiny — Full Life Reading", font: "Arial", size: 28, color: GOLD })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 8 } }, spacing: { after: 400 }, children: [new TextRun({ text: "", font: "Arial", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300, after: 80 }, children: [new TextRun({ text: "Subject", font: "Arial", size: 22, bold: true, color: MUTED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: subject, font: "Arial", size: 28, bold: true })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: `${dob}  ·  ${tob}  ·  ${location}`, font: "Arial", size: 22, color: MUTED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: sex, font: "Arial", size: 22, color: MUTED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300, after: 60 }, children: [new TextRun({ text: "Day Master", font: "Arial", size: 22, bold: true, color: MUTED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${D.dayMaster?.stem || ''}  ·  ${D.dayMaster?.polarity || ''} · ${D.dayMaster?.archetype || ''}`, font: "Arial", size: 26, bold: true, color: GOLD })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300, after: 60 }, children: [new TextRun({ text: "Current Luck Pillar", font: "Arial", size: 22, bold: true, color: MUTED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: D.currentPillarDetail?.title || '', font: "Arial", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 500 }, children: [new TextRun({ text: `Prepared: ${new Date().toLocaleDateString('en-SG', { month: 'long', year: 'numeric' })}`, font: "Arial", size: 20, color: MUTED, italics: true })] }),

      new Paragraph({ children: [new PageBreak()] }),

      // ── S1: FOUR PILLARS ───────────────────────────────────────────────
      h1("1. The Four Pillars (四柱八字)"),
      body("The BaZi chart is constructed from four pillars — Hour, Day, Month, and Year — each comprising a Heavenly Stem and an Earthly Branch. Together they encode the cosmic energies present at your moment of birth, forming the blueprint of your character, fortune, and destiny."),
      ...sp(1),
      pillarsTable(D.pillars || { hour:{chinese:'',romanized:'',element:'',animal:'',note:''}, day:{chinese:'',romanized:'',element:'',animal:'',note:''}, month:{chinese:'',romanized:'',element:'',animal:'',note:''}, year:{chinese:'',romanized:'',element:'',animal:'',note:''} }),
      ...sp(1),
      h2("1.1 Day Master analysis"),
      body(`Your Day Master is ${D.dayMaster?.stem || ''}, associated with the archetype of ${D.dayMaster?.archetype || ''}.`),
      ...sp(1),
      shadeBox(`${D.dayMaster?.stem || ''} Archetype`, D.dayMaster?.archetype || '', D.dayMaster?.summary || ''),

      divider(),

      // ── S2: FIVE ELEMENTS ──────────────────────────────────────────────
      h1("2. Five Elements Balance (五行)"),
      body("Every BaZi chart is an interplay of five elements cycling through productive and controlling relationships. The balance reveals where you are naturally strong, where you face friction, and what external energies best support you."),
      ...sp(1),
      elementTable(D.elements || []),
      ...sp(1),
      h2("2.1 Favourable and unfavourable elements"),
      ...sp(1),
      favUnfavTable(D.favourable || [], D.unfavourable || []),

      new Paragraph({ children: [new PageBreak()] }),

      // ── S3: CAREER ─────────────────────────────────────────────────────
      h1("3. Career & Life Purpose (事業)"),
      h2("3.1 Career archetype"),
      ...sp(1),
      shadeBox("Career type", D.career?.archetype || '', D.career?.archetypeNote || ''),
      ...sp(1),
      h2("3.2 Strengths in the workplace"),
      ...(D.career?.strengths || []).map(t => bul(t)),
      h2("3.3 Blind spots"),
      ...(D.career?.blindSpots || []).map(t => bul(t)),
      h2(`3.4 Current luck pillar — career implications`),
      ...(D.career?.currentPillarCareer || []).map(t => bul(t)),

      divider(),

      // ── S4: WEALTH ─────────────────────────────────────────────────────
      h1("4. Wealth & Financial Fortune (財運)"),
      h2("4.1 Wealth profile"),
      ...sp(1),
      shadeBox("Wealth pattern", D.wealth?.pattern || '', D.wealth?.patternNote || ''),
      ...sp(1),
      h2("4.2 Wealth behaviour"),
      ...(D.wealth?.behaviours || []).map(t => bul(t)),
      h2("4.3 Upcoming wealth windows"),
      ...(D.wealth?.windows || []).flatMap(w => [
        body(w.year, { bold: true }),
        ...(w.bullets || []).map(t => bul(t)),
      ]),
      ...sp(1),
      ...(D.wealth?.keyYearHighlight ? [shadeBox(D.wealth.keyYearHighlight.title, D.wealth.keyYearHighlight.body, D.wealth.keyYearHighlight.note)] : []),

      new Paragraph({ children: [new PageBreak()] }),

      // ── S5: RELATIONSHIPS ──────────────────────────────────────────────
      h1("5. Relationships & Marriage (感情婚姻)"),
      h2("5.1 Spouse palace"),
      ...sp(1),
      shadeBox(`Spouse Palace — ${D.relationships?.spousePalace || ''}`, D.relationships?.spousePalaceDesc || '', D.relationships?.spousePalaceNote || ''),
      ...sp(1),
      ...(D.relationships?.spouseBullets || []).map(t => bul(t)),
      h2("5.2 Hour pillar — private self"),
      ...(D.relationships?.hourPillarRelationships || []).map(t => bul(t)),
      h2("5.3 Relationship guidance"),
      ...(D.relationships?.guidanceBullets || []).map(t => bul(t)),

      divider(),

      // ── S6: HEALTH ─────────────────────────────────────────────────────
      h1("6. Health & Vitality (健康)"),
      h2("6.1 Constitutional health profile"),
      ...sp(1),
      healthTable(D.health?.organs || []),
      ...sp(1),
      h2("6.2 Health guidance"),
      ...(D.health?.guidance || []).map(t => bul(t)),

      new Paragraph({ children: [new PageBreak()] }),

      // ── S7: LUCK PILLARS ───────────────────────────────────────────────
      h1("7. Ten-Year Luck Pillars (大運)"),
      body(`For a ${sex} born on a ${D.dayMaster?.polarity || ''} day, luck pillars run in the corresponding direction. Each pillar governs approximately 10 years, introducing a distinct environmental energy that interacts with your natal chart.`),
      ...sp(1),
      luckPillarsTable(D.luckPillars || []),
      ...sp(1),
      h2(`7.1 Deep dive — current pillar: ${D.currentPillarDetail?.title || ''}`),
      ...(D.currentPillarDetail?.bullets || []).map(t => bul(t)),
      ...sp(1),
      ...(D.currentPillarDetail?.highlight ? [shadeBox(D.currentPillarDetail.highlight.title, D.currentPillarDetail.highlight.body, D.currentPillarDetail.highlight.note)] : []),
      h2(`7.2 Next pillar preview — ${D.nextPillarPreview?.title || ''}`),
      body(D.nextPillarPreview?.body || ''),

      divider(),

      // ── S8: ANNUAL OUTLOOK ─────────────────────────────────────────────
      h1("8. Annual Outlook (年運)"),
      ...(D.annualOutlook || []).flatMap(y => [
        h2(y.year),
        ...(y.bullets || []).map(t => bul(t)),
        ...(y.highlight ? [...sp(1), shadeBox(y.highlight.title, y.highlight.body, y.highlight.note)] : []),
      ]),

      new Paragraph({ children: [new PageBreak()] }),

      // ── S9: MASTER SUMMARY ─────────────────────────────────────────────
      h1("9. Master Summary — Integrated Reading"),
      h2("9.1 Who you are"),
      body(D.summary?.whoYouAre || ''),
      h2("9.2 Your decade in one paragraph"),
      body(D.summary?.decadeParagraph || ''),
      h2("9.3 Strategic priorities by domain"),
      ...sp(1),
      strategicPrioritiesTable(D.summary?.strategicPriorities || []),
      ...sp(1),
      h2("9.4 Closing reflection"),
      body(D.summary?.closingReflection || '', { italic: true }),
      ...sp(1),
      body(D.summary?.closingMantra || '', { bold: true }),
      ...sp(2),
      divider(),
      body("This reading is prepared based on traditional BaZi (Four Pillars of Destiny) principles of Chinese metaphysics. It is intended as a philosophical and reflective tool, not as a substitute for professional advice in medical, legal, or financial matters.", { muted: true, italic: true }),
    ]
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(output, buf);
  console.log('Done:', output);
});
