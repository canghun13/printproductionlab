// Content quality gate (rewritten 2026-12-22).
// The previous version required one fixed set of template headings and a minimum word count,
// which rewarded padding. This version checks for the things that matter to readers:
// a worked example, a review date, enough real body text, and no boilerplate repeated across pages.
import fs from 'node:fs';
const read = path => fs.readFileSync(path, 'utf8');
const strip = html => html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const main = html => (html.match(/<main[\s\S]*?<\/main>/i) || [''])[0];
const words = s => s.split(' ').filter(Boolean).length;
const bad = [];
const calculatorFiles = fs.readdirSync('tools').filter(f => f.endsWith('.html') && /class="[^"]*\bcalculator\b[^"]*"/.test(read(`tools/${f}`))).map(f => `tools/${f}`);
const articleFiles = ['guides', 'reference'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.html') && f !== 'index.html').map(f => `${d}/${f}`));
for (const path of calculatorFiles) {
  const m = main(read(path)), body = strip(m.split('class="content-detail"')[1] || m);
  if (!/<h2>[^<]*(Worked|example)[^<]*<\/h2>/i.test(m) && !/Worked production example|worked example/i.test(m)) bad.push(`${path}: no worked example`);
  if (!/Last reviewed: 2026-\d{2}-\d{2}/.test(m)) bad.push(`${path}: missing review date`);
  if (words(body) < 120) bad.push(`${path}: short body (${words(body)} words)`);
}
for (const path of articleFiles) {
  const m = main(read(path));
  if (!/Last reviewed: 2026-\d{2}-\d{2}/.test(m)) bad.push(`${path}: missing review date`);
  if (words(strip(m)) < 270) bad.push(`${path}: short body (${words(strip(m))} words)`);
}
// Boilerplate: the same sentence skeleton (page name and numbers removed) on more than four pages.
const seen = new Map();
for (const path of [...calculatorFiles, ...articleFiles]) {
  const m = main(read(path)), h1 = strip((m.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || ['', ''])[1]);
  const sentences = new Set([...m.matchAll(/<(?:p|li)(?![^>]*class="crumb")[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)].flatMap(x => strip(x[1]).split(/(?<=[.!?])\s+/)).filter(s => words(s) >= 9)
    .map(s => s.split(h1).join('X').replace(/\d[\d,.]*/g, 'N')));
  for (const s of sentences) seen.set(s, [...(seen.get(s) || []), path]);
}
for (const [s, paths] of seen) if (paths.length > 4) bad.push(`boilerplate on ${paths.length} pages: "${s.slice(0, 110)}" — ${paths.slice(0, 4).join(', ')}…`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Content QA PASS: ${calculatorFiles.length} calculators and ${articleFiles.length} articles; no sentence repeated on more than 4 pages`);
