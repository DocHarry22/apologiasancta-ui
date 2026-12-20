'use strict';
// Only the packaged interface calls the native bridge. Quiz sessions never load web pages.
const androidGame=(()=>{
 const queue=new Map();
 let serial=0,peer='',pending=null;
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
 function validatePeer(d,action){
  const reject=()=>{throw new Error('Invalid room')};
  const text=v=>typeof v==='string'&&v.length>0&&v.length<=1200;
  const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  if(!d||typeof d!=='object'||d.host||d.code||d.share)reject();
  if(d.error||d.phase==='gone'){if(d.token||d.error&&!text(d.error))reject();return}
  if(action==='join'?!/^[A-Z2-9]{40}$/.test(d.token):d.token!==undefined)reject();
  const format=d.format??'classic';
  if(d.host!==false||!['lobby','question','reveal','results'].includes(d.phase)||
    !['classic','pairs','daily','duel'].includes(format)||!/^[A-Z2-9]{20}$/.test(d.match)||
    !int(d.room,0,6)||![4,8].includes(d.total)||!int(d.n,-1,d.total-1)||
    ![d.me,d.level,d.minimum,d.roomName].every(text)||!Array.isArray(d.players)||
    !int(d.players.length,2,format==='duel'?2:20))reject();
  const lobby=d.phase==='lobby',final=d.phase==='results';
  const paired=format==='duel'||format==='pairs';
  if(lobby!==(d.n===-1)||final&&d.n!==d.total-1||
    format==='daily'&&!/^\d{4}-\d\d-\d\d$/.test(d.day)||format==='duel'&&d.total!==8)reject();
  const names=new Set();
  let max=(d.n+(d.phase==='question'?0:1))*100;
  for(const p of d.players){
   if(!text(p.name)||p.name.length>22||names.has(p.name)||!text(p.level)||!int(p.score,0,max)||p.score%100)reject();
   names.add(p.name);max=p.score
  }
  if(!d.players.some(p=>p.name===d.me&&p.score===d.score&&p.level===d.level))reject();
  if(paired&&!lobby?(d.players.length%2||!names.has(d.rival)||d.rival===d.me):d.rival!==undefined)reject();
  const question=(q,show)=>{
   if(!text(q.prompt)||!Array.isArray(q.options)||!int(q.options.length,2,4)||!q.options.every(text)||
    q.choice!==null&&!int(q.choice,0,q.options.length-1))reject();
   if(show?(!int(q.correct,0,q.options.length-1)||!text(q.why)||!text(q.source)||!/^[a-z]+$/.test(q.case)):q.correct!==undefined)reject()
  };
  if(final){
   if(!Array.isArray(d.review)||d.review.length!==d.total)reject();
   d.review.forEach(q=>question(q,true));
   if(d.score!==100*d.review.filter(q=>q.choice===q.correct).length)reject()
  }else if(!lobby){
   question(d,d.phase==='reveal');
   if(d.phase==='question'&&(!int(d.count,0,d.players.length)||!int(d.ms,0,30000)))reject()
  }
 }
 async function request(r){
  const name=r.action;
  const local=['info','lesson','grade','create'].includes(name);
  const to=local?'':name==='join'?r.host||'':peer;
  if(name==='join'&&!/^\d{1,3}(\.\d{1,3}){3}$/.test(to))return {error:'Enter the host address shown on the other phone.'};
  const args=[name,r.token,r.match,r.n,r.choice,r.name,r.code,r.room,r.case,name==='create'?r.format:name==='join'?'s11':r.attempt,r.picks?.[0],r.picks?.[1],''];
  if(name==='join'&&globalThis.crypto?.getRandomValues){
   const key=JSON.stringify([to,r.code,r.name]);
   if(pending?.key!==key){
    const bytes=crypto.getRandomValues(new Uint8Array(16));
    pending={key,nonce:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')};
   }
   args[10]=pending.nonce
  }
  const data=await call(args,to);
  if(to)validatePeer(data,name);
  if(data.token){pending=null;save(to)}
  if(data.phase==='gone')save('');
  return data;
 }
 return {request,forget:()=>save(''),guest:()=>!!peer};
})();
window.appBack=()=>{
 if(sheet.open){sheet.close();return true}
 if(location.hash==='#watch/feed'){location.hash='watch';return true}
 const map=$('#mapWindow');
 if(map?.classList.contains('expanded')){researchMap.expand(false);return true}
 if(map&&route()[0]==='research'&&researchMap.back())return true;
 if($('#qform')){$('[data-q="dismiss"]')?.click();return true}
 if($('[data-q="grade"]')){$('[data-q="study"]')?.click();return true}
 return false;
};
