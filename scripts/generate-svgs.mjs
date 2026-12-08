#!/usr/bin/env node
// Generates every profile asset (dark + light) into assets/ and rebuilds README.md.
// Zero dependencies. Usage:
//   node scripts/generate-svgs.mjs            -> assets/*.svg + README.md
//   node scripts/generate-svgs.mjs --preview  -> also writes preview.html (git-ignored)
//
// Edit the CONTENT section below, then re-run. README.md is generated: edit it here, not by hand.

import { writeFileSync, readdirSync, unlinkSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');

/* ============================== CONTENT ============================== */

const USER = 'Yossy123';
const OUTPUT_RAW = `https://raw.githubusercontent.com/${USER}/${USER}/output`;

const PROFILE = {
  name: 'Yossy Kusuma',
  role: 'Fullstack Web Developer & AI Business Automation',
  tag: 'フルスタック開発者 // AI AUTOMATION',
  terminal: 'building web apps & automations that run on their own',
  status: 'ONLINE // OPEN TO COLLAB',
  location: 'LOC // INDONESIA',
};

const CONTACTS = [
  { id: 'github', label: 'GitHub', sub: 'github.com/Yossy123', jp: 'ギットハブ', href: 'https://github.com/Yossy123', icon: 'branch' },
  { id: 'mail', label: 'Gmail', sub: 'yossykusuma01@gmail.com', jp: 'メール', href: 'mailto:yossykusuma01@gmail.com', icon: 'mail' },
];

const CARDS = [
  {
    id: 'who', title: 'Who I Am', jp: '自己紹介', kicker: 'WHO I AM',
    text: "Hey, I'm Yossy - a developer from Indonesia who loves building web apps and automations that simplify everyday work. I work at the intersection of web development, AI, and business automation, and I try to learn something new every single day.",
  },
  {
    id: 'what', title: 'What I Do', jp: '専門分野', kicker: 'WHAT I DO',
    text: 'I build fullstack web apps with Laravel and React, and wire up business workflows with n8n and AI. I enjoy turning repetitive manual tasks into systems that run on their own, and understanding how things work under the hood.',
  },
  {
    id: 'vision', title: 'Vision', jp: 'ビジョン', kicker: 'VISION',
    text: 'My goal is to make technology genuinely useful for people and businesses - less busywork, more time for what matters. I want to grow into a builder who ships real products and gives back to open source.',
  },
  {
    id: 'learning', title: 'Learning', jp: '学習中', kicker: 'LEARNING',
    text: 'Laravel, React, Tailwind CSS and full-stack patterns. Experimenting with n8n automations and AI agents to build smarter workflows.',
  },
];

const SECTIONS = {
  connect: { title: 'Connect', jp: 'つながる', no: '01' },
  stats: { title: 'Stats', jp: '統計', no: '02' },
  skills: { title: 'Skill Set', jp: '技術スタック', no: '03' },
};

// icon: skillicons.dev id (theme-switched), 'local:<name>' (generated assets/icon-<name>-*.svg) or a fixed image URL
const SKILLS = [
  ['HTML', 'html'], ['CSS', 'css'], ['JavaScript', 'js'], ['TypeScript', 'ts'], ['PHP', 'php'], ['Python', 'python'], ['Go', 'go'],
  ['React', 'react'], ['Tailwind', 'tailwind'], ['Laravel', 'laravel'], ['Node.js', 'nodejs'], ['MySQL', 'mysql'], ['PostgreSQL', 'postgres'], ['n8n', 'https://cdn.simpleicons.org/n8n/EA4B71'],
  ['OpenAI', 'local:ai'], ['Git', 'git'], ['GitHub', 'github'], ['VS Code', 'vscode'], ['Linux', 'linux'],
];
const SKILLS_PER_ROW = 7;

const FOOTER = {
  line: "Thanks for stopping by. Let's build something together",
  jp: 'ありがとう // SEE YOU IN THE NEXT COMMIT',
};

/* ============================== THEMES ============================== */

const THEMES = {
  dark: {
    name: 'Neo-Tokyo Midnight', place: 'ネオ東京 // 夜',
    bg: '#0B0E1A', surface: '#111629', border: '#263056',
    a1: '#FF6EC7', a2: '#38BDF8', a3: '#A855F7',
    text: '#F1F5F9', text2: '#CBD5E1', muted: '#94A3B8',
    ok: '#34D399',
    sky: ['#05070F', '#0B0E1A', '#151A3A', '#2A1747'],
    cityFar: '#141B3D', cityNear: '#0C1128', hill: '#070A15',
    windows: ['#38BDF8', '#FF6EC7', '#FDE68A', '#A855F7'],
    torii: '#0A0D1C', toriiTop: '#0A0D1C', toriiStroke: '#FF6EC7',
    petal: ['#FF6EC7', '#F9A8D4', '#FBCFE8', '#E879F9'],
    tree: '#1A1033', bloom: ['#FF6EC7', '#C026D3', '#F9A8D4'],
    panel: '#111629', panelOpacity: 0.78, grid: '#263056',
  },
  light: {
    name: 'Kyoto Spring Daylight', place: '京都 // 春',
    bg: '#F8FAFC', surface: '#FFFFFF', blush: '#FFF5F9', border: '#E2E8F0', borderPink: '#FBCFE8',
    a1: '#EC4899', a2: '#0284C7', a3: '#6366F1',
    text: '#0F172A', text2: '#334155', muted: '#64748B',
    ok: '#059669',
    sky: ['#4BA8EE', '#8CCBF5', '#CDE9FB', '#FFE1EE'],
    cityFar: '#A9BEE6', cityNear: '#8DA5D8', hill: '#F9C4DC',
    windows: ['#FFFFFF'],
    torii: '#E0434F', toriiTop: '#2B1E2A', toriiStroke: '#B91C3C',
    petal: ['#F472B6', '#F9A8D4', '#EC4899', '#FBCFE8'],
    tree: '#7C4A5A', bloom: ['#F9A8D4', '#F472B6', '#FBCFE8'],
    panel: '#FFFFFF', panelOpacity: 0.8, grid: '#FFFFFF',
  },
};

const SANS = "'Segoe UI', Inter, system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, 'Noto Sans JP', 'Hiragino Sans', sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, 'DejaVu Sans Mono', monospace";
const MONO_EM = 0.6; // advance width of most monospace fonts, in em

/* ============================== HELPERS ============================== */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n) => +n.toFixed(1);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrap(text, max) {
  const lines = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

const css = (s) => s.replace(/\s*\n\s*/g, ' ').trim();

function svg(w, h, label, style, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${css(style)}</style>
${body}
</svg>
`;
}

const PETAL = 'M0,-7 L1.6,-5.2 C4.5,-7.5 7.5,-3 5.2,2.2 C3.6,6 1.2,8.2 0,9 C-1.2,8.2 -3.6,6 -5.2,2.2 C-7.5,-3 -4.5,-7.5 -1.6,-5.2 Z';

const PETAL_CSS = (fall) => `
@keyframes fallA{0%{transform:translate(0,0)}25%{transform:translate(26px,${f1(fall * 0.25)}px)}50%{transform:translate(-12px,${f1(fall * 0.5)}px)}75%{transform:translate(20px,${f1(fall * 0.75)}px)}100%{transform:translate(4px,${fall}px)}}
@keyframes fallB{0%{transform:translate(0,0)}25%{transform:translate(-22px,${f1(fall * 0.25)}px)}50%{transform:translate(14px,${f1(fall * 0.5)}px)}75%{transform:translate(-26px,${f1(fall * 0.75)}px)}100%{transform:translate(-8px,${fall}px)}}
@keyframes spin{0%{transform:rotate(0) scaleX(1)}50%{transform:rotate(180deg) scaleX(.3)}100%{transform:rotate(360deg) scaleX(1)}}
`;

// Falling sakura petals. Each petal is drawn at the origin so rotation spins it in place.
function petals(t, { count, width, top = -20, seed, minS = 0.7, maxS = 1.5, minD = 9, maxD = 18, opacity = 0.9 }) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = f1(r() * width);
    const s = f1(minS + r() * (maxS - minS));
    const dur = f1(minD + r() * (maxD - minD));
    const delay = f1(-r() * dur);
    const sd = f1(3 + r() * 5);
    const fill = t.petal[i % t.petal.length];
    const anim = r() > 0.5 ? 'fallA' : 'fallB';
    out += `<g transform="translate(${x} ${top})"><g style="animation:${anim} ${dur}s linear ${delay}s infinite"><g style="animation:spin ${sd}s linear ${delay}s infinite"><use href="#petal" transform="scale(${s})" fill="${fill}" opacity="${f1(opacity - r() * 0.3)}"/></g></g></g>`;
  }
  return out;
}

function corners(x, y, w, h, len, color, sw = 2) {
  const p = [
    `M${x} ${y + len}V${y}H${x + len}`,
    `M${x + w - len} ${y}H${x + w}V${y + len}`,
    `M${x + w} ${y + h - len}V${y + h}H${x + w - len}`,
    `M${x + len} ${y + h}H${x}V${y + h - len}`,
  ];
  return `<path d="${p.join('')}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="square"/>`;
}

/* ============================== BANNER ============================== */

function banner(mode) {
  const t = THEMES[mode];
  const dark = mode === 'dark';
  const W = 1000, H = 380;
  const r = rng(dark ? 7 : 11);

  // --- sky ornaments
  let sky = '';
  if (dark) {
    for (let i = 0; i < 90; i++) {
      const x = f1(r() * W), y = f1(r() * 270), rad = f1(0.4 + r() * 1.3);
      const tw = r() < 0.45 ? ` class="tw" style="animation-duration:${f1(2 + r() * 4)}s;animation-delay:${f1(-r() * 5)}s"` : '';
      sky += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${r() < 0.15 ? t.a2 : '#FFFFFF'}" opacity="${f1(0.4 + r() * 0.6)}"${tw}/>`;
    }
    // aurora
    sky += `<g filter="url(#blur)"><ellipse class="aur" cx="300" cy="70" rx="320" ry="46" fill="${t.a3}" opacity=".45"/><ellipse class="aur" style="animation-delay:-6s" cx="640" cy="40" rx="280" ry="36" fill="${t.a2}" opacity=".35"/><ellipse class="aur" style="animation-delay:-3s" cx="140" cy="150" rx="200" ry="30" fill="${t.a1}" opacity=".22"/></g>`;
    // moon
    sky += `<circle cx="812" cy="96" r="130" fill="url(#moonGlow)"/><circle cx="812" cy="96" r="42" fill="#FCE7F3"/><circle cx="798" cy="86" r="8" fill="#F5D0E6" opacity=".7"/><circle cx="826" cy="108" r="5" fill="#F5D0E6" opacity=".6"/><circle cx="822" cy="80" r="3.5" fill="#F5D0E6" opacity=".6"/>`;
    // shooting stars
    const meteors = [[420, 20, 7, 0], [980, 10, 9, -3.5], [720, 0, 11, -7], [260, 30, 13, -10]];
    for (const [x, y, d, del] of meteors) {
      sky += `<g transform="translate(${x} ${y})"><g class="meteor" style="animation-duration:${d}s;animation-delay:${del}s"><line x1="0" y1="0" x2="110" y2="-52" stroke="url(#meteor)" stroke-width="2" stroke-linecap="round"/><circle r="2" fill="#FFFFFF"/></g></g>`;
    }
  } else {
    // sun + rays
    sky += `<circle cx="880" cy="64" r="260" fill="url(#sunGlow)"/>`;
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, b = a + 0.07;
      rays += `<path d="M0 0L${f1(Math.cos(a) * 560)} ${f1(Math.sin(a) * 560)}L${f1(Math.cos(b) * 560)} ${f1(Math.sin(b) * 560)}Z"/>`;
    }
    sky += `<g transform="translate(880 64)"><g class="rays" fill="#FFFFFF" opacity=".22">${rays}</g></g>`;
    sky += `<circle cx="880" cy="64" r="34" fill="#FFFDF5"/><circle cx="880" cy="64" r="34" fill="none" stroke="#FFFFFF" stroke-width="6" opacity=".6"/>`;
    // clouds
    const clouds = [[40, 0.9, 120, -20], [120, 0.6, 90, -70], [190, 1.1, 150, -40], [70, 0.5, 100, -95], [150, 0.75, 130, -5]];
    for (const [y, s, dur, del] of clouds) {
      sky += `<g transform="translate(0 ${y})"><g class="drift" style="animation-duration:${dur}s;animation-delay:${del}s"><use href="#cloud" transform="scale(${s})"/></g></g>`;
    }
  }

  // --- city skyline
  const city = (fill, minH, maxH, base, lights, opacity) => {
    let x = -10, out = `<g fill="${fill}" opacity="${opacity}">`, win = '';
    while (x < W + 10) {
      const bw = 16 + r() * 34, bh = minH + r() * (maxH - minH);
      out += `<rect x="${f1(x)}" y="${f1(base - bh)}" width="${f1(bw + 1)}" height="${f1(bh + 2)}"/>`;
      if (r() < 0.25) out += `<rect x="${f1(x + bw / 2 - 1)}" y="${f1(base - bh - 14)}" width="2" height="14"/>`;
      if (lights) {
        for (let wy = base - bh + 8; wy < base - 6; wy += 9) {
          for (let wx = x + 4; wx < x + bw - 5; wx += 7) {
            if (r() < 0.16) {
              const c = t.windows[Math.floor(r() * t.windows.length)];
              const blink = r() < 0.3 ? ` class="win" style="animation-duration:${f1(3 + r() * 6)}s;animation-delay:${f1(-r() * 6)}s"` : '';
              win += `<rect x="${f1(wx)}" y="${f1(wy)}" width="2.5" height="3.5" fill="${c}" opacity="${dark ? 0.85 : 0.7}"${blink}/>`;
            }
          }
        }
      }
      x += bw + 1 + r() * 4;
    }
    return out + '</g>' + win;
  };
  const skyline = city(t.cityFar, 40, 125, H - 22, true, dark ? 1 : 0.6) + city(t.cityNear, 15, 70, H - 10, dark, dark ? 1 : 0.55);

  // --- trees
  const tree = (x, y, s) => {
    const tr = rng(Math.round(x * 13));
    let blobs = '';
    for (let i = 0; i < 9; i++) {
      blobs += `<circle cx="${f1((tr() - 0.5) * 70)}" cy="${f1(-40 - tr() * 36)}" r="${f1(14 + tr() * 12)}" fill="${t.bloom[i % t.bloom.length]}" opacity="${dark ? f1(0.25 + tr() * 0.25) : f1(0.75 + tr() * 0.25)}"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0L-2 -40L-14 -60M-2 -40L10 -64M-1 -48L2 -72" stroke="${t.tree}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-4 0L-3 -40L3 -40L4 0Z" fill="${t.tree}"/>${blobs}</g>`;
  };

  // --- torii
  const cx = 812, by = 352;
  const torii = `<g ${dark ? 'filter="url(#glow)"' : ''}>
<g fill="${t.torii}" stroke="${t.toriiStroke}" stroke-width="${dark ? 1.4 : 0.8}">
<rect x="${cx - 69}" y="${by - 150}" width="14" height="160"/><rect x="${cx + 55}" y="${by - 150}" width="14" height="160"/>
<rect x="${cx - 90}" y="${by - 118}" width="180" height="9"/>
<rect x="${cx - 5}" y="${by - 142}" width="10" height="26"/>
<rect x="${cx - 96}" y="${by - 150}" width="192" height="9"/>
</g>
<path d="M${cx - 116} ${by - 170}Q${cx} ${by - 150} ${cx + 116} ${by - 170}L${cx + 106} ${by - 156}Q${cx} ${by - 140} ${cx - 106} ${by - 156}Z" fill="${t.toriiTop}" stroke="${t.toriiStroke}" stroke-width="${dark ? 1.4 : 0.8}"/>
</g>`;
  const holo = `<g transform="translate(${cx} ${by - 58})"><g class="float">
<ellipse rx="44" ry="11" fill="none" stroke="${t.a2}" stroke-width="1.6" stroke-dasharray="10 6" class="ring" opacity=".9"/>
<ellipse rx="30" ry="7" fill="none" stroke="${t.a1}" stroke-width="1.4" stroke-dasharray="4 5" class="ring rev" opacity=".9"/>
<ellipse cy="-24" rx="20" ry="5" fill="none" stroke="${t.a3}" stroke-width="1.2" opacity=".7"/>
<text y="-20" text-anchor="middle" font-family="${MONO}" font-size="15" font-weight="700" fill="${t.a2}">&lt;/&gt;</text>
</g></g>`;

  const hill = `<path d="M0 ${H}V${H - 26}Q240 ${H - 50} 500 ${H - 30}T1000 ${H - 34}V${H}Z" fill="${t.hill}"/>` +
    (dark ? `<path d="M0 ${H - 26}Q240 ${H - 50} 500 ${H - 30}T1000 ${H - 34}" fill="none" stroke="${t.a1}" stroke-width="1.2" opacity=".55"/>` : `<path d="M0 ${H - 12}Q300 ${H - 30} 620 ${H - 14}T1000 ${H - 16}V${H}H0Z" fill="#F7A9CD" opacity=".7"/>`);

  // --- text panel
  const px = 40, py = 50, pw = 572, ph = 280, tx = 72;
  const typed = PROFILE.terminal;
  const fs = 14, cw = fs * MONO_EM, tStart = tx + 3 * cw + 4, N = typed.length;
  const widths = Array.from({ length: N + 1 }, (_, i) => f1(i * cw));
  const kt = widths.map((_, i) => f1((i / N) * 0.55).toFixed(3));
  const typeAnim = (attr, offset) => `<animate attributeName="${attr}" dur="11s" repeatCount="indefinite" calcMode="discrete" values="${[...widths, 0].map((w) => f1(w + offset)).join(';')}" keyTimes="${[...kt, '0.9'].join(';')}"/>`;

  const panel = `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="18" fill="${t.panel}" fill-opacity="${t.panelOpacity}" stroke="${dark ? t.border : t.borderPink}" stroke-width="1.5"/>
<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="18" fill="none" stroke="url(#edge)" stroke-width="2" pathLength="1000" stroke-dasharray="120 880" class="edge"/>
${corners(px + 12, py + 12, pw - 24, ph - 24, 14, t.a2, 1.6)}
<rect x="${tx}" y="${py + 34}" width="4" height="16" fill="${t.a1}"/>
<text x="${tx + 14}" y="${py + 47}" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${t.a2}" font-weight="600">${esc(PROFILE.tag)}</text>
<text x="${tx - 2}" y="${py + 112}" font-family="${SANS}" font-size="60" font-weight="800" fill="url(#nameGrad)" letter-spacing="-1">${esc(PROFILE.name)}</text>
<text x="${tx}" y="${py + 146}" font-family="${SANS}" font-size="17" font-weight="600" fill="${t.text}">${esc(PROFILE.role)}</text>
<line x1="${tx}" y1="${py + 168}" x2="${px + pw - 32}" y2="${py + 168}" stroke="${t.border}" stroke-width="1"/>
<rect x="${tx}" y="${py + 167}" width="120" height="2" fill="url(#scanH)" class="sweep"/>
<text x="${tx}" y="${py + 202}" font-family="${MONO}" font-size="${fs}" fill="${t.a1}" font-weight="700">~$</text>
<text x="${tStart}" y="${py + 202}" font-family="${MONO}" font-size="${fs}" fill="${t.text2}" textLength="${f1(N * cw)}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typeClip)">${esc(typed)}</text>
<rect x="${tStart}" y="${py + 190}" width="${f1(cw)}" height="16" fill="${t.a2}" class="cursor">${typeAnim('x', tStart)}</rect>
<rect x="${tx}" y="${py + 222}" width="246" height="30" rx="15" fill="${t.ok}" fill-opacity=".12" stroke="${t.ok}" stroke-opacity=".55"/>
<circle cx="${tx + 18}" cy="${py + 237}" r="4.5" fill="${t.ok}" class="ping"/><circle cx="${tx + 18}" cy="${py + 237}" r="4.5" fill="${t.ok}"/>
<text x="${tx + 32}" y="${py + 241.5}" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="1.2" fill="${t.ok}">${esc(PROFILE.status)}</text>
<text x="${tx + 264}" y="${py + 241.5}" font-family="${MONO}" font-size="12" letter-spacing="1.2" fill="${t.muted}">${esc(PROFILE.location)}</text>`;

  const defs = `<defs>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="20"/></clipPath>
<clipPath id="typeClip"><rect x="${tStart}" y="${py + 186}" height="22" width="0">${typeAnim('width', 0)}</rect></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${t.sky.map((c, i) => `<stop offset="${f1(i / (t.sky.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>
<linearGradient id="nameGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.a1}"/><stop offset=".55" stop-color="${t.a3}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>
<linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>
<linearGradient id="scanH" x1="0" x2="1"><stop offset="0" stop-color="${t.a2}" stop-opacity="0"/><stop offset=".5" stop-color="${t.a2}"/><stop offset="1" stop-color="${t.a1}" stop-opacity="0"/></linearGradient>
<linearGradient id="scanV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.a2}" stop-opacity="0"/><stop offset="1" stop-color="${t.a2}" stop-opacity=".18"/></linearGradient>
<linearGradient id="meteor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${t.a2}" stop-opacity="0"/></linearGradient>
<radialGradient id="moonGlow"><stop offset="0" stop-color="#F9A8D4" stop-opacity=".45"/><stop offset=".4" stop-color="${t.a3}" stop-opacity=".15"/><stop offset="1" stop-color="${t.a3}" stop-opacity="0"/></radialGradient>
<radialGradient id="sunGlow"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".25" stop-color="#FFF7D6" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
<filter id="blur" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="28"/></filter>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${t.grid}" stroke-width=".6"/></pattern>
<path id="petal" d="${PETAL}"/>
<g id="cloud"><path d="M20 70Q0 70 4 54Q8 38 30 42Q32 18 60 18Q80 2 108 16Q130 4 150 26Q178 22 182 46Q206 50 200 70Z" fill="#FFFFFF"/><path d="M20 70Q60 58 110 64Q160 56 200 70Z" fill="#D7E9FA"/></g>
</defs>`;

  const style = `
.tw{animation:tw 3s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.15}50%{opacity:1}}
.aur{animation:aur 14s ease-in-out infinite}@keyframes aur{0%,100%{transform:translateX(0);opacity:.3}50%{transform:translateX(50px);opacity:.75}}
.meteor{opacity:0;animation:meteor 9s ease-in infinite}@keyframes meteor{0%{transform:translate(0,0);opacity:0}2%{opacity:1}11%{transform:translate(-330px,156px);opacity:0}100%{transform:translate(-330px,156px);opacity:0}}
.rays{animation:rays 90s linear infinite,shimmer 6s ease-in-out infinite}@keyframes rays{to{transform:rotate(360deg)}}@keyframes shimmer{0%,100%{opacity:.12}50%{opacity:.3}}
.drift{animation:drift 120s linear infinite}@keyframes drift{from{transform:translateX(-260px)}to{transform:translateX(1060px)}}
.win{animation:win 5s steps(1) infinite}@keyframes win{0%,100%{opacity:.85}50%{opacity:.1}}
.float{animation:float 5s ease-in-out infinite}@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
.ring{animation:dash 6s linear infinite}.rev{animation-direction:reverse}@keyframes dash{to{stroke-dashoffset:-160}}
.edge{animation:edge 9s linear infinite}@keyframes edge{to{stroke-dashoffset:-1000}}
.sweep{animation:sweep 4s ease-in-out infinite}@keyframes sweep{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(${pw - 150}px);opacity:0}}
.cursor{animation:blink 1s steps(1) infinite}@keyframes blink{0%{opacity:1}50%{opacity:0}}
.ping{transform-box:fill-box;transform-origin:center;animation:ping 1.8s ease-out infinite}@keyframes ping{0%{transform:scale(1);opacity:.8}100%{transform:scale(3);opacity:0}}
.scan{animation:scan 7s linear infinite}@keyframes scan{from{transform:translateY(-60px)}to{transform:translateY(${H}px)}}
${PETAL_CSS(H + 60)}`;

  const body = `${defs}
<g clip-path="url(#frame)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<rect width="${W}" height="${H}" fill="url(#grid)" opacity="${dark ? 0.35 : 0.25}"/>
${sky}
${skyline}
${tree(660, H - 30, 0.9)}${tree(965, H - 30, 1.05)}
${torii}
${holo}
${hill}
${petals(t, { count: 22, width: W, seed: dark ? 3 : 5 })}
${panel}
<rect y="0" width="${W}" height="60" fill="url(#scanV)" class="scan"/>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="19.5" fill="none" stroke="${dark ? t.border : t.borderPink}" stroke-width="1.5"/>
${corners(14, 14, W - 28, H - 28, 22, t.a1, 2)}
<text x="${W - 34}" y="40" text-anchor="end" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${dark ? t.a2 : t.a3}" font-weight="700">${esc(t.place)}</text>`;

  return svg(W, H, `${PROFILE.name} - ${PROFILE.role}`, style, body);
}

/* ============================== CARDS ============================== */

const CARD_ACCENTS = [['a1', 'a3'], ['a2', 'a1'], ['a3', 'a2'], ['a1', 'a2']];

function card(mode, c, i) {
  const t = THEMES[mode];
  const dark = mode === 'dark';
  const [ka, kb] = CARD_ACCENTS[i % CARD_ACCENTS.length];
  const A = t[ka], B = t[kb];
  const W = 1000;
  const lines = wrap(c.text, 66);
  const LH = 30, top = 108;
  const H = Math.max(196, top + (lines.length - 1) * LH + 42);
  const LC = 190; // left column width
  const no = String(i + 1).padStart(2, '0');
  const total = String(CARDS.length).padStart(2, '0');
  const r = rng(100 + i * 7 + (dark ? 0 : 50));

  let dots = '';
  for (let k = 0; k < 7; k++) {
    const x = f1(760 + r() * 220), y = f1(30 + r() * (H - 50));
    const s = f1(0.5 + r() * 0.5);
    dots += `<g transform="translate(${x} ${y})"><g class="rise" style="animation-duration:${f1(5 + r() * 5)}s;animation-delay:${f1(-r() * 8)}s"><use href="#petal" transform="scale(${s})" fill="${k % 2 ? A : B}" opacity=".5"/></g></g>`;
  }

  const style = `
.edge{animation:edge 10s linear infinite}@keyframes edge{to{stroke-dashoffset:-1000}}
.ping{transform-box:fill-box;transform-origin:center;animation:ping 2s ease-out infinite}@keyframes ping{0%{transform:scale(1);opacity:.9}100%{transform:scale(3.2);opacity:0}}
.rise{animation:rise 7s ease-in-out infinite}@keyframes rise{0%{transform:translate(0,14px) rotate(0);opacity:0}30%{opacity:1}100%{transform:translate(-18px,-34px) rotate(200deg);opacity:0}}
.flow{animation:flow 3.5s linear infinite}@keyframes flow{from{transform:translateY(-60px)}to{transform:translateY(${H}px)}}
.glow{animation:glow 6s ease-in-out infinite}@keyframes glow{0%,100%{opacity:.35}50%{opacity:.8}}`;

  const body = `<defs>
<clipPath id="shape"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>
<clipPath id="col"><rect x="${LC - 1}" y="22" width="2" height="${H - 44}"/></clipPath>
<linearGradient id="num" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${A}"/><stop offset="1" stop-color="${B}"/></linearGradient>
<linearGradient id="edgeG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${A}"/><stop offset="1" stop-color="${B}"/></linearGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A}" stop-opacity="0"/><stop offset=".5" stop-color="${A}"/><stop offset="1" stop-color="${B}" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="${A}" stop-opacity="${dark ? 0.22 : 0.14}"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient>
<path id="petal" d="${PETAL}"/>
</defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="${dark ? t.surface : t.surface}" stroke="${dark ? t.border : t.borderPink}" stroke-width="1.5"/>
<g clip-path="url(#shape)">
<rect width="${LC}" height="${H}" fill="${A}" opacity="${dark ? 0.07 : 0.06}"/>
<circle cx="${W - 40}" cy="10" r="240" fill="url(#halo)" class="glow"/>
${dots}
</g>
<rect x="${LC - 0.5}" y="22" width="1" height="${H - 44}" fill="${dark ? t.border : t.borderPink}"/>
<g clip-path="url(#col)"><rect x="${LC - 1}" y="0" width="2" height="60" fill="url(#beam)" class="flow"/></g>
<text x="40" y="${f1(H / 2 - 6)}" font-family="${SANS}" font-size="56" font-weight="800" fill="url(#num)" letter-spacing="-2">${no}</text>
<text x="42" y="${f1(H / 2 + 26)}" font-family="${SANS}" font-size="16" font-weight="600" letter-spacing="3" fill="${t.text2}">${esc(c.jp)}</text>
<text x="42" y="${f1(H / 2 + 50)}" font-family="${MONO}" font-size="11" letter-spacing="1.5" fill="${A}">// ${esc(c.kicker)}</text>
<circle cx="${LC + 38}" cy="57" r="5" fill="${A}" class="ping"/><circle cx="${LC + 38}" cy="57" r="5" fill="${A}"/>
<text x="${LC + 56}" y="65" font-family="${SANS}" font-size="25" font-weight="700" fill="${t.text}">${esc(c.title)}</text>
<text x="${W - 36}" y="62" text-anchor="end" font-family="${MONO}" font-size="12" letter-spacing="1.5" fill="${t.muted}">${no} // ${esc(c.jp)}  [ ${no} / ${total} ]</text>
${lines.map((l, k) => `<text x="${LC + 38}" y="${top + k * LH}" font-family="${SANS}" font-size="18" fill="${t.text2}">${esc(l)}</text>`).join('\n')}
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="none" stroke="url(#edgeG)" stroke-width="2" pathLength="1000" stroke-dasharray="110 890" stroke-linecap="round" class="edge" style="animation-delay:${-i * 2.5}s"/>`;

  return svg(W, H, c.title, style, body);
}

/* ============================== SECTION HEADER ============================== */

function header(mode, key) {
  const t = THEMES[mode];
  const s = SECTIONS[key];
  const W = 1000, H = 84, y = 54;
  const x0 = 44 + s.title.length * 17 + 28;
  const x1 = 944;
  const style = `
.sweep{animation:sweep 3.6s cubic-bezier(.6,0,.4,1) infinite}@keyframes sweep{from{transform:translateX(-180px)}to{transform:translateX(${x1 - x0 + 40}px)}}
.spin{transform-box:fill-box;transform-origin:center;animation:spin 6s linear infinite}@keyframes spin{to{transform:rotate(405deg)}}
.d{animation:d 1.5s ease-in-out infinite}@keyframes d{0%,100%{opacity:.2}50%{opacity:1}}`;
  const body = `<defs>
<clipPath id="line"><rect x="${x0}" y="${y - 3}" width="${x1 - x0}" height="6"/></clipPath>
<linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="${t.a1}" stop-opacity="0"/><stop offset=".6" stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>
<linearGradient id="base" x1="0" x2="1"><stop offset="0" stop-color="${t.a1}" stop-opacity=".7"/><stop offset=".35" stop-color="${mode === 'dark' ? t.border : t.borderPink}"/><stop offset="1" stop-color="${mode === 'dark' ? t.border : t.border}"/></linearGradient>
</defs>
<rect x="14" y="${y - 8}" width="16" height="16" fill="none" stroke="${t.a1}" stroke-width="2" transform="rotate(45 22 ${y})"/>
<rect x="18" y="${y - 4}" width="8" height="8" fill="${t.a2}" class="spin"/>
<text x="44" y="${y - 26}" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${t.a1}" font-weight="600">${s.no} ・ ${esc(s.jp)}</text>
<text x="44" y="${y + 9}" font-family="${SANS}" font-size="27" font-weight="800" fill="${t.text}">${esc(s.title)}</text>
<rect x="${x0}" y="${y - 0.75}" width="${x1 - x0}" height="1.5" fill="url(#base)"/>
<g clip-path="url(#line)"><rect x="${x0}" y="${y - 2}" width="180" height="4" rx="2" fill="url(#sg)" class="sweep"/></g>
${[0, 1, 2].map((k) => `<circle cx="${x1 + 14 + k * 14}" cy="${y}" r="3.2" fill="${k === 1 ? t.a2 : t.a1}" class="d" style="animation-delay:${k * 0.25}s"/>`).join('')}`;
  return svg(W, H, s.title, style, body);
}

/* ============================== CONNECT BADGES ============================== */

const ICONS = {
  branch: (c) => `<g fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><circle cx="-7" cy="-11" r="3.6"/><circle cx="-7" cy="11" r="3.6"/><circle cx="8" cy="-5" r="3.6"/><path d="M-7 -7.4V7.4M8 -1.4C8 6 -7 2 -7 7.4"/></g>`,
  mail: (c) => `<g fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"><rect x="-13" y="-9.5" width="26" height="19" rx="3"/><path d="M-12 -7L0 2L12 -7"/></g>`,
};

function badge(mode, b, i) {
  const t = THEMES[mode];
  const dark = mode === 'dark';
  const W = 480, H = 96;
  const A = i % 2 ? t.a2 : t.a1, B = i % 2 ? t.a3 : t.a2;
  const style = `
.edge{animation:edge 7s linear infinite}@keyframes edge{to{stroke-dashoffset:-1000}}
.nudge{animation:nudge 1.8s ease-in-out infinite}@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(5px,-5px)}}
.halo{transform-box:fill-box;transform-origin:center;animation:halo 2.6s ease-out infinite}@keyframes halo{0%{transform:scale(1);opacity:.6}100%{transform:scale(1.5);opacity:0}}`;
  const body = `<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${A}"/><stop offset="1" stop-color="${B}"/></linearGradient></defs>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="${dark ? t.surface : t.surface}" stroke="${dark ? t.border : t.borderPink}" stroke-width="1.5"/>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="18" fill="none" stroke="url(#g)" stroke-width="2" pathLength="1000" stroke-dasharray="120 880" class="edge" style="animation-delay:${-i * 3}s"/>
<circle cx="52" cy="48" r="28" fill="none" stroke="${A}" stroke-width="1.5" class="halo"/>
<circle cx="52" cy="48" r="28" fill="${A}" fill-opacity="${dark ? 0.14 : 0.1}" stroke="${A}" stroke-width="1.5"/>
<g transform="translate(52 48)">${ICONS[b.icon](A)}</g>
<text x="98" y="42" font-family="${SANS}" font-size="21" font-weight="700" fill="${t.text}">${esc(b.label)}</text>
<text x="98" y="67" font-family="${MONO}" font-size="14" fill="${t.text2}">${esc(b.sub)}</text>
<text x="${W - 26}" y="28" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1.5" fill="${t.muted}">${esc(b.jp)}</text>
<g transform="translate(${W - 44} 62)"><g class="nudge"><path d="M-7 7L7 -7M-3 -7H7V3" fill="none" stroke="${A}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  return svg(W, H, `${b.label}: ${b.sub}`, style, body);
}

/* ============================== FOOTER ============================== */

function footer(mode) {
  const t = THEMES[mode];
  const dark = mode === 'dark';
  const W = 1000, H = 170;
  const wave = (amp, period, y) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < W + period * 2; x += period) d += `Q${x + period / 4} ${y - amp} ${x + period / 2} ${y}T${x + period} ${y}`;
    return d + `V${H}H0Z`;
  };
  const style = `
.w1{animation:wv 9s linear infinite}.w2{animation:wv 14s linear infinite reverse}.w3{animation:wv 20s linear infinite}
@keyframes wv{from{transform:translateX(0)}to{transform:translateX(-240px)}}
${PETAL_CSS(H + 40)}`;
  const body = `<defs>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>
<linearGradient id="g1" x1="0" x2="1"><stop offset="0" stop-color="${t.a1}"/><stop offset=".5" stop-color="${t.a3}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>
<linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>
<path id="petal" d="${PETAL}"/>
</defs>
<g clip-path="url(#frame)">
<path d="${wave(10, 240, H - 44)}" fill="url(#g1)" opacity="${dark ? 0.18 : 0.14}" class="w3"/>
<path d="${wave(8, 240, H - 30)}" fill="url(#g1)" opacity="${dark ? 0.3 : 0.24}" class="w2"/>
<path d="${wave(6, 120, H - 16)}" fill="url(#g1)" opacity="${dark ? 0.55 : 0.5}" class="w1"/>
${petals(t, { count: 12, width: W, seed: dark ? 21 : 23, minS: 0.6, maxS: 1.2, minD: 7, maxD: 13, opacity: 0.8 })}
</g>
<text x="${W / 2}" y="52" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="700" fill="${t.text}">${esc(FOOTER.line)}</text>
<text x="${W / 2}" y="82" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="2.5" fill="url(#tg)" font-weight="600">${esc(FOOTER.jp)}</text>`;
  return svg(W, H, FOOTER.line, style, body);
}

/* ============================== SKILL ICONS ============================== */

// Generic AI sparkle tile, sized and styled like skillicons.dev tiles (used for OpenAI).
function aiIcon(mode) {
  const dark = mode === 'dark';
  const star = (cx, cy, r) => `M${cx} ${cy - r}C${cx + r * 0.15} ${cy - r * 0.15} ${cx + r * 0.15} ${cy - r * 0.15} ${cx + r} ${cy}C${cx + r * 0.15} ${cy + r * 0.15} ${cx + r * 0.15} ${cy + r * 0.15} ${cx} ${cy + r}C${cx - r * 0.15} ${cy + r * 0.15} ${cx - r * 0.15} ${cy + r * 0.15} ${cx - r} ${cy}C${cx - r * 0.15} ${cy - r * 0.15} ${cx - r * 0.15} ${cy - r * 0.15} ${cx} ${cy - r}Z`;
  const style = `.s{transform-box:fill-box;transform-origin:center;animation:s 2.4s ease-in-out infinite}@keyframes s{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.6);opacity:.5}}`;
  const body = `<rect width="256" height="256" rx="60" fill="${dark ? '#242938' : '#F4F2ED'}"/>
<path d="${star(112, 136, 72)}" fill="#74AA9C"/>
<path d="${star(184, 70, 30)}" fill="${dark ? '#A7F3D0' : '#10A37F'}" class="s"/>`;
  return svg(256, 256, 'AI', style, body).replace('width="256" height="256" viewBox', 'width="48" height="48" viewBox');
}

/* ============================== README ============================== */

const A = (name, mode) => `assets/${name}-${mode}.svg`;

// mode: 'readme' (theme-switching <picture>) | 'dark' | 'light' (single variant, for preview)
function pic(mode, dark, light, alt, attrs = 'width="100%"') {
  if (mode === 'dark') return `<img src="${dark}" ${attrs} alt="${esc(alt)}"/>`;
  if (mode === 'light') return `<img src="${light}" ${attrs} alt="${esc(alt)}"/>`;
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${dark}"/>
  <source media="(prefers-color-scheme: light)" srcset="${light}"/>
  <img src="${light}" ${attrs} alt="${esc(alt)}"/>
</picture>`;
}
const local = (mode, name, alt, attrs) => pic(mode, A(name, 'dark'), A(name, 'light'), alt, attrs);

function skillCell(mode, [label, icon]) {
  let img;
  if (icon.startsWith('local:')) img = local(mode, `icon-${icon.slice(6)}`, label, 'width="48"');
  else if (icon.startsWith('http')) img = `<img src="${icon}" width="48" alt="${esc(label)}"/>`;
  else {
    const u = (th) => `https://skillicons.dev/icons?i=${icon}&amp;theme=${th}`;
    img = pic(mode, u('dark'), u('light'), label, 'width="48"');
  }
  return `<td align="center" width="110">${img}<br/><sub>${esc(label)}</sub></td>`;
}

function renderBody(mode) {
  const rows = [];
  for (let i = 0; i < SKILLS.length; i += SKILLS_PER_ROW) {
    const row = SKILLS.slice(i, i + SKILLS_PER_ROW).map((s) => skillCell(mode, s));
    while (row.length < SKILLS_PER_ROW) row.push('<td align="center" width="110"></td>');
    rows.push(`  <tr>\n    ${row.join('\n    ')}\n  </tr>`);
  }
  return `<div align="center">

${local(mode, 'banner', `${PROFILE.name} - ${PROFILE.role}`)}

<br/><br/>

${CARDS.map((c) => local(mode, `card-${c.id}`, c.title)).join('\n')}

<br/>

${local(mode, 'h-connect', 'Connect')}

${CONTACTS.map((c) => `<a href="${c.href}">${local(mode, `connect-${c.id}`, `${c.label}: ${c.sub}`, 'width="48%"')}</a>`).join('\n')}

<br/>

${local(mode, 'h-stats', 'Stats')}

${pic(mode, `${OUTPUT_RAW}/profile-3d-contrib/profile-night-view.svg`, `${OUTPUT_RAW}/profile-3d-contrib/profile-season-animate.svg`, '3D contribution graph')}

${pic(mode, `${OUTPUT_RAW}/github-snake-dark.svg`, `${OUTPUT_RAW}/github-snake.svg`, 'Contribution snake')}

${local(mode, 'h-skills', 'Skill set')}

<table>
${rows.join('\n')}
</table>

<br/>

${local(mode, 'footer', FOOTER.line)}

</div>
`;
}

function previewHtml() {
  const col = (mode, w) => `<section class="${mode}" style="width:${w}px"><h2>${mode} · ${w}px</h2><article>${renderBody(mode)}</article></section>`;
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Profile preview</title>
<style>
body{margin:0;display:flex;gap:24px;align-items:flex-start;padding:24px;background:#888;font-family:-apple-system,'Segoe UI',sans-serif}
section{flex:none;border-radius:8px;padding:24px;box-sizing:border-box}
section h2{font:600 12px monospace;margin:0 0 12px;opacity:.6}
.dark{background:#0d1117;color:#f0f6fc}.light{background:#ffffff;color:#1f2328}
img{max-width:100%;vertical-align:middle}
table{border-collapse:collapse;margin:16px auto}td{padding:6px 13px}
.dark td{border:1px solid #3d444d}.light td{border:1px solid #d1d9e0}
.dark tr:nth-child(2n){background:#151b23}.light tr:nth-child(2n){background:#f6f8fa}
sub{font-size:75%}a{color:inherit}
</style></head><body>
${col('dark', 900)}${col('light', 900)}${col('dark', 390)}${col('light', 390)}
</body></html>
`;
}

/* ============================== BUILD ============================== */

function checkSvg(name, s) {
  const bad = [/<script/i, /@import/i, /<link/i, /url\(\s*['"]?https?:/i, /<image/i, /<foreignObject/i];
  for (const re of bad) if (re.test(s)) throw new Error(`${name}: forbidden content ${re}`);
  if (!/viewBox="0 0 \d+ \d+"/.test(s)) throw new Error(`${name}: missing viewBox`);
  const hrefs = [...s.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((h) => !h.startsWith('#'));
  if (hrefs.length) throw new Error(`${name}: external href ${hrefs[0]}`);
}

const files = {};
for (const mode of ['dark', 'light']) {
  files[`banner-${mode}.svg`] = banner(mode);
  CARDS.forEach((c, i) => (files[`card-${c.id}-${mode}.svg`] = card(mode, c, i)));
  for (const k of Object.keys(SECTIONS)) files[`h-${k}-${mode}.svg`] = header(mode, k);
  CONTACTS.forEach((b, i) => (files[`connect-${b.id}-${mode}.svg`] = badge(mode, b, i)));
  files[`footer-${mode}.svg`] = footer(mode);
  files[`icon-ai-${mode}.svg`] = aiIcon(mode);
}

mkdirSync(ASSETS, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  checkSvg(name, content);
  writeFileSync(join(ASSETS, name), content);
}

// remove stale generated variants that are no longer produced
for (const f of readdirSync(ASSETS)) {
  if (/-(dark|light)\.svg$/.test(f) && !files[f]) { unlinkSync(join(ASSETS, f)); console.log(`removed stale ${f}`); }
}

const readme = `<!-- Generated by scripts/generate-svgs.mjs. Edit the script, then run: node scripts/generate-svgs.mjs -->\n${renderBody('readme')}`;
writeFileSync(join(ROOT, 'README.md'), readme);

// every local asset referenced by README must exist
const missing = [...readme.matchAll(/(?:src|srcset)="(assets\/[^"]+)"/g)].map((m) => m[1]).filter((p) => !existsSync(join(ROOT, p)));
if (missing.length) throw new Error(`README references missing files: ${missing.join(', ')}`);

if (process.argv.includes('--preview')) {
  writeFileSync(join(ROOT, 'preview.html'), previewHtml());
  console.log('wrote preview.html');
}

console.log(`generated ${Object.keys(files).length} SVGs + README.md`);
