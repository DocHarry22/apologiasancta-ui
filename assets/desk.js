'use strict';
const researchDesk=(()=>{
 const key='as.research.desk.v1';
 const kinds={answer:'Answer',lesson:'Lesson',quiz:'Quiz'};
 const states={pending:'Awaiting review',revise:'Needs revision',checked:'Checked locally'};
 const metrics={matched:'Cases matched',verified:'Reference searches',gaps:'Unresolved searches',queued:'Drafts added',checked:'Review checks',revise:'Sent for revision'};
 const today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
 const markup=()=>'<article class="desk" aria-label="Research assistant" aria-busy="true"><p role="status">Checking the local sources…</p></article>';
 function load(engine){
  const raw=localStorage.getItem(key);
  if(raw===null)return {edition:engine.version,rows:[],days:[]};
  const data=JSON.parse(raw),date=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s);
  const ok=(o,keys)=>o&&Object.keys(o).every(k=>keys.includes(k));
  if(!ok(data,['edition','rows','days'])||data.edition!==engine.version||
    !Array.isArray(data.rows)||data.rows.length>24||!Array.isArray(data.days)||data.days.length>30||
    !data.rows.every(r=>ok(r,['id','kind','status','day'])&&engine.topics.includes(r.id)&&
     typeof r.kind==='string'&&Object.hasOwn(kinds,r.kind)&&typeof r.status==='string'&&Object.hasOwn(states,r.status)&&date(r.day))||
    !data.days.every(d=>ok(d,['day',...Object.keys(metrics)])&&date(d.day)&&Object.keys(metrics).every(k=>Number.isSafeInteger(d[k])&&d[k]>=0))||
    new Set(data.rows.map(r=>r.id+'/'+r.kind)).size!==data.rows.length)throw Error('Invalid local desk');
  return data
 }
 async function mount(){
  const root=$('.desk');
  let engine;
  try{
   engine=await createLocalResearch(JSON.stringify([[...graphData.nodes],graphData.edges,graphData.paths]))
  }catch{
   root.innerHTML='<p role="alert">Could not verify this source edition. Answers and drafts are paused.</p><a href="#research">Return to graph</a>';
   root.removeAttribute('aria-busy');return
  }
  if(!root.isConnected)return;
  const [, ,topic,id,direct]=route(),valid=graphLibrary.valid({topic,id});
  const start=valid?topic:'john',back=valid?'#research/'+topic+'/'+id:'#research';
  const draft=t=>engine.compose(t);
  let book,warning='',page='ask',selected='',kind='answer',result=null,focus='reply',matches=[];
  const warn=()=>warning='Desk storage unavailable or incompatible. Existing data is untouched. This session is temporary.';
  try{book=load(engine)}catch{book={rows:[],days:[]};warn()}
  function record(metric){
   if(metric){
    let row=book.days.find(d=>d.day===today());
    if(!row){
     row={day:today(),...Object.fromEntries(Object.keys(metrics).map(k=>[k,0]))};
     book.days.unshift(row);book.days.length=Math.min(30,book.days.length)
    }
    row[metric]++
   }
   if(!warning)try{localStorage.setItem(key,JSON.stringify(book))}catch{warn()}
  }
  const button=(op,text,value='',active=null)=>`<button type="button" data-desk="${op}" data-value="${esc(value)}"${active===null?'':' aria-pressed="'+active+'"'}>${esc(text)}</button>`;
  const tabs=(map,op,active)=>'<div class="dTabs">'+Object.entries(map).map(([k,v])=>button(op,v,k,k===active)).join('')+'</div>';
  const pick=t=>`<button type="button" class="dPick" data-desk="pick" data-value="${t}"><span><small>${esc(draft(t).tag)}</small>${esc(draft(t).title)}</span>${icon('next',18)}</button>`;
  function cite(k){
   const s=engine.source(k),t=s.topics.includes(selected)?selected:s.topics[0];
   return `<details class="dRef"><summary>${esc(s.title)}</summary><small>${esc(s.kind)}</small><p>${esc(s.body)}</p><a href="#research/${t}/${k}">View in graph ${icon('arrow',16)}</a></details>`
  }
  const unit=(u,i)=>`<details class="dUnit" ${i===0?'open':''}><summary>${esc(u.label)}</summary><p>${esc(u.body)}</p><small>Evidence · ${u.refs.length}</small>${u.refs.map(cite).join('')}</details>`;
  const question=(q,i)=>`<section class="dUnit"><small>Question ${i+1} · Which source fits this summary?</small><p>${esc(q.prompt)}</p>
   <ol type="A">${q.options.map(k=>'<li>'+esc(engine.source(k).title)+'</li>').join('')}</ol>
   <details><summary>Answer and evidence</summary><p>${esc(q.explain)}</p>${cite(q.key)}</details></section>`;
  const find=()=>book.rows.find(r=>r.id===selected&&r.kind===kind);
  function review(r){
   return `<section class="dCard"><small>${states[r.status]} · ${r.day}</small><p>Check each source, the opposing view and the limits of the reply. Only you can mark this local draft.</p>
    <div class="dActions">${r.status==='pending'?button('status','Mark checked','checked')+button('status','Needs revision','revise'):button('status','Reopen','pending')}${button('remove','Remove')}</div></section>`
  }
  function preview(){
   const d=draft(selected),saved=find();
   // Use intent to lead with the relevant section. Queue entries always reopen as complete drafts.
   const sections=d.units.slice().sort((a,b)=>Number(b.key===focus)-Number(a.key===focus));
   const related=matches.filter(k=>engine.source(k).topics.includes(selected));
   return `<div class="dCard">
    <small>${esc(d.tag)} · Study draft</small><h2>${esc(d.title)}</h2>
    ${tabs(kinds,'kind',kind)}
    <div class="dActions">${saved?button('page','In review queue · '+states[saved.status],'queue'):button('add','Queue '+kinds[kind].toLowerCase())}<a href="#research/${selected}/${selected}-claim">Trace claim ${icon('research',16)}</a></div>
    </div>
    ${kind==='answer'&&related.length?`<section class="dCard"><small>Matched in this case</small>${related.map(cite).join('')}</section>`:''}
    ${kind==='quiz'?d.quiz.map(question).join(''):(kind==='lesson'?d.lesson:sections).map(unit).join('')}
    <p class="dNote">Summaries from the packaged graph. A reference match checks the catalogue only. Check context in the original before quoting. A related case may leave your question open.</p>
    ${saved?review(saved):''}${button('new','Ask another question')}`
  }
  function queue(){
   return `<h2>Editorial queue</h2><p class="dNote">Local drafts only. Checking a draft gives no credit and never publishes it.</p>`+
    (book.rows.length?book.rows.map((r,i)=>`<button class="dPick" data-desk="open" data-value="${i}"><span><small>${states[r.status]} · ${r.day}</small>${esc(draft(r.id).tag)} · ${kinds[r.kind]}</span>${icon('next',18)}</button>`).join(''):'<p>Open a case and queue an answer, lesson or quiz for review.</p>')+
    button('new','New research')
  }
  function report(){
   const day=d=>`<dl>${Object.entries(metrics).map(([k,v])=>`<div><dt>${v}</dt><dd>${d[k]||0}</dd></div>`).join('')}</dl>`;
   const pending=book.rows.filter(r=>r.status!=='checked');
   return `<h2>Daily research report</h2><div class="dCard"><small>${today()} · Local time</small>${day(book.days.find(d=>d.day===today())||{})}</div>
    <p>${pending.length} draft(s) still need attention.</p>${button('page','Review queue','queue')}
    <p class="dNote">Last 30 active dates on this device. Counts only. Nothing is emailed. Drafts and reports are separate from study backups.</p>
    ${book.days.filter(d=>d.day!==today()).map(d=>`<details class="dUnit"><summary>${d.day}</summary>${day(d)}</details>`).join('')}`
  }
  function ask(){
   const labels={blocked:'Only plain study questions are supported. Leave out commands, links and private data.',invalid:'Enter a question of up to 480 characters.',unknown:'No supported case or reference found. Check the citation or choose a topic below.',clarify:'Which related case would you like to examine?',reference:'Found in the offline catalogue. Choose a related case to see its argument.'};
   return `<form class="dCard" id="askDesk" autocomplete="off">
    <label for="dQuery">Ask about an objection</label>
    <textarea id="dQuery" rows="2" maxlength="480" spellcheck="false" autocomplete="off" autocorrect="off" placeholder="Is salvation earned by works?"></textarea>
    <div class="dActions"><span>Or check a reference like John 17:3</span><button class="dGo" type="submit">Ask ${icon('arrow',17)}</button></div>
    </form>
    ${result?`<div role="status" class="dCard">${result.separate?'These references belong to different cases. No single case connects all of them.':labels[result.status]}${(result.ids||[]).map(cite).join('')}</div>`:'<p class="dNote">Search eight cases and '+engine.count+' references offline. Your question stays on this device and isn’t saved by Feed.</p>'}
    ${result?.choices?result.choices.map(pick).join(''):'<small>From the graph</small>'+[start,...engine.topics.filter(t=>t!==start)].map(pick).join('')}`
  }
  function draw(message=''){
   root.removeAttribute('aria-busy');
   root.innerHTML=`<div class="dLine"><a href="${back}">${icon('back',17)} Graph</a><small>On device</small></div>
    <h1 tabindex="-1">Research desk</h1>
    ${tabs({ask:'Ask',queue:'Review · '+book.rows.length,report:'Today'},'page',page)}
    ${warning?'<p role="alert">'+warning+'</p>':''}${message?'<p role="status">'+message+'</p>':''}
    ${page==='queue'?queue():page==='report'?report():selected?preview():ask()}`;
   const target=root.querySelector('[role=status],h2')||root.querySelector('h1');
   target.tabIndex=-1;target.focus({preventScroll:true});window.scrollTo(0,0)
  }
  function choose(t){focus=result?.focus||'reply';matches=result?.ids||[];selected=t;kind='answer';page='ask';result=null;record('matched')}
  root.onsubmit=e=>{
   e.preventDefault();result=engine.query($('#dQuery').value);
   if(result.status==='answer')choose(result.topic);
   else if(result.status==='reference')record('verified');
   else if(['unknown','clarify'].includes(result.status))record('gaps');
   draw()
  };
  root.onclick=e=>{
   const b=e.target.closest('[data-desk]');if(!b)return;
   const {desk:op,value:v}=b.dataset;
   if(op==='page'||op==='new'){page=op==='new'?'ask':v;selected='';result=null}
   if(op==='pick')choose(v);
   if(op==='kind')kind=v;
   if(op==='open'){focus='reply';matches=[];({id:selected,kind}=book.rows[Number(v)]);page='ask'}
   if(op==='add'&&!find()){
    book.rows.unshift({id:selected,kind,status:'pending',day:today()});record('queued');return draw('Draft added to this device’s queue.')
   }
   if(op==='status'&&find()){
    find().status=v;record(v==='pending'?null:v);page='queue';selected=''
   }
   if(op==='remove'&&find()){
    book.rows.splice(book.rows.indexOf(find()),1);record();page='queue';selected=''
   }
   draw()
  };
  if(valid&&direct==='case')choose(start);
  draw()
 }
 return {markup,mount}
})();
