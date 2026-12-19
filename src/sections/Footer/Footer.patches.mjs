// Markup changes to the FooterCrowd1 canvas artboard, applied by scripts/dc2react.mjs
// before conversion so they survive a regenerate.

// The artboard carries eight sky-picture rules (.s0–.s7) that nothing in it uses. Dropping them
// keeps those pictures out of the site.
const SKY_BLOBS = [
  '94df59bdade1d50ae49390d2439a1ca9',
  '45b7df795b5685a79f5550a797747557',
  'ef5a744cfdc5acc0e6df9edb4ec489a0',
  'f608ee4026b333652530dac3cc89846a',
  '4feea0a22150d29603afeaee3c6fd6e1',
  '72a5dcc66125e5947cfb393edb7213e3',
  '527cc677fa7c0ce6d07a27d39fe9d4de',
  '1a3f0a1e594024dfabef74562376c5ea',
];

export default [
  { find: 'Press start to replay ↑', replace: 'Press here to replay ↑' },
  ...SKY_BLOBS.map((id, i) => ({
    find: `.sx-foot .s${i}{background-image:url(/_blob/${id})}\n`,
    replace: '',
  })),
  // Real links instead of "#contact" (the addresses live in Footer.tsx).
  { find: '<a class="ic" href="#contact" aria-label="Email">', replace: '<a class="ic" href="{{ emailHref }}" aria-label="Email">' },
  { find: '<a class="ic" href="#contact" aria-label="LinkedIn">', replace: '<a class="ic" href="{{ linkedin }}" target="_blank" rel="noreferrer" aria-label="LinkedIn">' },
  { find: '<a class="ic" href="#contact" aria-label="GitHub">', replace: '<a class="ic" href="{{ github }}" target="_blank" rel="noreferrer" aria-label="GitHub">' },
  // No resume on the site: drop the resume icon and the "Download resume" link.
  (src) => {
    const re = /<a class="ic" href="#contact" aria-label="Resume">[\s\S]*?<\/svg><\/a>/g;
    if ((src.match(re) || []).length !== 1) throw new Error('Footer patch: resume icon not found exactly once');
    return src.replace(re, '');
  },
  { find: '<a class="link" href="#contact">Download resume</a>', replace: '' },
  // Clicking a character in the crowd makes it hop and speak.
  { find: '<svg class="crowd"', replace: '<svg onClick="{{ poke }}" class="crowd"' },
];
