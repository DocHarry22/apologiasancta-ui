'use strict';
const researchMap=(()=>{
 const {nodes:catalog,paths,sources,timeline,adjacent}=graphData;
 let topic='john',current='john',section='evidence',depth=true,listMode=false,page=0,trail=[];
 let zoom=1,yaw=0,pitch=0,dx=0,dy=0;
 const posts=[[0,0,0],[-.51,-.55,.12],[.51,-.55,-.15],[-.51,.54,-.12],[.51,.54,.12]];
 const node=()=>catalog.get(current);
 const context=n=>n.topics.includes(topic)?topic:n.topics[0];
 const name=n=>n.kind==='Topic'||n.href?n.title:byId(context(n)).tag+' · '+n.title;
 const options=()=>adjacent(current).sort((a,b)=>Number(!a.node.topics.includes(topic))-Number(!b.node.topics.includes(topic)));
 const nodes=()=>[node(),...options().slice(page*4,page*4+4).map(x=>x.node)];
 const dir=(edge,id)=>edge.from===id?'→ '+edge.type:edge.type+' ←';
 function description(e){
  const a=catalog.get(e.from),b=catalog.get(e.to);
  if(a.kind==='Topic'&&b.kind==='Topic')return a.title+' → '+b.title;
  if(current===topic&&(a.id===topic||b.id===topic)){
   const item=a.id===topic?b:a;
   return item.href?'Source · '+item.title:item.title
  }
  return a.title+' '+e.type+' '+b.title
 }
 const jump=(n,label='',why='')=>`<button class="gRow" data-map="visit" data-id="${n.id}" data-topic="${context(n)}"><span>${label?'':`<small>${esc(n.kind)}</small>`}${esc(label||name(n))}${why?`<small>${esc(why)}</small>`:''}</span>${icon('next',17)}</button>`;
 const control=(cmd,label,body)=>`<button data-map="${cmd}" aria-label="${label}" title="${label}">${body}</button>`;
 function point([x,y,z]){
  const u=depth?x*Math.cos(yaw)-z*Math.sin(yaw):x;
  const w=depth?x*Math.sin(yaw)+z*Math.cos(yaw):0;
  const v=depth?y*Math.cos(pitch)-w*Math.sin(pitch):y;
  const scale=zoom/(1-(depth?w*Math.cos(pitch)+y*Math.sin(pitch):0)*.32);
  return [50+dx+u*scale*50,50+dy+v*scale*50,scale]
 }
 function markup(){
  if(route()[1]==="ask")return researchDesk.markup();
  const [,t,id=t]=route(),last=state.graph?.last;
  const dest=graphLibrary.valid({id,topic:t})?{id,topic:t}:last||{id:'john',topic:'john'};
  if(current!==dest.id||topic!==dest.topic){reset();trail=[];page=0;section=dest.id===dest.topic?'evidence':'answer'}
  current=dest.id;topic=dest.topic;depth=state.graph?.mode!=='2';listMode=state.graph?.mode==='list';
  return `<article class="observatory"><div class="gTools"><div class="search">${icon('search',19)}<input type="search" id="mapFind" placeholder="Search claims, verses or writers" aria-label="Search the graph" autocomplete="off" aria-controls="mapHits"></div>
  <a class="deskOpen" href="#research/ask/${topic}/${current}" aria-label="Ask the research assistant">Ask</a>
  ${control('browse','Browse topics and timeline',icon('book',19))}</div>
  <div id="mapHits" hidden></div><div class="mapWindow" id="mapWindow">
  <div class="line mapHeader"><h1>Apologia Graph</h1><div class="rankSwitch">${['2','3','list'].map(k=>`<button data-map="${k}">${k==='list'?'List':k+'D'}</button>`).join('')}</div>
  <button class="icon" data-map="expand" aria-label="Toggle full screen" aria-pressed="false">${icon('expand',19)}</button></div>
  <div class="starField" id="space" tabindex="0" role="group" aria-label="Argument map. Use arrows to move, or choose List to read every relationship.">
  <div class="nebula"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="connections" aria-hidden="true"></svg>
  ${posts.map((_,i)=>`<button class="orb" data-map="node" data-index="${i}"></button>`).join('')}
  </div><div id="gList" hidden></div>
  <div class="gBar"><button data-map="back" aria-label="Previous node">${icon('back',17)}</button>
  <button data-map="links" id="gPage"></button><div class="zoom">${control('out','Zoom out','−')}${control('reset','Centre graph','◎')}${control('in','Zoom in','+')}</div></div>
  </div><section id="mapPanel" aria-label="Selected node"></section>
  <span role="status" id="gStatus" class="gVisuallyHidden"></span></article>`
 }
 function plot(){
  const group=nodes(),pts=posts.slice(0,group.length).map(point),links=options();
  $$('.orb').forEach((el,i)=>{
   const n=group[i];el.hidden=!n;if(!n)return;
   const [x,y,z]=pts[i];el.style.left=x+'%';el.style.top=y+'%';
   el.style.setProperty('--z',Math.min(1.13,Math.max(.86,z)));
   el.style.zIndex=i===0?7:Math.round(z*2)+1;
   el.setAttribute('aria-pressed',String(i===0));
   el.setAttribute('aria-label',i?description(links[page*4+i-1].edge):'Inspect '+name(n));
   const badge=n.href?'Source':n.kind==='Topic'?'Topic':n.date||'';
   const label=i&&!n.href&&context(n)!==topic?byId(context(n)).tag:n.short||n.title;
   el.innerHTML=(badge?`<small>${esc(badge)}</small>`:'')+`<span>${esc(label)}</span>`
  });
  const [x,y]=pts[0];
  $('.connections').innerHTML=pts.slice(1).map(([a,b],i)=>{
   const outgoing=links[page*4+i].edge.from===current;
   const cx=(x+a)/2+(i%2?4:-4),cy=(y+b)/2+(i<2?5:-5);
   const angle=Math.atan2(b-y,a-x)*180/Math.PI+(outgoing?0:180);
   return `<path class="ray r${i}" d="M ${x} ${y} Q ${cx} ${cy} ${a} ${b}"/><path class="gArrow r${i}" transform="translate(${(x+2*cx+a)/4} ${(y+2*cy+b)/4}) rotate(${angle})" d="M -1.4 -1.4 L .6 0 L -1.4 1.4"/>`
  }).join('')+Array.from({length:19},(_,i)=>{
   const k=i*2.39996,a=x+Math.cos(k)*(28+i%4*6)*zoom,b=y+Math.sin(k)*(31+i%5*4)*zoom;
   return `<path class="dustline" d="M ${x} ${y} Q ${a} ${y+Math.sin(i)*18} ${a} ${b}"/><circle cx="${a}" cy="${b}" r="${i%4?.27:.5}"/>`
  }).join('')
 }
 function present(){
  $('#space').hidden=listMode;$('.zoom').hidden=listMode;$('#gList').hidden=!listMode;
  const links=options(),pages=Math.ceil(links.length/4);
  $('#gPage').textContent=listMode||pages<=1?links.length+' links':`Links ${page+1}/${pages} ›`;
  $('#gPage').disabled=listMode||pages<=1;
  $('[data-map="back"]').disabled=!trail.length;
  $$('.mapHeader .rankSwitch button').forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.map===(listMode?'list':depth?'3':'2'))));
  if(listMode){
   $('#gList').innerHTML=`<h2>${esc(name(node()))}</h2>${links.map(({node:n,edge:e})=>jump(n,description(e),e.why)).join('')}`;
   $('#gList').scrollTop=0
  }else plot()
 }
 function sourceCard(r){
  return `<div class="gSource">${jump(r,r.title,r.voice)}<p>${esc(r.body)}</p>
    <a class="link" href="${esc(r.href)}" rel="noopener noreferrer" aria-label="Open ${esc(r.title)} online">Open original ${icon('arrow',16)}</a></div>`
 }
 function panel(){
  const n=node(),c=byId(topic),path=paths[topic],pos=path.indexOf(current);
  const links=options(),related=adjacent(topic).filter(x=>x.node.kind==='Topic');
  const info=n.kind==='Topic'?c.title:n.title;
  const intro=`<div class="line"><span class="meta">${esc(n.date||n.kind)} · ${esc(c.tag)}</span><div class="row">${control('collect','Save node to collection',icon('plus',19))}${saveButton(c)}</div></div>
    <h2 id="gTitle" tabindex="-1">${esc(info)}</h2>`;
  const tabs=`<div class="mapTabs">${['answer','evidence','related'].map(s=>`<button data-map="${s}" aria-pressed="${section===s}">${s==='answer'?'Argument':s==='related'?'Links':'Evidence'}</button>`).join('')}</div>`;
  let content='';
  if(section==='related'){
   content=`<h3>Related topics</h3>${related.map(({node:v,edge:e})=>`<button class="gRow" data-map="topic" data-id="${v.id}"><span>${esc(v.title)}<small>${esc(e.why)}</small></span>${icon('next',16)}</button>`).join('')}
    <h3>Inspect ${links.length} connections</h3>${links.map(({edge:e,node:v})=>`<details class="gEdge"><summary>${esc(description(e))}</summary><small>${esc(catalog.get(e.from).title)} → ${esc(e.type)} → ${esc(catalog.get(e.to).title)}</small><small>${esc(e.voice)} · ${e.status}</small><p>${esc(e.why)}</p>${jump(v,'Explore '+name(v))}${e.refs.filter(id=>id!==current&&id!==v.id).map(id=>jump(sources.get(id))).join('')}</details>`).join('')}`
  }else if(section==='evidence'){
   content=`<p class="small">${n.refs.length} ${n.refs.length===1?'source':'sources'} · Read the notes offline. Originals open online.</p>${n.refs.map(id=>sourceCard(sources.get(id))).join('')}`
  }else{
   content=`<span class="label">${esc(n.voice)} · Study draft</span><p>${esc(n.kind==='Topic'?c.brief:n.body)}</p>
    ${n.kind==='Topic'?`<p class="small">${esc(c.views)}</p>`:''}
    ${n.href?`<a class="link" href="${esc(n.href)}" rel="noopener noreferrer">Open original online ${icon('arrow',16)}</a><h3>Used in</h3>${links.map(({node:v,edge:e})=>jump(v,name(v),dir(e,current))).join('')}`:
      `<h3>${n.date?'Historical anchors':'Source notes'}</h3>${n.refs.map(id=>jump(sources.get(id))).join('')}`}`
  }
  const next=path[(pos+1)%path.length];
  $('#mapPanel').innerHTML=intro+`<div class="gGuide"><button data-map="path">${pos<0?'Study path':'Step '+(pos+1)+' of '+path.length}</button>
    <button data-map="visit" data-id="${next}">${esc(pos<0?'Back to '+c.tag:catalog.get(next).title)} ${icon('next',15)}</button></div>`+tabs+content+
   `<div class="gEnd">${jump(catalog.get(topic+'-compare'),'Compare views')}${jump(catalog.get(topic+'-logic'),'Test the reasoning')}
    <a class="link" href="#research/ask/${topic}/${current}/case">Research this objection ${icon("research",18)}</a>
    <a class="link" href="#case/${topic}/research">Open full case ${icon('arrow',18)}</a><a class="link" href="#debate/${topic}">Practise this debate ${icon('reply',18)}</a>
    <button class="link" data-map="browse">All topics and timeline ${icon('book',18)}</button></div>`;
  $('#gStatus').textContent=name(n)+' · '+links.length+' links'
 }
 const clamp=(x,n)=>Math.max(-n,Math.min(n,x));
 function reset(){zoom=1;dx=dy=yaw=pitch=0}
 function move(x,y){if(depth){yaw=clamp(yaw+x/105,1.24);pitch=clamp(pitch-y/132,1.22)}else{dx=clamp(dx+x/4,80);dy=clamp(dy+y/4,80)}plot()}
 function adjust(f){zoom=Math.min(2.4,Math.max(.68,zoom*f));plot()}
 function remember(){
  state.graph={collections:state.graph?.collections||[],last:{topic,id:current},mode:listMode?'list':depth?'3':'2'};
  persist()
 }
 function visit(id,t,back=false){
  if(!catalog.has(id))return;
  t=t||context(catalog.get(id));if(!graphLibrary.valid({id,topic:t}))return;
  if(!back&&(current!==id||topic!==t))trail=[...trail.slice(-39),{id:current,topic}];
  current=id;topic=t;section='answer';page=0;reset();
  if(typeof history!=='undefined')history.replaceState(null,'','#research/'+topic+'/'+current);
  $('#mapFind').value='';$('#mapHits').hidden=true;
  if(sheet.open)sheet.close();
  remember();present();panel();
  if(!$('#mapWindow').classList.contains('expanded')){
   if(listMode){$("#gList").scrollTop=0;$("#gList h2")?.scrollIntoView({block:"nearest"})}
   else $('.mapHeader').scrollIntoView({block:'start'});
   $('#gTitle').focus({preventScroll:true})
  }
 }
 function back(){
  if(!trail.length)return false;
  const v=trail.pop();visit(v.id,v.topic,true);return true
 }
 function directory(mode){
  const render=(id,i)=>{const n=catalog.get(id);return jump(n,mode==='path'?(i+1)+' · '+n.title:n.date?n.date+' · '+n.title:n.title,n.body)};
  modal(mode==='path'?byId(topic).tag+' · Study path':'Explore the graph',mode==='path'?paths[topic].map(render).join(''):
   `<div class="gIndex">${cases.map(c=>jump(catalog.get(c.id),c.tag)).join('')}</div>
   <h3>Historical timeline</h3><p class="small">Dates mark surviving witnesses or teaching documents. They may be later than the ideas they discuss.</p>${timeline.map(render).join('')}`);
  sheet.querySelectorAll?.('[data-map="visit"]').forEach(b=>b.onclick=()=>visit(b.dataset.id,b.dataset.topic))
 }
 function mount(){
  if(route()[1]==="ask")return researchDesk.mount();
  const box=$('#mapWindow'),space=$('#space'),find=$('#mapFind'),hits=$('#mapHits');
  const pointers=new Map();let shifted=false;
  const distance=()=>{const [a,b]=Array.from(pointers.values());return Math.hypot(a.x-b.x,a.y-b.y)};
  space.onpointerdown=e=>{
   if(!pointers.size)shifted=false;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(!e.target.closest('button'))space.setPointerCapture(e.pointerId);
  };
  space.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return;
   const p=pointers.get(e.pointerId),x=e.clientX-p.x,y=e.clientY-p.y;
   if(!shifted&&Math.hypot(x,y)<4)return;
   shifted=true;
   const d=pointers.size===2?distance():0;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(d>0)adjust(distance()/d);else if(pointers.size===1)move(x,y);
  };
  space.onpointercancel=space.onpointerup=space.onlostpointercapture=e=>pointers.delete(e.pointerId);
  space.onkeydown=e=>{const d={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowRight:[10,0],ArrowLeft:[-10,0]}[e.key];if(d){e.preventDefault();move(...d)}};
  find.oninput=()=>{
   const value=normal(find.value.replace(/['’]/g,''));hits.hidden=!value;
   const exact=/^(.+?) (\d+)v(\d+)$/.exec(value);
   const verse=n=>{
    if(!exact||!n.href)return false;
    const loc=/^(.+?) (\d+):([\d, –-]+)$/.exec(n.title.replace(/['’]/g,''));
    if(!loc||normal(loc[1])!==exact[1]||loc[2]!==exact[2])return false;
    return loc[3].split(',').some(span=>{
     const [start,end=start]=span.trim().split(/[–-]/).map(Number);
     return +exact[3]>=start&&+exact[3]<=end
    })
   };
   const found=Array.from(catalog.values()).filter(n=>{
    const c=byId(n.topics[0]);
    const text=normal([n.title,n.kind,n.body,n.voice,n.date,n.kind==='Topic'?c.keywords:c.tag].join(' '));
    const paragraph=/^ccc (\d+)$/.exec(value),range=/^CCC (\d+)–(\d+)$/.exec(n.title);
    return verse(n)||(paragraph&&range&&+range[1]<=+paragraph[1]&&+range[2]>=+paragraph[1])||
     value.split(' ').every(w=>text.replace(/qur an/g,'quran').includes(w))
   }).sort((a,b)=>Number(verse(b))-Number(verse(a))||Number(b.kind==='Topic')-Number(a.kind==='Topic')||Number(normal(b.title).includes(value))-Number(normal(a.title).includes(value)));
   hits.innerHTML=found.map(n=>jump(n,name(n),n.kind)).join('')||'No matches. Try “Peter”, “John 17:3” or “faith”.';
   $('#gStatus').textContent=found.length+' results'
  };
  find.onkeydown=e=>{if(e.key==='Enter')hits.querySelector('button')?.click();if(e.key==='Escape'){hits.hidden=true;find.value=''}};
  box.onkeydown=e=>{
   if(!box.classList.contains('expanded'))return;
   if(e.key==='Escape'){expand(false);return}
   if(e.key==='Tab'){
    const a=Array.from(box.querySelectorAll('button:not(:disabled),[tabindex="0"]')).filter(b=>b.offsetWidth);
    if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a[a.length-1].focus()}
    if(!e.shiftKey&&document.activeElement===a[a.length-1]){e.preventDefault();a[0].focus()}
   }
  };
  $('.observatory').onclick=e=>{
   const b=e.target.closest('[data-map]');if(!b)return;
   const cmd=b.dataset.map;
   if(cmd==='expand'){expand(!box.classList.contains('expanded'));return}
   if(cmd==='node'){
    if(shifted&&e.detail){shifted=false;return}
    if(box.classList.contains('expanded'))expand(false);
    const n=nodes()[Number(b.dataset.index)];
    if(!n)return;
    if(n.id!==current)visit(n.id);
    else{$('#gTitle').focus();$('#gTitle').scrollIntoView({block:'center'})}
    return
   }
   if(cmd==='visit'||cmd==='topic'){if(box.classList.contains('expanded'))expand(false);visit(b.dataset.id,b.dataset.topic);return}
   if(cmd==='back'){back();return}
   if(cmd==='browse'||cmd==='path'){directory(cmd);return}
   if(cmd==='collect'){remember();graphLibrary.open();return}
   if(['answer','evidence','related'].includes(cmd)){
    section=cmd;panel();$('[data-map="'+cmd+'"]').focus({preventScroll:true});return
   }
   if(['2','3','list'].includes(cmd)){
    listMode=cmd==='list';depth=cmd!=='2';reset();remember();present();return
   }
   if(cmd==='links'){
    page=(page+1)%Math.ceil(options().length/4);reset();present();
    $('#gStatus').textContent=nodes().slice(1).map(name).join(', ');return
   }
   if(cmd==='reset')reset();
   if(cmd==='in'||cmd==='out'){adjust(cmd==='in'?1.16:1/1.16);return}
   plot()
  };
  present();panel()
 }
 function expand(on){
  $('#mapWindow').classList.toggle('expanded',on);
  const b=$('[data-map="expand"]');b.setAttribute('aria-pressed',String(on));b.focus()
 }
 return {markup,mount,point,nodes,back,expand}
})();
