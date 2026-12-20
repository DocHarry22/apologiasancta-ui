// Local logic tests. Uses Node built-ins and a small, in-memory view stub.
// Only the development tests need Node.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..','assets',file),'utf8');
const nodes={},callbacks={},data={};
function el(id){return nodes[id]??={dataset:{},style:{},classList:{contains(){return false},remove(){}},innerHTML:'',value:'',textContent:'',focus(){},scrollIntoView(){},addEventListener(n,f){callbacks[id+n]=f},getBoundingClientRect(){return {top:30}},showModal(){this.open=true},close(){this.open=false}}}
const env={console,setTimeout(){},clearTimeout(){},scrollTo(){},scrollY:0,innerHeight:810,navigator:{},location:{hash:'',hostname:'127.0.0.1'},document:{...el('doc'),documentElement:el('html'),querySelector:el,querySelectorAll:()=>[]},window:el('win'),localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]||null}}};
const vmctx=vm.createContext(env);
const run=(s)=>vm.runInContext(s,vmctx);
run('const arena={pause(){},mount(){}}');
for(const file of ['cases.js','appearance.js','destinations.js','graph.js','research.js','progress.js','stage7.js','shorts.js','watch.js','feed.js','debate.js','app.js'])run(read(file));
function go(hash){env.location.hash='#'+hash;callbacks.winhashchange()}
function click(action,extra={}){const button={dataset:{action,...extra}};callbacks.docclick({target:{closest:s=>s==='[data-action]'?button:null}})}
const ids=run('cases.map(c=>c.id)');
assert.equal(ids.length,8);assert.equal(new Set(ids).size,8);
assert.match(el('main').innerHTML,/Loading your progress/);
console.log('PASS Home and eight distinct topics');
const trials={'Peter is the rock':'peter','John 17:3':'john','Can Catholics earn salvation?':'grace','1 Timothy 2:5':'saints','Arianism':'firstborn','Quran 4:157':'cross','Jeremiah 10:5':'christmas','Nicaea 325':'nicaea'};
for(const [q,id] of Object.entries(trials)){
 run('query='+JSON.stringify(q));
 const first=run('resultList()').match(/href="#case\/(\w+)/)?.[1];
 assert.equal(first,id,q)
}
assert.match(run('query="zzzbxx"; resultList()'),/No case/);
console.log('PASS Eight search examples and an unmatched query');
let refs=0;
for(const id of ids){
 go('case/'+id);const c=run('byId('+JSON.stringify(id)+')');
 assert(el('main').innerHTML.includes(run('esc(byId(route()[1]).title)')));
 for(const tone of ['sharp','long','brief']){
  click('tone',{tone});assert(el('#body').innerHTML.includes(c[tone].slice(0,18)))
 }
 click('tab',{tab:'evidence'});
 assert.equal((el('main').innerHTML.match(/class="ref"/g)||[]).length,c.refs.length);
 for(const ref of c.refs){assert.equal(new URL(ref.href).protocol,'https:');assert(ref.note.length>15);refs++}
 click('tab',{tab:'map'});assert.equal(el('main').innerHTML.split('<details').length-1,5);
 assert.equal(c.quiz.length,2);
 for(const q of c.quiz){assert.equal(q.length,5);assert.equal(new Set(q.slice(1,4)).size,3)}
 go('drill/'+id);click('reveal');assert.match(el('main').innerHTML,/Compare your answer/);
 click('begin');for(const n of [0,1]){click('pick',{n});click('pick',{n:0});click('next')}
 assert.match(el('main').innerHTML,/1\/2/);
 click('retry');click('begin');
 for(let i=0;i<2;i++){
  assert.equal((el('main').innerHTML.match(/class="opt /g)||[]).length,3);
  click('pick',{n:0});click('next');
 }
 assert.match(el('main').innerHTML,/Case passed/);
}
console.log('PASS 24 replies, '+refs+' reference entries, 8 maps, 16 scored questions with wrong answers, retries and repeat-click checks');
go('practice');assert.equal(run('passed()'),8);
go('case/peter');click('save',{id:'peter'});click('note');el('#mynote').value='Try <a> & "test"';click('write');click('theme');click('global',{look:'galaxy'});
const loaded=run('validate(JSON.parse(localStorage.getItem(key)))');assert.equal(loaded.look.all,'galaxy');assert.equal(loaded.notes.peter,'Try <a> & "test"');assert.equal(loaded.saved[0],'peter');assert.equal(loaded.scores.peter,2);
assert(el('main').innerHTML.includes('Try &lt;a&gt; &amp; &quot;test&quot;'));
assert.throws(()=>run('validate({format:2})'));go('saved');assert(el('main').innerHTML.includes('Personal note available'));
console.log('PASS Bookmarks, notes, escaping, theme, results and JSON round trip');

for(const k of ['tower','galaxy','arena','manuscript']){
 click('global',{look:k});
 for(const page of ['home','learn','watch','research','quiz','saved']){
  assert.equal(run('skin(owner(["'+page+'"]))'),k);
 }
 run("changeTheme('saved','arena')");
 assert.equal(run("skin(owner(['case','peter','saved']))"),'arena');
 assert.equal(run("skin(owner(['case','john','learn']))"),k);
 assert.equal(run("skin(owner(['practice']))"),k);
}
click('resetMix');
assert.equal(run("JSON.stringify(Object.keys(navNames).map(k=>skin(k)))"),'["tower","manuscript","galaxy","galaxy","arena","tower"]');
assert.equal(run("validate({format:1,saved:[],notes:{},scores:{},theme:'dark'}).look.all"),'');
assert.equal(run("validSkin('__proto__')"),'');
console.log('PASS Theme inheritance, tab exceptions, reset, and pre-upgrade backup');

go('research');
function mapClick(map,extra={}){el('.observatory').onclick({target:{closest:()=>({dataset:{map,...extra}})}})}
assert(el('#mapPanel').innerHTML.includes('John 20:27'));
const scene=el('.connections').innerHTML;
mapClick('2');assert.notEqual(el('.connections').innerHTML,scene);
mapClick('3');assert.equal(el('.connections').innerHTML,scene);
mapClick('in');assert.notEqual(el('.connections').innerHTML,scene);
mapClick('reset');assert.equal(el('.connections').innerHTML,scene);
const field=el('#space');
field.setPointerCapture=()=>{};
const event=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,target:{closest:()=>null}});
field.onpointerdown(event(1,55,30));field.onpointerdown(event(2,100,60));
field.onpointermove(event(1,40,50));field.onpointercancel(event(2,100,60));
const pinch=el('.connections').innerHTML;
field.onpointermove(event(1,72,50));assert.notEqual(el('.connections').innerHTML,pinch);
field.onpointerup(event(1,72,50));
for(const id of ids){
 mapClick('topic',{id});assert.equal(run("researchMap.nodes().length"),5);
 const topic=run("byId('"+id+"')");
 el('#mapFind').value=topic.tag;el('#mapFind').oninput();
 assert(el('#mapHits').innerHTML.includes('data-id="'+id+'"'));
 for(let index=0;index<5;index++){
  mapClick('node',{index});mapClick('evidence');
  assert(el('#mapPanel').innerHTML.includes('https://'));
  mapClick('related');assert(el('#mapPanel').innerHTML.includes('data-map="topic"'));
  mapClick('answer');assert(el('#mapPanel').innerHTML.includes('Open full case'));
 }
}
console.log('PASS Research search, 40 topic nodes, source links, related claims, 2D / 3D, pinch, cancellation and reset');
for(let n=0;n<=8;n++){
 const content=run('lessonPage({completed:'+n+',track:cases.map(c=>c.id)})');
 assert(content.includes(n===8?'All eight lessons passed':'Take lesson check'));
 if(n>0){
  go('learn/peter');
  const done=run('lessonPage({completed:'+n+',track:cases.map(c=>c.id)})');
  assert(done.includes('Passed · Return to Learn')&&!done.includes('Take lesson check'));
  go('learn');
 }
}
console.log('PASS Eight lessons, past lesson review and completion screen');


const mediaCalls=[],forget=[],w=(op,clip='',opt={})=>click('watch',{op,clip,...opt});
env.window.Sancta={
 mediaPosition:()=>0,playMedia:(...args)=>mediaCalls.push(args),
 pickMedia(){env.window.mediaPicked({source:'device:5de7fe1d-4cd0-4bac-8337-dbee093a217a',audio:true,name:'Test.mp3'})},
 linkMedia:t=>t.startsWith('device:'),forgetMedia:(...args)=>forget.push(args),
 describeMedia:u=>u.startsWith('https://video.example/')?JSON.stringify({source:u,provider:'video.example',audio:false}):''
};
const profileBefore=run('JSON.stringify(state)');
const feed=run("clipFeed.markup(watchShelf.items(),'')");
assert.equal((feed.match(/<video /g)||[]).length,8);
for(const t of ids){assert(feed.includes('href="#quiz/clip/'+t+'"'));assert(feed.includes('href="#drill/'+t+'"'))}
console.log('PASS Eight feed clips with corresponding solo and multiplayer routes');

go('watch');
const html=()=>el('main').innerHTML;
for(const skin of ['manuscript','galaxy','arena','tower']){
 run("state.look=appearance({overrides:{watch:'"+skin+"'}});render()");
 assert.equal(run("skin(owner(['case','peter','watch']))"),skin);
 assert(html().includes('Did Peter lose the keys?'));assert(html().includes('#case/peter/watch'));assert(html().includes('#drill/peter'));
 assert.equal((html().match(/class="wChapter"/g)||[]).length,5);
}
run('state.look='+JSON.stringify(JSON.parse(profileBefore).look));
w('play','peter');w('chapter','peter',{start:'14000'});
assert.deepEqual(mediaCalls.map(c=>[c[0],c[3]]),[['film:peter',-1],['film:peter',14000]]);
env.window.Sancta.mediaPosition=()=>14000;env.window.watchReturned();assert(html().includes('Resume 0:14'));
w('restart','peter');assert.equal(mediaCalls.at(-1)[3],0);
w('star','peter');go('saved');assert(html().includes('Watch later'));go('watch');w('filter','Saved');
assert(!html().includes('Can good works buy heaven?'));
w('filter','All');w('select','grace');assert(html().includes('href="#drill/grace"'));w('filter','Podcasts');assert(html().includes('Add your first podcast'));
w('new');el('#wUrl').value='javascript:alert(1)';w('commit');assert(el('#wError').textContent.includes('HTTPS'));
el('#wKind').value='Clip';el('#wTopic').value='john';el('#wTitle').value='A <b>clip</b>';el('#wUrl').value='https://video.example/sample.mp4';
w('commit');assert(html().includes('A &lt;b&gt;clip&lt;/b&gt;'));assert(html().includes('#case/john/watch'));
const list=()=>JSON.parse(data['apologia.watch.v1']),id=list().items[0].id;
w('new');w('commit');assert(el('#wError').textContent.includes('Already'));click('close');
w('edit',id);el('#wTitle').value='Updated';w('commit',id);assert.equal(list().items[0].title,'Updated');
w('remove',id);click('close');assert.equal(list().items.length,1);w('remove',id);w('delete',id);assert(!list().items.length);
w('new');el('#wTitle').value='';w('pick');w('commit');
const file=list().items[0];assert.equal(file.kind,'Podcast');assert.equal(file.title,'Test');w('play',file.id);
assert.equal(mediaCalls.at(-1)[0],file.source);w('delete',file.id);assert.equal(forget.at(-1)[0],file.source);
assert.equal(run('JSON.stringify(state)'),profileBefore);
console.log('PASS Watch template logic in 4 themes, eight films, chapter times, resume, filters, quiz and study links, save, edit, duplicate, picker and delete with a simulated bridge. Study profile unchanged.');


{
 const sent=[];
 env.window.Sancta.updateAction=k=>sent.push(k);
 env.window.Sancta.updateStatus=()=>JSON.stringify({enabled:false});
 let status={phase:'idle',current:'0.8.1',message:'Check'};
 env.window.Sancta.onlineStatus=()=>JSON.stringify(status);
 for(const theme of ['tower','galaxy','arena','manuscript']){
  run("state.look=appearance({all:'"+theme+"'});applyTheme()");
  for(const [phase,label] of Object.entries({idle:'Check updates',checking:'Cancel',available:'Download &amp; install',downloading:'50%',verifying:'Cancel',permission:'Install permission',ready:'Install update',installing:'Android installer',current:'Version checked',error:'Check updates'})){
   status={phase,current:'0.8.1',target:'',message:'<untrusted>',length:100,received:50};
   click('inbox');const modal=el('#sheet').innerHTML;
   assert(modal.includes(label),phase+' '+label);assert(!modal.includes('<untrusted>'));
   assert(!modal.includes('no online release feed'));
  }
 }
 for(const cmd of ['check','download','cancel','install'])click('online-'+cmd);
 assert.deepEqual(sent,['online-check','online-download','online-cancel','online-install']);
 console.log('PASS 10 online update dialog states in 4 themes. Check, download, cancel and install dispatch without a folder.');
}

{
 // Every possible route has three independent decisions. Exercise the same event
 // dispatch and saved-state validation used when reopening a debate on Android.
 run("state=defaults();state.notes={peter:'Keep this'};state.scores={john:2}");
 let paths=0;
 for(const id of ids){
  go('debate/'+id);
  const prompts=new Set();
  for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<2;z++){
   if(run('state.debates?.[route()[1]]?.a.length')===3)click('debate',{op:'retry'});
   for(const [round,choice] of [x,y,z].entries()){
    assert.match(el('main').innerHTML,new RegExp('Round '+(round+1)+' of 3'));
    if(round===1)prompts.add(run('debate.turns(byId(route()[1]),state.debates[route()[1]].a)[1].q'));
    assert(el('main').innerHTML.includes('data-choice="'+choice+'"'));
    click('debate',{round,choice});
    click('debate',{round,choice}); // stale click
    run("state=studyStorage.read();render()");
    assert.equal(run('state.debates[route()[1]].a.length'),round+1)
   }
   assert(el('main').innerHTML.includes([x,y,z].filter(v=>!v).length+'/3 this round · Best 3/3'));
   assert(!el('main').innerHTML.includes('undefined'));paths++
  }
  assert.equal(prompts.size,3)
 }
 assert.equal(run('state.notes.peter'),'Keep this');assert.equal(run('state.scores.john'),2);
 assert.equal(run("Object.keys(debate.clean({peter:{a:[1,2,2]},john:{a:[-1]},cross:{a:['<img>']},missing:{a:[]}})).length"),0);
 assert.equal(run("debate.merge({peter:{a:[2]}},{peter:{a:[0,0,0]}}).peter.best"),3);
 assert.equal(run("debate.merge({peter:{a:[2]}},{peter:{a:[0,0,0]}}).peter.a[0]"),2);
 assert.equal(run("debate.merge({},{john:{a:[0,1]}}).john.a.length"),2);
 console.log('PASS '+paths+' debate routes, 24 opening branches, reload after each answer, replay, best score, backup validation, merge and independent study scores.')
}

{
 // Enumerate the existing branches crossed with every pattern of five checks.
 run("state=defaults(); state.notes.peter='My note'; state.scores.john=2;persist()");
 go('debate');
 for(const p of ['Protestant','Muslim','Atheist','Jehovah’s Witness','Historical heresies','Biblical sceptic'])assert(el('main').innerHTML.includes(p));
 for(const p of ['reformed','muslim','atheist','witness','historical','sceptic']){
  go('debate/position/'+p);
  assert.equal((el('main').innerHTML.match(/class="debateCase"/g)||[]).length,p==='reformed'?3:1)
 }
 const coverage=run(`(()=>{
  let total=0;
  for(const c of cases)for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<2;k++){
   const steps=debate.extended(c,[i,j,k]);
   if(steps.length!==8||!steps.every(t=>t.ref?.href.startsWith('https://')&&t.ref.note.length>10&&t.why.length>18&&new Set(t.options).size===t.options.length))throw Error(c.id);
   for(let mask=0;mask<32;mask++){
    const a=[i,j,k,...Array.from({length:5},(_,n)=>mask>>n&1)];
    const marks=debate.assess(a);
    if(marks.length!==7||marks.reduce((n,r)=>n+r.points,0)!==a.filter(v=>!v).length||marks[5].points!==1-a[6]||marks[6].points!==1-a[7])throw Error('marks');
    total++
   }
  }return total
 })()`);
 assert.equal(coverage,4608);
 for(const id of ids){
  go('debate/'+id);
  for(const [round,choice] of [0,0,0].entries())click('debate',{round,choice});
  click('debate',{op:'assess'});
  for(let i=0;i<5;i++){
   click('debate',{round:3+i,choice:i===4?1:0});click('debate',{round:3+i,choice:0});
   run('state=studyStorage.read();render()');
   assert.equal(run('state.debates[route()[1]].more.length'),i+1)
  }
  assert.match(el('main').innerHTML,/7\/8/);
  assert.match(el('main').innerHTML,/Charity <b>0 \/ 1/);
  assert.match(el('main').innerHTML,/Clarity <b>1 \/ 1/);
  click('debate',{op:'past',index:0});assert.match(el('#sheet').innerHTML,/CCC 2478/);click('close');
  click('debate',{op:'retry'});
  for(let i=0;i<8;i++){if(i===3)click('debate',{op:'assess'});click('debate',{round:i,choice:0})}
  assert.match(el('main').innerHTML,/Best 8\/8/);
  assert.equal(run('state.debates[route()[1]].records.length'),2)
 }
 assert.equal(run("state.notes.peter"),'My note');assert.equal(run('state.scores.john'),2);
 assert.equal(run("debate.merge(state.debates,state.debates).peter.records.length"),2);
 assert.equal(run("debate.clean({john:{a:[0,0,1],more:[0,2],records:[{at:1,answers:[0]},{at:5,answers:[0,0,0,0,0,0,0,2]}]}}).john.records.length"),0);
 assert.equal(run("debate.clean({peter:{a:[1,2,1],more:[0,2]}}).peter.more"),undefined);
 assert.equal(run("debate.merge({john:{a:[0,1,1],more:[0,1]}},state.debates).john.more.length"),2);
 assert.equal(run("debate.clean({peter:{a:[],records:Array.from({length:10},(_,i)=>({at:i+1,answers:[0,0,0,0,0,0,0,0]}))}}).peter.records.length"),10);
 console.log('PASS Six positions, 4,608 scored paths, all seven dimensions, source coverage, independent charity and clarity, reassessment, stale tap, merge and restart checks.');
}

{
 for(const id of ids){
  go('debate/'+id);
  click('debate',{op:'recall',choice:'1'});
  assert.equal(run("state.debates[route()[1]].recall"),undefined);
  run('state.debates[route()[1]].records[0].at=Date.now()-86401000;persist();render()');
  assert.match(el('main').innerHTML,/Delayed recall/);
  click('debate',{op:'recall',choice:'1'});click('debate',{op:'recall',choice:'0'});
  run('state=studyStorage.read();render()');
  assert.equal(run("state.debates[route()[1]].recall"),1);
  assert.match(el('main').innerHTML,/Best 8\/8/);
 }
 console.log('PASS All eight delayed recall gates with simulated time, persistent single submission and no change to debate best.');
}
