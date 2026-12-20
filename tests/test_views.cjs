// Lightweight view logic checks against the live launcher. Uses no browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),{spawn}=require('node:child_process');
const read=file=>fs.readFileSync(path.join(__dirname,'..','assets',file),'utf8');
const base='https://appassets.androidplatform.net';
const proc=spawn('java',['-cp','.build/test','za.co.docheng.apologiasancta.local.Checks','bridge'],{stdio:['pipe','pipe','inherit']});
const lines=require('node:readline').createInterface({input:proc.stdout});
const callbacks=new Map();let serial=0;
lines.on('line',line=>{const [key,data]=line.split('\t');callbacks.get(key)(data);callbacks.delete(key)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function visitor(local='host'){
 const nodes={},listeners={},sessions={},storage={};
 function elem(id){return nodes[id]??={dataset:{},style:{},innerHTML:'',value:'',textContent:'',focus(){},scrollIntoView(){},classList:{toggle(){}},addEventListener(n,f){(listeners[id+n]||=[]).push(f)},getBoundingClientRect(){return {top:30}},showModal(){this.open=true},close(){this.open=false}}}
 function select(id){
  if(['#qcount','#qclock','#qboard'].includes(id)&&!elem('#arena').innerHTML.includes('id="'+id.slice(1)+'"')&&!elem('#sheet').innerHTML.includes('id="'+id.slice(1)+'"'))return null;
  return elem(id);
 }
 const env={console,setTimeout,clearTimeout,clearInterval,setInterval,performance,AbortController,scrollTo(){},scrollY:0,innerHeight:810,navigator:{},location:{hash:'#quiz',hostname:'appassets.androidplatform.net',origin:base},document:{...elem('doc'),documentElement:elem('html'),querySelector:select,querySelectorAll:()=>[]},window:elem('win'),localStorage:{setItem(k,v){storage[k]=v},getItem(k){return storage[k]||null}},sessionStorage:{setItem(k,v){sessions[k]=v},getItem(k){return sessions[k]||null},removeItem(k){delete sessions[k]}}};
 const fetches=[];
 env.window.Sancta={request(id,raw,remote){
  const call=String(++serial),parts=JSON.parse(raw).map(f=>Buffer.from(f).toString('base64'));
  if(remote)assert.equal(remote,'192.168.0.11');
  callbacks.set(call,data=>{fetches.push(JSON.parse(data));env.window.sanctaReply(id,data)});
  proc.stdin.write([call,remote?'remote':local,...parts].join('\t')+'\n');
 }};
 const ctx=vm.createContext(env); for(const file of ['cases.js','tower.js','appearance.js','destinations.js','graph.js','research.js','native.js','quiz.js','progress.js','stage7.js','shorts.js','watch.js','feed.js','debate.js','app.js'])vm.runInContext(read(file),ctx);
 const body=()=>elem('#arena').innerHTML;
 async function see(text){for(let i=0;i<120;i++){if(body().includes(text))return;await wait(40)}throw new Error('Missing '+text+' '+body().slice(0,150)+' last response '+JSON.stringify(fetches.at(-1)).slice(0,400)+' ERROR '+elem('#formError').textContent+' '+elem('#qerror').textContent)}
 function click(q,opts={}){const b={dataset:{q,...opts}};for(const fn of listeners.docclick)fn({target:{closest:s=>s==='[data-q]'?b:null}})}
 function go(page){elem('#arena').innerHTML='';env.location.hash='#'+page; for(const fn of listeners.winhashchange)fn()}
 function act(action,opts={}){const b={dataset:{action,...opts}};for(const fn of listeners.docclick)fn({target:{closest:s=>s==='[data-action]'?b:null}})}
 return {go,act,eval:s=>vm.runInContext(s,ctx),elem,click,see,body,last:()=>fetches.at(-1),close:()=>vm.runInContext('arena.pause()',ctx)}
}
setImmediate(async()=>{
 try{
 const a=visitor();await a.see('Quiz rooms');
 for(const theme of ['tower','manuscript','galaxy','arena']){
  a.act('global',{look:theme});a.act('close');
  for(const [page,content] of Object.entries({home:'Join a quiz room',learn:'Take lesson check',watch:'Did Peter lose the keys?',research:'Argument map',quiz:'Quiz rooms',saved:'Keep a case close'})){
   a.elem('#arena').innerHTML='';
   a.go(page);
   if(['home','learn','quiz'].includes(page))await a.see(content);
   else assert(a.elem('main').innerHTML.includes(content));
   assert.equal(a.elem('html').dataset.theme,theme);
  }
 }
 a.act('resetMix');a.act('close');a.go('quiz');await a.see('Quiz rooms');
 console.log('PASS All six live view templates under each of four themes and default reset');
 assert(a.body().includes('Disciple'));a.click('path');a.go('quiz/path');await a.see('Continue lesson');await a.see('Preview climb');a.click('study');a.go('learn');await a.see('Take lesson check');a.click('lesson');await a.see('Check answers');
 const exam=a.last();for(const [idx,q] of exam.questions.entries()){
 const k=q.options.findIndex(s=>s==='Peter'||s==='He resists the coming Passion.');
 assert(k>=0);a.click('pick',{i:idx,k})
 }
 const examHtml=a.body();
 a.act('theme');a.act('global',{look:'tower'});a.act('close');assert.equal(a.body(),examHtml);
 a.click('grade');await a.see('Room unlocked');assert(a.body().includes('Student'));
 a.go('quiz');await a.see('Quiz rooms');a.click('choose',{id:0});a.elem('#qName').value='Miriam';a.click('create');await a.see('Room code');
 const code=a.last().code, ticket=a.last().token;
 a.click('manage');await a.see('Rooms you host');a.click('resume',{ticket});await a.see('Room code');
 const b=visitor('guest');await b.see('Join quiz');b.click('enter');await b.see('Join room');b.elem('#qName').value='Thabo';b.elem('#qHost').value='192.168.0.11';b.elem('#qCode').value=code;b.click('join');await b.see('Waiting for the host');await a.see('Thabo');
 a.click('start');await a.see('Question 1 of 8');await b.see('Question 1 of 8');
 const choice=1;a.click('answer',{choice});await a.see('Answer locked');
 const locked=a.body();a.act('global',{look:'manuscript'});a.act('close');assert.equal(a.body(),locked);
 a.go('home');await a.see('Return to quiz');a.go('quiz');await a.see('Answer locked');
 b.click('answer',{choice});
 await a.see('Next question');await b.see('Round closed');b.click('board');assert(b.elem('#sheet').innerHTML.includes('Standings'));
 b.click('level');assert(b.elem('#qboard').innerHTML.includes('Thabo'));assert(!b.elem('#qboard').innerHTML.includes('Miriam'));
 b.act('close');
 for(let i=1;i<8;i++){
  a.click('next');await a.see('Question '+(i+1)+' of 8');await b.see('Question '+(i+1)+' of 8');
  b.click('answer',{choice:1});await b.see('Answer locked');a.click('answer',{choice:1});
  await a.see(i===7?'Quiz results':'Next question');await b.see(i===7?'Quiz results':'Round closed');
 }
 b.click('review');await b.see('Hide answers');
 a.click('rematch');await a.see('Room code');await b.see('Waiting for the host');
 a.click('close');a.click('end');await a.see('Last match');await b.see('Last match');
 a.go('quiz/clip/saints');await a.see('Host clip quiz');
 a.elem('#qName').value='Miriam';a.click('create');await a.see('Room code');
 assert.equal(a.last().total,4);assert.equal(a.last().roomName,'Clip quiz · Intercession');
 console.log('PASS Feed competition route opened the selected four-question case via the real game engine');
 a.close();b.close();
 console.log('PASS Manage and resume, eight live questions, results, review, rematch, closure and last match');
 console.log('PASS Theme changes during assessment and live play, navigation away and return to locked answer');
 console.log('PASS JS room selection, title promotion, host, guest, scoring, reveal, group filter using Android engine with loopback sockets');
 }catch(e){console.error(e);process.exitCode=1}finally{proc.kill();setTimeout(()=>process.exit(process.exitCode||0),40)}
});
