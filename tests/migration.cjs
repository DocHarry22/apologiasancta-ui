// Read each APK's actual scripts. Android preferences and file choices are simulated.
const {execFileSync}=require('child_process'),assert=require('assert/strict'),vm=require('vm');
const read=(apk,file)=>execFileSync('unzip',['-p',apk,'assets/'+file],{encoding:'utf8'});
function load(apk){
 return [...read(apk,'index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(n=>!['tower.js','native.js','quiz.js','device.js'].includes(n)).map(n=>new vm.Script(read(apk,n),{filename:n}));
}
const [a,b]=process.argv.slice(2).map(load);
function boot(files,passed,data={}){
 const nodes={},handlers={};
 const el=id=>nodes[id]??={dataset:{},style:{},value:'',focus(){},showModal(){this.open=true},close(){this.open=false},addEventListener(k,fn){handlers[id+k]=fn}};
 let file;
 const ctx=vm.createContext({setTimeout(){},clearTimeout(){},location:{hash:'#saved'},navigator:{},scrollTo(){},document:{...el('doc'),documentElement:el('html'),querySelector:el,querySelectorAll:()=>[]},localStorage:{getItem:k=>data[k]||null,setItem:(k,s)=>data[k]=s},window:{...el('window'),Sancta:{passedCount:()=>passed,saveBackup:t=>file=t,restoreLessons:n=>{assert(Number.isInteger(n)&&n>passed&&n<=8);passed=n;return true}}}});
 const run=s=>vm.runInContext(s,ctx);
 run('const arena={pause(){},mount(){}}');files.forEach(s=>s.runInContext(ctx));
 return {run,count:()=>passed,backup:()=>file,async restore(text,yes){
  run('preferences()');
  await handlers['#sheetchange']({target:{id:'loadfile',files:[{size:text.length,text:async()=>text}]}});
  const m=el('#sheet').innerHTML.match(/id="restoreLessons" value="(\d)"/);
  el('#restoreLessons').checked=!!m&&yes;
  el('#restoreLessons').value=m?.[1];
  handlers.docclick({target:{closest:q=>q==='[data-action]'?{dataset:{action:'restore'}}:null}});
 }};
}
(async()=>{
 if(process.argv[2].endsWith('0.8.1.apk')){
  for(let i=0;i<=8;i++){
   const storage={},old=boot(a,i,storage);
   old.run("state.name='Reader';state.look=appearance({all:'tower',overrides:{home:'arena'}});state.notes={peter:'Keys'};state.saved=['john'];state.scores={cross:2};persist()");
   storage['apologia.watch.v1']=JSON.stringify({items:[],stars:['peter']});
   const before=JSON.stringify(storage),now=boot(b,i,storage);
   assert.equal(JSON.stringify(storage),before);
   assert.equal(now.run('JSON.stringify(state)'),old.run('JSON.stringify(state)'));
   now.run("location.hash='#debate/peter';debate.act({round:0,choice:1});exportData()");
   assert.equal(now.count(),i);
   const next=boot(b,i,storage);
   assert.equal(next.run("state.debates.peter.a[0]"),1);
   assert.equal(next.run("skin('home')"),'arena');
   assert.equal(next.run("state.notes.peter"),'Keys');
   assert.equal(storage['apologia.watch.v1'],JSON.stringify({items:[],stars:['peter']}));
   const restored=boot(b,i);
   await restored.restore(now.backup(),true);
   assert.equal(restored.run('state.debates.peter.a[0]'),1);
  }
  console.log('PASS 9 simulated same-origin Feed 0.8.1 upgrades with shared local storage, debate save, restart and export/restore. Native lesson counts simulated.')
 }
 for(let i=0;i<=8;i++){
  const old=boot(a,i);
  old.run("state.name='Example';state.saved=['john'];state.notes={peter:'Keys'};state.look=appearance({overrides:{watch:'arena'}});state.scores={grace:2};persist();exportData()");
  const data=old.backup();assert.equal(JSON.parse(data).lessonCount,i);
  for(const initial of [0,4,8])for(const consent of [true,false]){
   const now=boot(b,initial);
   now.run("state.saved=['grace'];state.notes={grace:'Gift'};persist()");
   await now.restore(data,consent);
   assert.equal(now.count(),consent?Math.max(initial,i):initial);
   assert.equal(now.run("skin('watch')"),'arena');
   assert.equal(now.run("state.notes.grace"),'Gift');
   assert.equal(now.run("state.notes.peter"),'Keys');
   assert.equal(now.run("state.name"),'Example');
   assert.equal(now.run("state.saved.join(',')"),'grace,john');
   assert.equal(now.run("state.scores.grace"),2);
  }
 }
 console.log('PASS 54 simulated backup merges from '+require('path').basename(process.argv[2])+' using scripts from signed APKs, including lower counts and declining title import.');
})().catch(e=>{console.error(e);process.exitCode=1});
