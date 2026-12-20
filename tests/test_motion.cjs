// Node logic tests. Add --draw when @napi-rs/canvas is present in your dev environment.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const local=file=>path.join(__dirname,'..','assets',file);
const Art=vm.runInNewContext(fs.readFileSync(local('tower.js'),'utf8').split('/* WEB VIEW */')[0]+';TowerArt');
const expected=['Disciple','Student','Catechist','Defender','Apologist','Apologist','Debater','Debater','Scholar'];
(async()=>{
 const render=process.argv.includes('--draw');
 let context,painting,frames=0;
 if(render){
  const {createCanvas,loadImage}=require('@napi-rs/canvas');
  context=createCanvas(400,600).getContext('2d');
  painting=await loadImage(local('tower.webp'));
 }
 for(let i=0;i<8;i++){
  let y=9999;
  const colors=new Set();
  for(let x=0;x<=100;x++){
   const f=Art.frame(i,Art.duration*x/100),camera=Art.camera(f,600);
   assert(camera<=y+.0001);y=camera;
   assert.equal(Art.rank(f.level),expected[x>=65?i+1:i]);
   if(x<56)assert.equal(f.door,0);
   if(x>=81)assert.equal(f.door,1);
   if(x>0&&x<100)assert.equal(Art.frame(0,Art.duration*(i+x/100),true).level,f.level);
   if(render&&[0,32,58,72,90,100].includes(x)){
    Art.draw(context,painting,f,x*Art.duration/100,camera,600);
    const pixels=context.getImageData(0,0,400,600).data;
    let fingerprint=0;
    for(let n=0;n<pixels.length;n+=184)fingerprint=(fingerprint+pixels[n]+pixels[n+1]*3+pixels[n+2]*7)%10000001;
    colors.add(fingerprint);frames++;
   }
  }
  if(render)assert(colors.size>=5);
 }
 console.log('PASS Eight animated climbs, preview, gate timing, camera direction and earned titles');
 if(render)console.log('PASS '+frames+' painted Canvas frames with changing image content');
})().catch(e=>{console.error(e);process.exitCode=1});
