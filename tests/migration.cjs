// Read each APK's actual scripts. Android preferences and file choices are simulated.
const {execFileSync}=require('child_process'),assert=require('assert/strict'),vm=require('vm');
const read=(apk,file)=>execFileSync('unzip',['-p',apk,'assets/'+file],{encoding:'utf8'});
function load(apk){
 return [...read(apk,'index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(n=>!['tower.js','native.js','quiz.js','device.js'].includes(n)).map(n=>new vm.Script(read(apk,n),{filename:n}));
}
const [a,b]=process.argv.slice(2).map(load);
function boot(files,passed){
 const nodes={},data={},handlers={};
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
 console.log('PASS 54 simulated separate-install migrations from 0.7.1 exports using scripts from the signed APKs, including lower counts and declining title import.');
})().catch(e=>{console.error(e);process.exitCode=1});
