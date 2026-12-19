// Rebuilds the tapes (in the deck and on the rack) and their liner notes from TAPES.
// Experience.tsx keeps matching ORG, SLUG and TRACKS lists.
// Regenerate with: node scripts/dc2react.mjs design/Experience.dc.html src/sections/Experience Experience sx-exp

const CREAM = '#fff6ee';
const INK = '#2a1e7a';

// Small decorations drawn on a tape's label, by name.
const DECO = {
  stripes: (a, b, c) =>
    `<rect x="14" y="58" width="172" height="7" fill="${a}"></rect><rect x="14" y="65" width="172" height="7" fill="${b}"></rect><rect x="14" y="72" width="172" height="7" fill="${c}"></rect>`,
  sideA: (x, bg, fg) =>
    `<rect x="${x}" y="17" width="20" height="20" fill="${bg}"></rect><text x="${x + 10}" y="32" text-anchor="middle" font-family="Pixelify Sans" font-weight="700" font-size="14" fill="${fg}">A</text>`,
  sticker: (text, w) =>
    `<g transform="rotate(-3 60 76)"><rect x="16" y="70" width="${w}" height="10" fill="#ffe48a" opacity=".95"></rect><text x="21" y="77.5" font-family="IBM Plex Mono" font-size="6" letter-spacing="1" fill="${INK}">${text}</text></g>`,
  hearts: () =>
    [
      [160, 30],
      [174, 22],
      [168, 44],
    ]
      .map(
        ([x, y]) =>
          `<path transform="translate(${x} ${y}) scale(.7)" d="M0 6l-6-6a3.5 3.5 0 0 1 6-4 3.5 3.5 0 0 1 6 4z" fill="#ffb3d9" stroke="${INK}" stroke-width="1.4"></path>`,
      )
      .join(''),
  code: () =>
    `<path d="M150 22l-5 5 5 5M162 22l5 5-5 5" stroke="#ffe48a" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"></path><path d="M24 70l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ffb3d9"></path><path d="M168 62l10-10 4 4-10 10-5 1z" fill="#bff0d4" stroke="${CREAM}" stroke-width="1"></path>`,
  lock: () =>
    `<path d="M157 28v-5a6 6 0 0 1 12 0v5" stroke="#ffe48a" stroke-width="2.5" fill="none"></path><rect x="153" y="27" width="20" height="14" fill="#ffe48a" stroke="${CREAM}" stroke-width="1"></rect><rect x="161.5" y="31" width="3" height="6" fill="${INK}"></rect>`,
  bubble: () =>
    `<rect x="20" y="67" width="28" height="13" rx="2" fill="#ff6fb5"></rect><path d="M26 80l-2 5 7-5z" fill="#ff6fb5"></path><text x="34" y="76.5" text-anchor="middle" font-family="Pixelify Sans" font-weight="700" font-size="8" fill="${CREAM}">PR</text><rect x="56" y="70" width="40" height="2" fill="#f2b08f"></rect><rect x="56" y="75" width="28" height="2" fill="#f2b08f"></rect>`,
  window: () =>
    `<rect x="18" y="64" width="28" height="18" fill="${CREAM}" stroke="${INK}" stroke-width="1.5"></rect><rect x="18" y="64" width="28" height="5" fill="#93c8ef" stroke="${INK}" stroke-width="1.5"></rect><rect x="22" y="72" width="12" height="2" fill="${INK}"></rect><rect x="22" y="76" width="18" height="2" fill="#93c8ef"></rect><rect x="160" y="64" width="20" height="2" fill="#93c8ef"></rect><rect x="150" y="69" width="30" height="2" fill="#93c8ef"></rect><rect x="156" y="74" width="24" height="2" fill="#93c8ef"></rect>`,
};

const TAPES = [
  {
    org: 'Lytus Digital',
    title: 'LYTUS DIGITAL',
    sub: 'UI DEVELOPER INTERN',
    caption: 'UI developer intern',
    body: '#d6ccff',
    base: '#b3a6f2',
    dark: false,
    deco: DECO.stripes('#ffb3d9', '#bfe3ff', '#ffe48a') + DECO.sideA(160, INK, CREAM),
    rank: 'Side A · UI developer intern',
    tracks: [
      'Built and maintained responsive pages for the Lytus Digital and Lytus Technologies websites with HTML, CSS, JavaScript, Bootstrap and Tailwind CSS',
      'Coded many interactive Vue.js components and mounted them inside Frappe Jinja templates, including the Contact Us page with CSRF-protected forms',
      'Developed the Pandya Juris website on the Frappe Framework, with custom DocTypes for its content',
      "Built a Team Task Board that put Frappe's Kanban view and filters on one page",
    ],
    tags: ['Vue.js', 'Frappe', 'Tailwind CSS'],
    dates: 'Jan 2025 – Nov 2025',
    links: [
      ['lytus.digital', 'https://lytus.digital'],
      ['pandyajuris.com', 'https://www.pandyajuris.com'],
    ],
  },
  {
    org: 'College web internship',
    title: 'COLLEGE WEB',
    sub: 'WEB INTERN · MECH DEPT',
    caption: 'Web intern',
    body: '#bfe3ff',
    base: '#93c8ef',
    dark: false,
    deco: DECO.window() + DECO.sideA(160, INK, CREAM),
    rank: 'Side A · Web intern',
    tracks: [
      "Maintain the Mechanical department's pages on the college website",
      'Keep published information accurate and up to date',
      'Coordinate updates, fix content issues and keep the pages accessible',
    ],
    tags: ['Content management', 'Accessibility'],
  },
  {
    org: 'Sakhya-WGC',
    title: 'SAKHYA-WGC',
    sub: 'WEBSITE & COORDINATION',
    caption: 'Website & coordination',
    body: '#bff0d4',
    base: '#93d9b4',
    dark: false,
    deco: DECO.hearts() + DECO.sticker('HANDLE WITH CARE', 104),
    rank: 'Side A · Website & coordination',
    tracks: [
      "Maintain the NGO's website and keep its content accurate",
      'Work directly with the director to gather requirements and share progress',
      "Make improvements to the site based on the director's feedback",
    ],
    tags: ['Website', 'Nonprofit', 'Stakeholder communication'],
  },
  {
    org: 'CrEAST',
    title: 'CrEAST',
    sub: 'TEACHING INTERN',
    caption: 'Teaching intern',
    body: '#ffc7dd',
    base: '#f0a3c2',
    dark: true,
    deco: DECO.code() + DECO.sideA(118, '#ffb3d9', INK),
    rank: 'Side A · Teaching intern · Python course',
    tracks: [
      'Taught Python fundamentals and the Turtle library to school students',
      'Planned the content for every session',
      'Supported STEM learning, assessments and classroom activities',
    ],
    tags: ['Python', 'Teaching'],
    dates: 'Jul 2025 – Feb 2026',
  },
  {
    org: 'Security Club',
    title: 'SECURITY CLUB',
    sub: 'DESIGN HEAD',
    caption: 'Editorial & design head',
    body: '#ffe9a8',
    base: '#e8c46a',
    dark: true,
    deco: DECO.lock() + DECO.sticker('FOUNDING MEMBER', 100),
    rank: 'Side A · Editorial & design head',
    tracks: [
      "Founding member of the college's Security Club",
      "Designed the club's logo",
      "Lead the club's editorial and design work",
    ],
    tags: ['Design', 'Editorial', 'Founding member'],
  },
  {
    org: 'LITSOC Club',
    title: 'LITSOC CLUB',
    sub: 'PR & SOCIAL MEDIA',
    caption: 'PR team',
    body: '#ffd2b8',
    base: '#f2b08f',
    dark: false,
    deco: DECO.bubble() + DECO.sideA(160, INK, CREAM),
    rank: 'Side A · PR & social media',
    tracks: ['Member of the PR and social media team', "Promote LITSOC Club's events and activities"],
    tags: ['PR', 'Social media'],
  },
];

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SCREWS = [
  [8, 8],
  [192, 8],
  [8, 120],
  [192, 120],
  [100, 121],
]
  .map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="${INK}" stroke-width="1.5"></circle><path d="M${x - 2} ${y}h4" stroke="${INK}" stroke-width="1.2"></path>`,
  )
  .join('');

function reel(cx, spin, spokes) {
  const teeth = spokes
    ? [0, 60, 120, 180, 240, 300]
        .map(
          (a) =>
            `<rect x="${cx - 1.4}" y="45" width="2.8" height="4" fill="${INK}" transform="rotate(${a} ${cx} 54)"></rect>`,
        )
        .join('')
    : '';
  return `<g class="${spin}" style="transform-origin:${cx}px 54px"><circle cx="${cx}" cy="54" r="9" fill="${CREAM}" stroke="${INK}" stroke-width="2"></circle>${teeth}<circle cx="${cx}" cy="54" r="2.5" fill="${INK}"></circle></g>`;
}

// big: the tape sitting in the deck (reels follow playback); otherwise the rack copy.
function tape(t, i, big) {
  const id = `w${i}${big ? 'L' : 's'}`;
  const [w, h] = big ? [300, 192] : [220, 141];
  const rL = big ? '{{ rL }}' : '17';
  const rR = big ? '{{ rR }}' : '13';
  const spin = big ? '{{ spinBig }}' : `{{ sp${i} }}`;
  const label = t.dark
    ? `<rect x="14" y="12" width="172" height="70" rx="4" fill="#2a2470" stroke="${INK}" stroke-width="2"></rect><rect x="18" y="16" width="164" height="62" rx="2" fill="none" stroke="#5a50a8" stroke-width="1" stroke-dasharray="3 3"></rect>`
    : `<rect x="14" y="12" width="172" height="70" rx="4" fill="${CREAM}" stroke="${INK}" stroke-width="2"></rect>`;
  const size = t.title.length > 12 ? 16 : 18;
  const tx = t.dark ? 24 : 22;
  return (
    `<svg class="tape" width="${w}" height="${h}" viewBox="0 0 200 128" aria-hidden="true">` +
    `<rect x="1.5" y="1.5" width="197" height="125" rx="10" fill="${t.body}" stroke="${INK}" stroke-width="3"></rect>` +
    `<rect x="6" y="6" width="188" height="3" rx="1.5" fill="#fff" opacity=".45"></rect>` +
    label +
    t.deco +
    `<text x="${tx}" y="28" font-family="Pixelify Sans" font-weight="700" font-size="${size}" fill="${t.dark ? CREAM : INK}">${esc(t.title)}</text>` +
    `<text x="${tx}" y="37" font-family="IBM Plex Mono" font-size="6.5" letter-spacing=".8" fill="${t.dark ? '#c9c2f2' : '#6a5c9a'}">${esc(t.sub)}</text>` +
    `<rect x="50" y="40" width="100" height="28" rx="14" fill="#1b1452" stroke="${INK}" stroke-width="2"></rect>` +
    `<clipPath id="${id}"><rect x="52" y="42" width="96" height="24" rx="12"></rect></clipPath>` +
    `<g clip-path="url(#${id})"><circle cx="72" cy="54" r="${rL}" fill="#5a3f4f"></circle><circle cx="128" cy="54" r="${rR}" fill="#5a3f4f"></circle><rect x="72" y="64" width="56" height="2" fill="#5a3f4f"></rect></g>` +
    reel(72, spin, false) +
    reel(128, spin, true) +
    `<polygon points="40,127 52,100 148,100 160,127" fill="${t.base}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"></polygon>` +
    `<circle cx="70" cy="113" r="5" fill="#1b1452"></circle><circle cx="130" cy="113" r="5" fill="#1b1452"></circle><rect x="88" y="110" width="7" height="7" fill="#1b1452"></rect><rect x="105" y="110" width="7" height="7" fill="#1b1452"></rect>` +
    SCREWS +
    `</svg>`
  );
}

function liner(t, i) {
  const tracks = t.tracks
    .map(
      (x, k) =>
        `<li class="{{ tr${i}_${k} }}"><span class="no mono">${String(k + 1).padStart(2, '0')}</span><span class="tx">${esc(x)}</span></li>`,
    )
    .join('');
  const tags =
    t.tags.map((x) => `<span class="tg">${esc(x)}</span>`).join('') +
    (t.dates ? `<span class="tg dt">${esc(t.dates)}</span>` : '');
  const links = t.links
    ? `<div class="links">${t.links
        .map(
          ([text, href]) =>
            `<a class="plink" href="${href}" target="_blank" rel="noopener noreferrer">${esc(text)} <span aria-hidden="true">↗</span></a>`,
        )
        .join('')}</div>`
    : '';
  return (
    `<sc-if value="{{ n${i} }}" hint-placeholder-val="{{ false }}"><div class="liner"><div class="lh"><p class="mono rk">${esc(t.rank)}</p><h3>${esc(t.org)}</h3></div>\n` +
    `<ol class="tracks">${tracks}</ol>\n<div class="tags">${tags}</div>${links}</div></sc-if>`
  );
}

function swap(src, re, label, make) {
  const hits = src.match(new RegExp(re.source, 'g')) || [];
  if (hits.length !== 1) throw new Error(`Experience.patches.mjs: expected 1 match for ${label}, found ${hits.length}`);
  return src.replace(hits[0], make);
}

export default [
  {
    find: "Each tape is a place I've worked. Pop one in to hear what I did there.",
    replace: "Each tape is a place I've worked or a team I've been part of. Pop one in to hear what I did there.",
  },
  (src) => {
    src = swap(src, /<sc-if value="\{\{ big0 \}\}"[\s\S]*?\{\{ big2 \}\}[\s\S]*?<\/sc-if>/, 'deck tapes', () =>
      TAPES.map(
        (t, i) =>
          `<sc-if value="{{ big${i} }}" hint-placeholder-val="{{ ${i === 0} }}"><div class="inslot">${tape(t, i, true)}</div></sc-if>`,
      ).join(''),
    );
    src = swap(
      src,
      /<div class="rack">[\s\S]*?<\/div>/,
      'rack',
      () =>
        `<div class="rack">` +
        TAPES.map(
          (t, i) =>
            `<button type="button" class="{{ tb${i} }}" onClick="{{ play${i} }}" aria-label="Play the ${esc(t.org)} tape"><span class="tw">${tape(t, i, false)}</span><span class="tn"><b>${esc(t.org)}</b><span>${esc(t.caption)}</span></span></button>`,
        ).join('') +
        `</div>`,
    );
    src = swap(src, /<sc-if value="\{\{ n0 \}\}"[\s\S]*?\{\{ n2 \}\}[\s\S]*?<\/sc-if>/, 'liner notes', () =>
      TAPES.map(liner).join(''),
    );
    return src;
  },
];
