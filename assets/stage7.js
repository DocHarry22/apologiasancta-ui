'use strict';
const motionOff=()=>{
 try{return matchMedia('(prefers-reduced-motion: reduce)').matches||window.Sancta?.reducedMotion?.()===true}catch{return false}
};
function inboxInfo(){
 try{return JSON.parse(window.Sancta.updateStatus())}catch{return {enabled:false,available:false}}
}
function onlineInfo(){
 try{return JSON.parse(window.Sancta.onlineStatus())||{}}catch{return {}}
}
function onlinePanel(s){
 const state=s.phase||'idle',busy=['checking','downloading','verifying'].includes(state);
 const waiting=['installing','permission'].includes(state);
 const offer=state==='available'||state==='ready';
 const pct=s.length>0?Math.min(100,Math.floor(s.received*100/s.length)):null;
 const button=(cmd,text,style='')=>`<button class="btn wide ${style}" data-action="online-${cmd}">${text}</button>`;
 const titles={idle:'Check for a new version',checking:'Checking GitHub…',error:'Update check failed',current:'Version checked',available:'Update available',ready:'Ready to install',downloading:'Downloading',verifying:'Verifying download',permission:'Install permission',installing:'Android installer'};
 return `<div class="updateCard" data-state="${state}">
 <div class="line"><b>Apologia Sancta Feed</b><small>v${esc(s.current||'0.12.0')}</small></div>
 <h3>${titles[state]}${s.target?' · '+esc(s.target):''}</h3>
 <p class="small" role="status">${esc(s.message||'Check the latest signed release on GitHub.')}</p>
 ${busy?`<progress aria-label="Update progress" max="100" ${state==='downloading'&&pct!==null?'value="'+pct+'"':''}></progress>${s.received?`<small class="updateSize">${(s.received/1048576).toFixed(1)} MB ${pct===null?'':' · '+pct+'%'}</small>`:''}`:''}
 <div class="updateActions">
 ${busy?button('cancel','Cancel','outline'):waiting?'':(offer?(state==='ready'?button('install','Install update'):button('download','Download &amp; install')):'')+button('check','Check updates',offer?'faint':'')}
 </div></div>
 <p class="small">Android will ask you to confirm the update. Keep Feed installed to retain your study progress.</p>
 ${['error','ready'].includes(state)?'<a class="link" href="https://github.com/DocHarry22/apologiasancta-ui/tree/android-local">Open release on GitHub ↗</a>':''}`
}
function inboxMenu(){
 const info=inboxInfo(),s=onlineInfo();
 modal('App updates',`<div id="inboxContent"><section id="onlineBox">${onlinePanel(s)}</section>
 <details class="folderOption" ${info.available?'open':''}><summary>Local APK folder${info.available?' · Update found':''}</summary>
 <p class="small">Optional. Check a folder on this phone for APK files with a matching signature.</p>
 ${info.enabled?`<div class="block soft" role="status">
 ${info.available?`<h3>Update available</h3><p>${esc(info.file)}</p>`:''}
 <p class="small" id="inboxResult">${esc(info.message||'Checking folder…')}</p></div>
 <div class="buttons"><button data-action="inbox-check" class="btn">Scan folder</button><button data-action="inbox-folder" class="btn outline">Change folder</button></div>
 ${!info.notify?'<button class="link" data-action="inbox-notify">Enable Android notifications</button>':'<p class="small">Android notifications enabled.</p>'}
 <button class="link" data-action="inbox-off">Stop checking and forget this folder</button>`:`<button class="btn wide faint" data-action="inbox-folder">Choose update folder</button>`}
 </details></div>`)
}
window.onlineChanged=()=>{
 const s=onlineInfo();
 document.documentElement.dataset.update=(s.target||inboxInfo().available)?'yes':'no';
 const panel=$('#onlineBox');
 if(panel&&sheet.open){
  const old=panel.querySelector('.updateCard');
  if(s.phase==='downloading'&&old?.dataset.state==='downloading'&&s.received){
   const pct=s.length?Math.min(100,Math.floor(s.received*100/s.length)):null;
   const meter=panel.querySelector('progress'),value=panel.querySelector('.updateSize');
   if(value){if(pct!==null)meter.value=pct;value.textContent=(s.received/1048576).toFixed(1)+' MB'+(pct===null?'':' · '+pct+'%');return}
  }
  panel.innerHTML=onlinePanel(s)
 }
};

window.inboxChanged=(open=false)=>{
 const info=inboxInfo();
 document.documentElement.dataset.update=(info.available||onlineInfo().target)?'yes':'no';
 if(open||sheet.open&&sheet.querySelector?.('#inboxContent'))inboxMenu();
 else if(info.available&&!sheet.open){
  try{
   if(sessionStorage.getItem('as.inbox.toast')!==info.file){
    sessionStorage.setItem('as.inbox.toast',info.file);toast('Update available · See App updates in Preferences')
   }
  }catch{}
 }
};
window.sanctaKeyboard=visible=>{
 document.documentElement.dataset.keyboard=visible?'open':'closed';
 if(visible){
  const field=document.activeElement;
  if(field?.matches?.('input,textarea,select'))setTimeout(()=>{
   if(document.activeElement===field)field.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  },125);
 }
};
function switchMotion(from,to){
 const hero=document.querySelector('main');
 if(location.hash==='#watch/feed'||from===to||motionOff()||!hero?.animate)return;
 const order=Object.keys(navNames);
 const a=order.indexOf(from),b=order.indexOf(to);
 const shift=(a<0||b<0?12:b>a?24:-24);
 hero.animate([{opacity:.52,transform:`translateX(${shift}px)`},{opacity:1,transform:'translateX(0)'}],
  {duration:210,easing:'cubic-bezier(.18,.78,.21,1)'});
}
function canSwipe(path,start,end,width){
 if(!start||!end||path.includes('/')||!Object.hasOwn(navNames,path))return 0;
 const dx=end.x-start.x,dy=end.y-start.y;
 if(start.x<=26||start.x>=width-26||end.time-start.time>590||Math.abs(dx)<Math.max(65,width*.18)||Math.abs(dx)<2.2*Math.abs(dy))return 0;
 return dx<0?1:-1;
}
function enableTouch(){
 let start=null;
 const blocked='button,a,input,select,textarea,summary,dialog,nav,[contenteditable],.mapWindow,.tw-window,.filters,.tabs,.qform';
 document.addEventListener('touchstart',e=>{
  start=null;
  if(e.touches.length!==1||sheet.open||e.target.closest(blocked)||location.hash.includes('/')||
   document.documentElement.dataset.keyboard==='open'||$('#qform')||$('[data-q="grade"]')||$('.award')||$('.qtitle')||$('.invite')||$('.qbanner')||$('.qfinal'))return;
  const t=e.touches[0];start={x:t.clientX,y:t.clientY,time:e.timeStamp,path:location.hash}
 },{passive:true});
 document.addEventListener('touchcancel',()=>{start=null},{passive:true});
 document.addEventListener('touchend',e=>{
  const begin=start;start=null;
  if(!begin||e.touches.length||sheet.open||begin.path!==location.hash||window.getSelection?.()?.toString())return;
  const touch=e.changedTouches[0],here=route()[0],tabs=Object.keys(navNames);
  const step=canSwipe(here,begin,{x:touch.clientX,y:touch.clientY,time:e.timeStamp},innerWidth);
  const dest=tabs[tabs.indexOf(here)+step];
  if(step&&dest)location.hash=dest
 },{passive:true});
}
function startStage(){
 const cover=$('#welcome');
 if(!cover?.remove)return;
 if(location.search==='?check=1'||motionOff()){
  document.documentElement.dataset.motion='off';cover.remove();
 }else{
  setTimeout(()=>cover.remove(),1120);
 }
 enableTouch();
 window.inboxChanged(false);
 document.addEventListener('focusin',e=>{
  if(e.target.matches?.('input,textarea')&&document.documentElement.dataset.keyboard==='open')window.sanctaKeyboard(true)
 });
}
