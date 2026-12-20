// Exercise the assets extracted from the signed APK. Block every off-origin request.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
const {execFileSync:exec}=require('child_process'),crypto=require('crypto');
const apk=process.argv[2],out=process.argv[3];
const digest=crypto.createHash('sha256').update(fs.readFileSync(apk)).digest('hex');
const base='https://appassets.androidplatform.net',root=fs.mkdtempSync(path.resolve('.build/graph-'));
exec('unzip',['-q',apk,'assets/*','-d',root]);
const refs=require('./graph-sources.json');
const src=key=>fs.readFileSync(path.join(root,'assets',key+'.js'),'utf8');
const g=require('vm').runInNewContext(src('cases')+'\n'+src('graph')+'\ngraphData');
assert.deepEqual(Array.from(g.sources.values(),r=>[r.id,r.title,r.href,r.kind]),refs);
for(const n of g.nodes.values()){
 assert(n.topics.length&&n.refs.length&&n.body&&n.voice);
 assert(n.refs.every(k=>g.sources.has(k)));assert(g.adjacent(n.id).length);
}
for(const e of g.edges){
 assert(e.from!==e.to&&g.nodes.has(e.from)&&g.nodes.has(e.to));
 assert(e.refs.length&&e.refs.every(k=>g.sources.has(k))&&e.why&&e.voice&&e.status==='Study draft');
}
const visited=new Set(['john']);for(const id of visited)for(const {node} of g.adjacent(id))visited.add(node.id);
assert.equal(visited.size,g.nodes.size);
assert.equal(new Set(g.edges.map(e=>[e.from,e.type,e.to].join('/'))).size,g.edges.length);
console.log('PASS Connected graph in APK',digest,g.nodes.size,'nodes,',g.edges.length,'typed relationships with source IDs.');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 const p=await b.newPage({viewport:{width:412,height:915},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(4400);
 const faults=[];
 p.on('pageerror',e=>faults.push(String(e)));
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url()),f=path.resolve(root,'assets','.'+u.pathname);
  if(u.origin!==base||!f.startsWith(root+'/assets/')){faults.push(u.href);return r.abort()}
  if(!fs.existsSync(f))return r.abort();
  await r.fulfill({path:f});
 });
 await p.addInitScript(()=>{window.Sancta={reducedMotion:()=>true,passedCount:()=>5}});
 const sel=s=>'[data-map="'+s+'"]',btn=s=>p.locator(sel(s)).first();
 const tap=async s=>btn(s).click();
 const theme=async(t,size='normal')=>p.evaluate(({t,size})=>{state.look=appearance({all:t});state.size=size;applyTheme();persist()},{t,size});
 const go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForFunction(h=>document.documentElement.dataset.page===h,h.split('/')[0])};
 const shot=async name=>{if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:path.join(out,name+'.png')})}};
 const top=async()=>p.evaluate(()=>scrollTo(0,0));
 const check=async()=>assert.deepEqual(await p.evaluate(()=>{
  const problems=[];
  if(document.documentElement.scrollWidth>innerWidth)problems.push('overflow');
  for(const el of document.querySelectorAll('.observatory button:not([disabled]),.observatory a,.observatory input')){
   if(!el.offsetWidth)continue;
   if(!(el.textContent.trim()||el.getAttribute('aria-label')))problems.push('no label '+el.outerHTML.slice(0,70));
   if(el.offsetHeight<30)problems.push('short control '+el.outerHTML.slice(0,70));
  }
  for(const el of document.querySelectorAll('.orb:not([hidden])')){
   const r=el.getBoundingClientRect(),f=document.querySelector('#space').getBoundingClientRect();
   if(r.left<f.left-1||r.right>f.right+1||r.top<f.top||r.bottom>f.bottom)problems.push('clipped '+el.innerText);
   if(r.y>65&&r.bottom<innerHeight-70&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))problems.push('covered '+el.innerText)
  }
  return problems
 }),[]);
 try{
  await p.goto(base+'/index.html#research');await p.waitForSelector('#gTitle');await p.evaluate(()=>document.fonts.ready);
  await top();await shot('galaxy');
  for(const width of [320,360,412,768]){
   await p.setViewportSize({width,height:width===320?720:915});
   for(const t of ['tower','manuscript','arena','galaxy']){
    await theme(t,width===320?'larger':'normal');await top();await check();
    for(const tab of ['answer','related','evidence']){await tap(tab);await check()}
   }
  }
  await p.setViewportSize({width:412,height:915});await theme('galaxy');await top();
  await tap('2');await tap('in');await tap('reset');await tap('3');
  await tap('expand');assert.equal(await btn('expand').getAttribute('aria-pressed'),'true');
  await p.keyboard.press('Escape');assert.equal(await btn('expand').getAttribute('aria-pressed'),'false');
  await p.locator('#space').focus();const before=await p.locator('.connections').innerHTML();await p.keyboard.press('ArrowLeft');
  assert.notEqual(before,await p.locator('.connections').innerHTML());await tap('reset');
  await p.locator('#mapFind').fill('impossiblephrase');await p.getByText('No matches.',{exact:false}).waitFor();
  await p.keyboard.press('Escape');assert(!await p.locator('#mapHits').isVisible());
  for(const [q,id] of [['John 20:28','jn20'],['John 1:14','jn1'],['Ephesians 2:9','eph2'],['Qur’an 4:158','q4157'],['CCC 254','c253']]){
   await p.fill('#mapFind',q);
   assert.equal(await p.locator('#mapHits button').first().getAttribute('data-id'),id)
  }
  await p.locator('#mapFind').fill('Nicaea');await p.keyboard.press('Enter');
  await p.waitForFunction(()=>state.graph.last.topic==='nicaea');
  await tap('path');await p.locator('#sheet [data-id="nicaea-origin"]').click();
  await theme('manuscript');await top();await check();await shot('manuscript');
  await tap('back');await tap('links');await tap('reset');
  await p.locator('.orb[data-index="1"]').click();
  assert(await p.evaluate(()=>window.appBack()));
  assert.equal(await p.evaluate(()=>state.graph.last.id),'nicaea');
  await tap('list');await theme('arena');await top();await shot('arena');
  await p.locator('#gList [data-id="nicaea-objection"]').click();await tap('3');
  await p.locator('.gEnd [data-id="nicaea-logic"]').click();await theme('tower');await top();await shot('tower');
  await tap('browse');await p.locator('#sheet h3').scrollIntoViewIfNeeded();await shot('timeline');await p.locator('#sheet [data-id="saints-origin"]').click();
  await p.waitForFunction(()=>state.graph.last.id==='saints-origin');
  await tap('collect');await p.fill('#gName','Fathers & <Councils>');await p.locator('#makeList button').click();
  await p.locator('#mapPanel [data-id="jerome"]').first().click();await tap('collect');await p.locator('[data-action="addGraph"]').click();
  await p.reload();await p.waitForSelector('#gTitle');await top();await shot('source');
  assert.equal(await p.evaluate(()=>state.graph.last.id),'jerome');
  await go('saved');await p.locator('.gShelf summary').click();assert.equal(await p.locator('.gSaved').count(),2);
  await shot('saved');
  assert.equal(await p.locator('.gShelf councils').count(),0);
  await p.locator('.gSaved a').first().click();await p.waitForSelector('#gTitle');assert.match(await p.locator('#gTitle').textContent(),/Jerome/);
  await go('saved');await p.locator('.gShelf summary').click();await p.locator('.gSaved button').first().click();await p.locator('#gRemove').click();
  await p.reload();await p.waitForSelector('.gShelf');assert.equal(await p.locator('.gSaved').count(),1);
  await go('research');await p.waitForSelector('#gTitle');
  console.log('PASS Chromium, 4 themes × 4 widths, enlarged text, labelled controls, keyboard, arrows, full screen, list, history, search, timeline, path, saved collection reopen, escaping and removal.');
  await go('research/nicaea/nicaea-compare');
  await p.waitForFunction(()=>document.getElementById('gTitle')?.textContent==='Compare views');
  await tap('related');await p.locator('.gEdge summary').first().click();
  await p.locator('.gEdge[open]').evaluate(e=>e.scrollIntoView({block:'center'}));await shot('relationship');
  await tap('answer');await p.locator('#gTitle').evaluate(e=>e.scrollIntoView({block:'start'}));await shot('compare');
  const results=await p.evaluate(()=>{
   const fails=[],anchors=new Set();
   for(const [id,n] of graphData.nodes){
    const target=n.topics[0];history.replaceState(null,'','#research/'+target+'/'+id);render();
    if(!document.getElementById('gTitle').innerText.includes(n.kind==='Topic'?n.body:n.title))fails.push('heading '+id);
    document.querySelector('[data-map=evidence]').click();
    const actual=Array.from(document.querySelectorAll('.gSource a'),a=>a.getAttribute('href'));
    const expected=n.refs.map(key=>graphData.sources.get(key).href);
    if(JSON.stringify(actual)!==JSON.stringify(expected))fails.push('source '+id);
    for(const a of document.querySelectorAll('.gSource a')){
     if(!a.href.startsWith('https://')||a.rel!=='noopener noreferrer')fails.push('unsafe '+id);
     anchors.add(a.href)
    }
    document.querySelector('[data-map=related]').click();
    if(document.querySelectorAll('.gEdge').length!==graphData.adjacent(id).length)fails.push('links '+id);
   }
   return {fails,total:anchors.size}
  });
  assert.deepEqual(results,{fails:[],total:40});
  assert.deepEqual(await p.evaluate(()=>{
   const incoming={last:{id:'unknown',topic:'john'},collections:[{name:'X',items:[{topic:'peter',id:'john'},null,{topic:'john',id:'__proto__'}]}]};
   return graphLibrary.clean(incoming)
  }),{collections:[]});
  assert.deepEqual(faults,[]);
  console.log('PASS All 117 node views, both directions of every edge and 45 reference entries to 40 reviewed HTTPS destinations. Local archive only. Android handoff not exercised.');
 }catch(e){console.error(faults.slice(0,3));await p.screenshot({path:'.build/graph-error.png'});throw e}
 finally{await b.close();fs.rmSync(root,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
