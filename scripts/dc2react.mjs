// Converts a Design Component artboard (.dc.html) into a React TSX view + CSS module.
// Usage: node dc2react.mjs <in.dc.html> <outDir> <ComponentName> <rootClass>
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const [, , inFile, outDir, Name, rootClass] = process.argv;
let src = fs.readFileSync(inFile, 'utf8');

// Optional hand-written markup changes: <outDir>/<Name>.patches.mjs exports
// `default [{ find, replace }]`. Each `find` must occur exactly once in the artboard.
// An entry can also be a function `(src) => newSrc` for changes that rebuild markup.
const patchFile = path.join(outDir, `${Name}.patches.mjs`);
if (fs.existsSync(patchFile)) {
  const { default: patches } = await import(pathToFileURL(path.resolve(patchFile)).href);
  for (const p of patches) {
    if (typeof p === 'function') {
      src = p(src);
      continue;
    }
    const { find, replace } = p;
    const n = src.split(find).length - 1;
    if (n !== 1) throw new Error(`${path.basename(patchFile)}: expected 1 match, found ${n} for: ${find.slice(0, 80)}`);
    src = src.replace(find, () => replace);
  }
}

const BLOB = {
  '34c3177f95cd6f964146d97b11a93b22': '/sky/sky-latenight.webp',
  '3346d0fc34e83bfb700536f1f3dc3b68': '/sky/sky-predawn.webp',
  '6bc7ce9cfe281259787f729d2fd542bb': '/sky/sky-dawn.webp',
  '96e39e19e9fb062093bed355633f3ab7': '/sky/sky-morning.webp',
  '9729331c7b51dc1fbb651ae171bd6d83': '/sky/sky-day.webp',
  'ce659fc88f99f83bed56c26162b8de79': '/sky/sky-sunset.webp',
  '392a6cac5238da7ab19c65e59824d08d': '/sky/sky-twilight.webp',
  '0bc6e0928b74311c5403995995c49200': '/sky/sky-night.webp',
  'd2aaf1ac5e61e81b0d315a8cfa040283': '/hobbies/night-field.webp',
};
const unblob = (s) => s.replace(/\/_blob\/([a-f0-9]{32})/g, (m, id) => {
  if (!BLOB[id]) throw new Error('unknown blob ' + id);
  return BLOB[id];
});

// ---------- CSS ----------
const css = [...src.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const rootSel = '.' + rootClass;
let outCss = unblob(css).split(rootSel).join('.root');
// pretty-ish: one rule per line already
fs.mkdirSync(outDir, { recursive: true });
// Hand-written layout tweaks live beside the section and are appended, so regenerating keeps them.
const overrides = path.join(outDir, `${Name}.overrides.css`);
if (fs.existsSync(overrides)) outCss += '\n\n/* ---- ' + path.basename(overrides) + ' ---- */\n' + fs.readFileSync(overrides, 'utf8');
fs.writeFileSync(path.join(outDir, `${Name}.module.css`), outCss.trim() + '\n');

// ---------- Markup ----------
let body = src.slice(src.indexOf('</helmet>') + '</helmet>'.length, src.indexOf('</x-dc>'));
body = unblob(body).replace(/<!--[\s\S]*?-->/g, '');

// tokenizer
const tokens = [];
const re = /<\/?([a-zA-Z][\w:-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g;
let last = 0, m;
while ((m = re.exec(body))) {
  if (m.index > last) tokens.push({ t: 'text', v: body.slice(last, m.index) });
  const closing = m[0][1] === '/';
  const attrs = [];
  const are = /([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
  let a;
  while ((a = are.exec(m[2]))) attrs.push([a[1], a[2] ?? a[3] ?? null]);
  tokens.push({ t: closing ? 'close' : 'open', name: m[1], attrs, self: !!m[3] });
  last = re.lastIndex;
}
if (last < body.length) tokens.push({ t: 'text', v: body.slice(last) });

const VOID = new Set(['img', 'br', 'input', 'hr', 'meta', 'link', 'source']);
// build tree
const root = { name: '#root', attrs: [], children: [] };
const stack = [root];
for (const tk of tokens) {
  const top = stack[stack.length - 1];
  if (tk.t === 'text') top.children.push({ text: tk.v });
  else if (tk.t === 'open') {
    const node = { name: tk.name, attrs: tk.attrs, children: [] };
    top.children.push(node);
    if (!tk.self && !VOID.has(tk.name.toLowerCase())) stack.push(node);
  } else {
    let i = stack.length - 1;
    while (i > 0 && stack[i].name !== tk.name) i--;
    if (i === 0) throw new Error('unmatched close ' + tk.name);
    stack.length = i;
  }
}
if (stack.length !== 1) throw new Error('unclosed ' + stack.map((s) => s.name).join('>'));

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
function ref(expr, scope) {
  expr = expr.trim();
  if (expr === 'true' || expr === 'false') return expr;
  const head = expr.split('.')[0];
  return scope.includes(head) ? expr : 'v.' + expr;
}
function valueExpr(raw, scope, { forceString = false } = {}) {
  const only = raw.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/);
  if (only && !forceString) return '{' + ref(only[1], scope) + '}';
  if (!HOLE.test(raw)) { HOLE.lastIndex = 0; return null; }
  HOLE.lastIndex = 0;
  const tpl = raw.replace(/`/g, '\\`').replace(/\$\{/g, '\\${').replace(HOLE, (_, e) => '${' + ref(e, scope) + '}');
  return '{`' + tpl + '`}';
}
const jsStr = (s) => JSON.stringify(s);

const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', 'xlink:href': 'href' };
function attrName(n) {
  if (RENAME[n]) return RENAME[n];
  if (/^(aria|data)-/.test(n)) return n;
  if (n.includes('-')) return n.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  return n;
}

function emitAttrs(node, scope) {
  const out = [];
  for (let [n, raw] of node.attrs) {
    if (n.startsWith('hint-')) continue;
    if (raw === null) { out.push(attrName(n)); continue; }
    if (n === 'class') {
      raw = raw.split(/\s+/).map((t) => (t === rootClass ? 'root' : t)).join(' ');
      const ve = valueExpr(raw, scope, { forceString: true });
      out.push('className={c(' + (ve ? ve.slice(1, -1) : jsStr(raw)) + ')}');
      continue;
    }
    if (n === 'style') {
      const ve = valueExpr(raw, scope, { forceString: true });
      if (!raw.trim()) continue;
      out.push('style={sx(' + (ve ? ve.slice(1, -1) : jsStr(raw)) + ')}');
      continue;
    }
    const ve = valueExpr(raw, scope);
    if (ve) out.push(attrName(n) + '=' + ve);
    else if (attrName(n) === 'tabIndex') out.push('tabIndex={' + Number(raw) + '}');
    else out.push(attrName(n) + '=' + jsStr(raw));
  }
  return out.length ? ' ' + out.join(' ') : '';
}

const SVGISH = new Set(['svg', 'g', 'defs', 'clipPath', 'linearGradient', 'radialGradient', 'pattern', 'ol', 'ul']);
function emitText(t, scope, parentName) {
  if (!t.trim()) {
    if (SVGISH.has(parentName) || !t.includes('\n') && false) return '';
    return t.length ? "{' '}" : '';
  }
  // collapse whitespace like HTML
  let s = t.replace(/\s+/g, ' ');
  const parts = [];
  let i = 0, mm;
  HOLE.lastIndex = 0;
  while ((mm = HOLE.exec(s))) {
    if (mm.index > i) parts.push(lit(s.slice(i, mm.index)));
    parts.push('{' + ref(mm[1], scope) + '}');
    i = HOLE.lastIndex;
  }
  if (i < s.length) parts.push(lit(s.slice(i)));
  return parts.join('');
}
function lit(s) {
  // keep leading/trailing spaces explicit
  const lead = s.startsWith(' ') ? "{' '}" : '';
  const trail = s.endsWith(' ') && s.trim() ? "{' '}" : '';
  const core = s.trim();
  if (!core) return lead || "{' '}";
  return lead + core.replace(/[{}<>]/g, (ch) => `{'${ch}'}`) + trail;
}

let skipped = 0;
function emit(node, scope, parentName, depth) {
  if (node.text !== undefined) return emitText(node.text, scope, parentName);
  const cls = (node.attrs.find(([n]) => n === 'class') || [])[1] || '';
  if (cls.split(/\s+/).includes('navwrap')) { skipped++; return ''; }
  const kids = () => node.children.map((ch) => emit(ch, scope, node.name, depth + 1)).join('');
  if (node.name === 'sc-if') {
    const val = node.attrs.find(([n]) => n === 'value')[1];
    const e = val.match(/\{\{\s*([^}]+?)\s*\}\}/)[1];
    return '{' + ref(e, scope) + ' ? (<>' + kids() + '</>) : null}';
  }
  if (node.name === 'sc-for') {
    const list = node.attrs.find(([n]) => n === 'list')[1].match(/\{\{\s*([^}]+?)\s*\}\}/)[1];
    const as = node.attrs.find(([n]) => n === 'as')[1];
    const idx = '_i' + depth;
    const inner = node.children.map((ch) => emit(ch, scope.concat(as), node.name, depth + 1)).join('');
    return '{(' + ref(list, scope) + ' as any[]).map((' + as + ': any, ' + idx + ': number) => (<Fragment key={' + idx + '}>' + inner + '</Fragment>))}';
  }
  const tag = node.name;
  const a = emitAttrs(node, scope);
  if (VOID.has(tag.toLowerCase()) || !node.children.length) return '<' + tag + a + ' />';
  return '<' + tag + a + '>' + kids() + '</' + tag + '>';
}

const jsx = root.children.map((ch) => emit(ch, [], '#root', 0)).join('').trim();
const tsx = `// Generated from the design canvas artboard ${path.basename(inFile)}.
// Markup is kept 1:1 with the canvas; state and handlers live in the matching logic file.
${jsx.includes('<Fragment') ? "import { Fragment } from 'react';\n" : ''}import { makeCx, sx } from '@/lib/dc';
import styles from './${Name}.module.css';

const c = makeCx(styles);

/* eslint-disable */
export function ${Name}View({ v }: { v: Record<string, any> }) {
  return (
    <>${jsx}</>
  );
}
`;
fs.writeFileSync(path.join(outDir, `${Name}View.tsx`), tsx);
console.log(Name, 'ok; navs skipped:', skipped, 'jsx chars:', jsx.length);
