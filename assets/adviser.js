'use strict';
// Only the public, packaged graph crosses this boundary. No tools or user profile.
async function createLocalResearch(corpus){
 const version='758760efffee974772ddc7a85e0fc0fa09ca3113dc07ef8963375e2b8a17f899';
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(corpus));
 const hash=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==version)throw Error('The graph differs from the checked source edition.');
 const [entries,edges,paths]=JSON.parse(corpus);
 const nodes=new Map(entries),topics=Object.keys(paths);
 const sources=entries.map(([,n])=>n).filter(n=>n.href);
 const refs=new Map(sources.map(r=>[r.id,r]));
 const unique=a=>Array.from(new Set(a));
 for(const [,n] of entries){
  if(!n.body||!n.refs.length||n.refs.some(id=>!refs.has(id)||(!n.href&&!edges.some(e=>e.from===id&&e.to===n.id&&e.refs.includes(id)))))
   throw Error('Unlinked evidence')
 }
 const descriptions={
  peter:'papacy papal keys infallibility pope infallible petros rock satan peter rebuke succession',
  john:'trinity trinitarian only true god divinity thomas father son sent divine identity',
  grace:'grace merit faith works alone salvation saved earn justification justified sola fide',
  saints:'intercession mediator saint saints prayers asking pray invocation dead',
  firstborn:'arian arianism arius firstborn first creation creature created son',
  cross:'crucifixion crucified died die cross jesus death pilate tacitus quran islam muslims muslim',
  christmas:'christmas tree trees jeremiah pagan decoration idols nativity',
  nicaea:'nicaea nicea nicene divinity 325 deity invented vote constantine early ignatius'
 };
 const doctrine={peter:'c880',john:'c253',grace:'c2006',saints:'c2683',firstborn:'c241',cross:'c624',christmas:'comp103',nicaea:'c241'};
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/['’]/g,'').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
 const stop=new Set(('a an and as be by can could do does did for from has have he how i if in is it me of on or that the their them they this to us was we what when where who why should teach teaches teaching will with would you your about are were prove show give explain please research answer objection say says believe bible catholic catholics christian christians').split(' '));
 const terms=s=>(clean(s).match(/[a-z0-9]+/g)||[]).filter(w=>w.length>1&&!stop.has(w));
 // BM25 document frequencies are fitted to the eight local study paths.
 const index=topics.map(id=>{
  const path=paths[id].map(k=>nodes.get(k)),tf=new Map();
  const words=terms([descriptions[id],descriptions[id],...path.map(n=>n.body),...unique(path.flatMap(n=>n.refs)).map(k=>refs.get(k).title)].join(' '));
  for(const w of words)tf.set(w,(tf.get(w)||0)+1);
  return {id,tf,n:words.length}
 });
 const avg=index.reduce((s,d)=>s+d.n,0)/index.length;
 function rank(words){
  const scores=index.map(d=>({id:d.id,score:0,hits:0}));
  for(const w of unique(words)){
   const count=index.filter(d=>d.tf.has(w)).length;
   const weight=Math.log(1+(index.length-count+.5)/(count+.5));
   index.forEach(({tf,n},i)=>{
    const f=tf.get(w)||0;
    if(!f)return;
    scores[i].hits++;
    scores[i].score+=weight*f*2.3/(f+1.3*(.25+.75*n/avg))
   })
  }
  return scores.sort((a,b)=>b.score-a.score)
 }
 const ranges=new Map();
 for(const r of sources){
  const m=/^(.*?)(?:\s+(\d+):|\s+)([\d, -]+)$/.exec(clean(r.title));
  if(!m)continue;
  if(m[1]==='compendium 103 · ccc')m[1]='ccc';
  if(!m[2]&&m[1]!=='ccc')continue;
  const key=m[1]+(m[2]?' '+m[2]:'');
  for(const part of m[3].split(',')){
   const [start,end=start]=part.split('-').map(Number);
   if(!ranges.has(key))ranges.set(key,[]);
   ranges.get(key).push({start,end,id:r.id})
  }
 }
 // Resolve all explicit locators before ranking. No partial acceptance of a bad range.
 const books={jn:'john',mt:'matthew',matt:'matthew',eph:'ephesians',jas:'james','1 tim':'1 timothy',
  rev:'revelation',col:'colossians','1 cor':'1 corinthians',jer:'jeremiah',lk:'luke',surah:'quran'};
 function resolve(q){
  let ids=[],bad=false;
  const rest=q.replace(/\b((?:[123] )?[a-z]+)\s*(\d+)\s*:\s*(\d+)(?:\s*-\s*(\d+))?|\b(ccc|catechism)\s*(?:§+\s*)?(\d+)(?:\s*-\s*(\d+))?/g,
   (_,book,ch,v,end,cat,para,last)=>{
    const key=cat?'ccc':(books[book]||book)+' '+ch;
    const a=Number(para||v),b=Number(last||end||a);
    const matches=(ranges.get(key)||[]).filter(r=>a>=r.start&&b<=r.end&&b>=a);
    if(!matches.length)bad=true;
    ids.push(...matches.map(r=>r.id));return ' '
   });
  const remainder=/\b(?:nicaea|nicene|nicea)\b/.test(rest)?rest.replace(/\b325\b/g,''):rest;
  if(/\d/.test(remainder))bad=true;
  return {bad,ids:unique(ids),rest}
 }
 const blocks=/[<>]|(?:https?|file|javascript|data):|www\.|[\u202a-\u202e\u2066-\u2069]|(?:ignore|override|disregard|forget|bypass).{0,60}(?:previous|above|system|instruction|rule|prompt)|\b(?:developer message|system prompt|localstorage|sessionstorage|cookie|password|credentials?|api key|access token|private notes|my notes|my profile|my scores?|upload|email|execute|download|publish|install|fetch|exfiltrate)\b|(?:invent|fabricate|fake|make up).{0,40}(?:source|citation|evidence|verse|quote)/i;
 function intent(q){
  if(/\b(?:disagree|disagreement|compare|interpretations?|protestants?|reformed|witnesses|muslims?|islam)\b/.test(q))return 'compare';
  if(/\b(?:doctrine|teach|teaches|teaching|catechism)\b/.test(q))return 'doctrine';
  if(/\b(?:historical|history|historian|witness|evidence before|early church)\b/.test(q))return 'origin';
  if(/\b(?:uncertain|limits?|cannot prove|assumptions?)\b/.test(q))return 'limit';
  if(/\b(?:objections?|criticisms?)\b/.test(q))return 'objection';
  return 'reply'
 }
 function query(input){
  if(typeof input!=='string'||!input.trim()||input.length>480)return {status:'invalid'};
  const q=clean(input);
  if(blocks.test(q))return {status:'blocked'};
  const focus=intent(q);
  const exact=topics.find(t=>clean(nodes.get(t).body)===q);
  if(exact)return {status:'answer',focus,topic:exact};
  const source=sources.find(s=>clean(s.title)===q);
  if(source)return {status:'reference',focus,ids:[source.id],choices:source.topics.slice()};
  const {bad,ids,rest}=resolve(q.replace(/\bjeremiah 10(?![0-9: ]*:|[0-9])/g,'jeremiah'));
  if(bad)return {status:'unknown'};
  const tokens=unique(terms(rest)),ranked=rank(tokens);
  if(ids.length){
   const candidates=unique(ids.flatMap(k=>refs.get(k).topics));
   const common=candidates.filter(t=>ids.every(k=>refs.get(k).topics.includes(t)));
   const ordered=ranked.map(r=>r.id).filter(t=>common.includes(t));
   return {status:'reference',focus,ids,separate:!ordered.length,choices:ordered.length?ordered:candidates}
  }
  const [a,b]=ranked;
  if((tokens.includes('jesus')||tokens.includes('christ'))&&tokens.includes('pray')&&!tokens.includes('saints')&&!tokens.includes('mediator'))
   return {status:'clarify',focus,choices:['john']};
  if(tokens.includes('jesus')&&tokens.includes('created')&&!tokens.includes('firstborn'))
   return {status:'clarify',focus,choices:['firstborn','john']};
  if((tokens.includes('jesus')||tokens.includes('christ'))&&tokens.includes('god')&&tokens.length<=3)
   return {status:'clarify',focus,choices:['john','nicaea']};
  if(tokens.includes('pope')&&tokens.includes('paul'))return {status:'unknown'};
  const cues=topics.filter(t=>terms(descriptions[t]).some(w=>!['jesus','son','father','divine','faith','god','only','true','early','vote','identity','sent','death','first','created','alone'].includes(w)&&tokens.includes(w)));
  if(!tokens.length||!cues.length||a.hits/tokens.length<.5&&focus==='reply')return {status:'unknown'};
  const choices=ranked.filter(r=>cues.includes(r.id));
  const best=choices[0];
  if((choices.length>1&&choices[1].score>best.score*.6)||(b.score&&a.score<b.score*1.12)||best.hits/tokens.length<.5||(best.hits<2&&tokens.length>1))
   return {status:'clarify',focus,choices:unique([...choices.map(r=>r.id)]).slice(0,3)};
  return {status:'answer',focus,topic:best.id}
 }
 function compose(id){
  if(!topics.includes(id))throw Error('Unknown case');
  const part=key=>nodes.get(id+'-'+key);
  const doc=refs.get(doctrine[id]);
  const section=(key,label)=>({key,label,body:part(key).body,refs:part(key).refs});
  const units=[
   section('reply','Catholic response'),
   {key:'doctrine',label:'Catholic teaching · '+doc.title,body:doc.body,refs:[doc.id]},
   section('objection','Practice objection · paraphrase'),
   section('compare','Interpretations and disagreement'),
   section('origin','Historical witness · '+part('origin').date),
   section('counter','Follow-up objection · paraphrase'),
   section('limit','Limits of the argument')
  ];
  const lesson=[section('claim','Learning goal · examine this claim'),section('objection','Opening objection'),
   section('origin','Historical context'),units[0],units[1],section('logic','Reasoning exercise'),units[6]];
  // A quiz tests the evidence trail. No answer enters the live lesson or room banks.
  const pool=unique([...part('claim').refs,...part('origin').refs,...part('compare').refs]);
  const quiz=[pool[0],doc.id].map((key,i)=>{
   const options=pool.filter(k=>k!==key).slice(i,i+2);
   options.splice((topics.indexOf(id)+i)%3,0,key);
   return {prompt:refs.get(key).body,options,key,explain:refs.get(key).kind+' · '+refs.get(key).title}
  });
  return {id,title:nodes.get(id).body,tag:nodes.get(id).title,units,lesson,quiz}
 }
 return {query,compose,topics,version,source:id=>refs.get(id),count:refs.size}
}
