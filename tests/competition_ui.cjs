// Two isolated browser profiles. Only the Android WebView bridge is substituted.
// The existing Checks bridge sends guest bytes through Lan.exchange on loopback.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),path=require('path');
const proc=require('child_process').spawn('java',['-cp','.build/test','za.co.docheng.apologiasancta.local.Checks','bridge'],{stdio:['pipe','pipe','inherit']});
let serial=0;
const callbacks=new Map(),errors=[];
require('readline').createInterface({input:proc.stdout}).on('line',line=>{
 const [id,result]=line.split('\t');callbacks.get(id)(JSON.parse(result));callbacks.delete(id)
});
const url='https://appassets.androidplatform.net/index.html#quiz';
const call=(user,args)=>new Promise(resolve=>{
 const id=String(++serial);callbacks.set(id,resolve);
 proc.stdin.write([id,user,...args.map(v=>Buffer.from(v).toString('base64'))].join('\t')+'\n')
});
const q=n=>'[data-q="'+n+'"]';
const click=(p,n)=>p.locator(q(n)).first().click();
const wait=(p,text)=>p.locator('#arena').getByText(text,{exact:false}).first().waitFor();
const fits=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  async function participant(user){
   const p=await browser.newPage({viewport:{width:320,height:730},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
   p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6500);
   await p.route('**/*',async r=>{
    const u=new URL(r.request().url()),f=path.resolve('assets','.'+u.pathname);
    if(u.origin!==new URL(url).origin||!f.startsWith(path.resolve('assets')+path.sep)){errors.push(u.hostname);return r.abort()}
    if(!fs.existsSync(f))return r.abort();
    await r.fulfill({path:f});
   });
   await p.exposeFunction('bridge',async(raw,remote)=>{
    if(remote)assert.equal(remote,'192.168.0.11');
    return call(remote?'remote':user,JSON.parse(raw))
   });
   await p.addInitScript(()=>{
    window.Sancta={reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,async request(id,raw,remote){
     let d=await window.bridge(raw,remote);
     const cmd=JSON.parse(raw)[0];
     if(remote&&cmd==='join'&&window.lostJoin){window.lostJoin=false;d={error:'Lost join',disconnected:true}}
     if(remote&&cmd==='answer'&&window.drop){
      window.drop=false;d={error:'Lost reply',disconnected:true}
     }
     if(remote&&cmd==='state'&&window.corrupt){
      window.corrupt=false;d.rival='unknown';d.score=9000
     }
     window.last=d;sanctaReply(id,JSON.stringify(d))
    }}
   });
   await p.goto(url);await wait(p,'Host a room');return p;
  }
  const h=await participant('host'),g=await participant('guest');
  await click(h,'host');
  for(const theme of ['tower','galaxy','manuscript','arena']){
   await h.evaluate(t=>{state.look=appearance({all:t});applyTheme()},theme);
   for(const type of ['pairs','daily','classic','duel']){
    await h.selectOption('#qFormat',type);await fits(h);
    assert.equal(await h.isVisible('#qTopic'),type==='duel');
    assert.equal(await h.isVisible('#roomSelect'),type!=='duel')
   }
  }
  await h.selectOption('#qTopic','peter');await h.fill('#qName','Host');await click(h,'create');await wait(h,'Room code');
  const code=await h.locator('.code').textContent();
  await click(g,'enter');await g.fill('#qHost','192.168.0.11');await g.fill('#qCode',code);
  await g.fill('#qName','LongParticipantName123');
  await g.evaluate(()=>window.lostJoin=true);await click(g,'join');await wait(g,'Lost join');
  await click(g,'join');await wait(g,'Waiting for the host');
  await wait(h,'Remove');await fits(h);await click(h,'start');
  for(let n=0;n<8;n++){
   for(const p of [h,g])await wait(p,'Question '+(n+1)+' of 8');
   const key=await h.evaluate(i=>last.options.indexOf(debate.extended(byId('peter'),[0,0,0])[i].options[0]),n);
   assert(key>=0);await fits(g);
   const wrong=(key+1)%await g.locator(q('answer')).count();
   if(n===0)await g.evaluate(()=>window.drop=true);
   await g.locator(q('answer')).nth(wrong).click();
   if(n===0)await wait(g,'Reconnecting');
   await wait(g,'Answer locked');
   if(n===0){
    await g.evaluate(()=>window.corrupt=true);await wait(g,'Reconnecting');
    await g.locator(q('disconnect')).waitFor({state:'detached'});
    await g.reload();await wait(g,'Answer locked');
    assert.equal(await g.evaluate(()=>last.choice),wrong);
   }
   await h.locator(q('answer')).nth(key).click();
   if(n<7){await wait(h,'Next question');await wait(g,'Round closed');await click(h,'next')}
  }
  await wait(h,'Win · 800');await wait(g,'Loss · 0');
  await h.locator('.rules summary').click();await wait(h,'Perfect round');
  assert.equal(await h.locator('.celebrate').count(),0);
  await h.emulateMedia({reducedMotion:'no-preference'});
  await h.reload();
  await wait(h,'Win · 800');
  assert.equal(await h.locator('.celebrate svg').evaluate(el=>getComputedStyle(el).animationName),'raiseCup');
  await h.reload();await wait(h,'Win · 800');
  for(const p of [h,g]){
   const log=await p.evaluate(()=>JSON.parse(localStorage.getItem('as.competition.v1')));
   assert.equal(log.rows.length,1);assert(!JSON.stringify(log).includes('Participant'));
   assert.equal(log.rows[0].win,p===h);await fits(p)
  }
  await click(h,'rematch');await wait(h,'Remove');await click(h,'remove');await click(h,'confirmRemove');
  await wait(g,'Host a room');assert.equal(await h.locator(q('remove')).count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium 320px in 4 themes, 2 isolated profiles, Java loopback duel, lost join and answer replies, malformed state, locked pick after reload, 800–0, victory motion on and off, one badge record, rematch and removal. Android bridge simulated.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>proc.kill());
