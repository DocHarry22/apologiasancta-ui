// From project root, run node media/render.cjs with @napi-rs/canvas and ffmpeg.
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),{spawn}=require('node:child_process'),{once}=require('node:events');
const films=require('node:vm').runInNewContext(fs.readFileSync('assets/shorts.js','utf8')+'\nshortFilms');
for(const [name,file] of [['Headline','lora-700'],['Sans','dm-sans-400'],['Heavy','dm-sans-700']])GlobalFonts.registerFromPath('assets/fonts/'+file+'.woff',name);
const W=540,H=960,fps=15,step=7;
function score(len,second){
 const rate=32000,samples=Buffer.alloc(rate*len*2),tau=Math.PI*2;
 const chords=second?[[50,57,64,69,73],[47,54,62,66,69],[43,50,59,62,69],[45,52,59,64,69],[50,57,62,66,76]]:[[45,52,60,64,71],[41,48,57,64,69],[48,55,60,64,67],[43,50,59,62,69],[45,52,60,64,69]];
 for(let i=0;i<rate*len;i++){
  const t=i/rate;let v=0;
  for(let n=Math.max(0,Math.floor(t/step)-1);n<=Math.floor(t/step);n++)for(let j=0;j<8;j++){
   const u=t-n*step-j*.8;if(u<=0||u>6)continue;
   const f=440*2**((chords[n][[0,1,2,4,3,2,1,3][j]]-69)/12),a=tau*f*u;
   v+=.105*Math.min(1,u/.018)*Math.exp(-u*(j?1.55:.88))*(Math.sin(a)+.22*Math.sin(2.001*a)+.06*Math.sin(3*a));
  }
  samples.writeInt16LE(Math.round(v*32767*Math.min(1,len-t)),2*i);
 }
 return samples
}
function lines(ctx,str,font,max){
 ctx.font=font;let a=[''];
 for(const w of str.split(' ')){let i=a.length-1,s=(a[i]+' '+w).trim();if(ctx.measureText(s).width>max)a.push(w);else a[i]=s}
 return a
}
async function film({id,chapters},index){
 const canvas=createCanvas(W,H),c=canvas.getContext('2d'),base=createCanvas(W,H),b=base.getContext('2d');
 const art=await loadImage('assets/'+(index?'tower':'peter')+'.webp'),ink=index?'#0a142b':'#071f1d',gold=index?'#91ecff':'#ffcf73';
 b.fillStyle=ink;b.fillRect(0,0,W,H);
 if(index)b.drawImage(art,0,160,822,860,0,0,W,565);
 else b.drawImage(art,0,-5,W,W);
 if(index>=2){
  const [top,base,accent]=[
   ['#3b316f','#10102a','#b6eeff'],['#68354a','#290e18','#ffe5b9'],['#1b625e','#0e2927','#ffdc93'],
   ['#884532','#250d11','#ffbc86'],['#163956','#07192d','#ffe696'],['#665438','#251906','#ffe892']
  ][index-2];
  const g=b.createRadialGradient(270,238,10,270,238,302);
  g.addColorStop(0,top);g.addColorStop(1,base);b.fillStyle=g;b.fillRect(0,0,W,H);
  b.save();b.translate(270,238);b.strokeStyle=accent;b.fillStyle=accent;
  for(let i=0;i<96;i++){b.rotate(Math.PI/48);b.globalAlpha=.2+.27*(i%2);b.fillRect(-1,121,2,i%4?10:26)}
  function ring(x,y,r){b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.stroke()}
  b.globalAlpha=.75;ring(0,0,116);ring(0,0,153);
  b.lineWidth=4;b.lineJoin='round';b.globalAlpha=1;
  if(index===2){for(let n=0;n<3;n++){ring(0,-32,49);b.rotate(2*Math.PI/3)}}
  else if(index===3){for(let n=-1;n<=1;n++){ring(52*n,-25+18*Math.abs(n),19);b.beginPath();b.arc(52*n,52,26,Math.PI,2*Math.PI);b.stroke()}}
  else if(index===4){ring(0,0,34);for(let n=0;n<16;n++){b.rotate(Math.PI/8);b.fillRect(-2,46,4,n%2?19:36)}}
  else if(index===5){b.fillRect(-7,-83,14,166);b.fillRect(-54,-39,108,14)}
  else if(index===6){b.beginPath();for(let n=0;n<16;n++){b.lineTo(0,n%2?-21:n%4?-58:-92);b.rotate(Math.PI/8)}b.closePath();b.stroke()}
  else{b.font='66px Headline';b.textAlign='center';b.fillText('325',0,17);b.font='18px Heavy';b.fillText('N I C A E A',0,55)}
  b.restore();
 }

 const wash=b.createLinearGradient(0,0,0,527);
 wash.addColorStop(0,'#020707bb');wash.addColorStop(.28,'#00000000');wash.addColorStop(.55,'#00000022');wash.addColorStop(1,ink);
 if(index<2){b.fillStyle=wash;b.fillRect(0,0,W,565);}b.fillStyle='#fbf6ea';b.font='19px Heavy';b.fillText('APOLOGIA    /    SANCTA',35,76);
 b.fillStyle=gold;b.fillText('0'+(index+1),470,76);b.fillRect(36,838,461,1);
 const len=step*chapters.length;
 const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',''+fps,'-i','pipe:0','-f','s16le','-ar','32000','-ac','1','-i','pipe:3','-c:v','libx264','-threads','3','-preset','veryfast','-crf','26','-pix_fmt','yuv420p','-profile:v','main','-g','105','-sc_threshold','0','-c:a','aac','-b:a','80k','-movflags','+faststart','res/raw/'+id+'.mp4'],{stdio:['pipe','ignore','inherit','pipe']});
 const finished=once(ff,'close');ff.stdio[3].end(score(len,index));
 for(let frame=0;frame<len*fps;frame++){
  const sec=frame/fps,n=Math.floor(sec/step),t=sec%step;
  c.drawImage(base,0,0);
  for(let i=0;i<chapters.length;i++){
   c.fillStyle='#ffffff60';c.fillRect(35+95*i,30,89,4);
   c.fillStyle=gold;c.fillRect(35+95*i,30,89*Math.min(1,Math.max(0,sec/step-i)),4);
  }
  const [label,title,text,ref]=chapters[n],inset=Math.min(1,t*4),opacity=Math.min(1,.35+inset,6*(step-t));
  c.save();c.globalAlpha=opacity;c.translate(0,18*(1-inset)**3);
  c.fillStyle=gold;c.font='19px Heavy';c.fillText('0'+(n+1)+'    /    '+label.toUpperCase(),36,427);
  let size=46,titleLines;do{titleLines=lines(c,title,size--+'px Headline',466)}while(titleLines.length>2);
  c.fillStyle='#fff9e9';let y=494;
  for(const line of titleLines){c.fillText(line,34,y);y+=57}
  y+=10;c.fillStyle='#f1f6f5';
  for(const line of lines(c,text,'27px Sans',464)){c.fillText(line,36,y);y+=36}
  if(y-36>828)throw Error('Overflow '+id+n);
  c.font='24px Heavy';c.fillStyle=gold;c.fillText(ref,36,889,465);c.restore();
  if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain');
 }
 ff.stdin.end();if((await finished)[0])throw Error('ffmpeg failed');console.log(id,len+'s')
}
(async()=>{for(const [i,f] of films.entries())if(i>=Number(process.argv[2]||0))await film(f,i)})().catch(e=>{console.error(e);process.exit(1)});
