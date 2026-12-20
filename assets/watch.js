'use strict';
const watchShelf=(()=>{
 const store='apologia.watch.v1',filters=['All','Clips','Podcasts','Saved'];
 const built=shortFilms.map(f=>({...f,source:'film:'+f.id,provider:'Apologia Sancta',kind:'Clip'}));
 let filter='All',selected='',picked=null,library,unreadable=false;
 const fromDevice=s=>s.startsWith('device:');
 const time=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
 const resume=f=>f.online?0:Number(window.Sancta?.mediaPosition?.(f.id)||0);
 function read(){
  if(library)return library;
  try{
   const raw=localStorage.getItem(store),v=raw?JSON.parse(raw):{items:[],stars:[]};
   if(!Array.isArray(v.items)||!Array.isArray(v.stars)||!v.items.every(f=>f&&/^m[a-z0-9]{7,32}$/.test(f.id)&&
    typeof f.title==='string'&&typeof f.source==='string'&&(fromDevice(f.source)||/^https:\/\//i.test(f.source))&&
    ['Clip','Podcast'].includes(f.kind)&&(!f.topic||byId(f.topic))))throw Error();
   return library=v;
  }catch{unreadable=true;return library={items:[],stars:[]}}
 }
 function put(v){
  if(unreadable)return false;
  try{localStorage.setItem(store,JSON.stringify(v));library=v;return true}catch{return false}
 }
 const items=()=>[...read().items,...built],starred=f=>read().stars.includes(f.id);
 const find=id=>items().find(f=>f.id===id);
 const attr=(op,id='')=>`data-action="watch" data-op="${op}" data-clip="${esc(id)}"`;
 const title=f=>esc(f.title);
 const add=()=>`<button class="btn wAdd" ${attr('new')}>${icon('plus',17)} Add media</button>`;
 const graphic=f=>f.chapters?(['peter','grace'].includes(f.id)?'w'+f.id:'wlink'):f.kind==='Podcast'?'waudio':'wlink';
 const labels=f=>f.chapters?'Offline  ·  0:35':f.external?'Opens externally':f.online?'Online player':fromDevice(f.source)?'On device':'Direct stream';
 const bookmark=f=>`<button class="icon wStar" aria-label="${starred(f)?'Unsave':'Save'} ${title(f)}" aria-pressed="${starred(f)}" ${attr('star',f.id)}>${icon('saved',19)}</button>`;
 const row=f=>`<div class="wRow"><button class="wPick" ${attr('select',f.id)}><span class="wTile ${graphic(f)}">${icon(f.kind==='Podcast'?'headphones':'play',21)}</span><span><b>${title(f)}</b><small>${esc(f.provider)} · ${labels(f)}</small></span></button>${bookmark(f)}</div>`;
 function related(c){
  const list=items().filter(f=>f.topic===c.id);
  return list.length?`<button class="link wFrom" ${attr('select',list[0].id)}>${icon('watch',18)} Watch · ${title(list[0])}</button>`:'';
 }
 function saved(){
  const list=items().filter(starred);
  return list.length?`<h2>Watch later</h2><div class="wRows">${list.map(row).join('')}</div><h2>Study cases</h2>`:'';
 }
 function feature(f){
  const c=byId(f.topic),ms=resume(f);
  const play=f.external?'Open original':ms?'Resume '+time(ms):f.kind==='Podcast'?'Listen':'Play clip';
  return `<article class="wFeature">
   <div class="wCover ${graphic(f)}">
    <div class="wTop"><span>${icon(f.kind==='Podcast'?'headphones':'watch',17)} ${esc(f.kind)} · ${labels(f)}</span>${bookmark(f)}</div>
    <div class="wCaption"><small>${esc(f.provider)}${c?' &nbsp;/&nbsp; '+esc(c.tag):''}</small><h2>${title(f)}</h2>
    <div class="wControls"><button class="btn" ${attr('play',f.id)}>${icon(f.external?'open':'play',17)} ${play}</button>
    ${ms?`<button class="wRestart" ${attr('restart',f.id)}>Start over</button>`:f.chapters?'<span>Captions · Music</span>':''}</div></div>
   </div>
   <div class="wUnder">
   ${f.online?`<p class="small">Playing connects to ${esc(f.provider)}. ${f.external?'Add the full post link to try in-app playback.':'Some posts require the original app.'}</p>`:''}
   ${f.note?`<p class="wNote">${esc(f.note)}</p>`:''}
   ${c?`<div class="wStudy"><small>Think it through</small><p>${esc(c.hinge)}</p>
    <div class="wPair"><a href="#case/${c.id}/watch">${icon('book',17)} Study case</a><a href="#drill/${c.id}">${icon('practice',17)} Try quiz</a></div></div>`:''}
   ${f.chapters?`<details class="wText"><summary>Transcript <small>5 chapters</small></summary>${f.chapters.map(([label,head,body,ref],n)=>`<button class="wChapter" ${attr('chapter',f.id)} data-start="${7000*n}"><span>${icon('play',13)} ${time(7000*n)}</span><span><b>${esc(head)}</b> ${esc(body)}<small>${esc(ref)}</small></span></button>`).join('')}</details>`:''}
   ${c?`<details class="wText"><summary>Sources <small>${c.refs.length} references</small></summary>${refs(c)}</details>`:''}
   ${!f.chapters?`<div class="line wEdit"><button class="link" ${attr('edit',f.id)}>Edit details</button><button class="link" ${attr('remove',f.id)}>Remove</button></div>`:''}
   </div></article>`;
 }
 function markup(){
  if(route()[1]==='feed')return clipFeed.markup(items(),selected);
  const list=items().filter(f=>filter==='All'||(filter==='Saved'?starred(f):f.kind+'s'===filter));
  const f=list.find(i=>i.id===selected)||list[0];
  const rest=list.filter(i=>i!==f);
  return `<section class="reader watchShelf">
   <div class="line wHeading"><div><h1>Watch</h1><p class="small">Short arguments and podcasts</p></div>${add()}</div>
   <a class="openFeed" href="#watch/feed">${icon("play",18)} Open swipe feed ${icon("arrow",17)}</a><div class="wFilters">${filters.map(v=>`<button ${attr('filter',v)} aria-pressed="${filter===v}">${v}</button>`).join('')}</div>
   ${unreadable?'<p role="alert">Could not read your media list. Changes are disabled to preserve it.</p>':''}
   ${f?feature(f):`<div class="block wEmpty">${icon(filter==='Saved'?'saved':'headphones',32)}<h2>${filter==='Saved'?'Your watchlist is empty':'Add your first podcast'}</h2><p class="small">${filter==='Saved'?'Use the bookmark on any clip or episode to keep it here.':'Choose an audio file, paste a direct MP3 or M4A link, or add a video podcast.'}</p>${filter==='Saved'?`<button class="btn" ${attr('filter','All')}>Browse all</button>`:add()}</div>`}
   ${rest.length?`<div class="hgroup"><h2>Up next</h2><small>${rest.length} more</small></div><div class="wRows">${rest.map(row).join('')}</div>`:''}
   <p class="small wPrivacy">Your list stays on this device. Study backups exclude media and watch history.</p>
  </section>`;
 }
 function form(f){
  picked=null;
  modal(f?'Edit media':'Add media',`<div class="wForm">
   ${f?`<p class="small">${esc(f.provider)} · ${labels(f)}</p>`:`<label>Paste a link<input type="url" id="wUrl" maxlength="2048" autocomplete="off" placeholder="https://…"></label>
    <p class="small">YouTube and Shorts, Instagram Reels, TikTok, or direct HTTPS links to MP4, WebM, MP3 or M4A files.</p>
    <button class="btn faint wide" ${attr('pick')}>${icon('import',18)} Choose a file instead</button><small id="wFile"></small>`}
   <label>Title<input id="wTitle" maxlength="100" placeholder="What’s the argument?" value="${f?title(f):''}"></label>
   <label>Format<select id="wKind"><option value="Clip">Clip</option><option value="Podcast" ${(f?f.kind==='Podcast':filter==='Podcasts')?'selected':''}>Podcast</option></select></label>
   <label>Related case<select id="wTopic"><option value="">None</option>${cases.map(c=>`<option value="${c.id}" ${c.id===f?.topic?'selected':''}>${esc(c.tag)} · ${esc(c.title)}</option>`).join('')}</select></label>
   <label>My notes<textarea id="wNote" rows="2" maxlength="1200" placeholder="Claim, response or timestamp">${esc(f?.note||'')}</textarea></label>
   <p class="small">Only a reference is saved. Keep local files in place. Online playback contacts the selected provider.</p>
   <p id="wError" role="alert"></p><button class="btn wide" ${attr('commit',f?.id)}>${f?'Save changes':'Add to Watch'}</button>
   </div>`);
  if(!f)$('#wUrl').oninput=()=>{picked=null;$('#wFile').textContent=''};
 }
 window.mediaPicked=file=>{
  if(!sheet.open||!$('#wUrl'))return;
  picked=file;$('#wUrl').value='';$('#wFile').textContent=file.name;
  if(!$('#wTitle').value)$('#wTitle').value=file.name.replace(/\.[^.]+$/,'').slice(0,100);
  if(file.audio)$('#wKind').value='Podcast';
 };
 function commit(old){
  const fail=s=>{$('#wError').textContent=s};
  const name=$('#wTitle').value.trim(),kind=$('#wKind').value,topic=$('#wTopic').value,note=$('#wNote').value.trim();
  let meta=old;
  if(!old){
   if(picked)meta={provider:'My files',source:picked.source,audio:picked.audio};
   else{
    try{meta=JSON.parse(window.Sancta.describeMedia($('#wUrl').value.trim()))}
    catch{return fail('Use a full HTTPS post or direct media link, or choose a file.')}
   }
   if(read().items.some(f=>f.source===meta.source))return fail('Already in Watch. Select that entry to edit it.');
  }
  if(!name)return fail('Add a title so you can find this later.');
  if(picked&&!window.Sancta.linkMedia(meta.source))return fail('Choose the file again from a folder that allows lasting read access.');
  const id=old?.id||'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  const next={...meta,id,title:name,kind:meta.audio?'Podcast':kind,topic,note};
  if(!put({...read(),items:old?read().items.map(f=>f.id===id?next:f):[next,...read().items]})){
   if(picked)window.Sancta.forgetMedia(meta.source,id);
   return fail('Cannot save the list. Check available storage.');
  }
  picked=null;sheet.close();filter='All';selected=id;clipFeed.select(id);render(true);toast(old?'Changes saved':'Added to Watch');
 }
 function act({op,clip,start}){
  const f=find(clip);
  if(op==='new')return form();
  if(op==='pick'){
   if(!window.Sancta?.pickMedia){$('#wError').textContent='File selection requires the Android app.';return}
   return window.Sancta.pickMedia();
  }
  if(op==='filter'&&filters.includes(clip)){filter=clip;selected='';return render(true)}
  if(op==='commit'&&(!clip||f&&!f.chapters))return commit(f);
  if(!f)return;
  if(op==='select'){clipFeed.select(f.id);selected=f.id;filter='All';if(route()[0]==='watch')render(true);else location.hash='watch';return}
  if(op==='edit'&&!f.chapters)return form(f);
  if(op==='remove'&&!f.chapters)return modal('Remove from Watch?',`<p>${title(f)}</p><p class="small">The original file or post will stay where it is.</p><div class="buttons"><button data-action="close" class="btn faint">Keep</button><button ${attr('delete',f.id)} class="btn">Remove</button></div>`);
  if(op==='delete'&&!f.chapters){
   if(!put({items:read().items.filter(x=>x.id!==clip),stars:read().stars.filter(id=>id!==clip)}))return toast('Could not save the list.');
   window.Sancta.forgetMedia(f.source,clip);sheet.close();selected='';render(true);return;
  }
  if(op==='star'){
   const on=!starred(f);
   if(!put({...read(),stars:on?[...read().stars,clip]:read().stars.filter(id=>id!==clip)}))return toast('Could not save the list.');
   if(route()[1]==='feed'){
    const b=document.querySelector('.feedCard.active .wStar');if(b)b.outerHTML=bookmark(f);
   }else render();toast(on?'Saved to Watch later':'Removed from Watch later');return;
  }
  if(['play','restart','chapter'].includes(op)){
   if(!window.Sancta?.playMedia)return toast('Playback requires the Android app.');
   selected=f.id;window.Sancta.playMedia(f.source,f.id,f.title,op==='play'?-1:op==='restart'?0:Number(start));
  }
 }
 window.watchReturned=()=>{
  if(route()[0]!=='watch'||route()[1]==='feed')return;
  const open=$$('.wText').map(d=>d.open);render();$$('.wText').forEach((d,i)=>d.open=!!open[i]);
 };
 return {markup,act,saved,related,bookmark,graphic,items,focus:id=>{selected=id;filter='All'}};
})();
