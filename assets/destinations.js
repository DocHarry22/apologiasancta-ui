'use strict';
const lessonNames=['Peter and the keys','One God in three persons','Can good works earn salvation?','The communion of saints','The firstborn of creation','The evidence for the Cross','Jeremiah and the Christmas tree','Before the Council of Nicaea'];
function skyline(meta,inMatch,offset){
 const {rooms,tier,completed:n,track}=meta;
 const here=Math.max(0,Math.min(n-1,track.length-3)),first=offset??here;
 const again=cases.find(c=>debate.pending(state.debates?.[c.id]));
 const stops=[[69,72],[32,43],[72,15]];
 const path='M35 99 C28 84 70 85 69 72 S32 57 32 43 S72 32 72 15 S54 7 55 1';
 return `<div class="skyline">
 <a class="identity" href="#quiz/path" aria-label="View title path and preview climb">
 <span data-stamp>${stamp()}</span><span><b data-nick>${esc(displayName())}</b><small>${icon('practice',14)} ${rooms[tier].title}</small></span>
 <span class="journeyProgress">${n} / ${track.length} lessons<span><i style="width:${100*n/track.length}%"></i></span></span></a>
 <div class="stops" role="group" aria-label="Lesson path" data-start="${first}">
 <div class="towerRail higher">
 <button aria-label="Higher lessons" data-q="higher" ${first>=track.length-3?'disabled':''}>${icon('down',20)}</button>
 <button data-q="lessons" aria-label="View lesson list"><span aria-live="polite">${first+1}–${first+3} / ${track.length}</span></button></div>
 ${first>0||first!==here?`<div class="towerRail lower">${first>0?`<button data-q="lower" aria-label="Lower lessons">${icon('down',20)}</button>`:''}${first!==here?'<button data-q="locate">My level</button>':''}</div>`:''}
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" class="glow"/><path d="${path}"/><path d="${path}" class="sparks"/></svg>
 ${stops.map(([x,y],j)=>{
  const i=first+j,c=byId(track[i]),status=i<n?'passed':i===n?'next':'locked';
  return `<button data-q="preview" data-id="${i}" style="left:${x}%;top:${y}%" class="stop ${status}" aria-label="${c.tag}, ${status}"><i>${icon(i===n?'book':i<n?'check':'lock',25)}</i><b>${esc(c.tag)}</b>${i===n?'<small>NEXT</small>':''}</button>`
 }).join('')}</div>
 <section class="resume"><a href="${n===track.length?'#quiz/path':'#learn'}"><span>${n===track.length?'<small>ALL LESSONS PASSED</small>Scholar':`<small>LESSON ${String(n+1).padStart(2,'0')}</small>${lessonNames[n]}`}</span><b>${n===track.length?'Replay climb':'Continue'} ${icon('arrow',16)}</b></a>
 <div class="homeActions"><a href="#quiz">${icon('quiz',18)} ${inMatch?'Return to quiz':'Join a quiz room'}</a>
 <a href="#debate/${again?.id||track[Math.min(n,track.length-1)]}">${icon('reply',18)} ${again?'Resume debate':'Debate'}</a></div></section></div>`
}
function previewStop(meta,i){
 const {track,completed:n,rooms}=meta,c=byId(track[i]),locked=i>n,passed=i<n;
 const prize=rooms.find(r=>r.need===i+1);
 const goal=locked?`Finish ${i-n} more lesson${i-n===1?'':'s'} to unlock this check. Next up is ${esc(lessonNames[n])}.`:passed?'You passed this lesson. Revisit it whenever you like.':'Answer both questions correctly in one attempt to advance.';
 modal(esc(c.tag),`<div class="meta">Lesson ${i+1} of ${track.length} · ${locked?'Locked':passed?'Passed':'Next'}</div>
  <h3>${esc(lessonNames[i])}</h3><p>${esc(c.hinge)}</p>
  <section class="block soft"><p>${goal}</p>${prize?`<b>${icon('crown',17)} ${passed?'Earned':'Reward'} · ${esc(prize.title)}</b><small class="prize">${esc(prize.name)} quiz room</small>`:''}</section>
  <a class="btn wide" href="#learn${passed?'/'+c.id:''}">${locked?'Continue lesson '+(n+1):passed?'Review lesson':'Start lesson'} ${icon('arrow',17)}</a>
  ${locked?'<a class="link" href="#quiz/path">See title path</a>':debate.link(c)}
  <a class="link" href="#case/${c.id}/home">${icon('book',16)} Read argument and sources</a>`)
}
function shortRefs(rows){
 return rows.map(r=>`<a href="${esc(r.href)}" rel="noopener noreferrer" class="verse">${icon('book',17)}<span>${esc(r.title)}</span>${icon('next',16)}</a>`).join('')
}
function lessonPage(meta){
 const requested=meta.track.indexOf(route()[1]);
 const n=requested>=0&&requested<=meta.completed?requested:meta.completed,c=byId(meta.track[n]);
 if(!c)return `<div class="award">${icon('crown',54)}<h1>All eight lessons passed</h1>Every quiz room is open.</div><button class="btn wide" data-q="lessons">Revisit any lesson</button><div class="buttons"><a class="btn" href="#quiz">Quiz rooms</a><a class="btn faint" href="#library">Review lessons</a></div>`;
 const art=n===0?'<div class="engraving peterArt"></div>':`<div class="engraving"><img alt="" src="manuscript-art.webp"></div>`;
 const refs=n===2?[c.refs[0],c.refs[1],c.refs[3]]:c.refs.slice(0,3);
 const answer=n===2?'No one can earn the grace of conversion. God acts first. His grace enables us to respond in faith and love.':c.brief;
 return `<article class="lesson">
 <div class="line"><button class="label" data-q="lessons">Lesson ${String(n+1).padStart(2,'0')} &nbsp;/&nbsp; ${esc(c.tag)} ${icon("down",14)}</button>${saveButton(c)}</div>
 ${art}<h1>${esc(n===2?lessonNames[n]:c.title)}</h1>
 <div class="rosette">${icon('cross',17)}</div><div class="timeRead">${Math.max(2,Math.ceil([c.long,c.brief,c.ask,c.reply,c.hinge,c.limit].join(' ').split(/\s+/).length/130)+3)} min read</div>
 <section><h2>The Catholic answer</h2><p>${esc(answer)}</p></section>
 <section class="sources"><h2>${icon('book',21)} Read the sources</h2>${shortRefs(refs)}</section>
 ${n<meta.completed?`<a class="btn wide" href="#learn">${icon('check',18)} Passed · Return to Learn</a>`:`<button data-q="lesson" class="btn wide">Take lesson check ${icon('arrow',18)}</button>`}
 <div class="line"><a class="link" href="#case/${c.id}/learn">Full argument ${icon('next',16)}</a><a class="link" href="#library">${icon('library',18)} All cases</a></div>
 ${debate.link(c)}
 <details><summary>What will the check cover?</summary><p>${esc(c.hinge)}</p><p>${esc(c.long)}</p><p>${esc(c.limit)}</p><p>Get both answers right in the same attempt to progress.</p></details></article>`
}
function roomPage(meta,selected,form,last,filter,season=""){
 const {rooms,tier,canHost,share}=meta;
 const choice=rooms[selected]||rooms[0];
 const roomBox=(i)=>{
 const r=rooms[i];
 return `<button class="qrow qroom" data-q="choose" data-id="${i}"><span class="lockState ${i<=tier?'earned':''}">${icon(i>tier?'lock':'unlocked',21)}</span><span class="roomtext">${esc(r.name)}<small>${i?r.title:'All levels'}</small></span>${icon('next',17)}</button>`
 };
 const indexes=[tier,Math.min(tier+1,6)];if(tier===6)indexes[0]=5;
 const history=last?.players?.filter(p=>filter==='overall'||p.level===last.level)||[];
 const entering=form==='enter';
 return `<div class="line roomHeading"><h1>Quiz arena</h1><a class="titleTag" href="#quiz/path">${icon('practice',19)} ${rooms[tier].title}</a></div>
 <section class="matchHero"><div class="matchArt"><img src="arena-art.webp" alt=""></div><span class="label">${selected?choice.title+' +':'Mixed levels'}</span><h2>${esc(choice.name)}</h2><b>${[1,2,3].includes(selected)?4:8} questions · 30s each</b>
 <button class="btn" data-q="enter">Join quiz ${icon('arrow',17)}</button></section>
 <div class="shortcuts"><button data-q="${canHost?'host':'enter'}">${icon('group',21)} ${canHost?'Host a room':'Enter code'} ${icon('next',15)}</button>
 <a href="#practice">${icon('practice',21)} Practise solo ${icon('next',15)}</a></div>
 <a class="debateLink" href="#debate">${icon("reply",21)}<span>Debate simulator<small>8 cases · Play offline</small></span>${icon("next",17)}</a>
 ${form?`<div class="block qform" id="qform"><div class="line"><h3>${entering?'Join room':'Host a room'}</h3><button aria-label="Close form" class="icon" data-q="dismiss">${icon('close')}</button></div>
 ${entering?'':`<label>Match format<select id="qFormat">
 <option value="classic">Classic quiz</option><option value="pairs">Title pairs · 1 vs 1</option>
 <option value="daily">Daily cup · room standings</option><option value="duel">Debate duel · 2 players</option>
 </select></label>
 <p class="small" id="formatHint" aria-live="polite">Private practice · 2–20 players · Study drafts</p>
 <label id="duelTopic" hidden>Debate case<select id="qTopic">${meta.track.map(id=>`<option value="${esc(id)}">${esc(byId(id).tag)}</option>`).join('')}</select></label>
 <label id="quizTopic">Choose a room<select id="roomSelect">${rooms.map((r,i)=>`<option value="${i}" ${i===selected?'selected':''} ${i>tier?'disabled':''}>${esc(r.name)}${i>tier?' · Locked':''}</option>`).join('')}</select></label>`}
 <label>Nickname<input id="qName" maxlength="22" autocomplete="off" placeholder="Your display name" value="${esc(state.name)}"></label>
 ${entering?'<label>Host Wi-Fi address<input id="qHost" maxlength="15" inputmode="decimal" autocapitalize="none" autocomplete="off" placeholder="192.168.1.25"></label><label>Room code<input id="qCode" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="5 characters"></label>':''}
 <p id="formError" class="error" role="alert"></p><button class="btn wide" data-q="${entering?'join':'create'}">${entering?'Join room':'Create room'} ${icon('arrow',18)}</button>
 <p class="small">${entering?'Use the address and code displayed by your host.':'Creating a room enables local hosting on this phone.'} Use the same trusted private Wi-Fi and the Android app on each phone. Room traffic is unencrypted. Use a nickname.</p>
 </div>`:''}
 ${meta.active?.length?`<h2>Rooms you host</h2><div class="qrows">${meta.active.map(r=>`<button class="qrow qroom" data-q="resume" data-ticket="${esc(r.token)}"><span class="roomtext">${esc(r.name)}<small>${esc(r.phase)} · ${esc(r.code)}</small></span>${icon('next',16)}</button>`).join('')}</div>`:''}
 <div class="hgroup"><h2>Quiz rooms</h2><a class="titleTag" href="#quiz/path">${tier+1} of 7 open</a></div>
 <div class="qrows">${indexes.map(roomBox).join('')}<details class="moreRooms"><summary>All rooms and requirements</summary>${rooms.map((_,i)=>roomBox(i)).join('')}<a class="link" href="#quiz/path">Title path ${icon('arrow',15)}</a></details></div>
 <div class="line"><h2>Room standings</h2><div class="rankSwitch">${['overall','level'].map((k,i)=>`<button data-q="history" data-view="${k}" aria-pressed="${filter===k}">${i?'My level':'Overall'}</button>`).join('')}</div></div>
 ${last?`<p class="small">Last match · ${esc(last.roomName)}</p><div class="qrows">${history.map((p,i)=>`<div class="qrow ${p.name===last.me?'self':''}"><b>${history.findIndex(v=>v.score===p.score)+1}</b><span class="qnum">${esc(Array.from(p.name)[0])}</span><div>${esc(p.name)}${p.name===last.me?' (You)':''}<small>${esc(p.level)}</small></div><strong>${p.score}</strong></div>`).join('')}</div>`:'<div class="block small">Complete a live quiz to see results here. During a match, tap Standings to compare scores.</div>'}
 ${season}
 <details class="rules"><summary>How to play</summary><p>Use the same room code to play together. Each correct answer earns 100 points. Your first answer is final. Ties share a rank. Title pairs match adjacent titles in join order within each title. Daily cup questions repeat within the same room tier and UTC date. Duel opponents answer the same eight prompts. Competitive formats require Feed 0.11 or later and allow one entry per device address. Results are private practice with no course credit. The host advances each round. Pass both questions in a lesson to advance along the title path.</p></details>`;
}
