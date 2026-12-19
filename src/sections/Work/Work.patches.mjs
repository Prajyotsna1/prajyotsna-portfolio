// Rebuilds the claw-machine capsules (and their prize cards and chips) from PROJECTS.
// The canvas has six slots; extra projects get copies of the last slot. Work.tsx keeps
// matching COLS, LOW, FILES and NAMES lists, one entry per project.
// Regenerate with: node scripts/dc2react.mjs design/Claw3dDeep.dc.html src/sections/Work Work sx-work

// 8×8 pixel icons. A = outline, B = the capsule's accent colour, C = cream.
const ICONS = {
  house: ['...AA...', '..ABBA..', '.ABBBBA.', 'ABBBBBBA', '.ACCCCA.', '.ACAACA.', '.ACAACA.', '.AAAAAA.'],
  heart: ['.AA.AA..', 'ABBABBA.', 'ABCBBBA.', 'ABBBBBA.', '.ABBBA..', '..ABA...', '...A....', '........'],
  phone: ['.AAAAAA.', '.ACCCCA.', '.ABBBBA.', '.ABBBBA.', '.ABBBBA.', '.ABBBBA.', '.ACAACA.', '.AAAAAA.'],
  chart: ['A.......', 'A.....B.', 'A....BB.', 'A.C.BBB.', 'A.CCBBB.', 'ACCCBBB.', 'AAAAAAAA', '........'],
  browser: ['AAAAAAAA', 'ABCBCBBA', 'AAAAAAAA', 'ACCCCCCA', 'ACBBACCA', 'ACBBACCA', 'ACCCCCCA', 'AAAAAAAA'],
  drop: ['...AA...', '..ABBA..', '.ABBBBA.', '.ABCBBA.', 'ABCBBBBA', 'ABBBBBBA', '.ABBBBA.', '..AAAA..'],
  court: ['...AA...', '..ACCA..', '.ACCCCA.', 'AAAAAAAA', '.A.AA.A.', '.A.AA.A.', '.A.AA.A.', 'AAAAAAAA'],
};

const PROJECTS = [
  {
    name: 'RoomieFriend',
    kind: 'Full-stack web app',
    c: '#d6ccff',
    d: '#9a8cf2',
    icon: 'house',
    challenge:
      'Engineering students moving to a new city have to find a roommate who fits their lifestyle, and a mess nearby, mostly through word of mouth.',
    built:
      'A React and FastAPI app that matches students on sleep, cleanliness, study habits, budget and branch using cosine similarity in scikit-learn. Students can chat with a match, then subscribe to breakfast, lunch or dinner at nearby messes.',
    design:
      'Each student can mark one trait as a dealbreaker, which counts ten times more. Rejecting a match feeds back into the matching, so a budget or habit clash weighs more in the next search.',
    tags: ['React', 'FastAPI', 'scikit-learn', 'SQLite'],
    status: 'Built',
  },
  {
    name: 'MindfulConnect',
    kind: 'MERN stack · mental health',
    c: '#ffc7dd',
    d: '#f08aa8',
    icon: 'heart',
    challenge:
      "College students often struggle in silence, and counsellors don't know early on who needs help most.",
    built:
      'A mental health platform where students take the DASS-21 assessment and land in a green, yellow or red zone. It has role-based dashboards, counsellor–student chat, appointment booking with email alerts and a Gemini chatbot for support.',
    design:
      "Students in the red zone show up as urgent referrals on the counsellor's dashboard. Only pre-approved college emails can sign up, students give consent before anything is shared, and counsellors can export reports to Excel.",
    tags: ['MongoDB', 'Express', 'React', 'Node.js', 'Gemini API'],
    status: 'Built',
  },
  {
    name: 'CyberSentinel',
    kind: 'Final-year major project · Android',
    c: '#bff0d4',
    d: '#6fcf9d',
    icon: 'phone',
    challenge:
      'Voice-phishing calls, like fake courier, KYC and digital-arrest calls, catch people off guard while they are still on the line.',
    built:
      'An Android app that transcribes the call on the phone and, when it hears a scam, shows a full-screen STOP warning and speaks an alert in Hindi, Marathi or English. It also catches an OTP that arrives during a call from an unknown number.',
    design:
      'No audio is ever saved and detection works offline: my own ML model (93% accuracy on held-out data) runs on the device, backed by a keyword safety net and a check that reads the whole conversation, not single lines.',
    tags: ['Kotlin', 'Jetpack Compose', 'Whisper', 'scikit-learn', 'Firebase'],
    status: 'Final-year project',
  },
  {
    name: 'AlgoTrader',
    kind: 'ML stock trading platform',
    c: '#ffd2b8',
    d: '#f2a27a',
    icon: 'chart',
    challenge:
      'Trading decisions are often made on gut feel, while stock data, predictions and portfolio numbers sit in different places.',
    built:
      'I built the frontend of a Django stock trading platform with HTML, CSS, JavaScript and Bootstrap: screens for monitoring stocks, managing a portfolio and trading.',
    design:
      'The dashboard puts machine-learning price predictions, market trends, holdings and profit and loss in one view, so a trader can act on the data without switching tools.',
    tags: ['Django', 'Bootstrap', 'JavaScript', 'Machine learning'],
    status: 'Built',
  },
  {
    name: 'Lytus Digital website',
    kind: 'Live website · internship',
    c: '#ffe9a8',
    d: '#e8b84a',
    icon: 'browser',
    challenge: 'Lytus Digital needed company pages that look right on every screen and are easy to keep up to date.',
    built:
      "I used Vue.js to code many of the site's interactive components, and developed and maintained responsive pages with HTML, CSS, JavaScript, Bootstrap and Tailwind CSS, including the Contact Us page with its form, navigation and footer.",
    design:
      'I mounted the Vue.js components inside Frappe Jinja templates, so pages share the same building blocks, and wired CSRF tokens into the forms so they post safely to Frappe.',
    tags: ['Vue.js', 'Frappe', 'Tailwind CSS', 'Bootstrap'],
    status: 'Live',
    link: 'https://lytus.digital',
  },
  {
    name: 'Pandya Juris website',
    kind: 'Live website · law firm',
    c: '#bfe3ff',
    d: '#7bbcef',
    icon: 'court',
    challenge: 'A full-service law firm in Mumbai needed a website that presents its practice clearly and works well on phones.',
    built:
      "I developed the site's pages on the Frappe Framework, with custom DocTypes for the content and layouts built in HTML, CSS, Bootstrap and Tailwind CSS.",
    design:
      'Content lives in DocTypes, so the firm can change it without touching code, and I tuned the layouts for responsiveness and easy reading.',
    tags: ['Frappe', 'Python', 'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap'],
    status: 'Live',
    link: 'https://www.pandyajuris.com',
  },
  {
    name: 'ChromaSense',
    kind: 'AI web app',
    c: '#f5c8ff',
    d: '#c98ae0',
    icon: 'drop',
    challenge:
      'Finding the colours that suit you is mostly guesswork, and most colour-analysis tools ignore Indian skin tones and olive undertones.',
    built:
      'A free web app that analyses your skin tone with an AI API and recommends the colours that flatter you most. I built it with HTML, CSS and JavaScript.',
    design:
      'Undertone detection is tuned for Indian skin, including olive tones, and the recommendations are gender-inclusive, so anyone can use it.',
    tags: ['AI API', 'HTML', 'CSS', 'JavaScript'],
    status: 'Live',
    link: 'https://chromasense.netlify.app',
  },
];

// Capsule spots on the machine floor (% across the glass); they alternate low and high.
// Keep in step with COLS and LOW in Work.tsx.
const COLS = [27, 38, 48.5, 59.5, 70, 81, 92];
const LOW = [true, false, true, false, true, false, true];
const CAPSULE = 52;

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function icon(name, d, size) {
  const step = size / 8;
  const fill = { A: '#2a1e7a', B: d, C: '#fff6ee' };
  let rects = '';
  ICONS[name].forEach((row, y) => {
    [...row].forEach((k, x) => {
      if (!fill[k]) return;
      rects += `<rect x="${(x * step).toFixed(2)}" y="${(y * step).toFixed(2)}" width="${(step + 0.05).toFixed(2)}" height="${(step + 0.05).toFixed(2)}" fill="${fill[k]}"></rect>`;
    });
  });
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

function card(p, i) {
  const host = p.link ? new URL(p.link).hostname.replace(/^www\./, '') : '';
  const sec = (n, title, body) =>
    `<div class="sec"><p class="sn mono"><span>0${n} /</span> ${title}</p><p>${esc(body)}</p></div>`;
  return (
    `<sc-if value="{{ c${i} }}" hint-placeholder-val="{{ ${i === 0} }}"><div class="pc"><div class="pch"><span class="cap" style="--c:${p.c};--d:${p.d};width:72px;height:72px"><span class="ci">${icon(p.icon, p.d, 30)}</span></span><div><p class="pk mono">${esc(p.kind)}</p><h3>${esc(p.name)}</h3></div></div>\n` +
    `<div class="secs">${sec(1, 'The challenge', p.challenge)}${sec(2, 'What I built', p.built)}${sec(3, 'Design choices', p.design)}</div>\n` +
    `<div class="tags">${p.tags.map((t) => `<span class="tg">${esc(t)}</span>`).join('')}<span class="tg st2">${esc(p.status)}</span></div>` +
    (p.link
      ? `<a class="plink" href="${p.link}" target="_blank" rel="noopener noreferrer">Visit ${host} <span aria-hidden="true">↗</span></a>`
      : '') +
    `</div></sc-if>`
  );
}

function once(src, re, label) {
  const hits = src.match(new RegExp(re.source, 'g')) || [];
  if (hits.length !== 1) throw new Error(`Work.patches.mjs: expected 1 match for ${label}, found ${hits.length}`);
  return hits[0];
}

// The canvas has six slots; copy the last one for each extra project.
function addSlot(src, from, to) {
  for (const k of ['h', 'f', 'dr']) {
    const block = once(src, new RegExp(`<sc-if value="\\{\\{ ${k}${from} \\}\\}"[^>]*>[\\s\\S]*?</sc-if>`), `${k}${from}`);
    const copy = block.split(`{{ ${k}${from} }}`).join(`{{ ${k}${to} }}`).split(`{{ show${from} }}`).join(`{{ show${to} }}`);
    src = src.replace(block, () => block + copy);
  }
  const pz = once(
    src,
    new RegExp(`<span class="\\{\\{ pz${from} \\}\\}"[^>]*><span class="sph"[^>]*><span class="ci"><svg[\\s\\S]*?</svg></span></span></span>`),
    `pz${from}`,
  );
  src = src.replace(pz, () => pz + '\n' + pz.replace(`{{ pz${from} }}`, `{{ pz${to} }}`));
  const card = once(src, new RegExp(`<sc-if value="\\{\\{ c${from} \\}\\}"[^>]*>[\\s\\S]*?</sc-if>`), `c${from}`);
  return src.replace(card, () => card + card.split(`{{ c${from} }}`).join(`{{ c${to} }}`));
}

// Swap the capsule colours and icon in the element that starts at `marker`.
function recolour(src, marker, p, size) {
  const at = src.indexOf(marker);
  if (at < 0 || src.indexOf(marker, at + 1) >= 0) throw new Error(`Work.patches.mjs: marker ${marker}`);
  const head = src.slice(0, at);
  let rest = src.slice(at);
  rest = rest.replace(/--c:#[0-9a-f]+;--d:#[0-9a-f]+;(width:58px;height:58px)?/, (_m, big) =>
    `--c:${p.c};--d:${p.d};` + (big ? `width:${CAPSULE}px;height:${CAPSULE}px` : ''),
  );
  rest = rest.replace(/<svg width="\d+"[\s\S]*?<\/svg>/, () => icon(p.icon, p.d, size));
  return head + rest;
}

export default [
  { find: 'There are 6 projects inside.', replace: `There are ${PROJECTS.length} projects inside.` },
  (src) => {
    for (let i = 6; i < PROJECTS.length; i++) src = addSlot(src, i - 1, i);
    PROJECTS.forEach((p, i) => {
      const spot = once(src, new RegExp(`class="\\{\\{ pz${i} \\}\\}" style="[^"]*"`), `spot ${i}`);
      src = src.replace(
        spot,
        () => `class="{{ pz${i} }}" style="left:${COLS[i]}%;bottom:${LOW[i] ? 10 : 40}px;z-index:${LOW[i] ? 3 : 2}"`,
      );
      src = recolour(src, `{{ h${i} }}`, p, 22);
      src = recolour(src, `{{ f${i} }}`, p, 22);
      src = recolour(src, `{{ pz${i} }}`, p, 22);
      src = recolour(src, `{{ dr${i} }}`, p, 17);
      const door = once(src, new RegExp(`onClick="\\{\\{ show${i} \\}\\}" aria-label="Open [^"]*"`), `door ${i}`);
      src = src.replace(door, () => `onClick="{{ show${i} }}" aria-label="Open ${esc(p.name)}"`);
      const old = once(src, new RegExp(`<sc-if value="\\{\\{ c${i} \\}\\}"[^>]*>[\\s\\S]*?</sc-if>`), `card ${i}`);
      src = src.replace(old, () => card(p, i));
    });
    const chips = once(src, /<div class="chips">[\s\S]*?<\/div>/, 'chips');
    src = src.replace(
      chips,
      () =>
        `<div class="chips">` +
        PROJECTS.map(
          (p, i) =>
            `<button type="button" class="{{ ch${i} }}" onClick="{{ show${i} }}"><span class="dot" style="background:${p.c}" aria-hidden="true"></span>${esc(p.name)}</button>`,
        ).join('') +
        `</div>`,
    );
    return src;
  },
];
