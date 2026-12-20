'use strict';
// The existing case bank owns the original wording. A locator can serve several arguments.
const graphData=(()=>{
 const nodes=new Map(),edges=[],paths={},timeline=[],sources=new Map();
 const registry={
  peter:'mt16 jn21 c880 c891 wc25',john:'jn17 jn1 jn20 c253 wc2 wt17',
  grace:'eph2 jas2 c1996 c2006 wc11',saints:'tim2 rev5 c956 c2683 wc21',
  firstborn:'col1 jn1short c241 itc jw1',cross:'q4157 cor1 cor15 tac c624',
  christmas:'jer10 lk2 comp103 jwfest',nicaea:'jn20 ign18 ignDate c241 itc wc2'
 };
 const corrected={jn20:'https://www.drbo.org/chapter/50020.htm',eph2:bible+'readings/030727-YearB.cfm',col1:bible+'readings/090415.cfm',c880:'https://www.vatican.va/archive/ENG0015/__P2A.HTM',tac:'https://classics.mit.edu/Tacitus/annals.11.xv.html'};
 const editions={jn20:'Scripture · Douay-Rheims',
  wc:'Westminster Confession · Reformed',wt:'Watchtower · Jehovah’s Witnesses',jw:'Jehovah’s Witnesses',
  q4157:'Qur’an · Islamic scripture',tac:'Tacitus · Roman historian',itc:'International Theological Commission · Catholic study',
  ign18:'Ignatius of Antioch · Church Father',ignDate:'Benedict XVI · Historical commentary',comp103:'Compendium · Catholic teaching'
 };
 const shortNames={
  wc2:'WCF 2.3',wc11:'WCF 11',wc21:'WCF 21',wc25:'WCF 25.6',wt17:'Watchtower',jw1:'JW on John 1',
  jwfest:'JW on Christmas',comp103:'Compendium 103',itc:'ITC on Nicaea',ign18:'Ignatius §18',ignDate:'Ignatius · Date',
  ir3:'Irenaeus III.3',irDate:'Irenaeus · Date',nic325:'Nicene Creed',trent6:'Trent VI',trent25:'Trent XXV',
  jerome:'Jerome §6',tree:'Angelus 2004',tac:'Annals 15.44',paulDate:'Paul · Date',q4157:'Qur’an 4:157–158',
  jn1:'John 1 · Word',jn1short:'John 1:1–3',cor1:'1 Cor 1:22–24',cor15:'1 Cor 15:3–8',tim2:'1 Tim 2:1–6'
 };
 const notes={
  mt16:'The keys are promised to Peter. The rebuke follows his protest against Jesus’ coming suffering. The passage does not describe how later bishops are chosen.',
  jn20:'Thomas addresses the risen Jesus as his Lord and God. Jesus replies to Thomas about believing. Read that exchange alongside John 17.',
  wt17:'The Witness publication uses Jesus’ address to the Father to argue that the Father alone is Almighty God. This is a reading of the passage.',
  eph2:'Paul excludes boasting about salvation, then describes the good works prepared for believers. The passage distinguishes gift and purpose.',
  col1:'Paul calls Christ firstborn, describes creation through him and for him, and emphasises his pre-eminence. The scope of creation is the interpretive question.',
  tac:'In Book XV, section 44, Tacitus reports that Christus was put to death under Pilate. He does not establish the Christian doctrine of redemption.',
  q4157:'The text denies that they killed or crucified Jesus and says God raised him. A particular account of substitution would need further interpretation.',
  rev5:'John’s heavenly scene identifies the bowls of incense with prayers. It does not give a direct command to invoke saints.',
  ign18:'Ignatius refers to Jesus as God while describing his conception. This witnesses to a belief before the council without implying that everyone held it.',
  jwfest:'The Witness explanation gives several reasons for declining Christmas. The specific argument from Jeremiah is a separate practice prompt.'
 };
 const resource=(id,kind,r)=>{
  if(sources.has(id))return;
  const src={id,kind,title:r.title,body:notes[id]||r.note,short:shortNames[id]||r.title,href:corrected[id]||r.href,voice:kind,refs:[id],topics:[]};
  sources.set(id,src);nodes.set(id,src)
 };
 for(const c of cases)registry[c.id].split(' ').forEach((id,i)=>{
  const kind=editions[id]||editions[id.slice(0,2)]||(/^c\d/.test(id)?'Catechism · Catholic teaching':'Scripture · USCCB');
  resource(id,kind,c.refs[i])
 });
 const extra=(id,kind,title,href,note)=>resource(id,kind,{title,href,note});
 extra('ir3','Irenaeus · Church Father','Against Heresies III.3','https://www.newadvent.org/fathers/0103303.htm','Irenaeus appeals to the succession at Rome as a public witness to apostolic teaching.');
 extra('irDate','Benedict XVI · Historical commentary','Irenaeus of Lyons · 28 March 2007','https://www.vatican.va/content/benedict-xvi/en/audiences/2007/documents/hf_ben-xvi_aud_20070328.html','The audience situates Irenaeus in second-century Lyons and explains his use of succession.');
 extra('nic325','Council · Catholic teaching','Nicaea I · Creed of 325','https://www.papalencyclicals.net/councils/ecum01.htm','The council distinguishes the Son’s generation from creation and affirms one substance with the Father.');
 extra('trent6','Council · Catholic teaching','Trent VI · Chapters 5 and 8','https://www.papalencyclicals.net/councils/trent/sixth-session.htm','The decree relates preparation for justification to grace and denies that prior faith or works merit that grace.');
 extra('jerome','Jerome · Church Father','Against Vigilantius §6','https://www.newadvent.org/fathers/3010.htm','Jerome argues that martyrs can pray after death. His polemical account reports his opponent’s position indirectly.');
 extra('trent25','Council · Catholic teaching','Trent XXV · Invocation of saints','https://www.papalencyclicals.net/councils/trent/twenty-fifth-session.htm','The session teaches that saints pray for us and that asking for their help is beneficial through Christ.');
 extra('tree','John Paul II · Pastoral interpretation','Angelus · 19 December 2004','https://www.vatican.va/content/john-paul-ii/en/angelus/2004/documents/hf_jp-ii_ang_20041219.html','John Paul II offers the evergreen as a sign of life. This is a pastoral reading of a custom.');
 extra('paulDate','USCCB · Historical introduction','Introduction to 1 Corinthians',bible+'1corinthians/0','The introduction dates Paul’s letter from Ephesus to about AD 56.');
 // The anchor is a documented witness or dispute, never an unsupported claim of first use.
 const studies={
  peter:{
   claim:'Peter’s rebuke can coexist with a continuing pastoral commission.',basis:'mt16 jn21 c880',challenge:'mt16 wc25',
   follow:'A commission to Peter does not prove that later bishops of Rome inherit it.',
   limit:'Agreed. John 21 addresses Peter. For succession, consider Irenaeus and the Catholic reading of the apostolic college. Those are further premises.',
   caution:'Non sequitur',test:'Does correction of a personal judgement entail revocation of an office? Look for a withdrawal of the commission.',
   history:['2nd century','Irenaeus on Rome','Irenaeus lists Roman successors in an argument about the public transmission of teaching. He does not recount the present practice objection.','ir3 irDate'],
   compare:'wc25 c880 c891'
  },
  john:{
   claim:'The Son is personally distinct from the Father and shares the one divine nature.',basis:'jn17 jn20 c253 jn1',challenge:'jn17 wt17',
   follow:'Could Thomas simply be expressing amazement rather than identifying Jesus?',
   limit:'John describes Thomas addressing Jesus and records Jesus responding about belief. The Catholic reading takes that address seriously alongside Jesus’ prayer to his Father.',
   caution:'Equivocation',test:'Does “different” mean different persons or different natures? Moving between those senses requires an argument.',
   history:['AD 325','The Nicene definition','The bishops at Nicaea confess the Son as of one substance with the Father. That formulation answers a fourth-century dispute. John’s Gospel uses different vocabulary.','nic325 c241 itc'],
   compare:'c253 wc2 wt17'
  },
  grace:{
   claim:'Initial justification is a gift. Grace also enables a real human response.',basis:'eph2 jas2 c1996 c2006',challenge:'eph2 wc11',
   follow:'If obedience matters, is faith still the sole instrument of justification?',
   limit:'Westminster says yes and requires a living faith. Trent denies that prior works earn justification while affirming cooperation enabled by grace. Distinguish the traditions’ accounts of how faith and works relate.',
   caution:'False dilemma',test:'Are earning a gift and doing nothing the only possibilities? Test a third possibility, acting because grace has been given.',
   history:['AD 1547','Trent on justification','Session VI distinguishes grace that prepares a response from the idea that previous acts earn justification. This documents the Catholic side of the dispute.','trent6 c2006'],
   compare:'trent6 wc11 c1996'
  },
  saints:{
   claim:'Intercession depends on the unique mediation of Christ. Catholics ask saints in heaven to pray.',basis:'tim2 rev5 c956 c2683',challenge:'tim2 wc21',
   follow:'Heavenly prayer does not show that a Christian may address a departed saint.',
   limit:'Revelation depicts prayer in heaven. The further warrant for invocation in Catholic teaching comes from the communion of saints and the Church’s tradition. Westminster rejects that step.',
   caution:'Missing premise',test:'What connects praying for another person on earth with asking a saint in heaven? Name that premise before drawing a conclusion.',
   history:['AD 406','Jerome answers Vigilantius','Jerome reports an objection to intercession after death and replies that the martyrs can pray. Only his side of that exchange is cited here. Trent later discusses invocation explicitly.','jerome trent25'],
   compare:'c2683 wc21 trent25'
  },
  firstborn:{
   claim:'Catholics read “firstborn” in light of Christ’s priority over creation and his agency in it.',basis:'col1 jn1short c241 nic325',challenge:'col1 jw1',
   follow:'Could God have made the Son first and then made everything else through him?',
   limit:'That reading must explain which created things “all” covers. Read John 1:3 alongside Colossians. The Nicene confession makes explicit where it places the Son in relation to creation.',
   caution:'Assumed conclusion',test:'Has a restriction to all other things been argued from the passage, or assumed because the Son is already counted as created?',
   history:['AD 325','The Arian controversy','The Nicene creed rejects the claim that the Son came into being as a creature. A modern Witness interpretation can be compared on that point without identifying the movements.','nic325 itc c241'],
   compare:'c241 jw1 itc'
  },
  cross:{
   claim:'The Catholic confession of Christ’s real death draws on early Christian testimony to crucifixion.',basis:'cor1 cor15 tac c624',challenge:'q4157',
   follow:'Does a Roman report establish that Christ’s death redeems sinners?',
   limit:'Tacitus reports an execution under Pilate. Paul gives the death a saving meaning. Distinguish evidence for the event from the Christian interpretation of its purpose.',
   caution:'Overreach',test:'Which question can this witness answer — execution, resurrection or atonement? Evidence for one does not settle the other two.',
   history:['c. AD 56','Paul writes to Corinth','Paul passes on a tradition about Christ’s death and burial. This dates a written witness to the Christian claim. It does not date the origin of the later objection.','paulDate cor15 cor1'],
   compare:'q4157 c624 tac'
  },
  christmas:{
   claim:'Jeremiah’s critique of manufactured idols requires a distinction between decoration and worship.',basis:'jer10 lk2 comp103',challenge:'jer10 jwfest',
   follow:'Even if a tree is not worshipped, does Luke command an annual celebration?',
   limit:'Luke records praise at the birth of Christ. It does not prescribe a date or an evergreen. The Catholic celebration and the optional custom are separate questions.',
   caution:'False analogy',test:'Does the similarity involve only wood and decoration, or also the religious function of the object?',
   history:['AD 2004','An evergreen as a sign','In a dated Angelus, John Paul II interprets the evergreen as a sign of life. This documents one Christian use, without claiming to establish the custom’s origin.','tree comp103'],
   compare:'comp103 tree jwfest'
  },
  nicaea:{
   claim:'Explicit Christian language about Jesus as God predates the council of AD 325.',basis:'ign18 ignDate jn20 nic325',challenge:'nic325 itc',
   follow:'Does one early witness show that every Christian accepted later Nicene terminology?',
   limit:'One earlier witness challenges a claim of universal absence. It cannot establish universal agreement. Compare Ignatius’ language with the later conciliar definition.',
   caution:'Argument from silence',test:'Does the absence of an earlier council using the same formula establish the absence of the belief? Check earlier witnesses directly.',
   history:['Early 2nd century','Ignatius before Nicaea','In chapter 18 of his letter to Ephesus, Ignatius calls Jesus God. Read the letter alongside the date of its author and the later creed.','ign18 ignDate nic325'],
   compare:'c241 wc2 itc'
  }
 };
 const related=[
  ['peter','saints','Both disputes ask what authority can establish a practice beyond a single passage.','c880 c2683'],
  ['peter','nicaea','Compare a continuing pastoral office with a council’s doctrinal judgement.','c880 nic325'],
  ['john','nicaea','Compare Thomas’s address to Jesus with the later language of the creed.','jn20 nic325'],
  ['john','firstborn','John’s account of the Word bears on the scope of creation in Colossians.','jn1 col1'],
  ['grace','cross','Paul connects a saving gift with Christ’s death for sins.','eph2 cor15'],
  ['grace','saints','Both discussions distinguish divine initiative from human participation.','c1996 tim2'],
  ['firstborn','nicaea','The creed answers the claim that the Son was made.','nic325 c241'],
  ['cross','john','Compare the person addressed by Thomas with the crucified Christ proclaimed by Paul.','jn20 cor1'],
  ['christmas','saints','Compare the meaning of a religious act with the object of worship.','jer10 wc21'],
  ['christmas','cross','The birth and death of Christ are distinct claims about his real human life.','lk2 c624']
 ];
 const split=v=>v.split(' ');
 const edge=(from,type,to,why,refs,voice='Editorial reading')=>{
  edges.push({from,type,to,why,refs,voice,status:'Study draft'})
 };
 for(const c of cases){
  const t=c.id,s=studies[t],basis=split(s.basis),challenge=split(s.challenge),[date,event,context,documents]=s.history,hist=split(documents);
  const make=(key,kind,title,body,refs,voice)=>{
   const id=key?t+'-'+key:t;
   nodes.set(id,{id,kind,title,body,refs,voice,topics:[t]});return id
  };
  make('','Topic',t==='nicaea'?'Nicaea':c.tag,c.title,split(registry[t]),'Study guide');
  const claim=make('claim','Claim','Claim',s.claim,basis,t==='nicaea'?'Historical argument':'Catholic reading');
  const objection=make('objection','Objection','Objection',c.objection,challenge,'Practice objection');
  const reply=make('reply','Response','Catholic reply',c.brief,basis,'Catholic reading');
  const counter=make('counter','Counterargument','Follow-up',s.follow,[...new Set([...challenge,...hist])],'Practice objection');
  const scope=make('limit','Qualification','What follows?',s.limit,[...new Set([...basis,...hist,...split(s.compare)])],'Editorial analysis');
  const logic=make('logic','Reasoning check',s.caution,s.test,[...new Set([...basis,...challenge])],'Possible inference to test');
  const origin=make('origin','Historical context',event,context,hist,'Documented witness');
  nodes.get(origin).date=date;timeline.push(origin);
  const compare=make('compare','Perspectives','Compare views',c.views,split(s.compare),'Attributed interpretations');
  paths[t]=[t,claim,objection,reply,counter,scope,logic,origin,compare];
  edge(t,'examines',claim,s.claim,basis);
  edge(objection,'questions',t,c.hinge,challenge);
  edge(origin,'contextualises',t,context,hist);
  edge(t,'compares',compare,c.views,split(s.compare));
  edge(objection,'challenges',claim,c.hinge,challenge);
  edge(reply,'answers',objection,c.brief,basis,'Catholic reading');
  edge(reply,'supports',claim,s.claim,basis,'Catholic reading');
  edge(counter,'tests',reply,s.follow,nodes.get(counter).refs,'Practice objection');
  edge(scope,'qualifies',counter,s.limit,nodes.get(scope).refs);
  edge(logic,'tests inference in',objection,s.test,nodes.get(logic).refs);
  edge(origin,'informs',claim,context,hist);
  edge(compare,'distinguishes readings of',claim,c.views,split(s.compare));
  for(const key of paths[t])for(const ref of nodes.get(key).refs){
   const src=sources.get(ref);
   if(!src.topics.includes(t))src.topics.push(t);
   const kind=key===origin?'documents':key===compare?'informs':key===claim?'supports':key===reply?'informs':'is cited in';
   edge(ref,kind,key,src.body,[ref],src.voice);
  }
 }
 for(const [a,b,why,refs] of related)edge(a,'relates to',b,why,split(refs));
 const adjacent=id=>edges.filter(e=>e.from===id||e.to===id).map(e=>({edge:e,node:nodes.get(e.from===id?e.to:e.from)}));
 const order=['cross','nicaea','peter','john','firstborn','saints','grace','christmas'];
 timeline.sort((a,b)=>order.indexOf(nodes.get(a).topics[0])-order.indexOf(nodes.get(b).topics[0]));
 return {nodes,edges,paths,sources,timeline,adjacent}
})();

// Only validated identifiers and user-chosen collection names enter study backups.
const graphLibrary=(()=>{
 const valid=x=>typeof x?.id==='string'&&graphData.nodes.get(x.id)?.topics.includes(x.topic)===true;
 const pick=x=>({id:x.id,topic:x.topic});
 const same=(a,b)=>a.id===b.id&&a.topic===b.topic;
 function clean(...inputs){
  const collections=[],last=inputs.find(x=>valid(x?.last));
  for(const x of inputs){
   if(!Array.isArray(x?.collections))continue;
   for(const c of x.collections){
    if(typeof c?.name!=='string'||!Array.isArray(c.items))continue;
    const name=c.name.trim().slice(0,48);if(!name)continue;
    let saved=collections.find(v=>v.name.toLowerCase()===name.toLowerCase());
    for(const item of c.items){
     if(!valid(item))continue;
     if(!saved){
      if(collections.length>=24){if(inputs.length>1)throw new RangeError('Collection limit');break}
      saved={name,items:[]};collections.push(saved)
     }
     if(!saved.items.some(v=>same(v,item)))saved.items.push(pick(item))
    }
   }
  }
  return {collections,...(last?{last:pick(last.last),mode:['list','2','3'].includes(last.mode)?last.mode:'3'}:{})}
 }
 const library=()=>state.graph?.collections||[];
 function shelf(){
  const all=library();
  return all.length?`<div class="gShelf"><div class="line"><h2>Research collections</h2><a class="link" href="#research">Graph ${icon('arrow',16)}</a></div>
   ${all.map((c,i)=>`<details class="rules"><summary>${esc(c.name)} · ${c.items.length}</summary>
   ${c.items.map(({topic,id},j)=>`<div class="line gSaved"><a href="#research/${topic}/${id}"><small>${esc(byId(topic).tag)}</small><br>${esc(graphData.nodes.get(id).title)}</a>
   <button class="icon" aria-label="Remove ${esc(graphData.nodes.get(id).title)} from ${esc(c.name)}" data-action="removeGraph" data-list="${i}" data-index="${j}">${icon('close',18)}</button></div>`).join('')}</details>`).join('')}</div>`:''
 }
 function open(){
  const item=state.graph.last,all=library();
  modal('Save to collection',`<p>${esc(byId(item.topic).tag)} · ${esc(graphData.nodes.get(item.id).title)}</p>
  ${all.map((c,i)=>`<button class="gRow" data-action="addGraph" data-list="${i}" ${c.items.some(v=>same(item,v))?'disabled':''}><span>${esc(c.name)}</span>${c.items.some(v=>same(item,v))?'Saved':icon('plus',18)}</button>`).join('')}
  ${all.length<24?`<form class="qform" id="makeList"><label>New collection<input id="gName" maxlength="48" required placeholder="e.g. Early Church"></label><button class="btn wide">Create and save</button></form>`:'<p>Up to 24 collections. Select an existing one.</p>'}
  <a class="link" href="#saved">View saved research</a>`);
  const form=$('#makeList');
  if(form)form.onsubmit=e=>{e.preventDefault();add(null,$('#gName').value)}
 }
 function add(i,name){
  const prev=state.graph,label=name??library()[Number(i)]?.name;
  if(!label?.trim()){toast('Enter a collection name.');return}
  state.graph=clean(prev,{collections:[{name:label,items:[prev.last]}]});
  sheet.close();toast(persist()?'Saved to '+label.trim():'Saved for this session only')
 }
 function remove(i,j){
  const c=library()[Number(i)],item=c?.items[Number(j)];
  if(!item)return;
  modal('Remove this entry?',`<p>${esc(graphData.nodes.get(item.id).title)} · ${esc(c.name)}</p>
   <div class="buttons"><button class="btn faint" data-action="close">Cancel</button><button class="btn" id="gRemove">Remove</button></div>`);
  $('#gRemove').onclick=()=>{
   c.items.splice(c.items.indexOf(item),1);state.graph=clean(state.graph);
   sheet.close();toast(persist()?'Entry removed':'Removed for this session only');if(location.hash==='#saved')render()
  }
 }
 return {valid,clean,open,add,remove,shelf}
})();
