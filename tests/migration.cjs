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
 if(/0\.(10|11|12)\.0\.apk$/.test(process.argv[2])){
  let probes=0;
  const prev=process.argv[2].endsWith("0.12.0.apk")?"0.12.0":process.argv[2].endsWith('0.11.0.apk')?'0.11.0':'0.10.0';
  for(let n=0;n<=8;n++)for(const id of ['peter','john','grace','saints','firstborn','cross','christmas','nicaea']){
   const saved={},old=boot(a,n,saved);
   if(prev==="0.12.0")old.run('state.graph=graphLibrary.clean({last:{topic:"john",id:"jn17"},mode:"list",collections:[{name:"Private study",items:[{id:"mt16",topic:"peter"}]}]});persist()');
   old.run(`state.name='Pilgrim';state.scores.grace=2;state.notes.peter='Keys';state.saved=['grace'];state.look=appearance({all:'galaxy',overrides:{home:'tower',quiz:'arena',learn:'manuscript'}});persist();location.hash='#debate/${id}'`);
   saved['apologia.watch.v1']=JSON.stringify({items:[],stars:['cross']});
   const season=JSON.stringify({month:'2026-12',rows:[{id:'old-match',points:500,win:true,perfect:false}]});
   saved['as.competition.v1']=season;
   const act=(ctx,r)=>ctx.run(`debate.act({round:${r},choice:${r%2}})`);
   for(let r=0;r<8;r++){
    if(r===3)old.run("debate.act({op:'assess'})");
    act(old,r);
    if(r===7)old.run(`state.debates.${id}.records[0].at=Date.now()-90000000;persist();debate.act({op:'recall',choice:'1'})`);
    const copy={...saved},now=boot(b,n,copy);
    now.run(`location.hash='#debate/${id}';render()`);
    assert.deepEqual(copy,saved);
    assert.equal(now.run("JSON.stringify(state)"),old.run("JSON.stringify(state)"));
    if(r<7){
     if(r===2)now.run("debate.act({op:'assess'})");
     act(now,r+1);
     assert.equal(now.run(`state.debates.${id}.a.length+(state.debates.${id}.more||[]).length`),r+2);
    }else{
     now.run('exportData()');
     const next=boot(b,n);await next.restore(now.backup(),true);
     assert.equal(next.run(`state.debates.${id}.recall`),1);
     assert.equal(next.run(`state.debates.${id}.records[0].answers.join('')`),'01010101')
    }
    now.run(`state.graph=graphLibrary.clean({last:{topic:'${id}',id:'${id}-claim'},mode:'list',collections:[{name:'Witnesses',items:[{topic:'${id}',id:'${id}-claim'}]}]});persist();exportData()`);
    const reloaded=boot(b,n,copy);
    assert.equal(reloaded.run("state.graph.last.id"),id+'-claim');
    assert.equal(reloaded.run("state.graph.mode"),'list');
    assert.equal(reloaded.run("JSON.stringify(state.debates)"),now.run("JSON.stringify(state.debates)"));
    assert.equal(copy['as.competition.v1'],season);
    if(r===7){
     const merge=boot(b,n);
     merge.run("state.graph=graphLibrary.clean({collections:[{name:'Witnesses',items:[{topic:'john',id:'john-logic'}]}]});persist()");
     await merge.restore(now.backup(),true);await merge.restore(now.backup(),true);
     assert.equal(merge.run('state.graph.collections[0].items.length'),2);
     assert.equal(merge.run("state.graph.collections[0].items[1].id"),id+'-claim')
    }
    assert.equal(now.count(),n);assert.equal(copy['apologia.watch.v1'],saved['apologia.watch.v1']);probes++;
   }
  }
  console.log('PASS '+probes+' simulated '+prev+' upgrades across 9 lesson counts, 8 cases and 8 debate steps, active and scored history, recall, notes, bookmarks, theme overrides, Watch storage, season preservation, research reload and collection merge.');
 }

 if(process.argv[2].endsWith('0.9.0.apk')){
  const ids=['peter','john','grace','saints','firstborn','cross','christmas','nicaea'];
  let probes=0;
  for(let n=0;n<=8;n++){
   const saved={},old=boot(a,n,saved);
   old.run("state.name='Pilgrim';state.scores.grace=2;state.notes.peter='Keys';state.saved=['grace'];state.look=appearance({all:'galaxy',overrides:{quiz:'arena',home:'tower'}});persist()");
   saved['apologia.watch.v1']=JSON.stringify({items:[],stars:['cross']});
   for(const id of ids){
    old.run("location.hash='#debate/"+id+"'");
    const full=[n%3,(n+1)%3,n%2];
    for(let stage=0;stage<=3;stage++){
     const entry={a:full.slice(0,stage),best:3,seed:4};
     old.run("state.debates={"+id+":"+JSON.stringify(entry)+"};persist()");
     const copy={...saved},now=boot(b,n,copy);
     now.run("location.hash='#debate/"+id+"';render()");
     assert.equal(now.run("JSON.stringify(state)"),old.run("JSON.stringify(state)"));
     const inspect="JSON.stringify(debate.turns(byId(route()[1]),state.debates[route()[1]].a))";
     assert.equal(now.run(inspect),old.run(inspect));
     assert.deepEqual(copy,saved);
     for(let r=stage;r<3;r++)now.run("debate.act({round:"+r+",choice:"+full[r]+"})");
     now.run("debate.act({op:'assess'});debate.act({round:3,choice:1});exportData()");
     const resumed=boot(b,n,copy);
     resumed.run("location.hash='#debate/"+id+"';render()");
     assert.equal(resumed.run("state.debates[route()[1]].more[0]"),1);
     for(let r=4;r<8;r++)resumed.run("debate.act({round:"+r+",choice:0})");
     assert.equal(resumed.count(),n);
     assert.equal(resumed.run("state.debates[route()[1]].best"),3);
     assert.equal(resumed.run("skin('quiz')"),'arena');
     assert.equal(resumed.run("state.notes.peter"),'Keys');
     assert.equal(resumed.run("state.scores.grace"),2);
     assert.equal(copy['apologia.watch.v1'],saved['apologia.watch.v1']);
     resumed.run('exportData()');
     const restored=boot(b,n);await restored.restore(resumed.backup(),true);
     assert.equal(restored.run("state.debates."+id+".records[0].answers.join('')"),full.join('')+'10000');
     probes++;
    }
   }
  }
  console.log('PASS '+probes+' simulated v0.9.0 in-place upgrades across 9 lesson levels, 8 cases and all 4 exchange states. Original questions, choices, scores, notes, themes, Watch storage, resumed assessment and restored history checked.');
 }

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
