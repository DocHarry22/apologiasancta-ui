'use strict';
// Study drafts. Preserve v0.9 exchange indices. Store assessment choices and completion times.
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
 // One position per existing case. These are authored exercises, never group quotations.
 const positions={
  reformed:'Protestant',muslim:'Muslim',atheist:'Atheist',witness:'Jehovah’s Witness',
  historical:'Historical heresies',sceptic:'Biblical sceptic'
 };
 const courtesy=source('CCC 2478',ccc+'part_three/section_two/chapter_two/article_8/iii_offenses_against_truth.html','Give another person’s words a fair reading. Ask what was meant before ascribing a fault.');
 const nicene=byCase('nicaea',4);
 function byCase(id,n){return cases.find(c=>c.id===id).refs[n]}
 // Rows contain a precise challenge, two candidate responses, the reason and a local source.
 // A reference number addresses the original case without changing any saved answer indices.
 const studies={
  peter:{kind:'reformed',lens:'Reformed · Peter and the keys',basis:4,
   premise:'I accept Peter’s confession and Christ’s authority. I dispute the claim that the pope heads the Church.',
   bridge:'Start with the sequence in Matthew before debating the reach of an office.',
   rows:[
    ['What does Jesus correct in Matthew 16?', 'Peter objects when Jesus predicts his suffering.', 'Jesus retracts Peter’s confession of the Messiah.', 'The protest comes after the prediction of the Passion. The text records no withdrawal of the keys.',0],
    ['What does the list in Irenaeus establish?', 'It witnesses to succession in Rome.', 'It establishes every later condition for papal infallibility.', 'The list connects bishops to the apostles. The scope of their authority requires another argument.',5],
    ['Which act fits the Catholic definition of papal infallibility?', 'The universal shepherd definitively proclaims a teaching on faith or morals for the whole Church.', 'The pope publicly expresses a view on a moral issue.', 'The office, audience, subject and definitive intent all matter. Public visibility alone is insufficient.',3],
    ['Explain what you mean by office.', 'A man can fail while retaining the work entrusted to him.', 'The charism is distinct from the personal qualities of the incumbent.', 'The first sentence separates conduct from responsibility in ordinary words. The other assumes the listener already understands the technical terms.',1],
    ['How would you invite a Reformed reply?', 'Do you dispute Peter’s responsibility, its continuation, or both?', 'Why won’t you admit that you reject all Church authority?', 'Rejecting papal headship does not entail rejecting every form of authority. Ask which step is disputed.',4]
   ]},
  john:{kind:'witness',lens:'Jehovah’s Witness · The Son',basis:5,
   premise:'I read Jesus’ prayer as identifying only the Father as Almighty God. Jesus is the one he sends.',
   bridge:'Read who is speaking, who is addressed and how John uses divine language elsewhere.',
   rows:[
    ['Who receives Thomas’s reply in John 20?', 'Thomas answers the risen Jesus directly.', 'Thomas turns away from Jesus and addresses the Father.', 'John names the addressee. Reading the exchange alongside the prayer tests the proposed exclusion.',2],
    ['What did the bishops at Nicaea defend?', 'The Son shares the Father’s divine nature.', 'The Father and the Son are the same person.', 'The council defended the Son’s divinity without collapsing the personal distinction present in the prayer.',nicene],
    ['How many divine natures does Catholic teaching affirm?', 'One, shared by three distinct persons.', 'Three, united in purpose.', 'Catholic teaching distinguishes person from nature. Agreement in purpose would leave the question of nature unanswered.',3],
    ['Explain the difference between who and what.', 'The Father and Son are distinct persons who share one divine nature.', 'We affirm consubstantiality with hypostatic distinction.', 'Identify both what differs and what is shared. Unexplained technical language can leave a beginner guessing.',3],
    ['Which question tests the reading fairly?', 'How do you understand Thomas’s address alongside Jesus’ prayer?', 'Why have you decided to ignore the rest of John?', 'The first asks for an interpretation. The second assumes a motive without evidence.',2]
   ]},
  grace:{kind:'reformed',lens:'Reformed · Justification',basis:4,
   premise:'I believe faith alone receives justification. A living faith still bears fruit.',
   bridge:'Both sides oppose boasting. Ask what role each gives to works after grace.',
   rows:[
    ['What follows the rejection of boasting in Ephesians 2?', 'Believers are created in Christ for good works.', 'Good works purchase the gift described earlier.', 'Verse 10 gives good works a purpose after the gift. Treating them as its purchase price reverses the sequence.',0],
    ['How does the Westminster Confession describe justifying faith?', 'Faith alone is the instrument, yet living faith acts through love.', 'Bare intellectual assent suffices even if it remains dead.', 'Read clause 2 with clause 1. This Reformed confession distinguishes the instrument from the fruits of faith.',4],
    ['Can a person earn the grace of initial conversion?', 'No. Even subsequent Christian merit depends on God’s gift.', 'Yes, by accumulating sufficient works before grace.', 'CCC 2010 excludes earning the first grace. Later cooperation presupposes grace.',3],
    ['Make the sequence plain.', 'God gives first. His grace enables our response.', 'We hold to prevenient grace and subsequent cooperation.', 'The first explains priority and response. The second expects a newcomer to know what prevenient means.',2],
    ['Where is the real disagreement?', 'We agree living faith bears fruit. How do you relate that fruit to justification?', 'When did you decide helping others was pointless?', 'State the shared premise before testing the disputed relation. The confession explicitly expects living faith.',4]
   ]},
  saints:{kind:'reformed',lens:'Reformed · Intercession',basis:4,
   premise:'I can ask a friend to pray for me. I believe religious prayer should be directed to God alone.',
   bridge:'Distinguish the possibility of intercession from the narrower question of invoking the saints.',
   rows:[
    ['What does Revelation 5 actually portray?', 'Heavenly elders hold bowls associated with prayers.', 'A Christian on earth explicitly asks a named saint to pray.', 'The vision concerns prayers in heaven. The act of asking a named saint needs additional support.',1],
    ['What does Westminster 21 reject?', 'Directing religious worship to saints.', 'All intercession by fellow Christians.', 'A restriction on the object of worship does not abolish prayer for one another.',4],
    ['Why do Catholics ask saints to pray?', 'The saints remain united to Christ and intercede through him.', 'The saints supply a second redemption alongside Christ.', 'CCC 956 locates intercession in union with Christ and his mediation.',2],
    ['Explain intercession without jargon.', 'Asking another to pray is different from asking them to redeem you.', 'It is a question of subordinate participation in mediation.', 'Say who prays and who redeems. A technical label alone hides that distinction.',0],
    ['Check your partner’s concern.', 'Is your objection to asking someone in heaven, or to the kind of request?', 'Are you against everyone who prays for anyone else?', 'The stated concern is whom to address. Treating it as a ban on every prayer for others changes the claim.',4]
   ]},
  firstborn:{kind:'historical',lens:'Arianism · A reconstructed argument',basis:3,
   premise:'Suppose the Son came into being before the rest of creation. Would that explain the title firstborn?',
   bridge:'Test the ancient claim against the hymn. Avoid assigning that entire historical position to a modern group.',
   rows:[
    ['What does the hymn say after calling the Son firstborn?', 'It connects all creation with him and describes his priority.', 'It explicitly calls him the first creature made.', 'The next lines supply the context. A chronological reading of one word cannot settle the scope of all creation.',0],
    ['Which historical dispute did Nicaea address?', 'Whether the Son is a creature or fully divine.', 'Whether Christians could ask saints to pray.', 'The Nicene confession answers the dispute over the Son’s relation to the Father.',3],
    ['What does eternal generation mean here?', 'The Son is begotten of the Father and shares his divine nature.', 'The Son is a creature made before time.', 'CCC 242 distinguishes generation from creation. Simply moving creation earlier would miss the distinction.',2],
    ['Explain your objection to adding “other”.', 'That reading assumes the Son belongs to the class of things created.', 'The crucial issue concerns the quantifier’s domain.', 'Name the hidden premise so your partner can defend or challenge it.',0],
    ['What would be a fair next question?', 'What in the passage leads you to include the Son among created things?', 'Why did you deliberately change the meaning of firstborn?', 'Examine the interpretation before speculating about intent.',0]
   ]},
  cross:{kind:'muslim',lens:'Muslim · Reading Qur’an 4',basis:0,
   premise:'I accept the Qur’anic denial that they killed or crucified Jesus. I have not named a substitute.',
   bridge:'Separate what each source says from the further question of how to weigh different accounts.',
   rows:[
    ['What does Paul say he received and passed on?', 'A tradition that includes Christ’s death, burial and rising.', 'A report identifying a substitute at the execution.', 'Paul lists the events as part of the tradition. This identifies what he proclaimed before evaluating its truth.',2],
    ['How far does Tacitus take us?', 'A Roman account connects the execution with Pilate.', 'An eyewitness confirms every detail of the Passion.', 'Annals 15.44 reports an execution. It does not provide eyewitness testimony to the Resurrection.',3],
    ['What does Catholic teaching require about Jesus’ death?', 'Christ truly experienced human death.', 'Only the spectators’ impression of death is required.', 'CCC 624–625 describes a real death and the separation of soul and body.',4],
    ['State the historical question clearly.', 'Paul proclaims a crucifixion. How should we weigh that report against the denial?', 'This is a matter of evaluating competing testimonial traditions.', 'Naming the competing claims lets both sides discuss a standard of evidence.',1],
    ['How do you test the proposed substitute?', 'Do you hold a substitution view? If so, what supports it?', 'Why do all Muslims insist Judas took his place?', 'The passage names no substitute. Ask about this person’s reading before attributing one.',0]
   ]},
  christmas:{kind:'sceptic',lens:'Biblical sceptic · Reading Jeremiah',basis:0,
   premise:'I’m testing your interpretation against the text itself. Why should decoration with metal mean something different today?',
   bridge:'First agree on the object in the passage. Then test whether a modern example has the same function.',
   rows:[
    ['What is distinctive about the object in Jeremiah?', 'It must be carried and cannot speak. Its supposed power is challenged.', 'Its annual use to celebrate Christ’s birth is described.', 'The prophet is challenging trust in a powerless manufactured object. The calendar is not the issue in the passage.',0],
    ['What would demonstrate historical borrowing?', 'Evidence tracing how the practice passed between communities.', 'Finding wood and decoration in both settings.', 'Jeremiah describes the earlier object. Similarity of materials alone cannot supply a chain of transmission.',0],
    ['What do Catholics celebrate at the Nativity?', 'The birth of the incarnate Son in poverty.', 'A universal obligation to decorate a particular tree.', 'The Compendium explains Christ’s birth. A decorative custom is separate from that teaching.',2],
    ['Make the distinction in ordinary language.', 'What the family worships matters. What is the decoration used for?', 'We must distinguish cultic and non-cultic uses of an object.', 'A question about use makes the comparison testable without specialised vocabulary.',0],
    ['Respond to someone who abstains.', 'Which part do you consider worship, and why?', 'Why do you oppose praising Jesus at his birth?', 'Someone may reject a custom while affirming the birth. Ask what specifically troubles them.',1]
   ]},
  nicaea:{kind:'atheist',lens:'Atheist · A historical challenge',basis:1,
   premise:'I don’t accept church authority as proof. Show me evidence that people believed in Christ’s divinity before 325.',
   bridge:'A reader can examine the date and content of a Christian text without accepting it as inspired.',
   rows:[
    ['What claim about belief can John’s account support?', 'The narrative depicts Thomas addressing Jesus in divine terms.', 'The narrative records how every later bishop voted.', 'The passage is evidence of what this text presents. The council belongs to a different historical question.',0],
    ['Why is Ignatius relevant to a claim about 325?', 'His earlier letter uses divine language for Jesus.', 'His letter records the vote at Nicaea.', 'An earlier witness challenges a claim of total absence. He cannot establish every Christian’s view.',1],
    ['What did the Nicene confession affirm about the Son?', 'He shares the Father’s divine nature.', 'He first acquired divinity by a council vote.', 'Catholic doctrine describes the Son as eternally begotten. The date of a definition is a separate question.',3],
    ['Separate the two historical claims.', 'When did people hold the belief? When did a council define it?', 'We must consider doctrinal development and dogmatic formulation.', 'Each question can be tested with different dated evidence.',4],
    ['Invite a shared historical test.', 'Would a pre-325 letter count as evidence of what its author believed?', 'Why do atheists refuse to read ancient sources?', 'Agreement about a document’s content requires no prior religious commitment.',1]
   ]}
 };

 const criteria=['Argument strength','Logical consistency','Biblical accuracy','Historical evidence','Catholic doctrinal accuracy','Clarity','Charity'];
 const labels=['Answer the objection','Choose the closest source','Handle the follow-up',...criteria.slice(2)];
 const domain=[0,0,1,2,3,4,5,6];
 const count=a=>a.filter(v=>v===0).length;
 const inReview=x=>x?.a?.length===3&&Array.isArray(x.more)&&x.more.length<5;
 const pending=x=>[1,2].includes(x?.a?.length)||inReview(x);
 function valid(a,limit){
  return Array.isArray(a)&&a.length<=limit&&Array.from(a).every((v,i)=>Number.isInteger(v)&&v>=0&&v<(i<2?3:2))
 }
 function record(r){
  if(!valid(r?.answers,8)||r.answers.length!==8||!Number.isSafeInteger(r.at)||r.at<1||r.at>8640000000000000)return null;
  return {answers:r.answers.slice(),at:r.at}
 }
 function historyOf(...lists){
  const all=new Map();
  for(const list of lists)if(Array.isArray(list))for(const item of list.slice(-12)){
   const r=record(item);if(r)all.set(r.at+'/'+r.answers.join(''),r)
  }
  const sorted=[...all.values()].sort((a,b)=>a.at-b.at);
  if(sorted.length<=10)return sorted;
  const top=sorted.reduce((a,b)=>count(a.answers)>=count(b.answers)?a:b);
  return sorted.filter((x,i)=>!i||x===top||i>=sorted.length-8)
 }
 function clean(raw){
  const out={};
  for(const {id} of cases){
   const x=raw?.[id];
   if(!valid(x?.a,3))continue;
   const best=Math.max(x.a.length===3?count(x.a):0,[0,1,2,3].includes(x.best)?x.best:0);
   const entry=out[id]={a:x.a.slice(),best,seed:Number.isInteger(x.seed)&&x.seed>=0&&x.seed<6?x.seed:0};
   if(x.a.length===3&&valid(x.more,5)&&x.more.every(v=>v<=1))entry.more=x.more.slice();
   if(x.records)entry.records=historyOf(x.records);
   if(entry.records?.length&&[0,1].includes(x.recall))entry.recall=x.recall;
  }
  return out
 }
 function merge(old,incoming){
  const mine=clean(old),out=clean(incoming);
  for(const id of Object.keys(mine)){
   const here=mine[id],there=out[id];
   const useHere=!there||pending(here)||(!pending(there)&&(here.more?.length===5||there.more?.length!==5));
   out[id]={...(useHere?here:there),best:Math.max(here.best,there?.best||0),records:historyOf(here.records,there?.records),recall:here.recall??there?.recall}
  }
  return out
 }
 const get=c=>state.debates?.[c.id]||{a:[],best:0,seed:cases.indexOf(c)%6};
 function extended(c,a){
  const refs=sources(c);
  return turns(c,a).concat(studies[c.id].rows.map(([q,right,wrong,why,r],i)=>({
   q,options:[right,wrong],why,ref:typeof r==='number'?refs[r]:r,also:i===4?courtesy:null
  })))
 }
 function assess(answers){
  const rows=criteria.map(title=>({title,points:0,total:0}));
  answers.forEach((v,i)=>{const row=rows[domain[i]];row.total++;if(v===0)row.points++});
  return rows
 }
 function link(c){
  const x=get(c),{a,best,more}=x;
  const due=x.records?.length&&x.recall===undefined&&Date.now()>=x.records[0].at+86400000;
  const info=due?'Recall ready':inReview(x)?'Check '+(more.length+1)+' of 5':more?.length===5?count([...a,...more])+'/8 · Review':a.length===3?'Best '+best+'/3 · Assess':('Round '+(a.length+1)+' of 3');
  return `<a class="debateLink" href="#debate/${c.id}">${icon('reply',20)}<span>${esc(c.tag)}<small>${pending(x)?'Resume debate · ':a.length?'':'Debate simulator · '}${info}</small></span>${icon('next',17)}</a>`
 }
 function hub(){
  const filter=Object.hasOwn(positions,route()[2])?route()[2]:'',list=cases.filter(c=>!filter||studies[c.id].kind===filter);
  return `<section class="reader debates"><div class="line"><a class="link" href="#quiz">${icon('back',17)} Quiz</a><span class="meta">Offline practice</span></div>
   <h1>Debate simulator</h1><p class="small">Choose a position to practise against. Each partner presents one specific argument. Your replies, evidence and follow-up shape the exchange.</p>
   <div class="positions">${Object.entries(positions).map(([id,title])=>`<a href="#debate/position/${id}" ${id===filter?'aria-current="true"':''}>${icon(studiesIcon(id),19)}<span>${title}</span></a>`).join('')}</div>
   <div class="line"><h2>${Object.hasOwn(positions,filter)?positions[filter]:'All cases'}</h2>${filter?'<a class="link" href="#debate">Show all</a>':''}</div>
   ${list.map(c=>`<div class="debateCase">${link(c)}<p class="small">${esc(studies[c.id].premise)}</p></div>`).join('')}
   <p class="small">Three exchange decisions and five checks. Debate scores are independent of lesson and room unlocks.</p></section>`
 }
 function studiesIcon(id){return {reformed:'book',muslim:'reply',atheist:'search',witness:'notes',historical:'columns',sceptic:'map'}[id]}
 function transcript(steps,a){
  return a.map((v,i)=>{
   const step=steps[i];
   return `<section class="block"><span class="meta">${i+1} · ${criteria[domain[i]]} · ${v?'0/1':'1/1'}</span>
    <h3>${esc(step.q)}</h3><p>You chose “${esc(step.options[v])}”</p>
    ${v?`<p><b>Stronger choice</b> · ${esc(step.options[0])}</p>`:''}
    ${v&&step.cards?`<p>${esc(step.cards[v].note)}</p>`:''}
    <p>${esc(step.why)}</p>${evidenceNote(step)}</section>`
  }).join('')
 }
 function evidenceNote(step){
  const sources=[step.ref,step.also].filter(Boolean);
  return sources.map(r=>`<details class="reason"><summary>${esc(r.title)}</summary><p>${esc(r.note)}</p>${shortRefs([r])}</details>`).join('')
 }
 function scorecard(c,answers){
  const steps=extended(c,answers);
  const weak=answers.findIndex(v=>v!==0);
  return `<div class="report">${assess(answers).map((r,k)=>`<details><summary>${esc(r.title)} <b>${r.points} / ${r.total}</b></summary>${steps.map((s,i)=>domain[i]===k?`<p>${answers[i]?'Revisit':'Supported'} · ${esc(s.why)}</p>${evidenceNote(s)}`:'').join('')}</details>`).join('')}</div>
   <p class="small">${weak<0?'All eight decisions supported. Try explaining the limit in your own words.':'Practise '+criteria[domain[weak]].toLowerCase()+' next. '+esc(steps[weak].why)}</p>
   <details><summary>Review replies and missed evidence</summary>${transcript(steps,answers)}</details>`
 }
 // One transfer question per case, held apart from the immediate score.
 const prompts={
  peter:['A friend says a fallen leader can never be entrusted with Christ’s flock. Which later scene tests that claim?',1,0,'Read the commission after Easter alongside the earlier failure.'],
  john:['Someone agrees Jesus existed before creation but thinks he was made. Which prologue discusses everything that came into being?',1,0,'The question concerns creation, beyond what shared glory by itself establishes.'],
  grace:['A neighbour is hungry. Which text uses a concrete need to test a profession of faith?',1,0,'James tests what a merely verbal profession does for a person in need.'],
  saints:['A study group wants to locate the image of heavenly figures holding the prayers of the saints. Which passage should they read?',1,0,'The vision supplies the heavenly image. The instruction to pray for others serves a different purpose.'],
  firstborn:['Someone insists on an exception to “all things”. Which passage in a different book offers a comparison with the hymn in Colossians?',1,0,'The prologue of John provides the independent comparison.'],
  cross:['A historian asks for a non-Christian account of the execution under Pilate. Which source would you open?',3,2,'Tacitus is a Roman witness to the report of execution, without claiming to have been present.'],
  christmas:['A parent asks if anyone in the Bible praised God at Jesus’ birth. Which passage addresses that specific question?',1,0,'The shepherds are evidence of praise. That still leaves later customs open for discussion.'],
  nicaea:['A reader asks for a pre-council witness outside the New Testament. Which source directly meets both conditions?',1,0,'Ignatius is an early witness outside the New Testament. One letter does not measure consensus.']
 };
 function recall(c,x){
  if(!x.records?.length)return '';
  const due=x.records[0].at+86400000,[q,right,other,why]=prompts[c.id],answered=x.recall!==undefined;
  if(!answered&&Date.now()<due)return `<p class="small">Recall opens ${esc(new Date(due).toLocaleString())} · Separate from your debate score.</p>`;
  const cards=[c.refs[right],c.refs[other]];
  return `<section class="block"><div class="meta">Delayed recall · Separate check</div><h3>${esc(q)}</h3>${answered?`<p>${x.recall?'Review':'Correct'} · ${esc(cards[x.recall].title)}</p><p>${esc(why)}</p>${evidenceNote({ref:cards[0]})}`:
   (cases.indexOf(c)%2?[0,1]:[1,0]).map(i=>`<button class="replyChoice" data-action="debate" data-op="recall" data-choice="${i}">${esc(cards[i].title)}</button>`).join('')}</section>`
 }

 function attempts(x){
  if(!x.records?.length)return '';
  const best=Math.max(...x.records.map(r=>count(r.answers)));
  return `<details class="past"><summary>Saved attempts · Best ${best}/8</summary><p class="small">First, best and eight most recent completed assessments on this device.</p>
   ${x.records.map((r,i)=>`<button class="link" data-action="debate" data-op="past" data-index="${i}">${i?'Retry':'First'} · ${esc(new Date(r.at).toLocaleString())} · ${count(r.answers)}/8 ${icon('next',16)}</button>`).join('')}</details>`
 }
 function page(c){
  if(!c)return hub();
  const x=get(c),{a,best,seed,more}=x,s=studies[c.id],answers=a.concat(more||[]),n=answers.length;
  const steps=extended(c,a),step=n<3||inReview(x)?steps[n]:null,score=count(a),complete=n===8;
  const meter=more?steps:steps.slice(0,3);
  let html=`<div class="line"><a class="link" href="#debate">${icon('back',17)} All debates</a>${saveButton(c)}</div>
   <div class="debateMeter" aria-hidden="true">${meter.map((_,i)=>`<i class="${i<n?'filled':i===n?'now':''}"></i>`).join('')}</div>
   <div class="meta">${esc(c.tag)} · ${step?n<3?'Round '+(n+1)+' of 3':'Check '+(n-2)+' of 5':'Review'}</div>`;
  if(step){
   // Rotate the answer order on retry, keeping it stable across process restarts.
   const offset=n<3?seed+n+1:seed+([0,1,1,0,1][(n-3+cases.indexOf(c))%5]);
   const order=step.options.map((_,i)=>(i+offset)%step.options.length);
   html+=`<h1>${labels[n]}</h1>
    <div class="challenger"><b>${icon(studiesIcon(s.kind),17)} ${esc(s.lens)}</b>${!n?`<p class="voice">${esc(s.premise)}</p>`:''}<p>${esc(step.q)}</p></div>
    ${order.map((v,i)=>`<button class="replyChoice" data-action="debate" data-round="${n}" data-choice="${v}"><b>${'ABC'[i]}</b><span>${esc(step.options[v])}</span></button>`).join('')}
    ${n?`<details><summary>Review earlier replies · ${count(answers)}/${n}</summary>${transcript(steps,answers)}</details>`:''}`
  }else{
   html+=`<h1>${complete?'Your scorecard':score===3?'All three defended':'Review your argument'}</h1>
   <div class="challenger"><b>${icon('practice',18)} ${complete?count(answers)+'/8 · '+esc(positions[s.kind]):score+'/3 this round · Best '+best+'/3'}</b><p>${esc(c.limit)}</p></div>
   ${complete?scorecard(c,answers):`<button class="btn wide" data-action="debate" data-op="assess">Complete assessment ${icon('arrow',17)}</button><p class="small">Five more choices test Scripture, history, Catholic doctrine, clarity and charity. Your exchange score stays saved.</p>`}
   <div class="buttons"><button class="btn" data-action="debate" data-op="retry">Try again</button><a class="btn faint" href="#drill/${c.id}">Write a reply</a></div>${complete?'':transcript(steps,a)}`
  }
  return `<article class="reader debates">${html}
   <button class="link" data-action="debate" data-op="sources">${icon('book',18)} Compare sources</button>
   ${attempts(x)}${recall(c,x)}
   <details><summary>Where traditions differ</summary><p>${esc(c.views)}</p><p>${esc(s.bridge)}</p></details>
   <details><summary>How scoring works</summary><p>One point per supported choice. Argument strength covers the opening and the evidence selected for the branch. Logical consistency covers the follow-up. Five separate checks assess the remaining skills. Clarity and charity assess the wording you choose in those checks. Written rehearsal is self-assessed. Scores leave lesson progress unchanged.</p></details>
   <a class="link" href="#case/${c.id}/quiz">Read full case ${icon('arrow',16)}</a></article>`
 }
 function act(d){
  const [page,id]=route(),c=byId(id);
  if(page!=='debate'||!c)return;
  const x=get(c),n=x.a.length+(x.more?.length||0);
  if(d.op==='sources'){
   const s=studies[id],list=[...new Set([sources(c)[s.basis],...sources(c),...extended(c,x.a).map(t=>t.ref),courtesy])];
   modal('Compare sources',`<p class="small">${esc(s.premise)}</p><p>${esc(s.bridge)}</p><p>${esc(c.views)}</p>${refs({refs:list})}`);return
  }
  if(d.op==='past'){
   const r=x.records?.[Number(d.index)];
   if(r){modal('Saved assessment',`<p>${esc(c.tag)} · ${count(r.answers)}/8</p>${scorecard(c,r.answers)}`);sheet.scrollTop=0}
   return
  }
  let next;
  if(d.op==='recall'){
   if(x.recall!==undefined||!x.records?.length||Date.now()<x.records[0].at+86400000||!['0','1'].includes(d.choice))return;
   next={...x,recall:Number(d.choice)}
  }else if(d.op==='retry'&&x.a.length===3&&!inReview(x))next={a:[],best:x.best,seed:(x.seed+1)%6,records:x.records,recall:x.recall};
  else if(d.op==='assess'&&n===3&&!x.more)next={...x,more:[]};
  else{
   const v=Number(d.choice);
   if(n>=8||n>=3&&!inReview(x)||Number(d.round)!==n||!Number.isInteger(v)||v<0||v>=(n===2||n>=3?2:3))return;
   if(n<3){
    const a=[...x.a,v];next={...x,a,best:Math.max(x.best,a.length===3?count(a):0)};
   }else{
    next={...x,more:[...x.more,v]};
    if(n===7)next.records=historyOf(x.records,[{answers:next.a.concat(next.more),at:Date.now()}])
   }
  }
  state.debates={...state.debates,[id]:next};
  if(!persist())toast('Temporary progress only. Export a backup.');
  render(true)
 }
 return {page,link,act,clean,merge,turns,extended,assess,pending}
})();
