'use strict';
const arena=(()=>{
 const clipCase=()=>route()[0]==='quiz'&&route()[1]==='clip'?byId(route()[2]):null;
 let floor=null;
 let form='',last=null,filter='overall';
 try{const r=JSON.parse(sessionStorage.getItem('as.last.match'));if(Array.isArray(r?.players))last=r}catch{}
 const activeMatch=()=>ticket&&route()[0]==='quiz'&&route()[1]!=='path';
 const startMode=()=>route()[0]==='learn'?'study':route()[0]!=='quiz'?'home':route()[1]==='path'?'path':'rooms';
 const storeKey='as.quiz.ticket.v2';
 let ticket='',model=null,meta=null,scene='',signature='',timer=null,tick=null,end=0,epoch=0,request=0,acting=false,standing='overall',review=false;
 try{ticket=sessionStorage.getItem(storeKey)||''}catch{}
 function remember(token){
  ticket=token;if(!token)androidGame.forget();
  try{if(token)sessionStorage.setItem(storeKey,token);else sessionStorage.removeItem(storeKey)}catch{}
 }
 const btn=(cmd,title,style='')=>`<button type="button" class="btn ${style}" data-q="${cmd}">${title}</button>`;
 const profileKey='as.quiz.progress.v2';
 let profile='',mode='rooms',selected=0,exam=null,grade=null,picks=[null,null],before=0;
 try{profile=localStorage.getItem(profileKey)||''}catch{}
 const crown=()=>`<div class="qbanner"><div><div class="label">${icon('quiz',17)} ${model.room?esc(model.minimum)+' and above':'Mixed levels'}</div><h2>${esc(model.roomName)}</h2><span>${model.total} questions · 30s each</span></div><span class="qcup">${icon('quiz',56)}</span></div>`;
 function entry(){
  const {rooms,tier,completed,track}=meta;
  const next=rooms[tier+1], c=byId(track[completed]);
  const back=mode==='test'?`<button class="link" data-q="study">${icon('back',18)} Review lesson</button>`:`<a class="link" href="#quiz">${icon('back',18)} Quiz rooms</a>`;
  if(mode==='home')return skyline(meta,!!ticket,floor);
  if(mode==='study')return lessonPage(meta);
  if(mode==='path')return `<div class="line">${back}<b>Title path</b></div>${TowerView.markup(meta)}
   <div class="buttons">${c?btn('study','Continue lesson '+icon('arrow'),'wide'):btn('rooms','Explore rooms','wide')}</div>
   <details class="tw-summary"><summary>Lesson list and requirements</summary>
   <div class="hgroup"><h2>${next?'Next title · '+next.title:'All rooms unlocked'}</h2></div>
   <p class="small">Each lesson ends with two questions. Pass both in one attempt to advance. Repeat any missed check without losing a title.</p>
   <div class="qrows">${track.map((v,i)=>`<a class="qrow ${i===completed?'self':''}" href="#case/${v}/quiz"><span class="qnum">${i+1}</span><div>${byId(v).tag}</div>${i<completed?'2/2 '+icon('check',16):i===completed?'Next '+icon('next',16):icon('lock',16)}</a>`).join('')}</div>
   </details>`;
  if(mode==='test'&&exam)return `${back}<div class="label">Lesson check · ${c.tag}</div><h1>Get both right to advance</h1>
   ${exam.questions.map((q,j)=>`<div class="block"><h3>${j+1}. ${esc(q.prompt)}</h3>${q.options.map((o,k)=>`<button data-q="pick" data-i="${j}" data-k="${k}" class="opt ${picks[j]===k?'chosen':''}" aria-pressed="${picks[j]===k}"><span class="ordinal">${'ABCD'[k]}</span>${esc(o)}</button>`).join('')}</div>`).join('')}
   <div class="buttons">${btn('grade','Check answers')}</div>`;
  if(mode==='grade'&&grade){
   const win=grade.points===2,promotion=tier>before;
   return `${back}${win?TowerView.markup(meta,true):''}<div class="award"><span class="label">${win?'Lesson passed':'Try again'} · ${grade.points}/2</span>${icon(promotion?'practice':'book',64)}<div class="label">${promotion?'New title':'Current title'}</div><h1>${rooms[tier].title}</h1>
   ${promotion?`<p>Room unlocked</p><h3>${rooms[tier].name}</h3>`:`<p>${win?'Next title · '+(next?.title||'All earned'):'A full pass requires 2/2.'}</p>`}
   <div class="buttons">${win?' <a class="btn" href="#quiz">Explore rooms →</a>'+(c?btn('study','Next lesson','faint'):''):btn('study','Review lesson','gold')}</div></div>
   ${grade.review.map(q=>`<div class="block"><div class="label">${q.choice===q.correct?'Correct':'Review'}</div><h3>${esc(q.prompt)}</h3><p>${esc(q.options[q.correct])}</p><small>${esc(q.why)} · ${esc(q.source)}</small></div>`).join('')}`;
  }
  const clipTopic=clipCase();
  if(clipTopic)return `<a class="link" href="#watch/feed">${icon('back',18)} Feed</a><div class="block"><span class="label">Clip quiz · ${esc(clipTopic.tag)}</span><h2>${esc(clipTopic.title)}</h2><p>Four questions · 30 seconds each · Mixed levels</p><p class="small">Use the same trusted private Wi-Fi. Give friends your address and room code. They can join from Quiz. Local traffic is unencrypted.</p>
    <label class="qform">Nickname<input id="qName" value="${esc(displayName())}" maxlength="22"></label><div id="formError" role="alert"></div><div class="buttons">${btn('create','Host clip quiz')}<a class="btn faint" href="#quiz">Other rooms</a></div></div>`;
  return roomPage(meta,selected,form,last,filter,seasonCard());
 }
 const formatHelp={
  classic:'Private practice · 2–20 players · Study drafts',
  pairs:'Bring an even group of 2–20. At the start, adjacent titles pair up. Beat your rival on the same timed questions.',
  daily:'2–20 players. Each room tier gets one set per UTC day. Rematches repeat today’s set.',
  duel:'All levels · Two players face the same eight debate decisions. Pick the strongest response in 30 seconds. Each is worth 100 points.'
 };
 document.addEventListener('change',e=>{
  if(e.target.id!=='qFormat')return;
  const value=e.target.value;
  $('#duelTopic').hidden=value!=='duel';
  $('#quizTopic').hidden=value==='duel';
  $('#formatHint').textContent=formatHelp[value]+(value==='classic'?'':' Private study drafts · Feed 0.11+')
 });
 // Device-only practice log. No player names, credentials, course progress or public ratings.
 const seasonKey='as.competition.v1';
 const month=()=>new Date().toISOString().slice(0,7);
 function season(){
  try{
   const x=JSON.parse(localStorage.getItem(seasonKey));
   if(x?.month===month()&&Array.isArray(x.rows))return x.rows.filter(r=>r&&typeof r.id==='string'&&Number.isInteger(r.points)&&r.points>=0&&r.points<=800).slice(-100)
  }catch{}
  return []
 }
 function outcome(m){
  const rival=m.players.find(p=>p.name===m.rival);
  const opposing=rival?rival.score:Math.max(...m.players.filter(p=>p.name!==m.me).map(p=>p.score));
  return m.score===opposing?'Draw':m.score>opposing?'Win':'Loss'
 }
 function saveResult(m){
  if(!m.format||m.format==='classic')return;
  const rows=season();
  if(rows.some(r=>r.id===m.match))return;
  rows.push({id:m.match,points:m.score,win:outcome(m)==='Win',perfect:m.score===m.total*100});
  try{localStorage.setItem(seasonKey,JSON.stringify({month:month(),rows:rows.slice(-100)}))}
  catch{toast('Season result could not be saved. Check free space.')}
 }
 function seasonCard(){
  const rows=season(),wins=rows.filter(r=>r.win).length;
  const awards=[wins&&'First win',wins>=5&&'Five wins',rows.some(r=>r.perfect)&&'Perfect round'].filter(Boolean);
  return `<details class="rules"><summary>My season · ${month()} · ${wins} wins</summary>
    <p>${rows.length} matches · Best score ${Math.max(0,...rows.map(r=>r.points))} pts</p>
    <p>${awards.length?icon('quiz',16)+' '+awards.join(' · '):'Win a match or get every answer right to earn a badge.'}</p>
    <small>Last 100 pairs, cups and duels this UTC month on this device. Separate from lesson progress and study backups.</small></details>`
 }
 function pairing(m){
  if(!m.rival)return '';
  const p=m.players.find(v=>v.name===m.rival);
  return `<div class="versus"><span>${m.phase==='results'?outcome(m):'You'} · ${m.score}</span><span>vs</span><span>${esc(p.name)} · ${p.score}</span></div>`
 }
 function players(list,ranked=false){
  let previous=-1,place=0;
  return `<div class="qrows">${list.map((p,i)=>{
   if(previous!==p.score)place=i+1;
   previous=p.score;
   return `<div class="qrow ${p.name===model.me?'self':''}">
   <span class="qnum">${ranked?place:esc(Array.from(p.name)[0].toUpperCase())}</span>
   <div><b>${esc(p.name)}${p.name===model.me?' (You)':''}</b><small>${esc(p.level)}</small></div>
   ${ranked?`<strong>${p.score}</strong>`:model.host&&p.name!==model.me?`<button class="link" data-q="remove" data-seat="${p.seat}" aria-label="Remove ${esc(p.name)}">Remove</button>`:'' }</div>`
  }).join('')}</div>`
 }
 function rankings(){
  const list=model.players.filter(p=>standing==='overall'||p.level===model.level);
  return `<div class="filters qsides"><button class="pill" data-q="overall" aria-pressed="${standing==='overall'}">Overall</button><button class="pill" data-q="level" aria-pressed="${standing==='level'}">My level</button></div>
  ${standing==='level'?`<p class="small">${esc(model.level)} · ${list.length} ${list.length===1?'player':'players'}</p>`:''}
  ${players(list,true)}`
 }
 function board(){
  modal('Standings',`<div id="qboard">${rankings()}</div>`);
 }
 function lobby(m){
  return `<div class="intro"><h1>Quiz room</h1><small>${m.host?'Hosting':'Joined'}</small></div>${crown()}
  ${m.format&&m.format!=='classic'?`<p class="small">${m.day?esc(m.day)+' UTC · ':''}${formatHelp[m.format]} Private practice · Study drafts</p>`:''}
  ${m.host?`<section class="block invite"><div class="line"><strong>Room code</strong><b class="code">${esc(m.code)}</b></div>
  <p class="small">Keep this app open. On another phone, choose Quiz → Join quiz and enter this Wi-Fi address and code.</p>
  <div class="line"><b class="qaddress">${esc(m.share)}</b>${btn('copy',icon('copy')+' Copy','faint')}</div></section>`:''}
  <div class="hgroup"><h2>Players</h2><span class="mode">${m.players.length} joined</span></div>${players(m.players)}
  ${m.host?`<div class="buttons"><button class="btn" data-q="start" ${m.players.length<2||(m.format==='pairs'&&m.players.length%2)?'disabled':''}>Start quiz ${icon('arrow')}</button></div>${m.players.length<2?'<p class="small">Waiting for at least one more player.</p>':m.format==='pairs'&&m.players.length%2?'<p class="small">One more player needed for pairs.</p>':''}`:'<div class="block soft">Waiting for the host to start.</div>'}
  ${exitButton(m)}
  ${m.host?btn('manage','Manage rooms','faint'):''}`
 }
 function exitButton(m){return `${m.host&&m.phase!=='lobby'?btn('manage','Manage rooms','faint'):''}<button class="link" data-q="${m.host?'close':'leave'}">${m.host?'End room for everyone':'Leave room'}</button>`}
 function question(m){
  const locked=m.choice!==null,show=m.phase==='reveal';
  return `<div class="line qtitle"><div class="row">${icon('quiz')} ${esc(m.roomName)}</div><span class="meta">● LIVE</span></div>
   <div class="line"><b>Question ${m.n+1} of ${m.total}</b>${show?'<span class="mode">Round closed</span>':'<span id="qclock">…</span>'}</div>
   <div class="scores" style="grid-template-columns:repeat(${m.total},1fr)">${Array.from({length:m.total},(_,i)=>`<i class="${i<=m.n?'pass':''}"></i>`).join('')}</div>
   ${pairing(m)}<h1>${esc(m.prompt)}</h1>
   ${m.options.map((v,i)=>`<button class="opt ${show&&i===m.correct?'right':i===m.choice?show?'wrong':'chosen':''}" data-q="answer" data-choice="${i}" ${locked||show?'disabled':''}><span class="ordinal">${'ABCD'[i]}</span><span>${esc(v)}</span>${i===m.choice?icon('check',18):''}</button>`).join('')}
   ${show?`<div class="block soft"><h3>${m.choice===null?'Time expired':m.choice===m.correct?'Correct · +100':'Review the answer'}</h3><p>${esc(m.why)}</p><small>${esc(m.source)}</small></div>`:`<div class="line qstatus"><b>${locked?'Answer locked':'Tap once to lock in'}</b><small id="qcount"></small></div>`}
   <div class="line qstatus"><b>${m.score} pts</b><button class="link" data-q="board">Standings ↑</button></div>
   ${show?m.host?btn('next','Next question '+icon('arrow'),'wide'):'<p class="small">Waiting for the host to continue.</p>':''}
   ${m.host?exitButton(m):''}`
 }
 function finish(m){
  const top=m.players.filter(p=>p.score===m.players[0].score);
  return `<div class="qfinal ${m.format&&m.format!=='classic'&&outcome(m)==='Win'&&!motionOff()?'celebrate':''}"><span class="label">Quiz results</span>${icon('quiz',60)}
  <h1>${m.players[0].score===0?'Match complete':top.length>1?'Joint winners':'Winner'}</h1>
  <h3>${m.players[0].score===0?'No points this time':top.map(p=>esc(p.name)).join(' &amp; ')}</h3></div>
  ${pairing(m)}${m.format&&m.format!=='classic'?seasonCard():''}
  <div id="qinline">${rankings()}</div>
  <div class="buttons">${btn('review',review?'Hide answers':'Review answers')}${m.host?btn('rematch','Rematch','faint'):''}</div>
  ${review?`<div id="qreview">${m.review.map((q,i)=>`<div class="block"><div class="meta">${i+1} · ${q.choice===q.correct?'Correct':q.choice===null?'Timed out':'Missed'}</div><h3>${esc(q.prompt)}</h3>
   <p>${q.choice!==null&&q.choice!==q.correct?'You chose '+esc(q.options[q.choice])+'.<br>':''}<b>${esc(q.options[q.correct])}</b></p>
   <p>${esc(q.why)}</p><a class="link" href="#case/${q.case}/quiz">${esc(q.source)} ${icon('arrow',17)}</a></div>`).join('')}</div>`:''}
  ${exitButton(m)}`;
 }
 function clock(){
  const el=$('#qclock');
  if(!el)return;
  const ms=Math.max(0,end-performance.now());
  el.textContent=Math.ceil(ms/1000)+'s';
  el.classList.toggle('urgent',ms<6000);
  if(!ms)$$('[data-q="answer"]').forEach(b=>b.disabled=true);
 }
 function display(force=false){
  if(!$('#arena'))return;
  const m=model;
  const current=m?[m.match,m.phase,m.n].join('/'):'entry';
  const key=current+JSON.stringify(m?[m.choice,m.players]:meta);
  if(scene!==current){
   if($('#qboard')&&sheet.open)sheet.close();
   scene=current;review=false;standing='overall';scrollTo(0,0)
  }
  if(force||key!==signature){
   signature=key;
   $('#arena').innerHTML=`<div id="qerror" class="error" role="alert"></div>`+(!m?entry():m.phase==='lobby'?lobby(m):m.phase==='results'?finish(m):question(m));
   if(!m&&['path','grade'].includes(mode)&&meta)TowerView.mount(meta);
   else if(typeof cancelAnimationFrame==='function')TowerView.stop();
   if($('#qboard')&&sheet.open)$('#qboard').innerHTML=rankings()
  }
  if($('#qcount'))$('#qcount').textContent=m.count+' of '+m.players.length+' answered';
  clock()
 }
 async function send(action,more={}){
  if(!$('#arena')||acting)return;
  const isPoll=action==='state'||action==='info';
  if(!isPoll)acting=true;
  clearTimeout(timer);
  const id=++request,here=epoch;

  let failed=false;
  try{
   const start=performance.now();
   const data=await androidGame.request({action,token:ticket,match:model?.match,n:model?.n,...more});
   if(id!==request||here!==epoch)return;
   if(data.error){
    if(data.disconnected&&action!=='join'&&action!=='create')throw new Error(data.error);
    if(['create','join'].includes(action)&&$('#formError')){$('#formError').textContent=data.error;return}
    if(['grade','lesson'].includes(action)){mode=startMode();meta=null;signature=''}
    if($('#qerror'))$('#qerror').textContent=data.error||'Unable to join.';
    toast(data.error||'Request failed');return
   }
   if(data.phase==='gone'){mode='rooms';
    remember('');model=null;meta=null;signature='';scene='';$('#arena').innerHTML='Returning to the lobby…';return
   }
   if(data.token)remember(data.token);
   if(action==='info'){
    if(!meta)signature='';
    meta=data;
    profile=data.profile;
    try{localStorage.setItem(profileKey,profile)}catch{}
    if(selected>data.tier)selected=0;
    if(mode==='rooms'&&!data.canHost&&!data.open&&data.activeRoom<=data.tier)selected=data.activeRoom;
    try{localStorage.setItem('as.track.snapshot',JSON.stringify({completed:data.completed,rooms:data.rooms,track:data.track,tier:data.tier}))}catch{}
   }else if(action==='lesson'){
    exam=data;picks=[null,null];mode='test';display(true);scrollTo(0,0);return
   }else if(action==='grade'){
    before=meta.tier;grade=data;Object.assign(meta,data);mode='grade';
    if(meta.tier>before)selected=meta.tier;
    try{localStorage.setItem('as.track.snapshot',JSON.stringify({completed:meta.completed,rooms:meta.rooms,track:meta.track,tier:meta.tier}))}catch{}
    display(true);scrollTo(0,0);return
   }else{model=data;
    if(data.phase==='results'&&data.match!==last?.match){
     saveResult(data);
     last={players:data.players,match:data.match,level:data.level,me:data.me,roomName:data.roomName};
     try{sessionStorage.setItem('as.last.match',JSON.stringify(last))}catch{}
    }
    if(data.phase==='question')end=performance.now()+data.ms-(performance.now()-start)/2}

   display();
   if($('#qerror'))$('#qerror').textContent='';
  }catch(e){
   if(id!==request||here!==epoch)return;
   failed=true;
   if(!meta&&!model&&['home','study'].includes(mode)){
    try{
     const snapshot=JSON.parse(localStorage.getItem('as.track.snapshot'));
     if(Number.isInteger(snapshot?.completed)&&snapshot.completed>=0&&snapshot.completed<=8){
      const readable=snapshot.track.every(x=>!!byId(x))&&snapshot.rooms.every(r=>typeof r.title==='string'&&!/[<>&]/.test(r.title));
      if(readable){meta=snapshot;display(true);meta=null}
     }
    }catch{}
   }
   const msg=activeMatch()&&androidGame.guest()?'Reconnecting to your host. Check the Wi-Fi and keep both apps open.':'Could not load this screen. Retrying…';
   if(!$('#qerror'))$('#arena').innerHTML='<div id="qerror" class="error" role="alert"></div>';
   $('#qerror').innerHTML=esc(msg)+(activeMatch()&&androidGame.guest()?btn('disconnect','Disconnect','outline'):'');
  }finally{

   if(id===request&&here===epoch){
    acting=false;
    if(activeMatch()||!meta||failed)timer=setTimeout(()=>send(activeMatch()?'state':'info'),failed?2200:!activeMatch()?80:model?.phase==='results'?1800:800)
   }
  }
 }
 async function share(){
  const msg=(model.share)+'  ·  '+model.code;
  try{window.Sancta.copy(msg);toast('Address and code copied')}
  catch{modal('Invite players',`<textarea readonly id="qinvite">${esc(msg)}</textarea>`);$('#qinvite').select()}
 }
 function moveTower(cmd,keyboard=false){
  const path=$('.stops');
  if(mode!=='home'||!meta||!path||sheet.open)return;
  const old=Number(path.dataset.start),max=meta.track.length-3;
  const next=cmd==='locate'?Math.min(max,Math.max(0,meta.completed-1)):Math.min(max,Math.max(0,old+(cmd==='higher'?1:-1)));
  if(old===next)return;
  floor=next;
  // Keep the page, header and quiz session mounted while changing the three visible gates.
  const fragment=document.createElement('template');
  fragment.innerHTML=skyline(meta,!!ticket,floor);
  path.replaceWith(fragment.content.querySelector('.stops'));
  if(!motionOff())$$('.stop').forEach((node,j)=>node.animate?.([{opacity:0,translate:'0 '+(old<next?-24:24)+'px'},{opacity:1,translate:'0 0'}],{duration:270,delay:40*j,fill:'backwards',easing:'ease-out'}));
  if(keyboard)($(`.towerRail [data-q="${cmd}"]:enabled`)||$('.stops [data-q="lessons"]')).focus({preventScroll:true})
 }
 let touch;
 document.addEventListener('touchstart',e=>{
  touch=null;
  if(mode!=='home'||sheet.open||e.touches.length!==1||!e.target.closest('.stops')||e.target.closest('.towerRail'))return;
  const t=e.touches[0];touch=[t.clientX,t.clientY,e.timeStamp,e.target.closest('.stops')]
 },{passive:true});
 document.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 document.addEventListener('touchend',e=>{
  const start=touch;touch=null;
  if(!start||e.touches.length||e.timeStamp-start[2]>750||start[3]!==$('.stops')||innerHeight<705)return;
  const t=e.changedTouches[0],dy=t.clientY-start[1];
  if(Math.abs(dy)>55&&Math.abs(dy)>1.8*Math.abs(t.clientX-start[0]))moveTower(dy<0?'higher':'lower')
 },{passive:true});
 function click(e){
  const b=e.target.closest('[data-q]');
  if(!b||b.disabled||!$('#arena'))return;
  const cmd=b.dataset.q;
  if(cmd==='disconnect'||cmd==='manage'||cmd==='resume'){
   if(cmd==='resume')remember(b.dataset.ticket);else remember('');
   $('#arena').innerHTML='Opening rooms…';mount();return
  }
  if(!meta&&!model){toast('Loading your profile…');return}
  if(mode==='home'&&meta&&cmd==='preview'){
   const i=Number(b.dataset.id);
   if(Number.isInteger(i)&&meta.track[i])previewStop(meta,i);
   return
  }
  if(['locate','higher','lower'].includes(cmd)){moveTower(cmd,true);return}
  if(cmd==='lessons'){
   modal('Lessons',`<p class="small">Get both answers right to advance. You can review a passed lesson at any time.</p><div class="qrows">${meta.track.map((id,i)=>{
    const row=`<span class="qnum">${i+1}</span><div>${esc(byId(id).tag)}</div>${icon(i<meta.completed?'check':i===meta.completed?'next':'lock',16)}`;
    return i<=meta.completed?`<a class="qrow" href="#learn${i===meta.completed?'':'/'+id}">${row}</a>`:`<div class="qrow" aria-disabled="true">${row}</div>`
   }).join('')}</div><a class="link" href="#library">All study drafts</a>`);
   return
  }
  if(cmd==='history'){filter=b.dataset.view;display(true);return}
  if(['host','enter','dismiss'].includes(cmd)){
   form=cmd==='dismiss'?'':cmd;display(true);
   if(form)$('#qform')?.scrollIntoView({block:'center'});return
  }
  if(cmd==='tower-room'||cmd==='tower-next'){
   sheet.close();
   if(cmd==='tower-room'){selected=Number(b.dataset.id);location.hash='quiz'}
   else location.hash='learn';
   return
  }
  if(cmd==='choose'){
   const idx=Number(b.dataset.id),r=meta.rooms[idx];
   if(idx>meta.tier){modal(esc(r.name),`<p>Earn the ${r.title} title. Complete ${r.need} lessons with a perfect check. You have passed ${meta.completed}.</p><div class="buttons"><a class="btn" href="#learn">Continue lesson</a><a class="btn faint" href="#quiz/path">See title path</a></div>`);return}
   selected=idx;form=meta.canHost?'host':'enter';display(true);$('#qform').scrollIntoView({block:'center'});return
  }
  if(['rooms','path','study'].includes(cmd)){
   const dest=cmd==='study'?'learn':cmd==='path'?'quiz/path':'quiz';
   if(location.hash!=='#'+dest){location.hash=dest;return}
   mode=cmd;display(true);scrollTo(0,0);return
  }
  if(cmd==='refresh'){mode='rooms';send('info');return}
  if(cmd==='lesson'){send('lesson',{case:meta.track[meta.completed]});return}
  if(cmd==='pick'){
    const j=Number(b.dataset.i),k=Number(b.dataset.k);
    picks[j]=k;
    $$('[data-q="pick"][data-i="'+j+'"]').forEach(v=>{const on=Number(v.dataset.k)===k;v.classList.toggle('chosen',on);v.setAttribute('aria-pressed',String(on))});
    return
  }
  if(cmd==='grade'){
    if(picks.includes(null)){toast('Choose an answer for both questions.');return}
    send('grade',{picks,attempt:exam.attempt,case:exam.case});return
  }
  if(cmd==='create'||cmd==='join'){
   if(cmd==='create'&&$('#roomSelect')?.value)selected=Number($('#roomSelect').value);
   const name=$('#qName').value.trim();
   if(!name){$('#qName').focus();$('#formError').textContent='Enter a nickname first.';return}
   const format=clipCase()?'classic':$('#qFormat')?.value||'classic';
   send(cmd,{name,host:$('#qHost')?.value.trim(),format,room:clipCase()||format==='duel'?0:selected,case:format==='duel'?$('#qTopic').value:clipCase()?.id||'',code:$('#qCode')?.value.trim().toUpperCase()});return
  }

  if(cmd==='remove'){
   const target=model.players.find(p=>p.seat===Number(b.dataset.seat));
   if(target)modal('Remove player?',`<p>Block ${esc(target.name)}’s device address for the rest of this room?</p><div class="buttons">${btn('cancel','Cancel','outline')}<button class="btn" data-q="confirmRemove" data-seat="${target.seat}">Remove</button></div>`);
   return
  }
  if(cmd==='confirmRemove'){sheet.close();send('remove',{choice:Number(b.dataset.seat)});return}
  if(cmd==='copy'){share();return}
  if(cmd==='board'){board();return}
  if(['level','overall'].includes(cmd)){
   standing=cmd;
   const area=sheet.open?$('#qboard'):$('#qinline');if(area)area.innerHTML=rankings();return
  }
  if(cmd==='review'){review=!review;display(true);if(review)$('#qreview').scrollIntoView({block:'start'});return}
  if(cmd==='close'){modal('End this room?',`<p>This ends the match and clears its results for all players.</p><div class="buttons">${btn('cancel','Keep playing','outline')}${btn('end','End room')}</div>`);return}
  if(cmd==='cancel'){sheet.close();return}
  if(cmd==='end'){sheet.close();send('close');return}
  if(cmd==='answer'){send(cmd,{choice:Number(b.dataset.choice)});return}
  send(cmd)
 }
 function pause(){if(typeof cancelAnimationFrame==="function")TowerView.stop();epoch++;clearTimeout(timer);clearInterval(tick);acting=false}
 function mount(){
  pause();floor=null;mode=startMode();form='';signature='';scene='';meta=null;model=null;
  if(route()[0]==='quiz')tick=setInterval(clock,200);
  send(activeMatch()?'state':'info')
 }
 document.addEventListener('click',click);
 function updates(){
  const next=meta?.rooms[meta.tier+1];
  modal('Your progress',`<button class="link" data-action="inbox">${icon('bell',17)} ${inboxInfo().available?'Update available':'App updates'}</button><h3>${esc(displayName())}</h3><p>${meta?esc(meta.rooms[meta.tier].title)+' · '+meta.completed+' of 8 lessons passed.':'Waiting for the host.'}</p>
  ${next?`<p>Pass ${next.need-meta.completed} more lesson${next.need-meta.completed===1?'':'s'} to earn ${esc(next.title)} and open ${esc(next.name)}.</p>`:''}
  <a href="#quiz/path" class="link">View title path and preview climb ${icon('arrow',16)}</a>
  ${ticket?'<a class="link" href="#quiz">Reopen your quiz</a>':''}
  <button class="btn wide" data-action="settings">Profile and preferences</button>`)
 }
 return {mount,pause,updates}
})();

