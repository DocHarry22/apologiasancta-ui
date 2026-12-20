'use strict';
// Study drafts. Each opening leads to a source question. Store only answer indices.
const debate=(()=>{
 const history=source('Irenaeus · Against Heresies III.3.2–3','https://www.newadvent.org/fathers/0103303.htm','Irenaeus traces the bishops in Rome from the apostles through Linus. This is testimony to succession. A list alone cannot define universal jurisdiction.');
 const council=source('Lumen gentium 22–25','https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19641121_lumen-gentium_en.html','Vatican II describes the bishop of Rome as Peter’s successor, the college of bishops and the conditions of definitive teaching.');
 // [reply, follow-up, primary reference]. The first reply answers the precise objection.
 const scripts={
 peter:[
  ['Peter resisted the Cross. Where does Jesus take back the keys?', 'Even if he kept the keys, where does Jesus still trust him with his flock after his failures?',1],
  ['The rock is Peter’s confession. His later conduct can’t affect that truth.', 'I agree about the confession. Which text actually addresses Peter personally about the keys?',0],
  ['The bishops of Rome succeeded Peter. That settles whether he lost his office.', 'You skipped the rebuke. Which early writer actually lists successors in Rome?',5],
  ['If Peter could be wrong, what do Catholics mean by an infallible pope?', 'A personal protest isn’t a definitive teaching on faith or morals addressed to the whole Church by its universal shepherd.', 'His error was private. Anything he said publicly about faith would be guaranteed true.',3],
  ['Even if Peter retained a role, why should I accept Roman succession?', 'That needs a separate argument. Compare Irenaeus on Roman succession with the scope of primacy in Vatican II.', 'The keys in Matthew identify the next bishop of Rome and settle the extent of his authority.',6]
 ],
 john:[
  ['We agree the Father is the only true God. How does Thomas address Jesus?', 'Show me Thomas speaking directly to the risen Jesus.',2],
  ['Jesus existed before the world. That alone settles his divinity.', 'Could a creature predate the world? Where does John put the Word in relation to creation?',1],
  ['Being sent means the Son is simply another name for the Father.', 'Then where does Jesus speak of glory with the Father before the world existed?',0],
  ['So was Jesus praying to himself?', 'The Son addresses the Father. Catholics distinguish the persons while confessing one divine nature.', 'One divine nature means there can be only one person speaking in different roles.',3]
 ],
 grace:[
  ['Read the next verse too. What place do good works have after the gift?', 'Where do grace and good works belong in the same argument?',0],
  ['Faith alone means Protestants think dead faith saves.', 'Does my Reformed confession actually teach that justifying faith remains alone?',4],
  ['Catholics avoid the idea of merit entirely.', 'Where does your Catechism discuss the limits of merit?',3],
  ['Can I earn my initial conversion?', 'No. Grace comes first. Catholic teaching places Christian merit within God’s gift of adoption.', 'Yes, because the works of a believer matter after conversion.',3]
 ],
 saints:[
  ['Paul calls for intercession in the same passage. How can that coexist with one mediator?', 'Show me those two claims in the same chapter.',0],
  ['Paul commands Christians to address named saints in heaven.', 'Where does Paul ask for prayers on behalf of others?',0],
  ['Revelation records an explicit request to a named saint.', 'Where do we actually see heavenly figures holding the prayers of the saints?',1],
  ['Does the vision itself show someone on earth asking a named saint to pray?', 'No. The Catholic case also draws on the communion of saints and the Church’s tradition.', 'Yes. The presence of prayers tells us exactly how the requests were addressed.',2]
 ],
 firstborn:[
  ['How does the hymn explain the Son’s relation to everything created?', 'Show me the surrounding lines about creation and priority.',0],
  ['Firstborn always means rank. We can stop at that word.', 'Where is the context we need to test your reading?',0],
  ['All things must mean all other things.', 'Where else does John discuss whether anything came to be apart from the Word?',1],
  ['Why question the proposed exception for the Son?', 'It assumes the very point under debate. What in the hymn places him among created things?', 'An exception is impossible because firstborn always has only one meaning.',0]
 ],
 cross:[
  ['Let’s compare the denial with what Paul says was preached about Jesus.', 'Where does Paul explicitly describe preaching a crucified Christ?',1],
  ['The Qur’an names a specific substitute for Jesus.', 'Which verses should we read to check whether a substitute is named?',0],
  ['A Roman eyewitness independently confirms every detail.', 'Which Roman historian are you referring to?',3],
  ['Would Tacitus alone establish the Resurrection?', 'No. His account concerns execution. Consider the Christian testimony about rising separately.', 'Yes. Confirmation of one event establishes the reliability of every subsequent claim.',3]
 ],
 christmas:[
  ['What is the carved object supposed to do? Read Jeremiah’s description of its powers.', 'Which passage describes an object that cannot walk or speak?',0],
  ['Luke instructs us to decorate a tree for Jesus.', 'Where do the shepherds actually respond to Jesus’ birth?',1],
  ['Anyone who avoids Christmas must deny the birth of Jesus.', 'Where can I check why Jehovah’s Witnesses decline this celebration?',3],
  ['What if an older custom looked similar?', 'First establish a historical connection. Then ask whether the same act of worship is taking place.', 'A shared material or decoration proves that the object of worship is the same.',0]
 ],
 nicaea:[
  ['Let’s test the claim that nobody called Jesus God before the council.', 'Which early Christian writer outside the New Testament can we read directly?',1],
  ['Every early writer used the exact wording of the later creed.', 'Which earlier letter should we check for that claim?',1],
  ['The council’s definition alone proves what everyone previously believed.', 'Where does the Catechism explain the Church’s teaching about the Son at Nicaea?',3],
  ['Does an earlier witness establish universal agreement?', 'One counterexample defeats “nobody”. Establishing agreement across churches takes more evidence.', 'Yes. If a bishop wrote it, everyone must have held that precise formula.',1]
 ]};
 function sources(c){return c.id==='peter'?[...c.refs,history,council]:c.refs}
 function turns(c,a){
  const s=scripts[c.id],refs=sources(c),branch=a[0]??0,open=s[branch],correct=open[2];
  const last=s[c.id==='peter'&&branch===2?4:3];
  const other=refs.map((_,i)=>i).filter(i=>i!==correct);
  const cards=[correct,other[0],other[other.length-1]].map(i=>refs[i]);
  return [
   {q:c.objection,options:s.slice(0,3).map(o=>o[0]),why:c.brief,ref:refs[s[0][2]]},
   {q:open[1],options:cards.map(r=>r.title),why:refs[correct].note,ref:refs[correct],cards},
   {q:(a[1]>0?'That source leaves my question open. ':'')+last[0],options:last.slice(1,3),ref:refs[last[3]],why:refs[last[3]].note}
  ]
 }
 function clean(raw){
  const out={};
  for(const {id} of cases){
   const x=raw?.[id];
   if(!Array.isArray(x?.a)||x.a.length>3||!Array.from(x.a).every((v,i)=>Number.isInteger(v)&&v>=0&&v<(i===2?2:3)))continue;
   const score=x.a.length===3?x.a.filter(v=>v===0).length:0;
   out[id]={a:x.a.slice(),best:Math.max(score,[0,1,2,3].includes(x.best)?x.best:0),seed:Number.isInteger(x.seed)&&x.seed>=0&&x.seed<6?x.seed:0};
  }
  return out
 }
 function merge(old,incoming){
  const mine=clean(old),out=clean(incoming);
  for(const id of Object.keys(mine)){
   const here=mine[id],there=out[id];
   const useHere=!there||[1,2].includes(here.a.length)||![1,2].includes(there.a.length);
   out[id]={...(useHere?here:there),best:Math.max(here.best,there?.best||0)}
  }
  return out
 }
 const get=c=>state.debates?.[c.id]||{a:[],best:0,seed:cases.indexOf(c)%6};
 function link(c){
  const {a,best}=get(c);
  return `<a class="debateLink" href="#debate/${c.id}">${icon('reply',20)}<span>${a.length===3?'Review debate':a.length?'Resume debate':'Debate simulator'}<small>${esc(c.tag)} · ${a.length===3?'Best '+best+'/3':'Round '+(a.length+1)+' of 3'}</small></span>${icon('next',17)}</a>`
 }
 function hub(){
  return `<section class="reader debates"><div class="line"><a class="link" href="#quiz">${icon('back',17)} Quiz</a><span class="meta">Offline practice</span></div><h1>Debate simulator</h1><p class="small">Answer an objection, choose a source and handle a follow-up. Each case saves your place. Practice scores are separate from lesson and room unlocks.</p>${cases.map(link).join('')}</section>`
 }
 function transcript(steps,a){
  return a.map((v,i)=>{
   const step=steps[i];
   return `<section class="block"><span class="meta">${i+1} · ${v?'Review':'Strong reply'}</span><h3>${esc(step.q)}</h3><p>You chose “${esc(step.options[v])}”</p>${v?`<p><b>Stronger choice</b> · ${esc(step.options[0])}</p>`:''}<p>${esc(step.why)}</p>${shortRefs([step.ref])}</section>`
  }).join('')
 }
 const labels=['Answer the objection','Choose the closest source','Handle the follow-up'];
 function page(c){
  if(!c)return hub();
  const {a,best,seed}=get(c),n=a.length,steps=turns(c,a),step=steps[n],score=a.filter(v=>v===0).length;
  let html=`<div class="line"><a class="link" href="#debate">${icon('back',17)} All debates</a>${saveButton(c)}</div>
   <div class="debateMeter" aria-hidden="true">${steps.map((_,i)=>`<i class="${i<n?'filled':i===n?'now':''}"></i>`).join('')}</div>
   <div class="meta">${esc(c.tag)} · ${n===3?'Review':'Round '+(n+1)+' of 3'}</div>`;
  if(step){
   const order=step.options.map((_,i)=>(i+seed+n+1)%step.options.length);
   html+=`<h1>${labels[n]}</h1>
    <div class="challenger"><b>${icon('reply',17)} Practice partner</b><p>${esc(step.q)}</p></div>
    ${order.map((v,i)=>`<button class="replyChoice" data-action="debate" data-round="${n}" data-choice="${v}"><b>${'ABC'[i]}</b><span>${esc(step.options[v])}</span></button>`).join('')}
    <button class="link" data-action="debate" data-op="sources">${icon('book',18)} Compare sources</button>
    ${n?`<details><summary>Review earlier replies · ${score}/${n}</summary>${transcript(steps,a)}</details>`:''}`
  }else{
   html+=`<h1>${score===3?'All three defended':'Review your argument'}</h1>
   <div class="challenger"><b>${icon('practice',18)} ${score}/3 this round · Best ${best}/3</b><p>${esc(score===3?c.limit:labels[a.findIndex(v=>v!==0)]+' again. Review the stronger choice below.')}</p></div>
   <div class="buttons"><button class="btn" data-action="debate" data-op="retry">Try again</button><a class="btn faint" href="#drill/${c.id}">Write a reply</a></div>${transcript(steps,a)}`
  }
  return `<article class="reader debates">${html}<details><summary>Where traditions differ</summary><p>${esc(c.views)}</p></details><a class="link" href="#case/${c.id}/quiz">Read full case ${icon('arrow',16)}</a></article>`
 }
 function act(d){
  const [page,id]=route(),c=byId(id);
  if(page!=='debate'||!c)return;
  const x=get(c),n=x.a.length;
  if(d.op==='sources'){modal('Compare sources',`<p class="small">${esc(c.views)}</p>${refs({refs:sources(c)})}`);return}
  let next;
  if(d.op==='retry'&&n===3)next={...x,a:[],seed:(x.seed+1)%6};
  else{
   const v=Number(d.choice);
   if(n>=3||Number(d.round)!==n||!Number.isInteger(v)||v<0||v>=(n===2?2:3))return;
   const a=[...x.a,v];
   next={...x,a,best:Math.max(x.best,a.length===3?a.filter(i=>i===0).length:0)};
  }
  state.debates={...state.debates,[id]:next};
  persist();render(true)
 }
 return {page,link,act,clean,merge,turns}
})();
