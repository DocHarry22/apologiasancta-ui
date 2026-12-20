'use strict';
const researchMap=(()=>{
 let topic='john',focus=1,section='evidence',depth=true,zoom=1,yaw=0,pitch=0,dx=0,dy=0;
 const posts=[[0,0,0],[-.57,-.48,.12],[.57,-.45,-.15],[-.54,.42,-.12],[.55,.46,.12]];
 const links={peter:['saints','nicaea'],john:['nicaea','firstborn'],grace:['cross','saints'],saints:['peter','grace'],firstborn:['john','nicaea'],cross:['grace','john'],christmas:['saints','cross'],nicaea:['john','firstborn']};
 const title=id=>id==='nicaea'?'Nicaea':byId(id).tag;
 function nodes(){
  const c=byId(topic),[a,b]=links[topic],ref=r=>r.title.replace(/–.*$/,'').split(',')[0];
  return [[title(topic),topic],[topic==='john'?'John 17:3':ref(c.refs[0]),topic,0],[title(a),a],[title(b),b],[topic==='john'?'John 1:1':ref(c.refs[1]),topic,1]]
 }
 function point([x,y,z]){
  const u=depth?x*Math.cos(yaw)-z*Math.sin(yaw):x;
  const w=depth?x*Math.sin(yaw)+z*Math.cos(yaw):0;
  const v=depth?y*Math.cos(pitch)-w*Math.sin(pitch):y;
  const scale=zoom/(1-(depth?w*Math.cos(pitch)+y*Math.sin(pitch):0)*.32);
  return [50+dx+u*scale*50,48+dy+v*scale*50,scale]
 }
 function markup(){
  return `<article class="observatory"><div class="search">${icon('search',19)}<input type="search" id="mapFind" placeholder="Search a claim or verse" aria-label="Search a claim or verse" autocomplete="off"></div>
  <div id="mapHits" hidden></div><div class="mapWindow" id="mapWindow">
  <div class="line mapHeader"><h1>Argument map</h1><div class="rankSwitch"><button data-map="2" aria-pressed="${!depth}">2D</button><button data-map="3" aria-pressed="${depth}">3D</button></div><button class="icon" data-map="expand" aria-label="Toggle full screen">${icon('expand',19)}</button></div>
  <div class="starField" id="space" tabindex="0" aria-label="Argument map. Drag to rotate in 3D or pan in 2D. Use arrow keys to move.">
  <div class="nebula"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="connections" aria-hidden="true"></svg>
  ${nodes().map(([label],i)=>`<button class="orb" data-map="node" data-index="${i}">${esc(label)}</button>`).join('')}
  </div><div class="zoom"><button data-map="in" aria-label="Zoom in">+</button><button data-map="reset" aria-label="Centre">◎</button><button data-map="out" aria-label="Zoom out">−</button></div>
  </div><section id="mapPanel"></section></article>`;
 }
 function plot(){
  const pts=posts.map(point);
  const list=nodes();
  $$('.orb').forEach((el,i)=>{
   const [x,y,z]=pts[i];el.style.left=x+'%';el.style.top=y+'%';
   el.style.setProperty('--z',Math.min(1.16,Math.max(.84,z)));
   el.style.zIndex=i===focus?7:Math.round(z*2)+1;
   el.setAttribute('aria-pressed',String(i===focus));el.textContent=list[i][0];
  });
  const [x,y]=pts[0];
  $('.connections').innerHTML=pts.slice(1).map(([a,b],i)=>`<path class="ray r${i}" d="M ${x} ${y} Q ${(x+a)/2+(i%2?8:-8)} ${y} ${a} ${b}"/>`).join('')+
   Array.from({length:19},(_,i)=>{
   const k=i*2.39996,a=x+Math.cos(k)*(28+i%4*6)*zoom,b=y+Math.sin(k)*(31+i%5*4)*zoom;
   return `<path class="dustline" d="M ${x} ${y} Q ${a} ${y+Math.sin(i)*18} ${a} ${b}"/><circle cx="${a}" cy="${b}" r="${i%4?.27:.5}"/>`
   }).join('')
 }
 function panel(){
  const [label,id,r]=nodes()[focus],c=byId(id);
  let rows=c.refs.slice();
  if(topic==='john'&&focus===1)rows=[c.refs[2],c.refs[3],...c.refs.filter((_,i)=>i!==2&&i!==3)];
  else if(r!==undefined)rows.unshift(...rows.splice(r,1));
  const related=links[id].map(v=>`<button class="verse" data-map="topic" data-id="${v}">${icon('research',18)}<span>${esc(byId(v).title)}</span>${icon('next',16)}</button>`).join('');
  $('#mapPanel').innerHTML=`<div class="line"><span class="meta">Selected objection</span>${saveButton(c)}</div>
  <h2>${esc(c.title)}</h2><div class="mapTabs">${['answer','evidence','related'].map(s=>`<button data-map="${s}" aria-pressed="${section===s}">${s}</button>`).join('')}</div>
  ${section==='answer'?`<p>${esc(c.brief)}</p><p class="small">${esc(c.views)}</p>`:section==='related'?related:shortRefs(rows.slice(0,2))+`<details><summary>More sources</summary>${shortRefs(rows.slice(2))}</details>`}
  <a class="link" href="#case/${id}/research">Open full case ${icon('arrow',18)}</a>`;
 }
 const clamp=(x,n)=>Math.max(-n,Math.min(n,x));
 function reset(){zoom=1;dx=dy=yaw=pitch=0}
 function move(x,y){if(depth){yaw=clamp(yaw+x/105,1.24);pitch=clamp(pitch-y/132,1.22)}else{dx=clamp(dx+x/4,80);dy=clamp(dy+y/4,80)}plot()}
 function adjust(f){zoom=Math.min(2.4,Math.max(.68,zoom*f));plot()}
 function mount(){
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
   const value=normal(find.value);
   hits.hidden=!value;
   const found=cases.filter(c=>normal([c.title,c.keywords,c.tag,c.objection,...c.refs.map(r=>r.title)].join(' ')).includes(value));
   hits.innerHTML=found.map(c=>`<button data-map="topic" data-id="${c.id}">${esc(c.title)}</button>`).join('')||'Try “Peter”, “John 17:3” or “faith”.';
  };
  find.onkeydown=e=>{if(e.key==='Enter')hits.querySelector('button')?.click();if(e.key==='Escape'){hits.hidden=true;find.value=''}};
  $('.observatory').onclick=e=>{
   const b=e.target.closest('[data-map]');if(!b)return;
   const cmd=b.dataset.map;
   if(cmd==='expand'){box.classList.toggle('expanded');return}
   if(cmd==='node'){
    if(shifted&&e.detail){shifted=false;return}
    focus=Number(b.dataset.index);if(box.classList.contains('expanded'))box.classList.remove('expanded');
    section=focus===0?'answer':'evidence'
   }
   if(cmd==='topic'){topic=b.dataset.id;focus=0;reset();find.value='';hits.hidden=true;section='answer'}
   if(['answer','evidence','related'].includes(cmd))section=cmd;
   if(cmd==='2'||cmd==='3'){
    depth=cmd==='3';reset();$$('.mapHeader .rankSwitch button').forEach(k=>k.setAttribute('aria-pressed',String(k===b)))
   }
   if(cmd==='reset')reset();
   if(cmd==='in'||cmd==='out'){adjust(cmd==='in'?1.16:1/1.16);return}
   plot();panel();
  };
  plot();panel();
 }
 return {markup,mount,point,nodes}
})();
