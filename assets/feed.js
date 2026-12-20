'use strict';
const clipFeed=(()=>{
 let rows=[],index=-1,box=null,observer=null,current='',muted=true;
 const button=(op,label,iconName='')=>`<button data-action="feed" data-op="${op}">${iconName?icon(iconName,17):''}${label}</button>`;
 const time=n=>'0:'+String(Math.floor(n||0)).padStart(2,'0');
 const active=()=>box?.children[index];
 function markup(items,chosen){
  rows=items;
  if(!current||!items.find(f=>f.id===current))current=chosen||items[0].id;
  return `<section class="reels" aria-label="Clip feed">
   <div class="rHead"><a href="#watch">${icon('back',19)} Watch</a><b id="feedCount"></b><button data-action="theme" aria-label="Appearance">${icon('palette',20)}</button></div>
   <div class="rSlides" tabindex="0" aria-label="Swipe up for the next clip">${items.map(f=>{
    const c=byId(f.topic);
    return `<article class="feedCard" aria-label="${esc(f.title)}">
     <div class="rStage">${f.chapters?`<video playsinline muted preload="none" aria-label="${esc(f.title)}"></video>`:
      `<div class="rCover ${watchShelf.graphic(f)}"><small>${esc(f.provider)} · ${esc(f.kind)}</small><h2>${esc(f.title)}</h2><button class="btn" data-action="watch" data-op="play" data-clip="${esc(f.id)}">${icon('play',19)} ${f.external?'Open original':f.online?'Open player':'Play'}</button></div>`}</div>
     <div class="rFoot">
      <div class="rTitle"><strong>${esc(c?.tag||f.kind)} <small>${esc(f.title)}</small></strong>${watchShelf.bookmark(f)}</div>
      ${f.chapters?`<div class="rPlay">${button('play','Play')}<input type="range" aria-label="Seek clip" min="0" max="35" step=".1" value="0"><span>0:00</span>${button('sound','Sound')}</div>`:''}
      <div class="rActions">${c?`${button('refs','Sources','book')}<a href="#drill/${c.id}">${icon('reply',16)} Practise</a><a class="rHost" href="#quiz/clip/${c.id}">${icon('group',17)} Compete</a>`:button('detail','Link a study case','book')}</div>
     </div></article>`
   }).join('')}</div>
   <div class="rSteps">${button('prev','↑ Previous')}<span>Swipe vertically</span>${button('next','Next ↓')}</div></section>`
 }
 function updateSound(v){
  v.muted=muted;
  active().querySelector('[data-op="sound"]').textContent=muted?'Unmute':'Mute';
 }
 function start(v){
  if(!v||sheet.open||document.hidden||active()?.querySelector('video')!==v)return;
  v.play().catch(()=>{if(v.isConnected&&v.paused&&active()?.querySelector('video')===v)active().querySelector('[data-op="play"]').textContent=v.error?'Open':'Play'});
 }
 function move(n){
  if(!box||n<0||n>=rows.length)return;
  box.scrollTo({top:box.clientHeight*n,behavior:motionOff()?'instant':'smooth'});
 }
 function focus(n){
  if(!box||n===index||!rows[n])return;
  const old=active();old?.classList.remove('active');
  const prev=old?.querySelector('video');
  if(prev){prev.pause();prev.removeAttribute('src');prev.load()}
  index=n;const f=rows[n],node=active();current=f.id;node.classList.add('active');
  watchShelf.focus(current);
  $('#feedCount').textContent=(n+1)+' / '+rows.length;
  $('.rSteps [data-op="prev"]').disabled=!n;
  $('.rSteps [data-op="next"]').disabled=n===rows.length-1;
  const video=node.querySelector('video');if(!video)return;
  const btn=node.querySelector('[data-op="play"]'),bar=node.querySelector('input');
  btn.textContent='Play';updateSound(video);
  video.ontimeupdate=()=>{bar.value=video.currentTime;node.querySelector('.rPlay span').textContent=time(video.currentTime)};
  video.onplay=()=>{btn.textContent='Pause'};
  video.onpause=()=>{btn.textContent='Play'};
  video.onerror=()=>{btn.textContent='Open'};
  video.onended=()=>{btn.textContent='Replay';if(!motionOff()&&index===n&&!sheet.open&&!document.hidden)move(n+1)};
  video.onclick=()=>act({op:'play'});
  bar.oninput=()=>{if(video.readyState)video.currentTime=Number(bar.value)};
  video.src='film/'+f.id+'.mp4';
  if(!motionOff())start(video);
 }
 function pause(){active()?.querySelector('video')?.pause()}
 function resize(){if(box&&index>=0)box.scrollTop=index*box.clientHeight}
 function mount(){
  box=$('.rSlides');const n=Math.max(0,rows.findIndex(f=>f.id===current));
  focus(n);resize();
  box.onscroll=()=>{if(box?.clientHeight)focus(Math.round(box.scrollTop/box.clientHeight))};
  box.onkeydown=e=>{if(e.target===box&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(index+(e.key==='ArrowUp'?-1:1))}};
  observer=new MutationObserver(()=>{if(sheet.open)pause()});
  observer.observe(sheet,{attributes:true,attributeFilter:['open']});
  window.addEventListener('resize',resize);document.addEventListener('visibilitychange',pause);
 }
 function stop(){
  if(!box)return;
  pause();observer?.disconnect();box.onscroll=null;box=null;index=-1;
  window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',pause);
 }
 function act({op}){
  const f=rows[index];if(!f)return;
  const v=active()?.querySelector('video'),c=byId(f.topic);
  if(op==='play'&&v){
   if(v.error)return watchShelf.act({op:'play',clip:f.id});
   if(v.paused)start(v);else pause()
  }
  if(op==='sound'&&v){muted=!muted;updateSound(v)}
  if(op==='next'||op==='prev')move(index+(op==='next'?1:-1));
  if(op==='detail'){location.hash='watch';return}
  if(op==='refs'&&c){
   pause();modal('Examine the argument',`<p><b>${esc(c.title)}</b></p><p>${esc(c.brief)}</p>
    <p class="small">${esc(c.views)}</p><a class="btn" href="#case/${c.id}/watch">Full case ${icon('arrow')}</a>
    <h3>Sources</h3>${refs(c)}<p class="small">${esc(c.limit)}</p>`)
  }
 }
 return {markup,mount,stop,act,pause,select:id=>{current=id}};
})();
