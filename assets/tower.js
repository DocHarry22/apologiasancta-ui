'use strict';
// Scene shared by the browser map, the built-in demonstration and the video.
const TowerArt=(()=>{
 const width=400,height=1376,top=190,dy=136,duration=2450;
 const stages=[
 ['Disciple','Faith & Scripture'],['Student','The Keys of Peter'],['Catechist','The Trinity'],
 ['Defender','Faith & Works'],['Apologist','Catholic Foundations'],['Lesson 5','Arianism'],
 ['Debater','Christ & the Cross'],['Lesson 7','Christmas'],['Scholar','Scholars’ Challenge']];
 const topics=['The Papacy','The Trinity','Salvation','The Saints','Arianism','The Crucifixion','Christmas','Church History'];
 const isRank=n=>n!==5&&n!==7;
 const rank=n=>stages[isRank(n)?n:n-1][0];
 const clamp=(t,min=0,max=1)=>Math.min(max,Math.max(min,t));
 const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
 const point=i=>({x:i%2?317:83,y:top+(8-i)*dy});
 function track(i,t){
  const from=point(i),to=point(i+1);
  return {x:from.x+(to.x-from.x)*smooth(t),y:from.y-dy*(.7*t+.3*smooth(t))};
 }
 function frame(start,ms,sim=false){
  const index=sim?clamp(Math.floor(ms/duration),0,7):start;
  const t=sim?(ms-index*duration)/duration:ms/duration;
  const travel=smooth((t-.12)/.50),door=smooth((t-.56)/.24);
  return {index,t,travel,door,level:index+(t+1e-10>=.65?1:0),focus:index+smooth((t-.02)/.86),burst:clamp((t-.56)/.43)};
 }
 function camera(f,h){
   return clamp(point(0).y-dy*f.focus-h*.58,0,height-h)
 }
 function draw(c,img,f,now,offset=0,h=height){
  const {index,t,travel,door,level,burst}=f;
  const gold='#ffc762',white='#fff6cf',muted='#b5cfcc',teal='#062527',tau=Math.PI*2;
  const line=(a,b,x,y,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
  function orb(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,175,44,0)');orb(x,y,r,g)}
  function box(x,y,w,h,r,bg,stroke,lw=1){
   c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=bg;c.fill();
   if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  }
  function text(s,x,y,size,color,serif=false,anchor='center'){
   c.fillStyle=color;c.textAlign=anchor;c.font='700 '+size+'px '+(serif?'Lora, Georgia, serif':'DM, Arial, sans-serif');c.fillText(s,x,y)
  }
  function star(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.15,y-r*.1,x+r*.72,y);c.quadraticCurveTo(x+r*.15,y+r*.04,x,y+r);c.quadraticCurveTo(x-r*.15,y+r*.04,x-r*.72,y);c.quadraticCurveTo(x-r*.15,y-r*.07,x,y-r);c.fill()
  }
  function arch(x,y,r,fill,stroke,lw=1){
   c.beginPath();c.moveTo(x-r,y+r);c.lineTo(x-r,y-r*.33);c.quadraticCurveTo(x-r,y-r*1.12,x,y-r*1.8);
   c.quadraticCurveTo(x+r,y-r*1.12,x+r,y-r*.33);c.lineTo(x+r,y+r);c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
  }
  function gate(i,q,open){
   const {x,y}=q,active=i===level,near=i===level+1;
   const tint=open>0||near?gold:'#99adaa';
   c.save();c.translate(x,y);
   if(open>0)glow(0,-5,59+3*Math.cos(now/410),active?'#ffb333bc':'#efa32c63');
   for(let k=0;k<3;k++)box(-38+k*3,32-k*4,76-k*6,5,1,'#132d2d',tint,.9);
   arch(0,2,30,'#071c21',tint,1.2);
   arch(0,2,26,'#25403e',tint,.8);
   arch(0,2,22,open?white:'#132f31',tint,1);
   if(open)glow(0,1,38,'#f7b533cd');
   for(const sign of [-1,1]){
     c.save();c.scale(sign,1);
     // Each panel swings about its outer hinge. The far edge foreshortens as it turns.
     const angle=open*1.44, k=1/(1+.24*Math.sin(angle)),edge=22-22*Math.cos(angle)*k;
     c.beginPath();c.moveTo(22,24);c.lineTo(22,-5);c.quadraticCurveTo(22,-22,edge,-37*k);c.lineTo(edge,24*k);c.closePath();
     c.fillStyle=active?'#663e18':'#0b272b';c.fill();c.strokeStyle=tint;c.lineWidth=1;c.stroke();
     for(const dy of [-9,15])line(21,dy,edge+(22-edge)*.12,dy*k,tint,.8);
     if(open<.6)orb(edge+4,5,1.55,tint);
     box(24,-4,6,32,1,'#1b3331',tint,1);box(22,-8,10,5,1,teal,tint,.9);
     line(27,-8,27,-25,tint,1);star(27,-26,4,tint);
     c.restore()
   }
   if(open>.6){
    c.globalAlpha=clamp((open-.6)/.4);line(0,-20,0,10,'#955212',3);line(-9,-10,9,-10,'#955212',3);
    line(0,-20,0,10,'#fff6b7',1);line(-9,-10,9,-10,'#fff6b7',1);c.globalAlpha=1;
   }else{
    orb(0,2,14,teal);c.strokeStyle=tint;c.lineWidth=1.6;c.beginPath();c.arc(0,0,4.5,Math.PI,tau);c.stroke();
    box(-6,0,12,9,2,tint);orb(0,4,1.4,teal)
   }
   star(0,-52,active?8:5,tint);c.restore();
  }
  function banner(i,q){
   const right=i%2===0,x=right?139:27,y=q.y-30,w=234,done=i<=level,active=i===level,next=i===level+1;
   const str=active?'YOU ARE HERE':done?'PASSED':next?'NEXT · LESSON '+i:'LOCKED · LESSON '+i;
   const edge=active?gold:done?'#a68b56':next?'#d3ad6f':'#678482';
   box(x,y,w,64,13,active?'#092d29f7':'#071e22ea',edge,active?1.8:1);
   const a=x+16;
   text(str,a,y+15,10,active||next?gold:muted,false,'left');
   text(stages[i][0],a,y+36,18,done||next?white:'#e4eeea',true,'left');
   text(stages[i][1],a,y+54,12,done?'#ebd8a8':muted,false,'left');
   if(done&&!active){line(x+w-31,y+29,x+w-27,y+34,gold,2);line(x+w-27,y+34,x+w-19,y+24,gold,2)}
   else if(active)star(x+w-24,y+29,9,gold);
   else{text(String(i).padStart(2,'0'),x+w-24,y+33,14,edge)}
  }
  c.save();c.translate(0,-offset);c.lineCap='round';c.lineJoin='round';
  c.fillStyle='#0a2528';c.fillRect(0,0,width,height);
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,scale=Math.max(width/iw,height/ih);
  c.drawImage(img,(width-iw*scale)/2,0,iw*scale,ih*scale);
  const shade=c.createLinearGradient(0,0,0,height);
  shade.addColorStop(0,'#001b2114');shade.addColorStop(.12,'#00252d33');shade.addColorStop(.42,'#03191c65');shade.addColorStop(.92,'#03191c4a');shade.addColorStop(1,'#03191ca6');
  c.fillStyle=shade;c.fillRect(0,0,width,height);
  for(let i=0;i<8;i++){
   if(point(i).y<offset-45||point(i+1).y>offset+h+45)continue;
   const lit=i<index?1:i===index?travel:0;
   function curve(until,stroke,w){
    c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();
    for(let j=0;j<=42;j++){const p=track(i,j/42*until);if(j)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)}
    c.stroke()
   }
   curve(1,'#061a20ed',14);curve(1,'#7a8b7a',8);curve(1,'#203838',6);
   if(lit){curve(lit,'#e1af51',8);curve(lit,'#ffe498',4)}
   const dir=i%2===0?1:-1;
   for(let step=3;step<=24;step++){
    const a=track(i,step/28),b=track(i,(step+1)/28);
    const on=step/28<=lit,w=Math.abs(a.x-b.x);
    const x=a.x-dir*9;
    c.save();c.translate(x,a.y);c.scale(dir,1);
    c.beginPath();c.moveTo(0,0);c.lineTo(18,0);c.lineTo(18+w,b.y-a.y);c.lineTo(w,b.y-a.y);c.closePath();
    c.fillStyle=on?'#ffdb87':'#96a398';c.fill();
    c.fillStyle=on?'#af6d1e':'#384946';c.fillRect(0,0,18,3.8);
    line(0,0,18,0,on?'#fff0b5':'#c0c4af',1.2);
    c.beginPath();c.moveTo(0,0);c.lineTo(w,b.y-a.y);c.lineTo(w,b.y-a.y+4);c.lineTo(0,4);c.closePath();
    c.fillStyle=on?'#cc8935':'#21393a';c.fill();
    c.restore()
   }
  }
  for(let i=0;i<9;i++){
   const p=point(i);if(p.y<offset-95||p.y>offset+h+100)continue;
   gate(i,p,i<=index?1:i===index+1?door:0);banner(i,p)
  }
  for(let j=0;j<104;j++){
   const x=(j*149.21)%400+3*Math.sin(j+now/840),y=(j*47.13+height-(now/70)%height)%height;
   if(y<offset||y>offset+h)continue;
   c.globalAlpha=.28+.24*Math.sin(j*3+now/440);orb(x,y,1.1,'#ffd889')
  }
  c.globalAlpha=1;
  if(burst>0&&burst<1){
    const p=point(index+1);
    glow(p.x,p.y,88,'rgba(255,225,131,'+(.52*Math.sin(burst*Math.PI))+')');
    for(let j=0;j<25;j++){
     const a=j*2.4,r=(1-Math.pow(1-burst,2))*(40+(j*17)%56);
     c.globalAlpha=1-burst;
     star(p.x+r*Math.cos(a),p.y+r*Math.sin(a)+27*burst*burst,3+j%5,white)
    }
    c.globalAlpha=1
  }
  const p=track(index,travel),x=p.x,y=p.y+33*Math.pow(Math.abs(travel-.5)*2,4);
  glow(x,y,34+Math.sin(now/165)*4,'#fdac14df');
  orb(x,y,10.5,'#fff9c9');orb(x,y,8.5,'#a56412');orb(x,y,7.5,'#103933');star(x,y,7,'#fffaca');
  c.restore();
 }
 return {point,frame,draw,width,height,rank,topics,stages,duration,camera,isRank}
})();


/* WEB VIEW */
const TowerView=(()=>{
 let painting=null,run=0,raf=0;
 const stop=()=>{run++;cancelAnimationFrame(raf)};
 const staticFrame=n=>TowerArt.frame(n===8?7:n,n===8?TowerArt.duration:0);
 function markup(meta,climbing=false){
  const n=meta.completed;
  return `<div id="tower" data-ascend="${climbing?1:0}">
   <div class="tw-head"><b id="tw-head">${TowerArt.rank(n)}</b><span id="tw-count">${n} / 8 lessons</span></div>
   <div class="tw-window" id="tw-window" tabindex="0" aria-label="Climb the title path. Scroll up to higher levels.">
    <div class="tw-world">
    <canvas id="tw-canvas" width="800" height="2752" aria-hidden="true"></canvas>
    <div id="tw-hits">${TowerArt.stages.map((s,i)=>`<button type="button" data-stage="${i}" aria-label="${esc(s[0]+' · '+s[1])} ${i<=n?'Reached':i===n+1?'Next lesson':'Locked'}" style="top:${(TowerArt.point(i).y-57)/TowerArt.height*100}%"></button>`).join('')}</div>
    </div>
   </div>
   <div class="tw-base"><p id="tw-msg" aria-live="polite">${n<8?'Next lesson · '+TowerArt.topics[n]:'All seven rooms unlocked'}</p>
   <div class="tw-controls"><button id="tw-centre">My position</button><button id="tw-play">Preview climb</button></div></div>
  </div>`;
 }
 function mount(meta){
  if(typeof cancelAnimationFrame!=='function')return;
  stop();
  const canvas=$('#tw-canvas');
  if(!canvas||!canvas.getContext)return;
  const active=run,n=meta.completed,wrap=$('#tw-window'),head=$('#tw-head'),counter=$('#tw-count'),msg=$('#tw-msg'),hits=$('#tw-hits'),play=$('#tw-play');
  const live=()=>active===run&&canvas.isConnected;
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
  const reduced=motionOff();
  const art=TowerArt;
  ctx.scale(2,2);
  const nowMsg=()=>n<8?'Next lesson · '+art.topics[n]:'All seven rooms unlocked';
  function place(f){
   const scale=canvas.clientWidth/400;
   if(scale>0)wrap.scrollTop=art.camera(f,wrap.clientHeight/scale)*scale
  }
  function draw(f,ms){art.draw(ctx,painting,f,ms)}
  function rest(){
   cancelAnimationFrame(raf);
   if(!live())return;
   const f=staticFrame(n);
   hits.hidden=false;wrap.classList.remove('moving');
   draw(f,0);place(f);
   head.textContent=art.rank(n);
   counter.textContent=n+' / 8 lessons';
   msg.textContent=nowMsg();play.textContent='Preview climb'
  }
  function animate(sim){
   const start=performance.now(),length=sim?art.duration*8+1500:art.duration+400;
   let last=-100,lastText='';
   wrap.classList.add('moving');hits.hidden=true;play.textContent=sim?'End preview':'Skip animation';
   function frame(time){
    if(!live())return;
    const ms=time-start;
    if(ms>=length){rest();return}
    if(ms-last>=32){
     const f=art.frame(sim?0:n-1,ms,sim);
     draw(f,ms);place(f);last=ms;
     let text=f.t>.1&&f.t<.65?'Lesson passed · '+art.topics[f.index]:f.t>=.65&&art.isRank(f.level)?'Unlocked · '+art.stages[f.level][1]:f.level===8?'All rooms unlocked':'Next lesson · '+art.topics[f.level];
     if(text!==lastText){
      head.textContent=(sim?'Preview · ':'')+art.rank(f.level);
      counter.textContent=f.level+' / 8 lessons';msg.textContent=text;lastText=text
     }
    }
    raf=requestAnimationFrame(frame)
   }
   cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)
  }
  hits.onclick=e=>{
   const el=e.target.closest('[data-stage]');if(!el)return;
   const i=Number(el.dataset.stage),s=art.stages[i],next=i===n+1;
   const open=i<=n;
   modal(esc(s[0]),`<p>${esc(s[1])}</p><p class="small">${open?(art.isRank(i)?'You have earned access to this room.':'This lesson is complete.'):next?'Pass both questions in '+art.topics[i-1]+' to reach this landing.':'Complete the lessons in order. '+(i-n)+' more to reach this landing.'}</p>
   <div class="buttons">${i?`<a class="btn outline" href="#case/${meta.track[i-1]}/quiz">Read case</a>`:''}
   ${open&&art.isRank(i)?`<button class="btn" data-q="tower-room" data-id="${meta.rooms.findIndex(r=>r.need===i)}">View room</button>`:n<8?'<button class="btn" data-q="tower-next">Continue lesson</button>':''}</div>`);
  };
  if(!painting){painting=new Image();painting.src='tower.webp'}
  const ready=()=>{
   if(!live())return;
   $('#tw-centre').onclick=rest;
   play.onclick=()=>wrap.classList.contains('moving')?rest():animate(true);
   rest();
   if($('#tower').dataset.ascend==='1'&&n>0&&!reduced)animate(false)
  };
  if(painting.complete&&painting.naturalWidth)ready();
  else{painting.addEventListener('load',ready,{once:true});painting.addEventListener('error',()=>{msg.textContent='Use the lesson list below.'},{once:true})}
 }
 return {markup,mount,stop}
})();

