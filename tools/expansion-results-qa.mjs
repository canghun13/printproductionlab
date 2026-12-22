// Every expected value is the worked example printed on the tool page (2026-12-22). Run: node tools/expansion-results-qa.mjs
import fs from 'fs'; import vm from 'vm';
const code=fs.readFileSync(process.argv[2]||'assets/js/calculators/expansion.js','utf8');
const run=(type,vals)=>{const els={};for(const[k,v]of Object.entries(vals))els[k]={value:String(v)};const res={innerHTML:''};els.result=res;
 const ctx={document:{getElementById:id=>els[id]||null}};vm.createContext(ctx);vm.runInContext(code+`;run2(${JSON.stringify(type)})`,ctx);return res.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()};
const cases=[
['nup',{a:450,b:320,c:90,d:50},'30-up'],
['coil',{a:200,b:0.1,c:1.5},'11.50 mm'],
['bookweight',{a:128,b:0.062,c:100},'397 g'],
['rolllength',{a:30,b:1.5},'20.00 linear m'],
['remainingroll',{a:50,b:18,c:1.37},'32.00 m remaining'],
['costpiece',{a:180,b:90,c:30,d:1000},'0.3000 per piece'],
['thickness',{a:10,b:100},'0.100 mm'],
['sheets-weight',{a:210,b:0.35,c:120},'5,000 sheets'],
['bleedsize',{a:90,b:3},'96.00'],
['allowance',{a:520,b:8,c:12},'492.00 usable'],
['presssheets',{a:10000,b:8,c:5},'1,313 press sheets'],
['presssheets',{a:10000,b:8,c:0},'1,250 press sheets'],
['signatures',{a:192,b:16},'12 signatures'],
['saddle',{a:34},'36 pages'],
['pixels',{a:12,b:300},'3,600 px'],
['scaling',{a:125,b:100},'125.0%'],
['safearea',{a:210,b:4,c:3},'202.00 safe span'],
['bannerarea',{a:12,b:3},'36.00 sq ft'],
['rollyield',{a:45,b:2.7},'16 jobs'],
['spoilage',{a:5000,b:4},'5,200 gross'],
['profit',{a:1.2,b:0.75},'37.5% margin'],
['ream',{a:700,b:500,c:120},'21.00 kg'],
['mweight',{a:700,b:500,c:120},'42.00 kg'],
['rolldiameter',{a:100,b:0.1,c:76},'136.05 mm'],
['runtime',{a:12000,b:6000,c:4},'8.00 press hours'],
['remainingroll',{a:10,b:18,c:1},'Used length is greater'],
['nup',{a:10,b:10,c:90,d:50},'does not fit'],
['coil',{a:-1,b:0.1,c:1},'Enter positive'],
['costpiece',{a:1,b:1,c:-1,d:10},'must be zero'],
['signatures',{a:100,b:7.5},'whole number'],
];
let fail=0;for(const[t,v,exp]of cases){const r=run(t,v);const p=r.includes(exp);if(!p)fail++;console.log(p?'PASS':'FAIL',t,JSON.stringify(v),'=>',r.slice(0,140))}
console.log(fail?`EXPANSION RESULTS QA FAIL (${fail})`:`EXPANSION RESULTS QA PASS: ${cases.length} worked-example and error cases`);process.exit(fail?1:0);
