// Content updates to the About cartridges.
// Regenerate with: node scripts/dc2react.mjs design/AboutCartridge.dc.html src/sections/About About sx-about
export default [
  // Skills: add Testing.
  {
    find: '<li><i style="background:#ff6fb5"></i>Gemini API</li></ul>',
    replace:
      '<li><i style="background:#ff6fb5"></i>Gemini API</li><li><i style="background:#c9c2f2"></i>Testing</li></ul>',
  },
  // Quests: match the Experience tapes.
  {
    find: '<li><span class="st" aria-hidden="true">★</span><span><b>CrEAST</b>: Teaching intern, taught coding</span></li><li><span class="st" aria-hidden="true">★</span><span><b>Sakhya NGO</b>: Looked after the website</span></li><li><span class="st" aria-hidden="true">★</span><span><b>Semester 5</b>: Built a mental-wellness platform</span></li>',
    replace:
      '<li><span class="st" aria-hidden="true">★</span><span><b>College web</b>: Mechanical department website</span></li><li><span class="st" aria-hidden="true">★</span><span><b>CrEAST</b>: Teaching intern, taught Python</span></li><li><span class="st" aria-hidden="true">★</span><span><b>Sakhya-WGC</b>: Looked after the website</span></li><li><span class="st" aria-hidden="true">★</span><span><b>Security Club</b>: Founding member, design head</span></li>',
  },
  // Summary: simpler than the canvas's fraud line (heading and ME cartridge).
  {
    find: '<p class="lede">I build tech that keeps first-time internet users safe from fraud. Off-screen, I write poems.</p>',
    replace: '<p class="lede">I build websites and test frameworks that make releases calmer. Off-screen, I write poems.</p>',
  },
  {
    find: 'class of 2027. I build tech that keeps first-time internet users safe from fraud.</p>',
    replace: 'class of 2027. I build websites and test frameworks that make releases calmer.</p>',
  },
  // ME cartridge: no poems paragraph.
  {
    find: '<p>I write poems and recite them at college events. I also built a scroll-animated website to show them.</p>',
    replace: '',
  },
  // Training: CyberSaathi 2.0 is now CyberSentinel.
  {
    find: '<p>&gt; Major project: CyberSaathi 2.0</p>',
    replace: '<p>&gt; Major project: CyberSentinel</p>',
  },
];
