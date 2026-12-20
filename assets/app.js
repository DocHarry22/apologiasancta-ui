'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const main=$('main'), sheet=$('#sheet');
const paths={
 watch:'M2 5h20v14H2zM10 9l5 3-5 3Z',play:'M7 4l12 8-12 8Z',plus:'M12 4v16M4 12h16',headphones:'M3 17v-5a9 9 0 1 1 18 0v5M3 13h4v7H3zM17 13h4v7h-4z',
 unlocked:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8-2M12 14v3',
 palette:'M12 2a10 10 0 1 0 0 20c3.5 0 2.5-2.8 1.5-4.5S12.2 14 15 14h3c6 0 4-12-6-12ZM6 12h.1M8 7h.1M13 6h.1M17 9h.1',
 bell:'M5 10a7 7 0 0 1 14 0q0 4 2 6v1H3v-1q2-2 2-6M10 20q2 3 4 0',
 research:'M10 6a2.6 2.6 0 1 0 5 0 2.6 2.6 0 0 0-5 0M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0m14 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M11 8l-5 7m8-7 4 7m-10 3h8',
 group:'M10 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 21v-3q0-5 7-5t7 5v3M6 6a3 3 0 0 0 0 6m-4 9v-3q0-3 3-3',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',

 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 quiz:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 3v5m-5 1h10',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 library:'M3 4v16M7 4v16M11 6v14M15 5l4-1 3 15-4 1z',
 practice:'M12 2 3.5 6v5c0 5 3 8 8.5 11 5.5-3 8.5-6 8.5-11V6zM8 12l2.7 2.7L16 9',
 saved:'M5 4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17l-7-4.5L5 21z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20.9 14A9.3 9.3 0 0 1 10 3.1 9.3 9.3 0 1 0 20.9 14Z',
 tune:'M4 7h4m4 0h8M4 17h9m4 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15.5 15.5l5.5 5.5',
 arrow:'M4 12h16m-6-6 6 6-6 6', next:'m9 6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 pin:'m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
 close:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6',
 key:'M14 12a5 5 0 1 0-2-2L3 19v2h4v-3h3v-2zM17 7h.01',
 trinity:'M12 2C0 12 9 19 22 18 19 4 5 4 2 18 15 19 24 12 12 2zm5 11a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 sprout:'M12 21v-6C12 8 5 9 2 9c0 6 4 8 10 7M12 14C11 5 17 3 22 3c0 7-3 10-10 11ZM6 21h12',
 star:'M10 21c0-7-3-10-8-11 6-1 8-3 9-8 1 5 3 7 8 8-5 1-8 4-9 11Zm8-8v8m-4-4h8',
 crown:'m3 6 5 5 4-7 4 7 5-5-2 11H5zM6 20h12',
 cross:'M10 3h4v5h6v4h-6v10h-4V12H4V8h6z',
 pine:'m12 2-6 8h3l-6 8h18l-6-8h3zM12 18v4',
 columns:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M3 21h18',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1zm0 0v14',
 map:'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4m-6 4v-4h12v4',
 reply:'M5 4h14q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 2-2Zm2 5h10M7 13h6',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 open:'M14 3h7v7M21 3 11 13m-1-9H4v16h16v-6',down:'m6 9 6 6 6-6',
 notes:'M13 6H4v14h14v-9M10 11l8-8 3 3-8 8-4 1z',
 export:'M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5',
 import:'M3 15v5h18v-5M12 15V3M7 8l5-5 5 5',
};
function icon(name,size=21){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=id=>cases.find(c=>c.id===id);
const key='apologia.sancta.local.v1';
const defaults=()=>({format:1,theme:'light',look:appearance(),size:'normal',name:'',saved:[],notes:{},scores:{},last:''});
function validate(d){
 if(d?.format!==1||!Array.isArray(d.saved)||!d.notes||!d.scores||!['light','dark'].includes(d.theme))throw new Error('Invalid backup');
 const out=defaults();
 if(d.graph)out.graph=graphLibrary.clean(d.graph);
 if(d.debates)out.debates=debate.clean(d.debates);
 out.theme=d.theme;
 out.look=appearance(d.look);
 out.name=typeof d.name==='string'?d.name.trim().slice(0,22):'';
 if(['normal','large','larger'].includes(d.size))out.size=d.size;
 out.saved=[...new Set(d.saved.filter(byId))];
 out.last=byId(d.last)?d.last:'';
 for(const {id} of cases){
  if(typeof d.notes[id]==='string'&&d.notes[id].trim())out.notes[id]=d.notes[id].slice(0,3000);
  if([0,1,2].includes(d.scores[id]))out.scores[id]=d.scores[id];
 }
 return out;
}
let state=defaults(),memory=false,tab='answer',tone='brief',group='All',query='',round=null;
state=studyStorage.read();
function persist(){return studyStorage.write()}
let toastTimer;
function toast(s){clearTimeout(toastTimer);$('#toast').textContent=s;toastTimer=setTimeout(()=>$('#toast').textContent='',2500)}
paths.learn=paths.book;
function route(){return (location.hash.slice(1)||'home').split('/')}
const passed=()=>cases.filter(c=>state.scores[c.id]===2).length;
function target(){
 return cases.find(c=>state.scores[c.id]<2)||cases.find(c=>state.scores[c.id]===undefined)||cases[0];
}
function ring(){return `<div class="ring" style="--arc:${passed()/cases.length*360}deg"><span>${passed()}/${cases.length}</span></div>`}
function saveButton(c){
 const saved=state.saved.includes(c.id);
 return `<button class="icon ${saved?'starred':''}" data-action="save" data-id="${c.id}" aria-pressed="${saved}" aria-label="${saved?'Unsave':'Save'} ${esc(c.title)}">${icon('saved')}</button>`;
}
function item(c,drill=false){
 const sc=state.scores[c.id],tried=sc!==undefined;
 return `<div class="entry">
 <a class="item" href="#${drill?'drill':'case'}/${c.id}"><span class="glyph ${cases.indexOf(c)%2?'':'odd'}">${icon(c.icon)}</span><span>
 <span class="meta">${c.tag} ${sc===2?icon('check',15)+' Passed':drill&&tried?' · Retry '+sc+'/2':''}</span>
 <strong>${esc(c.title)}</strong>${drill?'':state.notes[c.id]?'<small>Personal note available</small>':''}</span></a>
 ${drill?`<a aria-label="Practise ${esc(c.tag)}" href="#drill/${c.id}" class="icon">${icon('next')}</a>`:saveButton(c)}</div>`
}
function search(){
 return `<div class="search">${icon('search')}<input id="search" type="search" maxlength="1400" placeholder="Paste an objection or search a verse" value="${esc(query)}" autocomplete="off" aria-label="Search by keyword or Scripture reference"><button class="icon" data-action="clear" aria-label="Clear search" ${query?'':'hidden'}>${icon('close')}</button></div>`
}
const normal=s=>s.toLowerCase().replace(/(\d)\s*:\s*(\d+)/g,'$1v$2').replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('how can he if is did was what and why god this that jesus about does do it in of to for the or are with all but from an we i you me they should bible my as on says called him be have has not his your who when there'.split(' '));
function resultList(){
 const words=[...new Set(normal(query).replace(/(john|matthew|jeremiah|timothy|ephesians|colossians|james)([0-9])/g,'$1 $2').split(' ').filter(x=>x.length>1))];
 let tokens=words.filter(x=>!stop.has(x));if(!tokens.length)tokens=words;
 const matches=cases.filter(c=>group==='All'||c.group===group).map(c=>{
 const main=normal([c.keywords,c.tag,c.title,c.refs.map(r=>r.title).join(' ')].join(' '));
 let score=0;
 for(const w of tokens)score+=main.split(' ').includes(w)?5:main.includes(w)?2:normal(c.objection+' '+c.hinge).split(' ').includes(w)?1:0;
 return {c,score};
 }).filter(r=>!query.trim()||r.score).sort((a,b)=>b.score-a.score);
 return `<div class="hgroup"><h2>${query.trim()?'Possible matches':'All objections'}</h2><small>${matches.length} of ${cases.length}</small></div>
 <div class="deck">${matches.length?matches.map(r=>item(r.c)).join(''):empty('search','No case matches yet','Search a shorter phrase like “Peter”, “John 17:3” or “faith and works”.','clear','Show all cases')}</div>`;
}
function empty(i,title,text,action,label){return `<section class="empty"><span class="glyph">${icon(i)}</span><h2>${title}</h2><p class="small">${text}</p><button class="btn faint" data-action="${action}">${label}</button></section>`}
function catalogue(){
 const filters=['All',...new Set(cases.map(c=>c.group))];
 return `<div class="intro"><div><h1>Library</h1><p class="small">Search eight cases by keyword, passage or topic.</p></div></div>${search()}
 <div class="filters">${filters.map((g,i)=>`<button class="pill" data-action="filter" data-idx="${i}" aria-pressed="${group===g}">${g}</button>`).join('')}</div>
 <div id="results" aria-live="polite">${resultList()}</div>`
}
function saved(){
 const list=cases.filter(c=>state.saved.includes(c.id)||state.notes[c.id]);
 return `<div class="intro"><div><h1>Saved</h1><p class="small">Your debates, bookmarks and cases with personal notes on this device.</p></div></div>
 ${graphLibrary.shelf()}
 ${watchShelf.saved()}
 ${cases.filter(c=>state.debates?.[c.id]?.a.length||state.debates?.[c.id]?.records?.length).map(debate.link).join("")}
 <div class="deck">${list.length?list.map(c=>item(c)).join(''):empty('saved','Keep a case close','Tap the bookmark beside an objection or write a note as you study.','library','Browse the library')}</div>`;
}
function practice(){
 const list=[...cases].sort((a,b)=>(state.scores[a.id]??1.5)-(state.scores[b.id]??1.5));
 return `<div class="intro"><div><h1>Practice</h1><p class="small">Try the objection from memory, then handle the follow-up.</p></div></div>
 <section class="block"><div class="scoreLine"><div><h2>${passed()===8?'All cases passed':'Defend your answer'}</h2><p class="small">Pass both questions in one attempt. Missed cases move to the front for review. Your best result stays.</p></div>${ring()}</div>
 <div class="scores">${cases.map(c=>`<i class="${state.scores[c.id]===2?'pass':state.scores[c.id]!==undefined?'retry':''}"></i>`).join('')}</div>
 <div class="buttons"><a href="#drill/${target().id}" class="btn">${passed()===8?'Repeat':'Start'} · ${target().tag} ${icon('arrow')}</a></div></section>
 <div class="hgroup"><h2>Choose a case</h2><small>${passed()} passed</small></div>
 <div class="deck">${list.map(c=>item(c,true)).join('')}</div>`
}

function refs(c){
 return `<div class="reference-list">${c.refs.map(r=>`<a class="ref" href="${esc(r.href)}" rel="noopener noreferrer"><span><strong>${esc(r.title)}</strong><span class="small">${esc(r.note)}</span></span>${icon('open',18)}</a>`).join('')}</div>`
}
function guide(c){
 return `<section class="block"><div class="filters">${[['brief','Short'],['long','In depth'],['sharp','Punchy']].map(([k,l])=>`<button class="pill" data-tone="${k}" data-action="tone" aria-pressed="${tone===k}">${l}</button>`).join('')}</div>
 <div class="answer">${esc(c[tone])}</div>
 <div class="buttons"><button data-action="copy" class="btn faint">${icon('copy')} Copy with sources</button><button class="btn outline" data-action="note">${icon('notes')} ${state.notes[c.id]?'Edit note':'Add note'}</button></div></section>
 <section class="block soft"><div class="meta">Key distinction</div><div class="serif">${esc(c.hinge)}</div></section>
 <section class="block"><div class="label">Likely follow-up</div><h3>${esc(c.ask)}</h3><p>${esc(c.reply)}</p></section>
 <section class="block sand"><div class="label">Where to stop</div><p>${esc(c.limit)}</p></section>
 <button class="link" data-action="tab" data-tab="evidence">${icon('book',18)} Check ${c.refs.length} sources ${icon('next',17)}</button>`
}
function mapOf(c){
 const nodes=[['Objection',c.title,c.objection],['Assumption to test',c.hinge,c.views],['Catholic reply',c.refs.slice(0,2).map(r=>r.title).join(' · '),c.brief],['Counterargument',c.ask,c.reply],['Limit','How far does the evidence take us?',c.limit]];
 return `<p class="small">Follow the argument. Tap a step to inspect it.</p><div class="chain">${nodes.map(([label,title,body],i)=>`<details ${i===1?'open':''}><summary><span class="ordinal">${i+1}</span><span><span class="meta">${label}</span>${esc(title)}</span>${icon('down',18)}</summary><p>${esc(body)}</p></details>`).join('')}</div>
 <button class="link" data-action="tab" data-tab="evidence">Inspect the sources ${icon('arrow',18)}</button><a class="link" href="#research/${c.id}/${c.id}">Explore Apologia Graph ${icon("research",18)}</a>`
}
function evidence(c){
 return `<section class="block"><h3>Where views differ</h3><p>${esc(c.views)}</p></section>
 <div class="hgroup"><h2>Sources</h2><small>${c.refs.length} references</small></div>
 <p class="small">These notes work offline. Opening a full text requires internet. CCC refers to the Catechism of the Catholic Church.</p>${refs(c)}
 <section class="block sand"><h3>Limit of the argument</h3><p>${esc(c.limit)}</p></section>`
}
function reader(c){
 const dest=Object.hasOwn(navNames,route()[2])?navNames[route()[2]]:'Library';
 return `<article class="reader"><div class="line"><a class="link" href="#${dest.toLowerCase()}">${icon('back',18)} ${dest}</a>${saveButton(c)}</div>
 <div class="label" style="margin-top:14px">${icon(c.icon)}${c.tag} · Study draft</div>
 <h1>${esc(c.title)}</h1><p class="lead">${esc(c.objection)}</p>
 ${watchShelf.related(c)}
 ${debate.link(c)}
 <div class="tabs">${[['answer','reply','Answer'],['evidence','book','Evidence'],['map','map','Map']].map(([k,i,label])=>`<button data-action="tab" data-tab="${k}" aria-pressed="${tab===k}">${icon(i,18)}${label}</button>`).join('')}</div>
 <div id="body">${tab==='answer'?guide(c):tab==='evidence'?evidence(c):mapOf(c)}</div>
 ${state.notes[c.id]?`<section class="block"><div class="line"><h3>My note</h3><button class="link" data-action="note">Edit</button></div><p style="white-space:pre-wrap">${esc(state.notes[c.id])}</p></section>`:''}
 <div class="buttons"><a class="btn faint" href="#quiz/path">${icon('quiz')} Title path</a><a class="btn" href="#drill/${c.id}">${icon('practice')} Practise this case ${icon('arrow')}</a></div></article>`
}
function shuffle(){
 const opts=[0,1,2];
 for(let i=2;i>0;i--){let n=Math.floor(Math.random()*(i+1));[opts[i],opts[n]]=[opts[n],opts[i]]}
 return opts;
}
function start(c){round={id:c.id,step:-1,answer:null,points:0,order:shuffle(),draft:'',counter:'',reveal:false}}
function drill(c){
 if(!round||round.id!==c.id)start(c);
 const {step,answer,points,order,draft,reveal}=round;
 let inside='';
 if(step===-1){
 inside=`<div class="label">Recall · Optional</div><h1>${esc(c.title)}</h1><p class="lead">${esc(c.objection)}</p>
 <section class="block"><h3>Your response</h3><p class="small" style="font-size:14px">Answer aloud or type from memory. Compare your reasoning yourself. Practice text clears when you leave. Only the two multiple-choice answers are scored.</p>
 <textarea id="draft" aria-label="Your practice reply" placeholder="I would start by asking…" maxlength="2200">${esc(draft)}</textarea>
 <div class="buttons">${reveal?'':'<button class="btn faint" data-action="reveal">Compare reply</button>'}<button class="btn" data-action="begin">Start quiz ${icon('arrow')}</button></div></section>
 ${reveal?`<section id="comparison" class="block soft"><h3>Compare your answer</h3><p>${esc(c.brief)}</p><p><strong>Did you address this?</strong> ${esc(c.hinge)}</p></section><section class="block"><div class="label">Round two</div><h3>${esc(c.ask)}</h3><textarea id="counter" maxlength="2200" aria-label="Reply to the follow-up" placeholder="Give one reason and cite one source…">${esc(round.counter)}</textarea><details><summary>Compare your follow-up</summary><p>${esc(c.reply)}</p><p><strong>Watch the limit.</strong> ${esc(c.limit)}</p></details><div class="buttons"><button class="btn" data-action="begin">Take the two-question quiz ${icon('arrow')}</button></div></section>`:''}`;
 }else if(step<2){
 const q=c.quiz[step],answered=answer!==null;
 inside=`<div class="line"><span class="label">Question ${step+1} of 2</span><small>${points} correct</small></div><h1>${esc(q[0])}</h1>
 <div style="margin-top:24px">${order.map((n,i)=>`<button class="opt ${answered?(n===0?'right':n===answer?'wrong':''):''}" data-action="pick" data-n="${n}" ${answered?'disabled':''}><span class="ordinal">${answered&&n===0?icon('check',18):answered&&n===answer?icon('close',18):'ABC'[i]}</span>${esc(q[n+1])}</button>`).join('')}</div>
 ${answered?`<section class="feedback block" role="status"><h3 class="${answer===0?'':'error'}">${answer===0?'Correct':'Review this distinction'}</h3><p>${esc(q[4])}</p><div class="buttons"><button class="btn" data-action="next">${step===0?'Next question':'See results'} ${icon('arrow')}</button></div></section>`:''}`;
 }else{
 const ok=points===2;
 inside=`<section class="block ${ok?'soft':'sand'}"><div class="label">Result · ${points}/2</div><h1>${ok?'Case passed':'Try this case again'}</h1>
 <p style="margin-top:16px">${ok?'You handled both checks. Now explain the distinction to someone in your own words.':'Two correct answers in one attempt earn a pass. Read the explanation, then try again.'}</p><p>${esc(c.hinge)}</p>
 <div class="buttons">${ok&&passed()<cases.length?`<a class="btn" href="#drill/${target().id}">Next · ${target().tag} ${icon('arrow')}</a>`:`<button class="btn" data-action="retry">Repeat case</button>`}<a class="btn outline" href="#case/${c.id}/practice">Review case</a></div></section>
 <section class="block"><h3>One more challenge</h3><p>${esc(c.ask)}</p><details><summary>Compare your reply</summary><p>${esc(c.reply)}</p></details></section>
 <a class="link" href="#practice">All cases ${icon('arrow',18)}</a>`;
 }
 return `<article class="reader"><div class="line" style="margin-bottom:18px"><a href="#practice" class="link">${icon('back',18)} Practice</a><span class="mode">${c.tag}</span></div>${inside}</article>`;
}
const footer=`<footer class="footer"><span>Android · Study drafts</span><button data-action="about">Editorial notes</button></footer>`;
function render(resetScroll=false){
 const [r,id,via]=route(),c=byId(id),page=Object.hasOwn(navNames,r)||['library','practice','debate'].includes(r)?r:c&&['case','drill'].includes(r)?r:'home';
 const active=owner();applyTheme();toolbar();
 for(const n of $$('nav'))n.innerHTML=Object.entries(navNames).map(([id,label])=>`<a href="#${id}" ${active===id?'aria-current="page"':''}>${icon(id,19)}${label}</a>`).join('');
 document.title=(c?c.tag:navNames[page]||({library:"Library",practice:"Practice",debate:'Debate simulator'})[page])+' · Apologia Sancta';
 if(page==='case'){state.last=c.id;persist()}
 const live=['home','learn','quiz'].includes(page);
 clipFeed.stop();arena.pause();
 main.innerHTML=(live?'<section id="arena" class="reader"><p class="small">Loading your progress…</p></section>':page==='debate'?debate.page(c):page==='watch'?watchShelf.markup():page==='research'?researchMap.markup():page==='library'?catalogue():page==='practice'?practice():page==='saved'?saved():page==='case'?reader(c):drill(c))+(['home','learn','research'].includes(page)?'':footer);
 if(page==='watch'&&id==='feed')clipFeed.mount();
 if(live)arena.mount();
 if(page==='research')researchMap.mount();
 if(resetScroll){scrollTo(0,0);main.focus({preventScroll:true})}
}
function updateSearch(){
 $('#results').innerHTML=resultList();
 $('[data-action="clear"]').hidden=!query;
}
function modal(title,html){
 sheet.innerHTML=`<div class="line"><h2 id="sheetTitle">${title}</h2><button data-action="close" aria-label="Close" class="icon">${icon('close')}</button></div>${html}`;
 if(!sheet.open)sheet.showModal();
}

function preferences(){
 const n=studyStorage.count(),saved=studyStorage.original(),info=inboxInfo();
 modal('Preferences',`<div class="qform"><label>Display name<input id="myName" autocomplete="off" maxlength="22" value="${esc(state.name)}" placeholder="Learner"></label><button class="btn faint wide" data-action="myName">Save display name</button>
 <label class="skinRow">Reading size<select id="readSize">${['normal','large','larger'].map((v,i)=>`<option value="${v}" ${v===state.size?'selected':''}>${['Normal','Large','Larger'][i]}</option>`).join('')}</select></label></div>
 <div class="line"><b>Appearance</b><button class="btn faint" data-action="theme">${icon('palette')} ${styles[skin()][0]}</button></div>
 <a class="link" href="#library">${icon('library')} Browse all cases</a>
 <a class="link" href="/index.html?check=1">${icon('practice')} Check this device</a>
 <button class="link" data-action="inbox">${icon('bell',17)} App updates ${info.available||onlineInfo().target?'· New APK available':'· '+esc(onlineInfo().current||'0.12.0')}</button>
 <h3>On this phone</h3>
 ${n!==null?`<div class="storageCheck"><b>${n} / 8 lessons passed</b><small>${state.saved.length} bookmarks · ${Object.keys(state.notes).length} notes · ${Object.keys(state.scores).length} practice results</small></div>`:''}<p class="small">Lessons and solo practice work offline. This app keeps your progress on this phone. An in-place update keeps your earned titles. JSON backups transfer your preferences, notes, bookmarks, research collections, debate rounds and solo scores. Restore your own 0.7.1 export to transfer lesson progress and titles. Watch and live matches are excluded.</p>
 <div class="buttons"><button class="btn" data-action="export">${icon('export')} Export</button><button class="btn outline" data-action="import">${icon('import')} Restore</button></div>
 ${saved?'<button class="link" data-action="recover">Review pre-update recovery copy</button>':''}
 <input hidden id="loadfile" type="file" accept=".json,application/json"><p id="importStatus" role="alert" class="small"></p>
 <button class="link" data-action="about">About the study drafts ${icon('next',17)}</button>`)
}
function about(){
 modal('Editorial notes',`<p>Eight original Catholic study drafts for practice. These examples have no formal ecclesiastical approval. The objections are paraphrases. Check the linked texts before quoting them.</p>
 <h3>Answer the claim fairly</h3><p class="small">Heresy has a precise meaning involving obstinate denial or doubt after baptism about a truth of divine and Catholic faith. A question alone cannot establish that about a person. Distinguish historical doctrines, Christian disagreements, interfaith dialogue and historical criticism.</p>
 <p class="small">Use the punchy version for a concise challenge. Keep the person’s dignity in view.</p>${refs({refs:[source('CCC 2089',ccc+'part_three/section_two/chapter_one/article_1/i_you_shall_worship_the_lord_your_god_and_him_only_shall_you_serve.html','The Catholic definition of heresy.'),source('CCC 817–818',ccc+'part_one/section_two/chapter_three/article_9/paragraph_3_the_church_is_one,_holy,_catholic,_and_apostolic.html','The Church’s teaching about Christians raised in separated communities.'),verse('1 Peter 3:15–16','1peter/3','Give an account of hope with gentleness and reverence.')]})}
 <p class="small">Android edition ${esc(onlineInfo().current||'0.12.0')} · Illustration generated for Apologia Sancta. Lora and DM Sans are included under the SIL Open Font License.</p>`);
}
function exportData(){window.Sancta.saveBackup(JSON.stringify({...state,lessonCount:studyStorage.count()},null,2))}
let restoreCandidate=null;
function previewRestore(parsed,label,lessons=0){
 if(!parsed){toast('No saved copy available.');return}
 restoreCandidate=parsed;
 modal(label,`<p>${parsed.saved.length} bookmarks · ${Object.keys(parsed.notes).length} notes · ${Object.keys(parsed.scores).length} practice scores · ${Object.keys(parsed.debates||{}).length} debates · ${parsed.graph?.collections.length||0} research collections</p>
 <p class="small">Merge missing bookmarks and notes, keep your current notes and best scores, and use the saved appearance. Your current lesson count can only increase.</p>
 ${lessons>studyStorage.count()?`<label class="line block"><input type="checkbox" id="restoreLessons" value="${lessons}" checked> Restore ${lessons} of 8 lessons and their titles from my own backup</label>`:''}
 <div class="buttons"><button class="btn outline" data-action="settings">Cancel</button><button class="btn" data-action="restore">Merge backup</button></div>`)
}
sheet.addEventListener('change',async e=>{
 if(e.target.id!=='loadfile')return;
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>500000)throw new Error();
  const data=JSON.parse(await file.text()),parsed=validate(data);
  if(!sheet.open||!$('#loadfile'))return;
  previewRestore(parsed,'Restore this backup?',Number.isInteger(data.lessonCount)&&data.lessonCount<=8?data.lessonCount:0);
 }catch{if($('#importStatus'))$('#importStatus').textContent='Choose an Apologia progress JSON backup smaller than 500 KB.'}
});
async function copyReply(c){
 const text=c[tone]+'\n\nSources: '+c.refs.map(r=>r.title).join(' · ');
 try{window.Sancta.copy(text);toast('Reply and references copied')}
 catch{modal('Copy your reply',`<p class="small">Select the text below and choose Copy.</p><textarea id="manual" rows="9" readonly>${esc(text)}</textarea>`);$('#manual').select()}
}

document.addEventListener('input',e=>{
 if(e.target.id==='search'){query=e.target.value;updateSearch()}
 if(e.target.id==='draft'&&round)round.draft=e.target.value;
 if(e.target.id==='counter'&&round)round.counter=e.target.value;
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='search'&&e.key==='Enter'){
  const a=$('#results .item');if(a&&query.trim())a.click();
 }
});
function switchTab(next){
 const y=$('.tabs').getBoundingClientRect().top;
 tab=next;render();
 if(y<=2||y>innerHeight*.62)scrollTo(0,Math.max(0,$('.tabs').getBoundingClientRect().top+scrollY-2));
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a.item');
 if(a&&a.hash.startsWith('#case/')&&a.hash.split('/').length===2&&navNames[route()[0]])a.hash+='/'+route()[0];
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const d=b.dataset, [page,id]=route(),c=byId(d.id||id);
 switch(d.action){
 case 'addGraph':graphLibrary.add(d.list);break;
 case 'removeGraph':graphLibrary.remove(d.list,d.index);break;
 case 'debate':debate.act(d);break;
 case 'feed':clipFeed.act(d);break;
 case 'watch':watchShelf.act(d);break;
 case 'theme':themeMenu();break;
 case 'global':changeTheme('all',d.look);break;
 case 'resetMix':changeTheme('all','');break;
 case 'myName':state.name=$('#myName').value.trim().slice(0,22);persist();toolbar();$$('[data-nick]').forEach(n=>n.textContent=displayName());$$('[data-stamp]').forEach(n=>n.innerHTML=stamp());sheet.close();toast('Display name updated');break;
 case 'alerts':arena.updates();break;
 case 'settings':preferences();break;
 case 'about':about();break;
 case 'close':sheet.close();break;
 case 'inbox':inboxMenu();break;
 case 'online-check':case 'online-download':case 'online-cancel':case 'online-install':
  window.Sancta.updateAction(d.action);break;
 case 'inbox-folder':case 'inbox-off':case 'inbox-check':case 'inbox-notify':
  if(d.action==='inbox-check'&&$('#inboxResult'))$('#inboxResult').textContent='Checking folder…';
  window.Sancta.updateAction(d.action.slice(6));break;
 case 'recover':previewRestore(studyStorage.original(),'Pre-update recovery copy');break;
 case 'export':exportData();break;
 case 'import':$('#loadfile').click();break;
 case 'restore':if(restoreCandidate){
  const old=state;state=studyStorage.merge(state,restoreCandidate);
  if(old.graph||restoreCandidate.graph){
   try{state.graph=graphLibrary.clean(old.graph,restoreCandidate.graph)}
   catch{state=old;sheet.close();toast('Merge exceeds 24 collections. No changes made.');break}
  }
  if(old.debates||restoreCandidate.debates)state.debates=debate.merge(old.debates,restoreCandidate.debates);
  restoreCandidate=null;
  if(!persist()){state=old;sheet.close();toast('No changes made. Check storage and retry.');break}
  const check=$('#restoreLessons'),want=!!check?.checked;
  const ok=!want||window.Sancta.restoreLessons(Number(check.value));
  sheet.close();applyTheme();toolbar();
  if(!['quiz','learn','drill'].includes(page)||want)render();
  toast(ok?'Backup merged':'Notes saved. Retry lesson import.')
 }break;
 case 'save':{
 const on=!state.saved.includes(c.id);
 state.saved=on?[...state.saved,c.id]:state.saved.filter(x=>x!==c.id);
 const stored=persist();
 if(page==='saved')render();else b.outerHTML=saveButton(c);
 toast((on?'Bookmarked':'Bookmark removed')+(stored?'':' · temporary'));break}
 case 'library':location.hash='library';break;
 case 'clear':query='';group='All';render();$('#search').focus();break;
 case 'filter':group=['All',...new Set(cases.map(x=>x.group))][Number(d.idx)];render();break;
 case 'tone':tone=d.tone;$('#body').innerHTML=guide(c);break;
 case 'tab':switchTab(d.tab);break;
 case 'copy':copyReply(c);break;
 case 'note':modal('My note',`<p class="small">${esc(c.title)}</p><textarea id="mynote" maxlength="3000" rows="7" aria-label="Write a note" placeholder="Key verses, a better analogy, or a question to revisit…">${esc(state.notes[c.id]||'')}</textarea><small>Save an empty note to remove it.</small><div class="buttons"><button class="btn" data-action="write">Save note</button></div>`);break;
 case 'write':{
 const value=$('#mynote').value.trim();if(value)state.notes[c.id]=value;else delete state.notes[c.id];
 const stored=persist();sheet.close();render();toast(stored?(value?'Note saved':'Note removed'):'Change is temporary');break}
 case 'reveal':round.reveal=true;render();$('#comparison').scrollIntoView({block:'nearest'});break;
 case 'begin':round.step=0;render(true);break;
 case 'pick':if(round.answer===null){
 round.answer=Number(d.n);if(round.answer===0)round.points++;
 if(round.step===1){state.scores[c.id]=Math.max(state.scores[c.id]??0,round.points);persist()}
 render();$('.feedback').scrollIntoView({block:'nearest'});
 }break;
 case 'next':round.answer=null;round.step++;round.order=shuffle();render(true);break;
 case 'retry':start(c);render(true);break;
 }
});
sheet.addEventListener('click',e=>{if(e.target.closest?.('a[href^="#"]'))sheet.close();if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
let previous=route()[0],previousParent=route()[2];
window.addEventListener('hashchange',()=>{
 if(sheet.open)sheet.close();
 const page=route()[0];
 if(previous!=='case'||page!==previousParent){query='';group='All'}
 if(page==='home')group='All';
 if(page!=='drill')round=null;
 tab='answer';tone='brief';const from=previous;previous=page;previousParent=route()[2];render(true);switchMotion(from,page);
});
render(true);
startStage();
