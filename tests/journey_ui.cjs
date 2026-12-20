// Isolated Chromium exercise of actual UI assets. Android calls are test doubles.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),path=require('path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:412,height:915},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const faults=[],external=[];
  page.on('pageerror',e=>faults.push(String(e)));page.setDefaultTimeout(4000);
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin!=='https://appassets.androidplatform.net'){external.push(u.hostname);return r.abort()}
   const f=path.resolve('assets','.'+u.pathname);
   if(!f.startsWith(path.resolve('assets')+path.sep)||!fs.existsSync(f))return r.abort();
   await r.fulfill({path:f});
  });
  await page.addInitScript(()=>{
   window.stage=0;
   window.Sancta={reducedMotion:()=>true,request(id,raw){
    const need=[0,1,2,3,4,6,8],titles=['Disciple','Student','Catechist','Defender','Apologist','Debater','Scholar'];
    if(JSON.parse(raw)[0]!=='info')throw Error('Unexpected lesson write');
    const data={completed:stage,tier:need.filter(n=>n<=stage).length-1,track:cases.map(c=>c.id),rooms:need.map((n,i)=>({name:'Room '+i,title:titles[i],need:n})),profile:'offline',canHost:true};
    sanctaReply(id,JSON.stringify(data));
   }};
  });
  const go=async hash=>{await page.evaluate(h=>location.hash=h,hash);await page.waitForFunction(h=>document.documentElement.dataset.page===h,hash.split('/')[0])};
  async function click(s){
   const el=page.locator(s).first();
   await el.waitFor({state:"visible"});await el.evaluate(node=>node.scrollIntoView({block:"center",behavior:"instant"}));
   const {x,y}=await el.evaluate(node=>{
    const r=node.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    if(!node.contains(document.elementFromPoint(x,y)))throw Error('Control obscured '+node.outerHTML.slice(0,80));
    return {x,y}
   });
   await page.touchscreen.tap(x,y)
   await page.waitForTimeout(80);
  }
  const q=s=>click('[data-q="'+s+'"]');
  await page.goto('https://appassets.androidplatform.net/index.html#home');await page.waitForSelector('.stop.next');await page.evaluate(()=>document.fonts.ready);
  for(const width of [320,360,412,768]){
   await page.setViewportSize({width,height:width===320?640:840});
   for(const theme of ['arena','manuscript','tower','galaxy']){
    const errors=await page.evaluate(({theme,width})=>{
     state.look=appearance({all:theme});state.size=width===320?'larger':'normal';applyTheme();
     const errors=[];
     if(document.documentElement.scrollWidth>innerWidth)errors.push('width');
     for(const el of document.querySelectorAll('.stop,.towerRail,.resume a')){
      const b=el.getBoundingClientRect(),pt=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
      if(b.bottom<innerHeight-72&&!el.contains(pt))errors.push(el.outerHTML.slice(0,65))
     }
     return errors
    },{theme,width});
    assert.deepEqual(errors,[],theme+' '+width+' '+errors);
    if(process.env.CAPTURE&&width===412)await page.screenshot({path:'.build/home-'+theme+'.png'});
   }
  }
  await page.setViewportSize({width:412,height:840});
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await click('.stop.locked');assert.match(await page.innerText('dialog'),/Finish 1 more lesson/);await click('dialog [data-action=close]');
  for(let i=1;i<=5;i++){await q('higher');assert.equal(await page.getAttribute('.stops','data-start'),String(i))}
  assert(await page.isDisabled('[data-q=higher]'));await q('lower');await q('locate');assert.equal(await page.getAttribute('.stops','data-start'),'0');
  const session=await page.context().newCDPSession(page);
  for(const [type,y] of [['touchStart',400],['touchMove',355],['touchMove',305],['touchEnd',0]])await session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:217,y}]:[]});
  await page.waitForSelector('.stops[data-start="1"]');await q('locate');
  await click('.stop.next');await click('dialog .debateLink');await page.waitForSelector('.replyChoice');
  if(process.env.CAPTURE)await page.screenshot({path:'.build/debate.png'});
  await click('[data-choice="2"]');await page.reload();await page.waitForSelector('.replyChoice');
  assert.match(await page.innerText('.challenger'),/successors in Rome/);
  await click('[data-op=sources]');assert.match(await page.innerText('dialog'),/Irenaeus/);await click('dialog [data-action=close]');
  await click('[data-choice="0"]');await click('[data-choice="0"]');
  assert.match(await page.innerText('main'),/2\/3 this round/);
  await click('.debates [data-op=retry]');for(let i=0;i<3;i++)await click('[data-choice="0"]');
  assert.match(await page.innerText('main'),/Best 3\/3/);
  // The legacy exchange remains available. A separate assessment can resume across a restart.
  await click('[data-op=assess]');await click('[data-choice="0"]');await page.reload();
  await page.waitForSelector('.replyChoice');assert.match(await page.innerText('main'),/Check 2 of 5/i);
  await go('home');await page.waitForSelector('.homeActions');
  assert.match(await page.innerText('.homeActions'),/Resume debate/);
  await click('.homeActions a[href^="#debate/"]');await page.waitForSelector('.replyChoice');
  for(let i=0;i<4;i++)await click('[data-choice="'+(i===3?1:0)+'"]');
  assert.match(await page.innerText('.report'),/Charity\s*0 \/ 1/);
  await click('.report>details:last-child>summary');
  await click('.report>details:last-child .reason:last-child>summary');
  assert.match(await page.innerText('.report'),/fair reading/);
  await click('.past summary');await click('[data-op=past]');assert.match(await page.innerText('dialog'),/7\/8/);
  await click('dialog [data-action=close]');
  for(const hash of ['debate','debate/peter']){
   await go(hash);await page.waitForSelector(hash==='debate'?'.positions':'.report');
   for(const width of [320,412]){
    await page.setViewportSize({width,height:760});
    for(const theme of ['arena','manuscript','tower','galaxy']){
     const size=await page.evaluate(({theme,width})=>{
      state.look=appearance({overrides:{quiz:theme}});state.size=width===320?'larger':'normal';applyTheme();
      return [document.documentElement.dataset.theme,document.documentElement.scrollWidth]
     },{theme,width});assert.deepEqual(size,[theme,width]);
     if(process.env.CAPTURE&&width===412&&theme==='tower'){
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:'.build/'+(hash==='debate'?'hub':'score')+'.png'});
     }
    }
   }
  }
  await go('debate');await page.waitForSelector('.positions');
  await click('a[href="#debate/position/muslim"]');await page.waitForSelector('.debateCase a[href="#debate/cross"]');
  assert.equal(await page.locator('.debateCase').count(),1);
  await click('.debateCase a');await page.waitForSelector('.challenger');
  assert.match(await page.innerText('.challenger'),/Qur’an/);
  console.log('PASS Chromium offline filtering, assessment reload, Home resume, 7/8 report, CCC explanation, saved history, four Quiz themes, 320 and 412 px with text scaling.');

  await page.evaluate(()=>stage=8);await go('home');await page.waitForSelector('.stop.passed');await click('.stop.passed');
  assert.match(await page.innerText('dialog'),/passed this lesson/);
  await click('dialog .btn');await page.waitForSelector('.lesson');assert.equal(await page.locator('[data-q=lesson]').count(),0);
  assert.deepEqual(faults,[]);assert.deepEqual(external,[]);
  console.log('PASS Chromium home in four themes at 320, 360, 412 and 768 px, touch ascent, all windows, locate, locked gate, offline debate reload, references, retry and passed review. Android bridge simulated.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
