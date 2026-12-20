'use strict';
// Only the packaged interface calls the native bridge. Quiz sessions never load web pages.
const androidGame=(()=>{
 const queue=new Map();
 let serial=0,peer='';
 try{peer=sessionStorage.getItem('as.peer')||''}catch{}
 const save=host=>{peer=host;try{sessionStorage.setItem('as.peer',host)}catch{}};
 window.sanctaReply=(id,text)=>{
  const cb=queue.get(id);if(!cb)return;
  queue.delete(id);clearTimeout(cb.timer);
  try{cb.resolve(JSON.parse(text))}catch(e){cb.reject(e)}
 };
 function call(fields,host){
  return new Promise((resolve,reject)=>{
   const id=++serial;
   const timer=setTimeout(()=>{queue.delete(id);reject(new Error('Timeout'))},5300);
   queue.set(id,{resolve,reject,timer});
   window.Sancta.request(id,JSON.stringify(fields.map(v=>String(v??''))),host);
  });
 }
 // Reject malformed peer data before it reaches the templates.
 function validatePeer(data){
  if(data.error||data.phase==='gone')return;
  const numeric=[data.room,data.n,data.score,data.total];
  if(data.phase==='question')numeric.push(data.count,data.ms);
  if(data.host!==false||!['lobby','question','reveal','results'].includes(data.phase)||
      !numeric.every(Number.isInteger)||data.room<0||data.room>6||data.n< -1||data.n>=8||
      ![4,8].includes(data.total)||!Array.isArray(data.players)||data.players.length>20||
      !data.players.every(v=>Number.isInteger(v.score)&&typeof v.name==='string'&&typeof v.level==='string')||
      typeof data.match!=='string'||(data.token&&!/^[A-Z2-9]{40}$/.test(data.token)))throw new Error('Invalid room');
  if(data.phase==='results'&&(!Array.isArray(data.review)||data.review.length>8||!data.review.every(q=>/^[a-z]+$/.test(q.case))))throw new Error('Invalid results');
 }
 async function request(r){
  const name=r.action;
  const local=['info','lesson','grade','create'].includes(name);
  const to=local?'':name==='join'?r.host||'':peer;
  if(name==='join'&&!/^\d{1,3}(\.\d{1,3}){3}$/.test(to))return {error:'Enter the host address shown on the other phone.'};
  const args=[name,r.token,r.match,r.n,r.choice,r.name,r.code,r.room,r.case,r.attempt,r.picks?.[0],r.picks?.[1],''];
  const data=await call(args,to);
  if(to)validatePeer(data);
  if(data.token)save(to);
  if(data.phase==='gone')save('');
  return data;
 }
 return {request,forget:()=>save(''),guest:()=>!!peer};
})();
window.appBack=()=>{
 if(sheet.open){sheet.close();return true}
 if(location.hash==='#watch/feed'){location.hash='watch';return true}
 const map=$('#mapWindow');
 if(map?.classList.contains('expanded')){map.classList.remove('expanded');return true}
 if($('#qform')){$('[data-q="dismiss"]')?.click();return true}
 if($('[data-q="grade"]')){$('[data-q="study"]')?.click();return true}
 return false;
};
