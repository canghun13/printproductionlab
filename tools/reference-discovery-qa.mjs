import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=file=>fs.readFileSync(file,'utf8').replaceAll('\r\n','\n').trimEnd();
const hub=read('reference/index.html'), article=read('reference/binding-page-count.html');
const card='<a class="panel tool" href="/reference/binding-page-count.html"><h2>Binding Method and Page Count Reference</h2><p>Page-count rules for saddle stitching, signatures and binding selection.</p></a>';
assert.equal(hub.split(card).length-1,1,'One crawlable card, not a script-only link');
assert.ok(article.includes('href="/tools/signature-count.html">Signature Count Calculator</a>'));
assert.ok(article.includes('href="/guides/signatures.html">How Signatures Work in Book Printing</a>'));
console.log('REFERENCE DISCOVERY QA PASS: hub card and two exact destinations');
