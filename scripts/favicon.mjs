// Draws the browser-tab icon: the pixel character's head and shoulders on a yellow tile.
// Writes public/favicon.svg, public/favicon.png and public/apple-touch-icon.png.
// Run: node scripts/favicon.mjs
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');

// The pixel character, same as src/data/sprite.ts: the top 16 rows (head and shoulders).
const ROWS = [
  '....OOOOOOOO....', '...OHHHHHHHHO...', '..OHHHHHHHCCHO..', '..OHHHHHHHHHHO..', '.OHHHHSSSSHHHHO.', '.OHHSSSSSSSSHHO.',
  '.OHSSESSSSESSHO.', '.OHSSESSSSESSHO.', '.OHSBSSSSSSBSHO.', '.OHHSSSMMSSSHHO.', '.OHHHSSSSSSHHHO.', '.OHHOOSSSSOOHHO.',
  'OHHOTTTTTTTTOHHO', 'OHHTTTTTTTTTTHHO', '.HOTTTTLLTTTTOH.', '.HOTTTLLLLTTTOH.',
];
const MAP = {
  O: '#1b1452', H: '#2b1b2e', S: '#c98b63', B: '#f08aa8', M: '#8a3b4a', T: '#ff6fb5',
  D: '#c2408a', L: '#fff6ee', C: '#ffe48a', P: '#3b2a9a', K: '#fff6ee', E: '#1b1452',
};

// Group pixels by colour into one path each, offset into a 20 x 20 tile.
const byColor = new Map();
ROWS.forEach((row, y) =>
  [...row].forEach((k, x) => {
    if (!MAP[k]) return;
    byColor.set(MAP[k], (byColor.get(MAP[k]) ?? '') + `M${x + 2} ${y + 4}h1v1h-1z`);
  }),
);
const paths = [...byColor].map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('');

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges">` +
  `<clipPath id="t"><rect width="20" height="20" rx="4"/></clipPath>` +
  `<g clip-path="url(#t)"><rect width="20" height="20" fill="#ffe48a"/>${paths}</g></svg>\n`;
fs.writeFileSync(path.join(pub, 'favicon.svg'), svg);
console.log('wrote public/favicon.svg');

// PNG copies for browsers without SVG icons and for iPhone home screens, drawn pixel by pixel
// (each sprite pixel becomes a square block) so they stay crisp.
function png(size, rounded) {
  const px = size / 20;
  const rgba = Buffer.alloc(size * size * 4);
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const grid = Array.from({ length: 20 }, () => Array(20).fill('#ffe48a'));
  ROWS.forEach((row, y) => [...row].forEach((k, x) => { if (MAP[k]) grid[y + 4][x + 2] = MAP[k]; }));
  const r = rounded ? 4 * px : 0;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [R, G, B] = hex(grid[Math.floor(y / px)][Math.floor(x / px)]);
      // rounded corners: transparent outside a corner radius of 4 tile pixels
      const cx = x < r ? r - x - 0.5 : x >= size - r ? x - (size - r) + 0.5 : 0;
      const cy = y < r ? r - y - 0.5 : y >= size - r ? y - (size - r) + 0.5 : 0;
      const inside = !r || cx === 0 || cy === 0 || cx * cx + cy * cy <= r * r;
      rgba.set([R, G, B, inside ? 255 : 0], (y * size + x) * 4);
    }
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// 40 px for browser tabs (2 screen pixels per sprite pixel); 180 px for iPhone home screens (square: iOS rounds the corners itself).
for (const [name, size, rounded] of [['favicon.png', 40, true], ['apple-touch-icon.png', 180, false]]) {
  fs.writeFileSync(path.join(pub, name), png(size, rounded));
  console.log('wrote', 'public/' + name);
}
