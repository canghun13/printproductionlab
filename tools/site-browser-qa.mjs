// Full-site browser check: every page at six widths, then Calculate / Reset / recalculate on every calculator.
// Run: PPL_QA_MODULES=<dir holding playwright> [PPL_QA_BROWSER=<chrome path>] node tools/site-browser-qa.mjs [--verbose]
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {createRequire} from 'node:module';
const {chromium}=createRequire(path.join(process.env.PPL_QA_MODULES,'x.cjs'))('playwright-core');
const root=process.cwd(),verbose=process.argv.includes('--verbose');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.ico':'image/x-icon'};
const server=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
await new Promise(r=>server.once('listening',r));const base=`http://127.0.0.1:${server.address().port}`;
const pages=['.','tools','guides','reference'].flatMap(d=>fs.readdirSync(d).filter(f=>f.endsWith('.html')).map(f=>path.posix.join(d,f)));
const browser=await chromium.launch({...(process.env.PPL_QA_BROWSER?{executablePath:process.env.PPL_QA_BROWSER}:{})});
const bad=[];let renders=0,calcs=0;const ctx=await browser.newContext();
await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
const page=await ctx.newPage();let cur='';
page.on('pageerror',e=>bad.push(`${cur}: JS error ${e.message}`));
page.on('response',r=>{if(r.status()>=400)bad.push(`${cur}: ${r.status()} ${r.url()}`)});
for(const p of pages){cur=p;await page.goto(`${base}/${p}`,{waitUntil:'load'});
 for(const w of [1440,1280,1024,900,768,390]){await page.setViewportSize({width:w,height:900});renders++;
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(over>0)bad.push(`${p}: ${over}px horizontal overflow at ${w}`);
  if(w>768){const off=await page.evaluate(()=>{const r=[...document.querySelectorAll('.calculator .fields label')].map(l=>[l.getBoundingClientRect(),l.querySelector('input:not([type=checkbox]):not([type=file]),select')?.getBoundingClientRect()]).filter(x=>x[1]?.width);let m=0;for(const a of r)for(const b of r)if(a[0].top<b[0].bottom&&b[0].top<a[0].bottom)m=Math.max(m,Math.abs(a[1].top-b[1].top));return m});if(off>1)bad.push(`${p}: inputs in one row misaligned by ${off.toFixed(0)}px at ${w}`);}}
 const btn=page.locator('.calculator button[onclick^="run"],.calculator button[data-postpress]').first();
 if(await btn.count()){const res=page.locator('#result');await btn.click();const a=(await res.innerText()).replace(/\s+/g,' ');
  if(await res.locator('.error').count()||!/\d/.test(a)||/NaN|Infinity|undefined/.test(a))bad.push(`${p}: bad default result "${a.slice(0,90)}"`);
  await page.locator('.calculator [data-reset]').first().click();await btn.click();const b=(await res.innerText()).replace(/\s+/g,' ');if(a!==b)bad.push(`${p}: result differs after Reset`);
  calcs++;if(verbose)console.log(p,'=>',a.slice(0,170));}
}
await browser.close();server.close();
if(bad.length){console.error(`SITE BROWSER QA FAIL (${bad.length})\n`+[...new Set(bad)].join('\n'));process.exit(1)}
console.log(`SITE BROWSER QA PASS: ${pages.length} pages, ${renders} renders, ${calcs} calculators`);
