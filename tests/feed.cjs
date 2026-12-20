// Exercise the player event loop without a real Android video decoder.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const e=()=>({classList:{add(){},remove(){}}});
const events=[],cards=[0,1].map(i=>{
 const v={readyState:1,paused:true,play(){this.paused=false;this.onplay();return Promise.resolve()},pause(){this.paused=true;this.onpause?.()},load(){},removeAttribute(){},isConnected:true};
 const parts={video:v,input:e(),'.rPlay span':e(),'[data-op="play"]':e(),'[data-op="sound"]':e()};
 return {...e(),querySelector:q=>parts[q],v};
});
let reduce=false;
const box={children:cards,clientHeight:800,scrollTo({top}){this.scrollTop=top;this.onscroll()}};
const stub={addEventListener(){},removeEventListener(){}};
const ctx=vm.createContext({window:stub,document:stub,MutationObserver:class{observe(){}disconnect(){}},motionOff:()=>reduce,sheet:{open:false},$:q=>q==='.rSlides'?box:e(),esc:x=>x,icon:()=>'',byId:()=>null,watchShelf:{bookmark:()=>'',focus:id=>events.push(id)}});
const feed=vm.runInContext(fs.readFileSync('assets/feed.js','utf8')+'\nclipFeed',ctx);
feed.markup(['peter','john'].map(id=>({id,title:id,chapters:[]})),'peter');
feed.mount();
assert.equal(cards[0].v.src,'film/peter.mp4');
assert(cards[0].v.muted&&!cards[0].v.paused);
feed.act({op:'sound'});assert(!cards[0].v.muted);
feed.act({op:'next'});assert(!cards[1].v.paused&&cards[0].v.paused);
feed.act({op:'prev'});cards[0].v.onended();
assert.deepEqual(events,['peter','john','peter','john']);
feed.stop();assert(cards[1].v.paused);reduce=true;feed.mount();assert(cards[1].v.paused);
feed.act({op:'prev'});assert(cards[0].v.paused);
feed.act({op:'play'});assert(!cards[0].v.paused);feed.stop();
console.log('PASS Simulated clip focus, mute, pause on exit, automatic advance, previous, next and reduced motion.');

