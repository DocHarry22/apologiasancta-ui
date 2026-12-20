'use strict';
const motionOff=()=>{
 try{return matchMedia('(prefers-reduced-motion: reduce)').matches||window.Sancta?.reducedMotion?.()===true}catch{return false}
};
function inboxInfo(){
 try{return JSON.parse(window.Sancta.updateStatus())}catch{return {enabled:false,available:false}}
}
function inboxMenu(){
 const info=inboxInfo();
 modal('App updates',`<div id="inboxContent">
 <div class="line"><b>Apologia Sancta</b><span class="mode">0.8.0</span></div>
 <p class="small">Choose a dedicated folder, such as Documents/Apologia. Place future ApologiaSancta APKs there. The app checks this folder when you return and periodically in the background. It checks for a newer version with the same package and signer. Android asks you before installation.</p>
 ${info.enabled?`<div class="block soft" role="status">
 ${info.available?`<h3>Update available</h3><p>${esc(info.file)}</p>`:''}
 <p class="small" id="inboxResult">${esc(info.message||'Checking folder…')}</p></div>
 <div class="buttons"><button data-action="inbox-check" class="btn">Check now</button><button data-action="inbox-folder" class="btn outline">Change folder</button></div>
 ${!info.notify?'<button class="link" data-action="inbox-notify">Enable Android notifications</button>':'<p class="small">Android notifications enabled.</p>'}
 <button class="link" data-action="inbox-off">Stop checking and forget this folder</button>`:`<button class="btn wide" data-action="inbox-folder">Choose update folder</button>`}
 <p class="small">This local edition has no online release feed. Keep your current app installed when you update.</p>
 </div>`)
}
window.inboxChanged=(open=false)=>{
 const info=inboxInfo();
 document.documentElement.dataset.update=info.available?'yes':'no';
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
