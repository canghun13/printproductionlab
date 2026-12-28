// Expected values were worked out independently from the published worked examples. Run: node tools/workflow-tools-qa.mjs
import fs from 'node:fs';import vm from 'node:vm';
const load=file=>(fn,type,v)=>{const e={result:{innerHTML:''}};for(const k in v)e[k]={value:String(v[k])};const c={window:{},document:{getElementById:i=>e[i]||null,querySelectorAll:()=>[]}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);c.window[fn](type);return e.result.innerHTML.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')};
const W=load('assets/js/calculators/workflow-tools.js'),R=load('assets/js/calculators/reprographics.js');
const t=(type,v,...x)=>[()=>W('runTool',type,v),x,type],s=(a,b,...x)=>[()=>R('runReprographics','printScaling',{'source-scale':a,'target-scale':b}),x,`${a}>${b}`],p=(a,b,c,...x)=>[()=>R('runReprographics','paperSizeScaling',{'from-paper':a,'to-paper':b,'sheet-scale':c}),x,`${a}>${b} ${c}`];
const cases=[
t('mweight',{a:23,b:35,unit:'in',c:80,wt:'text'},'135.58 lb'),t('mweight',{a:27,b:39,unit:'in',c:70,wt:'text'},'155.18 lb'),t('mweight',{a:700,b:500,unit:'mm',c:120,wt:'gsm'},'42.00 kg','92.59 lb'),
t('ream',{a:8.5,b:11,unit:'in',c:20,wt:'bond'},'5.00 lb'),t('ream',{a:23,b:36,unit:'in',c:60,wt:'text'},'52.29 lb'),t('ream',{a:210,b:297,unit:'mm',c:80,wt:'gsm'},'2.49 kg'),
t('sheet',{a:210,b:297,unit:'mm',c:120,wt:'gsm',d:5000},'37.42 kg'),t('sheet',{a:700,b:500,unit:'mm',c:120,wt:'gsm',d:1},'42 g'),t('sheet',{a:8.5,b:11,unit:'in',c:100,wt:'text',d:1000},'19.68 lb'),
t('rolllength',{a:136,b:76,c:100,tu:'um',dim:'mm',d:''},'99.9 m'),t('rolllength',{a:8,b:3.5,c:6,tu:'mil',dim:'in',d:''},'564.5 ft'),t('rolllength',{a:76,b:76,c:100,tu:'um',dim:'mm',d:''},'must be larger'),
t('coil',{a:200,ct:'pages',b:.1,tu:'mm',c:.5},'14 mm coil'),t('coil',{a:70,ct:'sheets',b:.1,tu:'mm',c:.5},'11 mm coil'),t('coil',{a:488,ct:'pages',b:.1,tu:'mm',c:.5},'30 mm coil'),t('coil',{a:900,ct:'sheets',b:.1,tu:'mm',c:.5},'Too thick'),
t('bookweight',{a:148,b:210,unit:'mm',c:60,d:90,e:0,f:500},'84 g','41.96 kg'),t('bookweight',{a:148,b:210,unit:'mm',c:128,d:100,e:300,f:1},'218 g'),
t('wideformat',{dim:'m',a:1.37,b:50,c:1,d:23,su:'sqm',e:1,f:10},'3 h 9 min','2 h 59 min','16.79'),t('wideformat',{dim:'ft',a:4,b:80,c:1,d:160,su:'sqft',e:1,f:0},'2 h 0 min'),t('wideformat',{dim:'ft',a:.5,b:583,c:1,d:5,su:'ftmin',e:1,f:0},'1 h 57 min'),t('wideformat',{dim:'m',a:1,b:10,c:1,d:10,su:'sqm',e:2,f:0},'2 h 0 min'),
t('pagetime',{a:500,b:1,c:20,su:'ppm',d:1,e:0,f:''},'25 min'),t('pagetime',{a:200,b:1,c:17,su:'spp',d:1,e:0,f:''},'56 min 40 s'),t('pagetime',{a:12000,b:1,c:4000,su:'ppm',d:1,e:0,f:''},'3 min'),t('pagetime',{a:40,b:1,c:480,su:'spp',d:40,e:0,f:30},'8 min','150 pages'),t('pagetime',{a:1.5,b:1,c:20,su:'ppm',d:1,e:0,f:''},'whole number'),
t('tensionunits',{a:1,tu:'pli',b:1000,dim:'mm'},'175.13 N/m'),t('tensionunits',{a:60,tu:'n',b:3,dim:'in'},'4.4962 PLI'),t('tensionunits',{a:1.5,tu:'pli',b:40,dim:'in'},'60 lbf','266.89 N'),
t('materialtension',{mat:'pet',a:25,tu:'um',b:1000,dim:'mm'},'86 to 259 N','0.49 to 1.48 PLI','19.4 to 58.1 lbf'),
t('materialtension',{mat:'pet',a:125,tu:'um',b:330,dim:'mm'},'142 to 427 N','2.46 to 7.38 PLI','above 3 PLI'),
t('materialtension',{mat:'paper',a:80,tu:'gsm',b:1000,dim:'mm'},'303 N','1.73 PLI'),
t('materialtension',{mat:'pe',a:50,tu:'um',b:600,dim:'mm'},'21 to 62 N'),
t('materialtension',{mat:'board',a:12,tu:'mil',b:40,dim:'in'},'712 N','160 lbf'),
t('materialtension',{mat:'paper',a:25,tu:'um',b:1000,dim:'mm'},'Choose gsm'),
t('materialtension',{mat:'pet',a:80,tu:'gsm',b:1000,dim:'mm'},'looked up by thickness'),
t('materialtension',{mat:'paper',a:300,tu:'gsm',b:1000,dim:'mm'},'outside it'),
t('windermotor',{mode:'amp',a:12,g:.55,b:600,f:1000,dim:'mm',c:10,d:90,e:100,su:'mmin'},'198 N web tension','59.4 N·m','6.6 N·m','motor 531 rpm'),
t('windermotor',{mode:'kw',a:1.5,g:.55,b:600,f:1000,dim:'mm',c:10,d:90,e:100,su:'mmin'},'810 N web'),
t('windermotor',{mode:'n',a:200,g:.55,b:600,f:1000,dim:'mm',c:10,d:90,e:100,su:'mmin'},'6.67 N·m at the motor','0.37 kW','60 N·m'),
t('windermotor',{mode:'nm',a:6.6,g:.55,b:600,f:1000,dim:'mm',c:10,d:90,e:100,su:'mmin'},'198 N web'),
t('labelrun',{a:50000,b:3,c:100,d:3,dim:'mm',e:40,su:'mmin',f:5,g:1000,h:8,i:45},'1 h 38 min','1,802.5 m','2 rolls','1 roll change'),
t('labelrun',{a:9300,b:1,c:300,d:0,dim:'mm',e:60,su:'lpm',f:0,g:'',h:0,i:50},'3 h 25 min'),
t('labelrun',{a:583,b:1,c:12,d:0,dim:'in',e:5,su:'ftmin',f:0,g:'',h:0,i:0},'1 h 57 min'),
t('stack',{a:10,dim:'mm',b:100,c:'',tu:'mm'},'0.100 mm per sheet','3.94 mil'),
t('stack',{a:40,dim:'in',b:'',c:4,tu:'mil'},'10,000 sheets','20 reams'),
t('stack',{a:'',dim:'mm',b:500,c:.1,tu:'mm'},'50 mm stack'),
t('stack',{a:.5,dim:'in',b:50,c:'',tu:'mm'},'10 mil'),
t('stack',{a:1,dim:'in',b:50,c:1,tu:'mm'},'leave the one'),
s('1:100','1:50','200%'),s('1:6','1:4','150%'),s('1:100','1:56','178.57%'),s('1:200','1:500','40%'),s('3/8"','1/4"','66.67%'),s('1"=20\'','1"=50\'','40%'),s('1/32"=1\'-0"','1"=50\'','64%'),s('1/4"=1\'-0"','48','100%'),s('1/4','100','Enter each scale'),s('0','50','Enter each scale'),
p('A1','A3','1:100','50%','1:200'),p('A1','A2','100','70.7%','1:150','66.67%'),p('A3','A1','1:50','1:25'),p('ANSI D','ANSI B','1/4"','50%','1:96'),p('ARCH D','ARCH B','1/4"','50%','1:96'),p('ARCH D','ANSI B','1/4"','45.8%','1:104.73')];
let bad=0;for(const [f,x,name] of cases){const r=f();for(const e of x)if(!r.includes(e)){bad++;console.error('FAIL',name,'expected',e,'got',r.slice(0,200))}}
// Table headers are uppercased by CSS, which turns µm into MM.
for(const d of ['tools','guides','reference'])for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.html')))if(/<th>[^<]*[µμ]/.test(fs.readFileSync(`${d}/${f}`,'utf8'))){bad++;console.error('FAIL',f,'µ in a table header shows as MM; write micron')}
if(bad)process.exit(1);console.log(`WORKFLOW TOOLS QA PASS: ${cases.length} cases`);
