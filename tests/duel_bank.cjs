// Compile the common discussion path once. Neither side can steer the other's questions.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const files=['cases','debate'].map(f=>fs.readFileSync('assets/'+f+'.js','utf8'));
const rows=vm.runInNewContext(files.join('\n')+`
cases.map(c=>[c.id,debate.extended(c,[0,0,0]).map((s,i)=>[
 ['Answer the objection','Choose the closest source','Handle the follow-up','Biblical accuracy','Historical evidence','Catholic doctrinal accuracy','Clarity','Charity'][i],
 s.q,s.why,[s.ref,s.also].filter(Boolean).map(r=>r.title).join(' · '),...s.options
])])`);
assert.equal(rows.length,8);
const body=rows.map(([id,list])=>{
 assert.match(id,/^[a-z]+$/);
 assert.equal(list.length,8);
 return `case "${id}":return new String[][]{\n`+list.map((r,i)=>{
  assert.equal(r.length,i<2?7:6);
  assert(r.every(v=>typeof v==='string'&&v.trim()));
  assert.equal(new Set(r.slice(4)).size,r.length-4);
  return '{'+r.map(v=>JSON.stringify(v)).join(',')+'}';
 }).join(',\n')+'};';
}).join('\n');
console.log(`package za.co.docheng.apologiasancta.local;
final class Duel {
 static String[][] steps(String id){
  switch(id){
   ${body}
   default: throw new IllegalArgumentException("Select a debate case.");
  }
 }
}`);
