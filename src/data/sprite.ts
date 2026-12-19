export interface PixelLayer {
  color: string;
  d: string;
}

const PALETTE: Record<string, string> = {
  O: '#1b1452',
  H: '#2b1b2e',
  S: '#c98b63',
  B: '#f08aa8',
  M: '#8a3b4a',
  T: '#ff6fb5',
  D: '#c2408a',
  L: '#fff6ee',
  C: '#ffe48a',
  P: '#3b2a9a',
  K: '#fff6ee',
  E: '#1b1452',
};

const BODY_ROWS = [
  '....OOOOOOOO....',
  '...OHHHHHHHHO...',
  '..OHHHHHHHCCHO..',
  '..OHHHHHHHHHHO..',
  '.OHHHHSSSSHHHHO.',
  '.OHHSSSSSSSSHHO.',
  '.OHSSESSSSESSHO.',
  '.OHSSESSSSESSHO.',
  '.OHSBSSSSSSBSHO.',
  '.OHHSSSMMSSSHHO.',
  '.OHHHSSSSSSHHHO.',
  '.OHHOOSSSSOOHHO.',
  'OHHOTTTTTTTTOHHO',
  'OHHTTTTTTTTTTHHO',
  '.HOTTTTLLTTTTOH.',
  '.HOTTTLLLLTTTOH.',
  '..OSTTTTTTTTSO..',
  '..OSDDDDDDDDSO..',
  '...OPPPPPPPPO...',
  '...OPPPOOPPPO...',
  '...OPPPOOPPPO...',
];

const LEGS_A_ROWS = ['...OPPO..OPPO...', '...OKKO..OKKO...', '..OKKKO..OKKKO..'];
const LEGS_B_ROWS = ['..OPPO....OPPO..', '..OKKO....OKKO..', '.OKKKO....OKKKO.'];

function toLayers(rows: string[], offsetY: number, keep: (key: string) => boolean): PixelLayer[] {
  const byColor = new Map<string, string[]>();
  rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      const color = PALETTE[key];
      if (!color || !keep(key)) return;
      const cmds = byColor.get(color) ?? [];
      cmds.push(`M${x} ${y + offsetY}h1.04v1.04h-1.04z`);
      byColor.set(color, cmds);
    });
  });
  return [...byColor].map(([color, cmds]) => ({ color, d: cmds.join('') }));
}

export const SPRITE = {
  body: toLayers(BODY_ROWS, 0, (k) => k !== 'E'),
  eyes: toLayers(BODY_ROWS, 0, (k) => k === 'E'),
  legsA: toLayers(LEGS_A_ROWS, 21, () => true),
  legsB: toLayers(LEGS_B_ROWS, 21, () => true),
};
