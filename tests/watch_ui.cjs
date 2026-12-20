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
   window.events=[];
   window.Sancta={passedCount:()=>4,mediaPosition:()=>0,reducedMotion:()=>true,playMedia:(...args)=>events.push(args),
   pickMedia:()=>mediaPicked({name:'Episode one.mp3',source:'device:aa645900-6012-44c2-b153-542dd09a832e',audio:true}),
   linkMedia:()=>true,forgetMedia:(...args)=>events.push(args),describeMedia:url=>url==='https://cdn.example/audio.mp3'?JSON.stringify({provider:'cdn.example',source:url,audio:true}):''};
  });
  await page.goto('https://appassets.androidplatform.net/index.html#watch');
  await page.waitForSelector('.watchShelf');await page.evaluate(()=>document.fonts.ready);
  const click=s=>page.locator(s).first().click(),op=k=>click('[data-op="'+k+'"]');
  const sizes=[320,360,390,412,768,851,970,1080,1280];
  for(const width of sizes){
   await page.setViewportSize({width,height:915});
   for(const theme of ['tower','manuscript','arena','galaxy']){
    const dims=await page.evaluate(theme=>{
     state.look=appearance({overrides:{watch:theme}});applyTheme();
     const nav=innerWidth<=850?'.mobile':'.desktop';
     const tabs=Array.from(document.querySelectorAll(nav+' a'));
     return {over:document.documentElement.scrollWidth-innerWidth,n:tabs.length,theme:document.documentElement.dataset.theme,
      bad:tabs.filter(e=>e.scrollWidth-e.offsetWidth>2).map(e=>e.textContent)};
    },theme);
    assert(dims.over<=1&&dims.n===6&&!dims.bad.length&&dims.theme===theme,JSON.stringify({width,dims}));
    if(width===412&&process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+theme+'.png'});
   }
  }
  console.log('PASS Watch and 6 navigation buttons at 9 screen widths × 4 themes in Chromium');
  await page.setViewportSize({width:390,height:844});
  await op('play');assert.deepEqual(await page.evaluate(()=>events.at(-1)),['film:peter','peter','Did Peter lose the keys?',-1]);
  await click('summary');await click('[data-start="14000"]');
  assert.equal(await page.evaluate(()=>events.at(-1)[3]),14000);
  await page.evaluate(()=>{Sancta.mediaPosition=id=>id==='peter'?14000:0;watchReturned()});
  assert(await page.locator('.wControls').innerText().then(s=>s.includes('0:14')));
  await op('restart');assert.equal(await page.evaluate(()=>events.at(-1)[3]),0);
  await op('star');await click('.mobile [href="#saved"]');await page.waitForSelector('.wRow');
  await op('select');await page.waitForSelector('.wCover.wpeter');await click('.wPair a');
  await page.waitForSelector('.tabs');assert(page.url().endsWith('#case/peter/watch'));
  await click('.wFrom');await page.waitForSelector('.wShelf,.watchShelf');
  await op('select');await page.waitForSelector('.wCover.wgrace');
  await click('a[href="#drill/grace"]');await page.waitForSelector('#draft');
  assert(page.url().endsWith('#drill/grace'));
  await page.fill('#draft','Grace comes first.');
  await click('[data-action="reveal"]');await page.waitForSelector('#comparison');
  await click('[data-action="begin"]');await page.waitForSelector('.opt');
  assert.equal(await page.locator('.opt').count(),3);
  await click('.mobile [href="#watch"]');await page.waitForSelector('.watchShelf');
  console.log('PASS Chapter seek and resume dispatch, restart, bookmark, Saved link, case link and practice quiz');
  await op('new');await page.fill('#wUrl','javascript:alert(1)');await op('commit');
  assert(await page.locator('#wError').innerText());
  await page.fill('#wUrl','https://cdn.example/audio.mp3');await page.fill('#wTitle','A <b>podcast</b>');
  await page.selectOption('#wTopic','john');await op('commit');
  await page.waitForSelector('.wCover.waudio');assert.equal(await page.locator('.wCaption h2').innerText(),'A <b>podcast</b>');
  await op('play');assert.equal(await page.evaluate(()=>events.at(-1)[0]),'https://cdn.example/audio.mp3');
  await op('edit');await page.fill('#wTitle','Revised');await op('commit');
  await page.reload();await page.waitForSelector('.wCover.waudio');assert.equal(await page.locator('.wCaption h2').innerText(),'Revised');
  await op('remove');await op('delete');await page.waitForSelector('.wCover.wpeter');
  await click('[data-clip="Podcasts"]');await op('new');await op('pick');await op('commit');
  await page.waitForSelector('.wCover.waudio');assert.equal(await page.locator('.wCaption h2').innerText(),'Episode one');
  await op('play');assert((await page.evaluate(()=>events.at(-1)[0])).startsWith('device:'));
  await op('remove');await op('delete');assert((await page.evaluate(()=>events.at(-1)[0])).startsWith('device:'));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('apologia.watch.v1')).items.length),0);
  assert.deepEqual(external,[]);assert.deepEqual(faults,[]);
  console.log('PASS Local picker and URL form with simulated bridge, escaping, persistence, edit and remove. No external page requests.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
