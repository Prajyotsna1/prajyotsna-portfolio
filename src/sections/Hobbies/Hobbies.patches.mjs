// Markup changes to the Hobbies canvas artboard, applied by scripts/dc2react.mjs
// before conversion so they survive a regenerate. Coordinates are the scene's (1200 x 720).

// The poem shown in the Poems panel. The scroll on the glass table has room for its first lines.
const POEM = [
  'I was behind the wrong person',
  'May be I never existed for him',
  'Or his Spark died with her',
  'He can never be mine',
  'Not in this world, never in any light years',
  'I wish I could accept this reality',
];
const SCROLL_LINES = POEM.slice(0, 3);

// Books in the vending machine, slots A1, A2, B1 … D2 in order. Covers live in public/covers
// (from Open Library). Keep TITLES and AUTH in Hobbies.tsx in step.
const BOOKS = [
  { title: 'One Arranged Murder', slug: 'one-arranged-murder' },
  { title: 'The Notebook', slug: 'the-notebook' },
  { title: 'The Choice', slug: 'the-choice' },
  { title: 'Dreamland', slug: 'dreamland' },
  { title: "Fake It 'Til You Make It", slug: 'fake-it-til-you-make-it' },
  { title: 'The Love Hypothesis', slug: 'the-love-hypothesis' },
  { title: 'The Stationery Shop of Tehran', slug: 'the-stationery-shop' },
  { title: 'It Ends with Us', slug: 'it-ends-with-us' },
];
// The canvas's original books, in the same slots.
const OLD_TITLES = ['Pride and Prejudice', 'The Little Prince', 'Wings of Fire', 'The Alchemist', 'Gitanjali', 'Atomic Habits', '1984', 'Sapiens'];
const SLOTS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2'];

const escAttr = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** Replace what is inside the <svg> whose opening tag starts at `at` with a cover photo, keeping
 *  any <defs> (other covers use the sheen gradient defined in one of them). */
function coverAt(src, at, slug) {
  const open = src.indexOf('>', at) + 1;
  let depth = 1;
  let i = open;
  while (depth) {
    const nextOpen = src.indexOf('<svg', i);
    const nextClose = src.indexOf('</svg>', i);
    if (nextClose < 0) throw new Error('Hobbies patch: unclosed cover svg');
    if (nextOpen >= 0 && nextOpen < nextClose) { depth++; i = nextOpen + 4; } else { depth--; i = nextClose + 6; }
  }
  const close = i - 6;
  const defs = (src.slice(open, close).match(/<defs>[\s\S]*?<\/defs>/) || [''])[0];
  const inner =
    defs +
    `<image href="/covers/${slug}.webp" width="72" height="100" preserveAspectRatio="xMidYMid slice"/>` +
    '<rect x="0" y="0" width="4" height="100" fill="#000" opacity=".18"/>' +
    '<rect width="72" height="100" fill="url(#coverSheen)"/>';
  return src.slice(0, open) + inner + src.slice(close);
}

const scrollText = (t, i, y, dur) =>
  `<text class="wln {{ w_lnCls }}" style="animation-delay:${(0.3 + i * 0.75).toFixed(2)}s;animation-duration:${dur}s" x="362" y="${y}" font-family="Caveat, cursive" font-weight="600" font-size="${i < SCROLL_LINES.length ? 18 : 22}" fill="#2a3a7a">${t}</text>`;

export default [
  // Scroll on the glass table: the poem's first lines and a signature instead of the placeholder.
  (src) => {
    const re = /<path d="M360 348H540"[\s\S]*?— Prajyotsna<\/text>/g;
    if ((src.match(re) || []).length !== 1) throw new Error('Hobbies patch: scroll text not found exactly once');
    const ys = [326, 366, 406];
    const rules = ys.map((y) => `<path d="M360 ${y + 6}H540" stroke="#e3cfa4" stroke-width="1.4"/>`).join('');
    const lines = SCROLL_LINES.map((t, i) => scrollText(t, i, ys[i], 0.6)).join('');
    const sign = scrollText('— Prajyotsna', SCROLL_LINES.length, 462, 0.45).replace('x="362"', 'x="420"');
    return src.replace(re, rules + lines + sign);
  },
  // No twinkling cross sparkles: 4 around the writing table and 10 in the sky.
  (src) => {
    const re = /<path class="(wspark|twk)"[^>]*\/>/g;
    if ((src.match(re) || []).length !== 14) throw new Error('Hobbies patch: expected 14 sparkles');
    return src.replace(re, '');
  },
  // Real book covers: the vending machine slots and the magnifier.
  (src) => {
    BOOKS.forEach((b, i) => {
      const label = `aria-label="${SLOTS[i]}: ${OLD_TITLES[i]}"`;
      if (src.split(label).length !== 2) throw new Error('Hobbies patch: slot not found once: ' + label);
      src = src.replace(label, `aria-label="${SLOTS[i]}: ${escAttr(b.title)}"`);
      const slot = src.indexOf(`aria-label="${SLOTS[i]}: ${escAttr(b.title)}"`);
      src = coverAt(src, src.indexOf('<svg', slot), b.slug);
      const mag = `<sc-if value="{{ mb${i} }}"`;
      const m = src.indexOf(mag);
      if (m < 0 || src.indexOf(mag, m + 1) >= 0) throw new Error('Hobbies patch: magnifier cover not found once: ' + i);
      src = coverAt(src, src.indexOf('<svg class="mcov"', m), b.slug);
    });
    return src;
  },
  { find: '<p class="note">Placeholder books: list to update.</p>', replace: '' },
  // A Poems panel with the whole poem, opened by writing on the scroll or the Poems chip.
  {
    find: '<sc-if value="{{ pChess }}"',
    replace:
      '<sc-if value="{{ pPoem }}" hint-placeholder-val="{{ false }}"><div class="pnl" role="dialog" aria-label="Poem"> <button type="button" class="x" onClick="{{ closePanel }}" aria-label="Close">×</button> <p class="rk">Hobby 02 · Writing</p><h3>Poems</h3> ' +
      `<p class="poem">${POEM.join('<br>')}</p><p class="sign">— Prajyotsna</p></div></sc-if> ` +
      '<sc-if value="{{ pChess }}"',
  },
  // Bigger boombox: 1.18x on the same ground line (y 652), filling the gap between
  // the glass table (ends near x 637) and the character (starts at x 852).
  {
    find: '<ellipse cx="736" cy="652" rx="100" ry="10" fill="#020a06" opacity=".55"/><svg x="640" y="522" width="191.9" height="130"',
    replace: '<ellipse cx="738" cy="652" rx="116" ry="11" fill="#020a06" opacity=".55"/><svg x="625" y="498.6" width="226.4" height="153.4"',
  },
  // Boombox screen: the song title (and artist) instead of "TRACK 01". Long titles scroll.
  {
    find: '<text x="450" y="352" text-anchor="middle" font-family="IBM Plex Mono, sans-serif" font-weight="700" font-size="27" fill="#ffe48a" style="text-shadow:0 0 6px #ffe48a">{{ m_npShort }}</text>',
    replace:
      '<clipPath id="lcdClip"><rect x="346" y="326" width="208" height="34"></rect></clipPath>' +
      '<g clip-path="url(#lcdClip)"><text class="lcdmarq {{ m_marqCls }}" x="{{ m_titleX }}" y="352" text-anchor="{{ m_titleAnchor }}" font-family="IBM Plex Mono, sans-serif" font-weight="700" font-size="26" fill="#ffe48a" style="text-shadow:0 0 6px #ffe48a;animation-duration:{{ m_marqDur }}" aria-label="{{ m_titleLabel }}">{{ m_title }}</text></g>',
  },
  // Smaller chessboard: 82%, scaled about the middle of its base so it stays on the ground.
  {
    find: '<ellipse cx="1020" cy="712" rx="190" ry="14" fill="#0b0828" opacity=".55"/>',
    replace: '<g transform="translate(1012 716) scale(.82) translate(-1012 -716)"><ellipse cx="1020" cy="712" rx="190" ry="14" fill="#0b0828" opacity=".55"/>',
  },
  {
    find: '<ellipse cx="962" cy="566" rx="30" ry="7" fill="#0b0828" opacity=".55"/>',
    replace: '</g><ellipse cx="962" cy="566" rx="30" ry="7" fill="#0b0828" opacity=".55"/>',
  },
  // Phones: a hint, right under the title, that the scene scrolls sideways (styled in
  // Hobbies.overrides.css, hidden on wider screens and once the scene has been swiped).
  {
    find: 'Click anything to play.</p></div>',
    replace:
      'Click anything to play.</p>' +
      '<p class="swipe {{ swipeCls }}"><span class="sa l" aria-hidden="true">◀</span> Swipe to explore <span class="sa r" aria-hidden="true">▶</span></p></div>',
  },
];
